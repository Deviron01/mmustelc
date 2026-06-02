import React, { useState } from 'react';
import { User } from '../types';
import { ADMIN_SECRET_CODE, getStoredUsers } from '../lib/stateStore';
import { Landmark, ArrowRight, UserPlus, FileText, CheckCircle, ShieldAlert, KeyRound, Eye, EyeOff } from 'lucide-react';
import { auth, db } from '../lib/firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, setDoc, collection, query, where, getDocs } from 'firebase/firestore';

interface RegistrationPageProps {
  onSuccess: (registeredUser: User) => void;
  onGoToLogin: () => void;
}

export default function RegistrationPage({ onSuccess, onGoToLogin }: RegistrationPageProps) {
  // Field values
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [scholarCode, setScholarCode] = useState('EGF-');
  const [yearOfStudy, setYearOfStudy] = useState('Year 1');
  const [course, setCourse] = useState('');
  const [profileImageUrl, setProfileImageUrl] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminCode, setAdminCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Password visibility
  const [showPassword, setShowPassword] = useState(false);

  // States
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
      
      const userDoc = await getDoc(doc(db, 'users', cred.user.uid));
      let matchedUser: User;
      
      if (userDoc.exists()) {
        matchedUser = userDoc.data() as User;
      } else {
        const freshUser: User = {
          id: cred.user.uid,
          fullName: cred.user.displayName || 'Scholar name',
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

      setSuccessMess(`Profile automatically configured and registered as ${matchedUser.fullName}!`);
      setTimeout(() => {
        onSuccess(matchedUser);
      }, 1000);
    } catch (error: any) {
      console.error("Google authentication failure: ", error);
      setErrorMess(`Google authentication failed: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setErrorMess(null);
    setSuccessMess(null);

    // Initial Validations
    if (!fullName.trim() || !email.trim() || !phoneNumber.trim() || !course.trim() || !password || !confirmPassword) {
      setErrorMess('Please fill in all required fields.');
      return;
    }

    // Standard Email Format Validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setErrorMess('Please specify a valid standard email address.');
      return;
    }

    // Scholar Code validation
    if (!scholarCode.trim()) {
      setErrorMess('Please provide your Equity Scholar Code.');
      return;
    }

    // Password Match field
    if (password !== confirmPassword) {
      setErrorMess('Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      setErrorMess('Password must contain at least 6 character symbols for security.');
      return;
    }

    // Admin Verification Security
    if (isAdmin) {
      if (adminCode !== ADMIN_SECRET_CODE) {
        setErrorMess('Invalid Administrator Verification Code. Access Denied.');
        return;
      }
    }

    setIsLoading(true);

    try {
      const emailClean = email.trim().toLowerCase();
      const codeClean = scholarCode.trim().toUpperCase();

      // 1. Scholar Code Uniqueness Check
      const codesQuery = query(collection(db, 'users'), where('scholarCode', '==', codeClean));
      const querySnapshot = await getDocs(codesQuery);
      if (!querySnapshot.empty) {
        setIsLoading(false);
        setErrorMess(`The scholar code "${codeClean}" is already registered to another account. A single scholar code cannot be used for registration of more than one account.`);
        return;
      }

      // 2. Email Existence Check using a free public Deliverability API
      let isDeliverable = true;
      try {
        const checkRes = await fetch(`https://api.eva.pingutil.com/email?email=${encodeURIComponent(emailClean)}`);
        if (checkRes.ok) {
          const checkData = await checkRes.json();
          if (checkData.status === 'success' && checkData.data) {
            if (checkData.data.deliverable === false || checkData.data.valid_syntax === false) {
              isDeliverable = false;
            }
          }
        }
      } catch (err) {
        console.warn("Email validation API offline. Checking domain format fallback:", err);
      }

      if (!isDeliverable) {
        setIsLoading(false);
        setErrorMess('The email address you specified does not exist or is undeliverable. Please review spelling or input a real, active email address.');
        return;
      }
      
      // 3. Create real authentication credential with Firebase Auth
      const cred = await createUserWithEmailAndPassword(auth, emailClean, password);
      
      // 4. Create the associated user document in Firestore users/
      const newUser: User = {
        id: cred.user.uid,
        fullName: fullName.trim(),
        email: emailClean,
        phoneNumber: phoneNumber.trim(),
        scholarCode: codeClean,
        yearOfStudy,
        course: course.trim(),
        role: isAdmin ? 'admin' : 'member',
        registrationDate: new Date().toISOString().split('T')[0]
      };
      
      const trimmedUrl = profileImageUrl.trim();
      if (trimmedUrl) {
        newUser.profileImageUrl = trimmedUrl;
      }

      await setDoc(doc(db, 'users', cred.user.uid), newUser);

      setSuccessMess('Scholar registration completed successfully and profile synced to cloud database!');
      
      setTimeout(() => {
        onSuccess(newUser);
      }, 1500);

    } catch (error: any) {
      console.error("Registration error: ", error);
      if (error.code === 'auth/operation-not-allowed') {
        setErrorMess("Email/Password Sign-In is not enabled on your Firebase project. Please go to your Firebase Console, navigate to Authentication > Sign-in method, click on 'Add new provider', select 'Email/Password' and enable it, then save.");
      } else {
        setErrorMess(error.message || 'An unexpected error occurred during registration.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-10 bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden" id="registration-page-wrapper">
      
      {isLoading ? (
        <div className="p-10 flex flex-col items-center justify-center space-y-6 text-center my-10 animate-fade-in" id="register-loading-indicator">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-orange-100 border-t-equity-brown rounded-full animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <UserPlus className="w-6 h-6 text-equity-amber animate-pulse" />
            </div>
          </div>
          <div>
            <h3 className="font-heading font-extrabold text-lg text-gray-900">Creating Scholar Account...</h3>
            <p className="text-xs text-gray-450 mt-1.5 leading-relaxed bg-orange-50/20 px-4 py-2 rounded-xl">
              Authenticating credentials, validating non-duplicate status, and saving scholar database records correctly.
            </p>
          </div>
          <div className="p-3 bg-orange-50/50 rounded-xl border border-orange-150/30 w-full text-[11px] font-mono text-equity-brown flex items-center justify-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Please wait </span>
          </div>
        </div>
      ) : (
        <>
          {/* Upper Logo Indicator */}
          <div className="bg-gradient-to-br from-equity-brown to-amber-950 px-6 py-8 text-center text-white relative">
        <div className="absolute top-3 right-3 text-white/5 font-mono text-[9px]">
          MMUST ELC v1.0
        </div>
        
        <div className="mx-auto w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center text-equity-amber border border-white/20 mb-3 shadow-md">
          <UserPlus className="w-6 h-6" />
        </div>
        
        <h2 className="font-heading font-extrabold text-2xl text-white">Join the Chapter</h2>
        <p className="text-xs text-brand-amber/80 text-orange-200 mt-1">
          Mmust Equity Leaders Chapter
        </p>
      </div>

      {/* Main Registration Form */}
      <form onSubmit={handleRegisterSubmit} className="p-6 sm:p-8 space-y-5" id="registration-element-form">
        
        {/* Error Notification banner */}
        {errorMess && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex items-center space-x-2 animate-pulse">
            <ShieldAlert className="w-4 h-4 flex-shrink-0" />
            <span>{errorMess}</span>
          </div>
        )}

        {/* Success Notification banner */}
        {successMess && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center space-x-2">
            <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{successMess}</span>
          </div>
        )}

        {/* Full Name field */}
        <div className="space-y-1">
          <label className="block text-xs font-bold text-gray-700 font-mono">
            Full Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            id="register-input-fullname"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Everlyne Atieno"
            className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-equity-brown bg-gray-50/50"
          />
        </div>

        {/* Grid Email and Phone */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-xs font-bold text-gray-700 font-mono">
              Email Address <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              required
              id="register-input-email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="everlyneatienov@gmail.com"
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-equity-brown bg-gray-50/50"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold text-gray-700 font-mono">
              Phone Number <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              required
              id="register-input-phone"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="e.g. +254 799 001 122"
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-equity-brown bg-gray-50/50"
            />
          </div>
        </div>

        {/* Grid Scholar Code and study Year */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-xs font-bold text-gray-700 font-mono">
              Scholar Code (EGF) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              id="register-input-scholar-code"
              value={scholarCode}
              onChange={(e) => setScholarCode(e.target.value)}
              placeholder="EGF-XXXXX"
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-equity-brown bg-gray-50/50 font-mono uppercase"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold text-gray-700 font-mono">
              Year of Study <span className="text-red-500">*</span>
            </label>
            <select
              id="register-select-year"
              value={yearOfStudy}
              onChange={(e) => setYearOfStudy(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-equity-brown bg-gray-50/50"
            >
              <option value="Year 1">1st Year / Fresher</option>
              <option value="Year 2">2nd Year</option>
              <option value="Year 3">3rd Year</option>
              <option value="Year 4">4th Year</option>
              <option value="Year 5">5th Year+</option>
            </select>
          </div>
        </div>

        {/* Course */}
        <div className="space-y-1">
          <label className="block text-xs font-bold text-gray-700 font-mono">
            Academic Program/Course <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            id="register-input-course"
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            placeholder="BSc. Computer Science"
            className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-equity-brown bg-gray-50/50"
          />
        </div>

        {/* Profile Image URL */}
        <div className="space-y-1">
          <label className="block text-xs font-bold text-gray-700 font-mono">
            Profile Photo Link URL (Optional)
          </label>
          <input
            type="url"
            id="register-input-profile-img"
            value={profileImageUrl}
            onChange={(e) => setProfileImageUrl(e.target.value)}
            placeholder="e.g. https://images.unsplash.com/photo-..."
            className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-equity-brown bg-gray-50/50 font-mono"
          />
        </div>

        {/* Passwords */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1 relative">
            <label className="block text-xs font-bold text-gray-700 font-mono">
              Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                id="register-input-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="w-full pl-3.5 pr-10 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-equity-brown bg-gray-50/50 text-gray-800"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold text-gray-700 font-mono">
              Confirm Password <span className="text-red-500">*</span>
            </label>
            <input
              type={showPassword ? 'text' : 'password'}
              required
              id="register-input-confpass"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••"
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-equity-brown bg-gray-50/50 text-gray-800"
            />
          </div>
        </div>

        {/* Admin Register Guard checkbox toggle */}
        <div className="bg-orange-50/40 p-4 rounded-xl border border-orange-100/50 space-y-3">
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="register-toggle-admin"
              checked={isAdmin}
              onChange={(e) => setIsAdmin(e.target.checked)}
              className="w-4 h-4 rounded-md text-equity-brown border-gray-300 focus:ring-equity-brown"
            />
            <label htmlFor="register-toggle-admin" className="text-xs font-bold text-[#231F20] cursor-pointer">
              Register as Chapter Administrator
            </label>
          </div>

          {isAdmin && (
            <div className="space-y-1 animate-fade-in">
              <div className="flex items-center space-x-1 text-[11px] font-bold text-red-700 font-mono">
                <KeyRound className="w-3.5 h-3.5" />
                <span>Confidential Admin Key:</span>
              </div>
              <input
                type="password"
                required={isAdmin}
                id="register-input-admin-code"
                value={adminCode}
                onChange={(e) => setAdminCode(e.target.value)}
                placeholder="Enter confidential guard code"
                className="w-full px-3.5 py-2 rounded-xl border border-red-200 text-xs focus:outline-none bg-white font-mono text-red-800"
              />
              <p className="text-[10px] text-gray-400">
                To test the admin registration, use: <strong>MMUST_ELC_ADMIN_2026</strong>
              </p>
            </div>
          )}
        </div>

        {/* Submit button */}
        <button
          type="submit"
          id="registration-submit-btn"
          className="w-full bg-equity-brown hover:bg-amber-900 text-white font-bold py-3 rounded-xl transition duration-200 flex items-center justify-center space-x-1 shadow-md hover:shadow-lg"
        >
          <span>Complete Registration</span>
          <ArrowRight className="w-4 h-4 text-equity-amber" />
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
          id="register-google-btn"
          className="w-full bg-white hover:bg-gray-50 text-gray-750 border border-gray-300 font-bold py-3 rounded-xl transition duration-200 flex items-center justify-center space-x-2.5 shadow-sm hover:border-gray-400"
        >
          <span className="h-2 w-2 rounded-full bg-orange-500 animate-pulse" />
          <span>Sign up with Google Account</span>
        </button>

        {/* Forward to login link */}
        <div className="text-center pt-2 text-xs text-gray-500">
          Already a chapter member?{' '}
          <button
            type="button"
            onClick={onGoToLogin}
            className="font-bold text-equity-brown hover:underline"
          >
            Portal Login &rsaquo;
          </button>
        </div>

      </form>
        </>
      )}
    </div>
  );
}
