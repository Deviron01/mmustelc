import React, { useState } from 'react';
import { User } from '../types';
import { Landmark, GraduationCap, LogIn, Lock, Mail, ShieldAlert, CheckCircle, HelpCircle } from 'lucide-react';
import { getStoredUsers, getActiveSession } from '../lib/stateStore';
import { auth, db } from '../lib/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, setDoc, getDocs, query, collection } from 'firebase/firestore';

interface LoginPageProps {
  onSuccess: (user: User) => void;
  onGoToRegister: () => void;
}

export default function LoginPage({ onSuccess, onGoToRegister }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const [errorMess, setErrorMess] = useState<string | null>(null);
  const [successMess, setSuccessMess] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    if (isLoading) return;
    setIsLoading(true);
    setErrorMess(null);
    setSuccessMess(null);

    try {
      const { GoogleAuthProvider, signInWithPopup } = await import('firebase/auth');
      const provider = new GoogleAuthProvider();
      const cred = await signInWithPopup(auth, provider);
      
      const emailClean = cred.user.email?.toLowerCase() || '';
      
      // Look up if user already exists in Firestore
      const userDoc = await getDoc(doc(db, 'users', cred.user.uid));
      let matchedUser: User;
      
      if (userDoc.exists()) {
        matchedUser = userDoc.data() as User;
      } else {
        // Create new user record
        const freshUser: User = {
          id: cred.user.uid,
          fullName: cred.user.displayName || 'Google EGF Scholar',
          email: emailClean,
          phoneNumber: cred.user.phoneNumber || '+254700000000',
          scholarCode: 'EGF-GOOGLE-' + cred.user.uid.slice(0, 4).toUpperCase(),
          yearOfStudy: 'Year 3',
          course: 'BSc. Computer Science',
          role: 'member',
          registrationDate: new Date().toISOString().split('T')[0]
        };
        if (cred.user.photoURL) {
          freshUser.profileImageUrl = cred.user.photoURL;
        }
        matchedUser = freshUser;
        await setDoc(doc(db, 'users', cred.user.uid), matchedUser);
      }

      setSuccessMess(`Welcome back, ${matchedUser.fullName}! Directing to dashboard...`);
      setTimeout(() => {
        onSuccess(matchedUser);
      }, 1000);
    } catch (error: any) {
      console.error("Google login failure: ", error);
      setErrorMess(`Google authentication failed: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setErrorMess(null);
    setSuccessMess(null);

    if (!email.trim() || !password) {
      setErrorMess('Please provide both your email and password.');
      return;
    }

    const emailClean = email.trim().toLowerCase();
    setIsLoading(true);

    try {
      // 1. Try real Firebase Auth Login
      const cred = await signInWithEmailAndPassword(auth, emailClean, password);
      
      // 2. Lookup complete profile in Firestore users collection
      const userDoc = await getDoc(doc(db, 'users', cred.user.uid));
      if (userDoc.exists()) {
        const matchedUser = userDoc.data() as User;
        setSuccessMess(`Welcome back, ${matchedUser.fullName}! Directing to dashboard...`);
        setTimeout(() => onSuccess(matchedUser), 1000);
      } else {
        const localSession = getActiveSession();
        const freshUser: User = {
          id: cred.user.uid,
          fullName: localSession?.fullName || 'EGF Scholar',
          email: emailClean,
          phoneNumber: localSession?.phoneNumber || '+254700000000',
          scholarCode: localSession?.scholarCode || 'EGF-MIGRATED',
          yearOfStudy: localSession?.yearOfStudy || 'Year 1',
          course: localSession?.course || 'General course',
          role: 'member',
          registrationDate: new Date().toISOString().split('T')[0]
        };
        await setDoc(doc(db, 'users', cred.user.uid), freshUser);
        setSuccessMess(`Welcome back, ${freshUser.fullName}! Directing to dashboard...`);
        setTimeout(() => onSuccess(freshUser), 1000);
      }
    } catch (error: any) {
      console.error("Auth login failed, trying preseeded collection fallback: ", error.code, error.message);
      
      if (error.code === 'auth/operation-not-allowed') {
        setErrorMess("Email/Password Sign-In is not enabled on your Firebase project. Please go to your Firebase Console, navigate to Authentication > Sign-in method, click on 'Add new provider', select 'Email/Password' and enable it, then save.");
        setIsLoading(false);
        return;
      }
      
      try {
        const localUsers = getStoredUsers();
        const matchedUser = localUsers.find(u => u.email.toLowerCase() === emailClean);

        if (matchedUser) {
          if (password === 'elc123') {
            try {
              const signUpCred = await createUserWithEmailAndPassword(auth, emailClean, password);
              const updatedUser = { ...matchedUser, id: signUpCred.user.uid };
              await setDoc(doc(db, 'users', signUpCred.user.uid), updatedUser);
              setSuccessMess(`Welcome back, ${updatedUser.fullName}! Directing to dashboard...`);
              setTimeout(() => onSuccess(updatedUser), 1000);
              return;
            } catch (createErr: any) {
              console.error("Autolink failed:", createErr);
            }
          }
        }
      } catch (innerErr) {
        console.error("Firestore checking fallback error: ", innerErr);
      }

      setErrorMess(error.message || 'Invalid email address or wrong security credential key.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickLogin = async (demoRole: 'admin' | 'member') => {
    if (isLoading) return;
    setIsLoading(true);
    setErrorMess(null);
    setSuccessMess(null);
    const demoEmail = demoRole === 'admin' ? 'collins@elc.com' : 'everlyneatienov@gmail.com';
    const demoPassword = 'elc123';
    
    try {
      let cred;
      try {
        cred = await signInWithEmailAndPassword(auth, demoEmail, demoPassword);
      } catch (err: any) {
        if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential' || err.code === 'auth/invalid-email') {
          try {
            cred = await createUserWithEmailAndPassword(auth, demoEmail, demoPassword);
          } catch (createErr: any) {
            if (createErr.code === 'auth/email-already-in-use') {
              cred = await signInWithEmailAndPassword(auth, demoEmail, demoPassword);
            } else {
              throw createErr;
            }
          }
        } else {
          throw err;
        }
      }

      const userDoc = await getDoc(doc(db, 'users', cred.user.uid));
      let matchedUser: User;
      
      if (userDoc.exists()) {
        matchedUser = userDoc.data() as User;
      } else {
        matchedUser = demoRole === 'admin' ? {
          id: cred.user.uid,
          fullName: 'Collins Cheruiyot',
          email: demoEmail,
          phoneNumber: '+254712345678',
          scholarCode: 'EGF-8762',
          yearOfStudy: 'Year 4',
          course: 'BSc. Civil Engineering',
          role: 'admin',
          registrationDate: '2025-02-10'
        } : {
          id: cred.user.uid,
          fullName: 'Everlyne Atieno',
          email: demoEmail,
          phoneNumber: '+254799001122',
          scholarCode: 'EGF-7023',
          yearOfStudy: 'Year 4',
          course: 'BSc. Computer Science',
          role: 'member',
          registrationDate: '2026-01-15'
        };
        await setDoc(doc(db, 'users', cred.user.uid), matchedUser);
      }

      setSuccessMess(`Logged in as EGF ${matchedUser.role}: ${matchedUser.fullName}!`);
      setTimeout(() => {
        onSuccess(matchedUser);
      }, 1000);
    } catch (error: any) {
      console.error("Quick Login failure: ", error);
      setErrorMess(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-14 bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden animate-fade-in" id="login-page-wrapper">
      
      {isLoading ? (
        <div className="p-10 flex flex-col items-center justify-center space-y-6 text-center my-10 animate-fade-in" id="login-loading-indicator">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-orange-100 border-t-equity-brown rounded-full animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Landmark className="w-6 h-6 text-equity-amber animate-pulse" />
            </div>
          </div>
          <div>
            <h3 className="font-heading font-extrabold text-lg text-gray-900">Synchronizing Session...</h3>
            <p className="text-xs text-gray-450 mt-1.5 leading-relaxed">
              Securing authentication credentials and retrieving your MMUST Equity Leaders records. This will take just a moment.
            </p>
          </div>
          <div className="p-3 bg-orange-50/50 rounded-xl border border-orange-150/30 w-full text-[11px] font-mono text-equity-brown flex items-center justify-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Please wait</span>
          </div>
        </div>
      ) : (
        <>
          {/* Upper Logo Layout */}
          <div className="bg-gradient-to-br from-equity-brown to-amber-950 px-6 py-10 text-center text-white relative">
            <div className="absolute top-3 right-3 text-white/5 font-mono text-[9px]">
              MMUST ELC v1.0
            </div>
            
            {/* Custom SVG logo representing Equity landmark logo combined with MMUST academic cap */}
            <div className="relative mx-auto flex-shrink-0 w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center text-white border border-white/20 mb-4 shadow-lg">
              <Landmark className="w-8 h-8 text-equity-amber animate-pulse" />
              <div className="absolute -top-1.5 -right-1.5 w-7 h-7 bg-equity-amber rounded-full flex items-center justify-center shadow-md">
                <GraduationCap className="w-4 h-4 text-equity-brown" />
              </div>
            </div>

            <h2 className="font-heading font-extrabold text-2xl text-white">Mmust ELC Portal Login</h2>
            <p className="text-xs text-orange-200 mt-1 font-mono">
              Masinde Muliro University Equity Leaders Chapter
            </p>
          </div>

          {/* Login Form body */}
          <form onSubmit={handleLoginSubmit} className="p-6 sm:p-8 space-y-6" id="login-element-form">

            {/* Error Dialog banner */}
            {errorMess && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex items-center space-x-2">
                <ShieldAlert className="w-4 h-4 flex-shrink-0 animate-bounce" />
                <span>{errorMess}</span>
              </div>
            )}

            {/* Success dialog */}
            {successMess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-emerald-650 flex-shrink-0" />
                <span>{successMess}</span>
              </div>
            )}

        {/* Email Field */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-gray-700 font-mono">
            EGF Registered Email
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-450" />
            <input
              type="email"
              required
              id="login-input-email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. scholar@elc.com"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-equity-brown bg-gray-50/50"
            />
          </div>
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center">
            <label className="block text-xs font-bold text-gray-700 font-mono">
              Password
            </label>
          </div>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-450" />
            <input
              type="password"
              required
              id="login-input-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-equity-brown bg-gray-50/50 text-gray-800"
            />
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          id="login-submit-btn"
          className="w-full bg-equity-brown hover:bg-amber-900 text-white font-bold py-3 rounded-xl transition duration-200 flex items-center justify-center space-x-2 shadow-md hover:shadow-lg"
        >
          <LogIn className="w-4 h-4 text-equity-amber" />
          <span>Login to workspace</span>
        </button>

        {/* Google Authentication Option */}
        <div className="flex items-center my-4">
          <div className="flex-grow border-t border-gray-200"></div>
          <span className="flex-shrink mx-4 text-xs text-gray-400 font-mono">or</span>
          <div className="flex-grow border-t border-gray-200"></div>
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          id="login-google-btn"
          className="w-full bg-white hover:bg-gray-50 text-gray-750 border border-gray-300 font-bold py-3 rounded-xl transition duration-200 flex items-center justify-center space-x-2.5 shadow-sm hover:border-gray-400"
        >
          <span className="h-2 w-2 rounded-full bg-orange-500 animate-pulse" />
          <span>Sign in with Google Account</span>
        </button>

        {/* Quick Help demo box */}
        <div className="bg-orange-50/50 rounded-2xl p-4 border border-orange-100/30 text-xs space-y-2.5">
          <div className="flex items-center space-x-1.5 text-[#231F20] font-bold">
            <HelpCircle className="w-4 h-4 text-equity-amber" />
            <span>Developer Quick Login Evaluation:</span>
          </div>
          <p className="text-[11px] text-gray-500 leading-relaxed">
            Choose a mock profile below to trigger automated logins immediately for validation. Password is <strong>elc123</strong>.
          </p>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => handleQuickLogin('admin')}
              className="bg-white hover:bg-orange-50 hover:text-equity-brown border border-orange-200/50 py-1.5 px-2.5 rounded-lg text-[10px] font-bold text-gray-600 transition"
            >
              Log in as Admin (Collins)
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('member')}
              className="bg-white hover:bg-orange-50 hover:text-equity-brown border border-orange-200/50 py-1.5 px-2.5 rounded-lg text-[10px] font-bold text-gray-600 transition"
            >
              Log in as Member (Everlyne)
            </button>
          </div>
        </div>

        {/* Dynamic Forward registration link */}
        <div className="text-center pt-2 text-xs text-gray-500">
          Not yet a chapter member?{' '}
          <button
            type="button"
            onClick={onGoToRegister}
            className="font-bold text-equity-brown hover:underline"
          >
            Register Now &rsaquo;
          </button>
        </div>

      </form>
        </>
      )}
    </div>
  );
}
