import { useState, useEffect } from 'react';
import { User, ChapterEvent, ChapterForumPost, ChapterLeader, ChapterPatron, GalleryPhoto, ChatMessage } from './types';
import {
  INITIAL_EVENTS,
  CHAPTER_LEADERS,
  INITIAL_PATRON,
  INITIAL_GALLERY_PHOTOS,
  INITIAL_FORUM_POSTS
} from './lib/stateStore';

import Header from './components/Header';
import Footer from './components/Footer';
import Hero from './components/Hero';
import AboutSection from './components/AboutSection';
import EventsSection from './components/EventsSection';
import LeadershipSection from './components/LeadershipSection';
import RegistrationPage from './components/RegistrationPage';
import LoginPage from './components/LoginPage';
import Dashboard from './components/Dashboard';
import ConstitutionPage from './components/ConstitutionPage';
import AllLeadersPage from './components/AllLeadersPage';
import GalleryPage from './components/GalleryPage';
import ConfirmationModal from './components/ConfirmationModal';
import { DeleteConfirmRequest } from './types';

import { Sparkles, HelpCircle, ArrowRight, Landmark, Info, AlertTriangle, X } from 'lucide-react';

import { db, auth, OperationType, handleFirestoreError } from './lib/firebase';
import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  getDoc
} from 'firebase/firestore';
import { onAuthStateChanged, signOut } from 'firebase/auth';

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);

  // Synchronized Firestore error visual alerts for scholar transparency
  const [globalError, setGlobalError] = useState<{
    message: string;
    operationType: string;
    path: string;
    email: string;
  } | null>(null);

  // Universal Deletion Modal Confirmation State
  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    itemType: string;
    itemName?: string;
    onConfirm: () => void;
  } | null>(null);

  const requestDeleteConfirm = (options: {
    title: string;
    message: string;
    itemType: string;
    itemName?: string;
    onConfirm: () => void;
  }) => {
    setDeleteConfirm({
      isOpen: true,
      ...options
    });
  };

  useEffect(() => {
    const handleFirestoreBroadcast = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent?.detail) {
        setGlobalError({
          message: customEvent.detail.message,
          operationType: customEvent.detail.operationType,
          path: customEvent.detail.path || 'unknown',
          email: customEvent.detail.email || 'Guest'
        });
      }
    };
    window.addEventListener('firestore_error_broadcast', handleFirestoreBroadcast);
    return () => window.removeEventListener('firestore_error_broadcast', handleFirestoreBroadcast);
  }, []);

  // Dark Mode Theme Preference with LocalStorage persistence and system fallbacks
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  // Core synchronized lists in Reactive state backed by Firebase Firestore
  const [events, setEvents] = useState<ChapterEvent[]>([]);
  const [forumPosts, setForumPosts] = useState<ChapterForumPost[]>([]);
  const [members, setMembers] = useState<User[]>([]);
  const [leaders, setLeaders] = useState<ChapterLeader[]>([]);
  const [patron, setPatron] = useState<ChapterPatron | null>(null);
  const [galleryPhotos, setGalleryPhotos] = useState<GalleryPhoto[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  // 1. Programmatic purge of old auto-seeded items once to guarantee a pristine database
  useEffect(() => {
    if (!currentUser || currentUser.role !== 'admin') {
      return;
    }
    const purgeSeedsAndDefaults = async () => {
      const seedEventIds = ['ev-past-1', 'ev-1', 'ev-2', 'ev-3', 'ev-4', 'ev-upcoming-1', 'ev-upcoming-2'];
      const seedLeaderIds = ['lead-1', 'lead-2', 'lead-3', 'lead-4', 'lead-5'];
      const seedPhotoIds = ['gal-1', 'gal-2', 'gal-3', 'gal-4', 'gal-5'];
      const seedPostIds = ['post-1', 'post-2', 'post-3'];

      try {
        seedEventIds.forEach(id => {
          deleteDoc(doc(db, 'events', id)).catch(() => {});
        });
        seedLeaderIds.forEach(id => {
          deleteDoc(doc(db, 'leaders', id)).catch(() => {});
        });
        seedPhotoIds.forEach(id => {
          deleteDoc(doc(db, 'galleryPhotos', id)).catch(() => {});
        });
        seedPostIds.forEach(id => {
          deleteDoc(doc(db, 'forumPosts', id)).catch(() => {});
        });
        deleteDoc(doc(db, 'patrons', 'main_patron')).catch(() => {});
      } catch (e) {
        console.warn("Purge error: ", e);
      }
    };
    purgeSeedsAndDefaults();
  }, [currentUser]);

  // 1. Resolve Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid)).catch(err => {
            handleFirestoreError(err, OperationType.GET, `users/${firebaseUser.uid}`);
            throw err;
          });
          if (userDoc.exists()) {
            setCurrentUser(userDoc.data() as User);
          } else {
            const freshUser: User = {
              id: firebaseUser.uid,
              fullName: firebaseUser.displayName || 'EGF Scholar',
              email: firebaseUser.email || '',
              phoneNumber: firebaseUser.phoneNumber || '',
              scholarCode: 'EGF-SCHOLAR',
              yearOfStudy: 'Year 1',
              course: 'General Studies',
              role: 'member',
              registrationDate: new Date().toISOString().split('T')[0]
            };
            await setDoc(doc(db, 'users', firebaseUser.uid), freshUser).catch(err => {
              handleFirestoreError(err, OperationType.WRITE, `users/${firebaseUser.uid}`);
              throw err;
            });
            setCurrentUser(freshUser);
          }
        } catch (err) {
          console.error("Auth change fetch error: ", err);
        }
      } else {
        setCurrentUser(null);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 2. Setup real-time Firestore database sync with automatic seeding safeguards
  useEffect(() => {
    if (!currentUser) {
      setEvents([]);
      setLeaders([]);
      setForumPosts([]);
      setPatron(null);
      setGalleryPhotos([]);
      setMembers([]);
      setChatMessages([]);
      return;
    }

    // A. Events Snapshot
    const unsubEvents = onSnapshot(collection(db, 'events'), (snapshot) => {
      const list: ChapterEvent[] = [];
      snapshot.forEach(doc => {
        list.push({ ...doc.data(), id: doc.id } as ChapterEvent);
      });
      setEvents(list);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'events');
    });

    // B. Leaders Snapshot
    const unsubLeaders = onSnapshot(collection(db, 'leaders'), (snapshot) => {
      const list: ChapterLeader[] = [];
      snapshot.forEach(doc => {
        list.push({ ...doc.data(), id: doc.id } as ChapterLeader);
      });
      setLeaders(list);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'leaders');
    });

    // C. Forum Posts Snapshot
    const unsubForum = onSnapshot(collection(db, 'forumPosts'), (snapshot) => {
      const list: ChapterForumPost[] = [];
      snapshot.forEach(doc => {
        list.push({ ...doc.data(), id: doc.id } as ChapterForumPost);
      });
      list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      setForumPosts(list);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'forumPosts');
    });

    // D. Patron Snapshot
    const unsubPatron = onSnapshot(collection(db, 'patrons'), (snapshot) => {
      let found = false;
      snapshot.forEach(doc => {
        if (doc.id === 'main_patron') {
          setPatron(doc.data() as ChapterPatron);
          found = true;
        }
      });
      if (!found) {
        setPatron(null);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'patrons');
    });

    // E. Gallery Photos Snapshot
    const unsubGallery = onSnapshot(collection(db, 'galleryPhotos'), (snapshot) => {
      const list: GalleryPhoto[] = [];
      snapshot.forEach(doc => {
        list.push({ ...doc.data(), id: doc.id } as GalleryPhoto);
      });
      setGalleryPhotos(list);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'galleryPhotos');
    });

    // F. Members Snapshot
    const unsubMembers = onSnapshot(collection(db, 'users'), (snapshot) => {
      const list: User[] = [];
      snapshot.forEach(doc => {
        list.push({ ...doc.data(), id: doc.id } as User);
      });
      setMembers(list);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'users');
    });

    // G. Chats Snapshot
    const unsubChats = onSnapshot(collection(db, 'chats'), (snapshot) => {
      const list: ChatMessage[] = [];
      snapshot.forEach(doc => {
        list.push({ ...doc.data(), id: doc.id } as ChatMessage);
      });
      list.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
      setChatMessages(list);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'chats');
    });

    return () => {
      unsubEvents();
      unsubLeaders();
      unsubForum();
      unsubPatron();
      unsubGallery();
      unsubMembers();
      unsubChats();
    };
  }, [currentUser]);

  const getSortedEventsList = (list: ChapterEvent[]): ChapterEvent[] => {
    const now = Date.now();
    return [...list].sort((a, b) => {
      const timeA = new Date(a.date).getTime();
      const timeB = new Date(b.date).getTime();
      const isPassedA = a.isPassed || (timeA < now);
      const isPassedB = b.isPassed || (timeB < now);

      if (isPassedA && !isPassedB) return 1;
      if (!isPassedA && isPassedB) return -1;

      if (!isPassedA && !isPassedB) {
        return timeA - timeB;
      } else {
        return timeB - timeA;
      }
    });
  };

  const getSortedLeadersList = (list: ChapterLeader[]): ChapterLeader[] => {
    return [...list].sort((a, b) => {
      const getPriority = (roleStr: string): number => {
        const r = (roleStr || '').toLowerCase();
        if (r.includes('president') && !r.includes('vice')) return 1;
        if (r.includes('vice president') || r.includes('vice-president')) return 2;
        return 3;
      };

      const pA = getPriority(a.role);
      const pB = getPriority(b.role);

      if (pA !== pB) {
        return pA - pB;
      }

      return list.indexOf(a) - list.indexOf(b);
    });
  };

  // Sync patron helper
  const handleUpdatePatron = async (updatedPatron: ChapterPatron) => {
    setPatron(updatedPatron);
    try {
      await setDoc(doc(db, 'patrons', 'main_patron'), updatedPatron);
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, 'patrons/main_patron');
    }
  };

  // Sync leaders utilities
  const handleAddLeader = async (newLeaderData: Omit<ChapterLeader, 'id'>) => {
    const freshId = `lead-custom-${Date.now()}`;
    const freshLeader: ChapterLeader = { ...newLeaderData, id: freshId };
    try {
      await setDoc(doc(db, 'leaders', freshId), freshLeader);
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `leaders/${freshId}`);
    }
  };

  const handleUpdateLeader = async (updatedLeader: ChapterLeader) => {
    try {
      await setDoc(doc(db, 'leaders', updatedLeader.id), updatedLeader);
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `leaders/${updatedLeader.id}`);
    }
  };

  const handleDeleteLeader = async (leaderId: string) => {
    try {
      await deleteDoc(doc(db, 'leaders', leaderId));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `leaders/${leaderId}`);
    }
  };

  const handleResetLeaders = async () => {
    try {
      for (const lead of CHAPTER_LEADERS) {
        await setDoc(doc(db, 'leaders', lead.id), lead).catch(err => {
          handleFirestoreError(err, OperationType.WRITE, `leaders/${lead.id}`);
        });
      }
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `leaders`);
    }
  };

  const handleUpdateEvent = async (updatedEvent: ChapterEvent) => {
    try {
      await setDoc(doc(db, 'events', updatedEvent.id), updatedEvent);
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `events/${updatedEvent.id}`);
    }
  };

  const handleAddGalleryPhoto = async (photoData: { url: string; caption: string; eventName: string }) => {
    if (!currentUser) return;
    const freshId = `photo-${Date.now()}`;
    const newPhoto: GalleryPhoto = {
      id: freshId,
      url: photoData.url,
      caption: photoData.caption,
      eventName: photoData.eventName,
      date: new Date().toISOString().split('T')[0],
      uploadedBy: currentUser.email
    };
    try {
      await setDoc(doc(db, 'galleryPhotos', freshId), newPhoto);
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `galleryPhotos/${freshId}`);
    }
  };

  const handleDeleteGalleryPhoto = (photoId: string) => {
    const photo = galleryPhotos.find(p => p.id === photoId);
    const label = photo ? photo.caption : 'Photo';
    requestDeleteConfirm({
      title: 'Delete Gallery Photo',
      message: 'Are you sure you want to permanently delete this photo from the regional gallery? This will immediately remove it for all members.',
      itemType: 'Gallery Photo',
      itemName: label,
      onConfirm: async () => {
        try {
          await deleteDoc(doc(db, 'galleryPhotos', photoId));
        } catch (e) {
          handleFirestoreError(e, OperationType.DELETE, `galleryPhotos/${photoId}`);
        }
      }
    });
  };

  // Auth Callbacks
  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    setCurrentTab('dashboard');
  };

  const handleRegisterSuccess = (user: User) => {
    setCurrentUser(user);
    setCurrentTab('dashboard');
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.error(e);
    }
    localStorage.removeItem('m_elc_session');
    setCurrentUser(null);
    setCurrentTab('home');
  };

  // RSVP Core Logic (Toggles user attendance)
  const handleToggleRSVP = async (eventId: string) => {
    if (!currentUser) {
      setCurrentTab('login');
      return;
    }

    const ev = events.find(e => e.id === eventId);
    if (!ev) return;

    const alreadySubscribed = ev.registeredEmails.includes(currentUser.email);
    let updatedEmails = [...ev.registeredEmails];
    let countAdjustment = ev.attendeesCount;

    if (alreadySubscribed) {
      updatedEmails = updatedEmails.filter(email => email !== currentUser.email);
      countAdjustment = countAdjustment > 0 ? countAdjustment - 1 : 0;
    } else {
      updatedEmails.push(currentUser.email);
      countAdjustment += 1;
    }

    try {
      await updateDoc(doc(db, 'events', eventId), {
        attendeesCount: countAdjustment,
        registeredEmails: updatedEmails
      });
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `events/${eventId}`);
    }
  };

  // Admin: Add New Custom Calendar Event
  const handleAddNewEvent = async (eventData: Omit<ChapterEvent, 'id' | 'attendeesCount' | 'registeredEmails'>) => {
    const freshId = `ev-custom-${Date.now()}`;
    const newEvent: ChapterEvent = {
      ...eventData,
      id: freshId,
      attendeesCount: 0,
      registeredEmails: [],
      isCustom: true
    };
    try {
      await setDoc(doc(db, 'events', freshId), newEvent);
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `events/${freshId}`);
    }
  };

  // Admin: Delete/Cancel Event
  const handleDeleteEvent = (eventId: string) => {
    const ev = events.find(e => e.id === eventId);
    const label = ev ? ev.title : 'Event';
    requestDeleteConfirm({
      title: 'Cancel & Delete Chapter Event',
      message: 'Are you sure you want to permanently cancel and delete this chapter event? All registered scholar RSVPs and details will be cleared.',
      itemType: 'Chapter Event',
      itemName: label,
      onConfirm: async () => {
        try {
          await deleteDoc(doc(db, 'events', eventId));
        } catch (e) {
          handleFirestoreError(e, OperationType.DELETE, `events/${eventId}`);
        }
      }
    });
  };

  // Forum: Create message update
  const handleAddForumPost = async (content: string) => {
    if (!currentUser) return;

    const freshId = `post-${Date.now()}`;
    const newPost: ChapterForumPost = {
      id: freshId,
      userFullName: currentUser.fullName,
      userEmail: currentUser.email,
      role: currentUser.role,
      content,
      timestamp: new Date().toISOString(),
      likes: 0,
      likedBy: []
    };
    try {
      await setDoc(doc(db, 'forumPosts', freshId), newPost);
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `forumPosts/${freshId}`);
    }
  };

  // Forum: Like post incrementer
  const handleLikeForumPost = async (postId: string) => {
    if (!currentUser) {
      setCurrentTab('login');
      return;
    }

    const post = forumPosts.find(p => p.id === postId);
    if (!post) return;

    const alreadyLiked = post.likedBy.includes(currentUser.email);
    let updatedLikedBy = [...post.likedBy];
    let countAdjustment = post.likes;

    if (alreadyLiked) {
      updatedLikedBy = updatedLikedBy.filter(email => email !== currentUser.email);
      countAdjustment = countAdjustment > 0 ? countAdjustment - 1 : 0;
    } else {
      updatedLikedBy.push(currentUser.email);
      countAdjustment += 1;
    }

    try {
      await updateDoc(doc(db, 'forumPosts', postId), {
        likes: countAdjustment,
        likedBy: updatedLikedBy
      });
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `forumPosts/${postId}`);
    }
  };

  // Forum: Delete post (author / admins only)
  const handleDeleteForumPost = (postId: string) => {
    const post = forumPosts.find(p => p.id === postId);
    const label = post ? (post.content.length > 50 ? `${post.content.slice(0, 50)}...` : post.content) : 'Post';
    requestDeleteConfirm({
      title: 'Delete Bulletin Post',
      message: 'Are you sure you want to delete this bulletin notice? This will permanently remove it from the Chapter Bulletin notice board.',
      itemType: 'Bulletin Post',
      itemName: label,
      onConfirm: async () => {
        try {
          await deleteDoc(doc(db, 'forumPosts', postId));
        } catch (e) {
          handleFirestoreError(e, OperationType.DELETE, `forumPosts/${postId}`);
        }
      }
    });
  };

  // Members: Update current authenticated user profile
  const handleUpdateCurrentUser = async (updatedUser: User) => {
    setCurrentUser(updatedUser);
    localStorage.setItem('m_elc_session', JSON.stringify(updatedUser));
    try {
      await setDoc(doc(db, 'users', updatedUser.id), updatedUser, { merge: true });
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `users/${updatedUser.id}`);
    }
  };

  // Members: Admin updates a specific member details
  const handleUpdateMember = async (updatedMember: User) => {
    try {
      await setDoc(doc(db, 'users', updatedMember.id), updatedMember, { merge: true });
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `users/${updatedMember.id}`);
    }
    if (currentUser && currentUser.id === updatedMember.id) {
      setCurrentUser(updatedMember);
      localStorage.setItem('m_elc_session', JSON.stringify(updatedMember));
    }
  };

  // Members: Admin deletes/decommissions a member
  const handleDeleteMember = async (userId: string) => {
    try {
      await deleteDoc(doc(db, 'users', userId));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `users/${userId}`);
    }
    if (currentUser && currentUser.id === userId) {
      handleLogout();
    }
  };

  // Chats: Add real-time chapter message
  const handleAddChatMessage = async (content: string) => {
    if (!currentUser) return;
    const freshId = `chat-${Date.now()}`;
    const newMsg: ChatMessage = {
      id: freshId,
      senderName: currentUser.fullName,
      senderEmail: currentUser.email,
      senderRole: currentUser.role,
      content,
      timestamp: new Date().toISOString()
    };
    try {
      await setDoc(doc(db, 'chats', freshId), newMsg);
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `chats/${freshId}`);
    }
  };

  // Chats: Delete chat message (author / admins only)
  const handleDeleteChatMessage = (chatId: string) => {
    const chat = chatMessages.find(c => c.id === chatId);
    const label = chat ? (chat.content.length > 50 ? `${chat.content.slice(0, 50)}...` : chat.content) : 'ChatMessage';
    requestDeleteConfirm({
      title: 'Delete Chatroom Message',
      message: 'Are you sure you want to permanently delete this chat message? This action removes it for all channel participants.',
      itemType: 'Chat Message',
      itemName: label,
      onConfirm: async () => {
        try {
          await deleteDoc(doc(db, 'chats', chatId));
        } catch (e) {
          handleFirestoreError(e, OperationType.DELETE, `chats/${chatId}`);
        }
      }
    });
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-equity-cream flex flex-col justify-center items-center font-sans animate-fade-in" id="portal-loading-screen">
        <div className="text-center space-y-4 animate-pulse">
          <div className="relative mx-auto w-16 h-16 bg-equity-brown rounded-3xl flex items-center justify-center text-white border border-orange-500/10 shadow-lg">
            <Landmark className="w-8 h-8 text-equity-amber animate-spin" style={{ animationDuration: '3s' }} />
          </div>
          <div className="space-y-1">
            <h3 className="font-heading font-bold text-gray-800 text-sm tracking-wide">ELC Secure Gate</h3>
            <p className="text-xs text-gray-400 font-mono">Verifying EGF session auth...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="flex flex-col min-h-screen bg-equity-cream selection:bg-equity-amber selection:text-equity-dark font-sans" id="mmust-elc-gated-portal">
        {/* Upper informational micro-strip */}
        <div className="bg-equity-dark text-white text-[11px] py-2 px-4 flex justify-between items-center border-b border-orange-500/10 font-mono tracking-wider font-semibold">
          <div className="flex items-center space-x-1.5">
            <span className="flex h-1.5 w-1.5 rounded-full bg-equity-amber animate-pulse" />
            <span>MMUST Equity Leaders Chapter &bull; Masinde Muliro University</span>
          </div>
          <div className="hidden sm:flex items-center space-x-2.5">
            <span>Official Regional EGF Hub</span>
            <span>&bull;</span>
            <span>Kakamega, Kenya</span>
          </div>
        </div>

        {/* Dynamic Gated Authentication Flow */}
        <div className="flex-grow flex flex-col justify-center items-center py-10 px-4 max-w-4xl mx-auto w-full" id="portal-gated-gate">
          
          {/* Security explanation prompt */}
          <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-xl text-center max-w-lg mb-8 animate-fade-in relative overflow-hidden" id="restricted-notice-box">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-equity-brown to-equity-amber" />
            
            <div className="mx-auto w-14 h-14 bg-orange-50/50 rounded-2xl flex items-center justify-center text-equity-brown mb-4 shadow-inner">
              <Landmark className="w-7 h-7 text-[#5C1E1E]" />
            </div>
            
            <h2 className="font-heading font-extrabold text-[#231F20] text-xl sm:text-2xl tracking-tight">
              EGF Student Portal Secure Gate
            </h2>
            <p className="text-xs text-gray-500 mt-3 leading-relaxed">
              Welcome to the Masinde Muliro University Equity Leaders Chapter (ELC) platform. 
              To comply with EGF security regulations and protect scholar databases, active event schedules, and outreach photos, you must be logged in or registered first.
            </p>
            <div className="mt-4">
              <span className="inline-flex items-center px-4 py-1.5 rounded-full text-xs font-mono font-bold bg-[#FCFAF6] border border-orange-100 text-[#5C1E1E] shadow-xs animate-bounce" id="gated-bounce-span">
                🔐 Authorization Required to Browse
              </span>
            </div>
          </div>

          <div className="w-full max-w-md">
            {currentTab === 'register' ? (
              <RegistrationPage
                onSuccess={handleRegisterSuccess}
                onGoToLogin={() => setCurrentTab('login')}
              />
            ) : (
              <LoginPage
                onSuccess={handleLoginSuccess}
                onGoToRegister={() => setCurrentTab('register')}
              />
            )}
          </div>
        </div>

        {/* Simplified Footer for restricted screens */}
        <footer className="bg-equity-dark text-[11px] text-gray-400 text-center py-4 border-t border-orange-500/10 font-mono" id="gated-portal-footer">
          &copy; {new Date().getFullYear()} MMUST Equity Leaders Chapter. Sponsored by Equity Group Foundation. All rights reserved.
        </footer>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-equity-cream selection:bg-equity-amber selection:text-equity-dark" id="mmust-elc-application-root">
      
      {/* Floating Detailed Error Dispatch Console */}
      {globalError && (
        <div className="fixed bottom-6 right-6 z-50 max-w-sm sm:max-w-md w-full bg-white rounded-2xl shadow-2xl border-2 border-red-500 overflow-hidden animate-fade-in" id="global-firestore-error-banner">
          <div className="bg-gradient-to-r from-red-650 to-amber-950 px-4 py-3 text-white flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0 animate-bounce" />
              <span className="font-heading font-extrabold text-xs tracking-wider uppercase">Database Operation Alert</span>
            </div>
            <button
              onClick={() => setGlobalError(null)}
              className="text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-1 rounded-lg transition"
              title="Dismiss warning"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-4 space-y-3.5 text-xs">
            <div className="text-gray-750 font-sans text-xs bg-red-50/70 p-3 rounded-xl border border-red-100 font-medium leading-relaxed">
              {globalError.message}
            </div>
            
            <div className="grid grid-cols-2 gap-2 text-[10px] font-mono bg-gray-50 p-2.5 rounded-xl border border-gray-100">
              <div>
                <span className="text-gray-400 block mb-0.5">Attempted Action</span>
                <span className="text-red-700 font-extrabold uppercase">{globalError.operationType}</span>
              </div>
              <div>
                <span className="text-gray-400 block mb-0.5">Database Location</span>
                <span className="text-gray-700 break-all">{globalError.path}</span>
              </div>
              <div className="col-span-2 mt-1 pt-1.5 border-t border-gray-100">
                <span className="text-gray-400 block mb-0.5">Active Account Session</span>
                <span className="text-gray-700 font-bold break-all">{globalError.email}</span>
              </div>
            </div>

            <p className="text-[10px] text-gray-450 leading-relaxed font-semibold">
              Note: This detailed report displays the exact rules boundary reason for direct transparency instead of standard permissions warnings.
            </p>
          </div>
        </div>
      )}

      {/* Upper informational micro-strip */}
      <div className="bg-equity-dark text-white text-[11px] py-2 px-4 flex justify-between items-center border-b border-orange-500/10 font-mono tracking-wider font-semibold">
        <div className="flex items-center space-x-1.5">
          <span className="flex h-1.5 w-1.5 rounded-full bg-equity-amber animate-pulse" />
          <span>MMUST Equity Leaders Chapter &bull; Masinde Muliro University</span>
        </div>
        <div className="hidden sm:flex items-center space-x-2.5">
          <span>Official Regional EGF Hub</span>
          <span>&bull;</span>
          <span>Kakamega, Kenya</span>
        </div>
      </div>

      {/* Main Header navigation link components */}
      <Header
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        currentUser={currentUser}
        onLogout={handleLogout}
        onOpenPortal={() => setCurrentTab('login')}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
      />

      {/* Main Body Router */}
      <main className="flex-grow">
        
        {currentTab === 'home' && (
          <div className="animate-fade-in" id="landing-main-view">
            
            {/* 1. Hero banner area with metrics statistics */}
            <Hero
              onJoinUs={() => currentUser ? setCurrentTab('dashboard') : setCurrentTab('register')}
              onExploreEvents={() => {
                const element = document.getElementById('chapter-events-section');
                if (element) {
                  element.scrollIntoView({ behavior: 'smooth' });
                } else {
                  setCurrentTab('events');
                }
              }}
              isLoggedIn={currentUser !== null}
            />

            {/* Quick banner update for visitors */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-10">
              <div className="bg-[#231F20] text-white p-6 rounded-3xl border border-orange-400/20 shadow-xl flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex items-center space-x-3.5">
                  <div className="p-2 w-10 h-10 bg-gradient-to-br from-equity-brown to-amber-900 text-equity-amber rounded-xl flex items-center justify-center">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold tracking-wider font-mono uppercase text-equity-amber">Join Our Next Weekly Cohort Convocation</h4>
                    <p className="text-[11px] sm:text-xs text-gray-300 mt-0.5 leading-snug">
                      Every Wednesday, 5:00 PM at MMUST Main Catering Unit (MCU) Hall. Bring your Wings To Fly alumni log sheets.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setCurrentTab('events')}
                  className="bg-equity-brown hover:bg-amber-900 text-white font-bold text-xs py-2 px-4 rounded-xl flex items-center space-x-1.5 transition whitespace-nowrap border border-orange-200/20"
                >
                  <span>Upcoming Schedule</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* 2. Core About section (inclusive of Vision, Mission, Motto layout) */}
            <AboutSection />

            {/* 3. Event grid deck representation with RSVP logic */}
            <EventsSection
              events={getSortedEventsList(events)}
              currentUser={currentUser}
              onOpenPortal={() => setCurrentTab('login')}
              onToggleRSVP={handleToggleRSVP}
              onUpdateEvent={handleUpdateEvent}
            />

            {/* 4. Leadership committee showcases */}
            <LeadershipSection
              currentUser={currentUser}
              patron={patron}
              leaders={getSortedLeadersList(leaders)}
              onUpdatePatron={handleUpdatePatron}
              onOpenAllLeaders={() => setCurrentTab('all-leaders')}
            />

          </div>
        )}

        {currentTab === 'about' && (
          <div className="animate-fade-in py-6">
            <AboutSection />
          </div>
        )}

        {currentTab === 'events' && (
          <div className="animate-fade-in py-6">
            <EventsSection
              events={getSortedEventsList(events)}
              currentUser={currentUser}
              onOpenPortal={() => setCurrentTab('login')}
              onToggleRSVP={handleToggleRSVP}
              onUpdateEvent={handleUpdateEvent}
            />
          </div>
        )}

        {currentTab === 'leadership' && (
          <div className="animate-fade-in py-6">
            <LeadershipSection
              currentUser={currentUser}
              patron={patron}
              leaders={getSortedLeadersList(leaders)}
              onUpdatePatron={handleUpdatePatron}
              onOpenAllLeaders={() => setCurrentTab('all-leaders')}
            />
          </div>
        )}

        {currentTab === 'all-leaders' && (
          <div className="animate-fade-in">
            <AllLeadersPage
              currentUser={currentUser}
              leaders={getSortedLeadersList(leaders)}
              onAddLeader={handleAddLeader}
              onUpdateLeader={handleUpdateLeader}
              onDeleteLeader={handleDeleteLeader}
              onResetLeaders={handleResetLeaders}
              onBackToHome={() => setCurrentTab('home')}
              onRequestConfirm={requestDeleteConfirm}
            />
          </div>
        )}

        {currentTab === 'forum' && (
          <div className="max-w-4xl mx-auto py-12 px-4" id="standalone-bulletin-view">
            <div className="space-y-4 text-center max-w-xl mx-auto mb-10">
              <span className="text-xs font-mono bg-orange-50 text-equity-amber border border-orange-200 px-3 py-1 rounded-full font-bold uppercase">
                Scholars Notice Board
              </span>
              <h2 className="font-heading font-extrabold text-[#231F20] text-3xl">
                The Chapter Bulletin
              </h2>
              <p className="text-xs text-gray-500">
                A public network bulletin where MMUST ELC members exchange inspiring ideas, career guidance, and academic resource packets.
              </p>
            </div>

            {currentUser ? (
              <Dashboard
                currentUser={currentUser}
                events={getSortedEventsList(events)}
                forumPosts={forumPosts}
                members={members}
                chatMessages={chatMessages}
                onToggleRSVP={handleToggleRSVP}
                onAddEvent={handleAddNewEvent}
                onDeleteEvent={handleDeleteEvent}
                onAddForumPost={handleAddForumPost}
                onLikeForumPost={handleLikeForumPost}
                onDeleteForumPost={handleDeleteForumPost}
                onUpdateCurrentUser={handleUpdateCurrentUser}
                onUpdateMember={handleUpdateMember}
                onDeleteMember={handleDeleteMember}
                onAddChatMessage={handleAddChatMessage}
                onDeleteChatMessage={handleDeleteChatMessage}
                onRequestConfirm={requestDeleteConfirm}
              />
            ) : (
              <div className="bg-white rounded-3xl border border-gray-100 p-10 text-center space-y-6 shadow-md max-w-lg mx-auto">
                <div className="w-16 h-16 bg-orange-50 text-equity-amber rounded-full flex items-center justify-center mx-auto shadow-inner">
                  <Info className="w-8 h-8" />
                </div>
                <div className="space-y-2">
                  <h4 className="font-heading font-bold text-gray-800 text-lg">Scholar authentication required</h4>
                  <p className="text-xs text-gray-500 leading-relaxed max-w-sm mx-auto">
                    Please log into your registered ELC student portal to read or post notices on the live scholar board.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <button
                    onClick={() => setCurrentTab('login')}
                    className="bg-equity-brown text-white hover:bg-amber-900 font-bold text-xs py-3 px-6 rounded-xl transition"
                  >
                    Portal Login
                  </button>
                  <button
                    onClick={() => setCurrentTab('register')}
                    className="border border-[#5C1E1E] text-equity-brown hover:bg-orange-50/50 font-bold text-xs py-3 px-6 rounded-xl transition"
                  >
                    Register Roster Code
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {currentTab === 'constitution' && (
          <div className="bg-orange-50/5/10 animate-fade-in">
            <ConstitutionPage currentUser={currentUser} onRequestConfirm={requestDeleteConfirm} />
          </div>
        )}

        {currentTab === 'gallery' && (
          <div className="animate-fade-in">
            <GalleryPage
              currentUser={currentUser}
              galleryPhotos={galleryPhotos}
              onAddPhoto={handleAddGalleryPhoto}
              onDeletePhoto={handleDeleteGalleryPhoto}
            />
          </div>
        )}

        {currentTab === 'register' && (
          <div className="py-12 px-4">
            <RegistrationPage
              onSuccess={handleRegisterSuccess}
              onGoToLogin={() => setCurrentTab('login')}
            />
          </div>
        )}

        {currentTab === 'login' && (
          <div className="py-12 px-4">
            <LoginPage
              onSuccess={handleLoginSuccess}
              onGoToRegister={() => setCurrentTab('register')}
            />
          </div>
        )}

        {currentTab === 'dashboard' && currentUser && (
          <div className="bg-orange-50/5/10">
            <Dashboard
              currentUser={currentUser}
              events={getSortedEventsList(events)}
              forumPosts={forumPosts}
              members={members}
              chatMessages={chatMessages}
              onToggleRSVP={handleToggleRSVP}
              onAddEvent={handleAddNewEvent}
              onDeleteEvent={handleDeleteEvent}
              onAddForumPost={handleAddForumPost}
              onLikeForumPost={handleLikeForumPost}
              onDeleteForumPost={handleDeleteForumPost}
              onUpdateCurrentUser={handleUpdateCurrentUser}
              onUpdateMember={handleUpdateMember}
              onDeleteMember={handleDeleteMember}
              onAddChatMessage={handleAddChatMessage}
              onDeleteChatMessage={handleDeleteChatMessage}
              onRequestConfirm={requestDeleteConfirm}
            />
          </div>
        )}

      </main>

      {/* Chapter Master Footer component */}
      <Footer setCurrentTab={setCurrentTab} />

      {/* Universal Deletion modal confirmation dialog */}
      {deleteConfirm && (
        <ConfirmationModal
          isOpen={deleteConfirm.isOpen}
          title={deleteConfirm.title}
          message={deleteConfirm.message}
          itemType={deleteConfirm.itemType}
          itemName={deleteConfirm.itemName}
          onConfirm={deleteConfirm.onConfirm}
          onCancel={() => setDeleteConfirm(null)}
        />
      )}

    </div>
  );
}
