import { useState, useEffect } from 'react';
import { User, ChapterEvent, ChapterForumPost, ChapterStats, ChapterLeader, ChapterPatron, GalleryPhoto } from '../types';

// Default Chapter Events
export const INITIAL_EVENTS: ChapterEvent[] = [
  {
    id: 'ev-past-1',
    title: 'MMUST ELC General Orientation & Induction 2026',
    date: '2026-05-10T10:00:00',
    venue: 'MMUST Science Park Auditorium',
    category: 'Leadership',
    description: 'The inaugural bonding session and introduction to Equity Group Foundation values for all newly registered MMUST EGF scholars.',
    attendeesCount: 75,
    registeredEmails: ['collins@elc.com', 'amina@elc.com', 'everlyneatienov@gmail.com'],
    registrationFee: 'Free',
    isPassed: true,
    feedbackLink: 'https://forms.gle/mmustElcInductionFeedback'
  },
  {
    id: 'ev-1',
    title: 'Financial Literacy & Social Entrepreneurship Workshop',
    date: '2026-06-15T10:00:00',
    venue: 'MMUST Main Catering Unit (MCU) Hall',
    category: 'Mentorship',
    description: 'A core Equity Leaders Program mentorship seminar co-facilitated by Equity Bank Kenya branch directors. Focuses on wealth development, modern financial intelligence, and social entrepreneurship models.',
    attendeesCount: 42,
    registeredEmails: ['everlyneatienov@gmail.com', 'collins@elc.com'],
    registrationFee: 'KES 200',
    isPassed: false,
    feedbackLink: ''
  },
  {
    id: 'ev-2',
    title: 'Kakamega Forest Climate Action & Tree Planting Drive',
    date: '2026-07-02T08:00:00',
    venue: 'Kakamega Forest Reserve / Shinyalu Gate',
    category: 'Community Service',
    description: 'An environmental conservation outreach in partnership with the Kenya Forest Service. ELC scholars and volunteers will plant 2,500 indigenous seedlings to mitigate local climate changes.',
    attendeesCount: 56,
    registeredEmails: ['everlyneatienov@gmail.com', 'amina@elc.com'],
    registrationFee: 'Free',
    isPassed: false,
    feedbackLink: ''
  },
  {
    id: 'ev-3',
    title: 'Academic Excellence & Peer Mentorship Summit',
    date: '2026-08-20T14:00:00',
    venue: 'MMUST Science Park Auditorium',
    category: 'Academics',
    description: 'Guidance session matching junior scholars with senior tutors. Focuses on research project strategies, accessing global postgraduate scholarships, and maintaining academic excellence.',
    attendeesCount: 88,
    registeredEmails: ['amina@elc.com', 'victor@elc.com'],
    registrationFee: 'Free',
    isPassed: false,
    feedbackLink: ""
  },
  {
    id: 'ev-4',
    title: 'Annual Toastmasters & Executive Leadership Congress',
    date: '2026-09-10T09:30:00',
    venue: 'Masinde Muliro University SPD Hall',
    category: 'Leadership',
    description: 'Refining public speaking skills, career communication structures, and resume curation. Aligns with the Equity Group Foundation pillar of nourishing ethical community change agents.',
    attendeesCount: 61,
    registeredEmails: ['collins@elc.com', 'victor@elc.com'],
    registrationFee: 'KES 100',
    isPassed: false,
    feedbackLink: ''
  },
];

// Initial Chapter Leaders
export const CHAPTER_LEADERS: ChapterLeader[] = [
  {
    id: 'lead-1',
    name: 'Collins Cheruiyot',
    role: 'Chapter President',
    course: 'BSc. Civil Engineering',
    year: 'Year 4',
    scholarCode: 'EGF-8762',
    imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300',
    quote: 'Leadership is building a ladder of opportunities for others to climb. Let us uplift MMUST and Kakamega.'
  },
  {
    id: 'lead-2',
    name: 'Amina Hassan',
    role: 'Chapter Vice President',
    course: 'BSc. Renewable Energy',
    year: 'Year 3',
    scholarCode: 'EGF-9214',
    imageUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300',
    quote: 'Sustainable change begins with collaborative efforts. In ELC, we empower brilliant minds to transform lives.'
  },
  {
    id: 'lead-3',
    name: 'Victor Mwangi',
    role: 'Academic Committee Director',
    course: 'BSc. Computer Science',
    year: 'Year 4',
    scholarCode: 'EGF-8120',
    imageUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=300',
    quote: 'Intellectual rigor and sharing insights is our key service. Academic excellence guarantees durable impact.'
  },
  {
    id: 'lead-4',
    name: 'Beatrice Atieno',
    role: 'Community Outreach Director',
    course: 'Bachelor of Medicine & Surgery',
    year: 'Year 5',
    scholarCode: 'EGF-7208',
    imageUrl: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&q=80&w=300',
    quote: 'Healing and supporting our surrounding Kakamega community is the highest virtue of an Equity Scholar.'
  },
  {
    id: 'lead-5',
    name: 'Douglas Ombongi',
    role: 'Treasurer & Logistics',
    course: 'Bachelor of Commerce',
    year: 'Year 3',
    scholarCode: 'EGF-9501',
    imageUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=300',
    quote: 'Ensuring accountability and planning meticulous projects keeps our chapter soaring higher.'
  }
];

// Initial Forum Posts
export const INITIAL_FORUM_POSTS: ChapterForumPost[] = [
  {
    id: 'post-1',
    userFullName: 'Collins Cheruiyot',
    userEmail: 'collins@elc.com',
    role: 'admin',
    content: 'Special thanks to everyone who participated in the Annual General Assembly last month. Let us maintain high discipline and represent the brand of Equity with dignity across MMUST campus!',
    timestamp: '2026-05-28T09:00:00',
    likes: 8,
    likedBy: ['amina@elc.com', 'victor@elc.com'],
  },
  {
    id: 'post-2',
    userFullName: 'Amina Hassan',
    userEmail: 'amina@elc.com',
    role: 'admin',
    content: 'Scholars, remember that applications for the Equity Career Mentorship Initiative (ECMI) are closing on June 8th. Check your portals and verify that your resumes are updated!',
    timestamp: '2026-05-29T11:30:00',
    likes: 12,
    likedBy: ['collins@elc.com', 'everlyneatienov@gmail.com'],
  },
  {
    id: 'post-3',
    userFullName: 'Victor Mwangi',
    userEmail: 'victor@elc.com',
    role: 'admin',
    content: 'If you need academic peer support in quantitative units or engineering modules, feel free to reach out. We are planning a physical study sprint next Tuesday.',
    timestamp: '2026-05-29T15:20:00',
    likes: 5,
    likedBy: ['amina@elc.com'],
  }
];

// Admin Register Guard Code
export const ADMIN_SECRET_CODE = 'MMUST_ELC_ADMIN_2026';

// Storage Key Constants
const STORAGE_USERS_KEY = 'm_elc_users';
const STORAGE_EVENTS_KEY = 'm_elc_events';
const STORAGE_FORUM_KEY = 'm_elc_forum';
const STORAGE_SESSION_KEY = 'm_elc_session';

// Getter Helpers with defaults setup
export const getStoredUsers = (): User[] => {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(STORAGE_USERS_KEY);
  if (!stored) {
    // Scaffold initial accounts for demonstration
    const list: User[] = [
      {
        id: 'u-1',
        fullName: 'Collins Cheruiyot',
        email: 'collins@elc.com',
        phoneNumber: '+254712345678',
        scholarCode: 'EGF-8762',
        yearOfStudy: 'Year 4',
        course: 'BSc. Civil Engineering',
        role: 'admin',
        registrationDate: '2025-02-10',
      },
      {
        id: 'u-2',
        fullName: 'Amina Hassan',
        email: 'amina@elc.com',
        phoneNumber: '+254722222222',
        scholarCode: 'EGF-9214',
        yearOfStudy: 'Year 3',
        course: 'BSc. Renewable Energy',
        role: 'admin',
        registrationDate: '2025-05-12',
      },
      {
        id: 'u-3',
        fullName: 'Everlyne Atieno',
        email: 'everlyneatienov@gmail.com',
        phoneNumber: '+254799001122',
        scholarCode: 'EGF-7023',
        yearOfStudy: 'Year 4',
        course: 'BSc. Computer Science',
        role: 'member',
        registrationDate: '2026-01-15',
      },
    ];
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(list));
    // Seed initial passwords internally for simulating login
    // Since this is client-side, we store user record logins.
    // In our login helper, we allow logins. For mock accounts, any password "elc123" works, 
    // or we store explicit passwords in a separate helper. Let's make it elc123 for default, 
    // and remember actual registered passwords in localstorage with a mapping if needed. This is super flexible!
    return list;
  }
  return JSON.parse(stored);
};

export const getStoredEvents = (): ChapterEvent[] => {
  if (typeof window === 'undefined') return INITIAL_EVENTS;
  const stored = localStorage.getItem(STORAGE_EVENTS_KEY);
  if (!stored) {
    localStorage.setItem(STORAGE_EVENTS_KEY, JSON.stringify(INITIAL_EVENTS));
    return INITIAL_EVENTS;
  }
  return JSON.parse(stored);
};

export const getStoredForum = (): ChapterForumPost[] => {
  if (typeof window === 'undefined') return INITIAL_FORUM_POSTS;
  const stored = localStorage.getItem(STORAGE_FORUM_KEY);
  if (!stored) {
    localStorage.setItem(STORAGE_FORUM_KEY, JSON.stringify(INITIAL_FORUM_POSTS));
    return INITIAL_FORUM_POSTS;
  }
  return JSON.parse(stored);
};

export const getActiveSession = (): User | null => {
  if (typeof window === 'undefined') return null;
  const stored = localStorage.getItem(STORAGE_SESSION_KEY);
  if (!stored) return null;
  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
};

export const getStoredLeaders = (): ChapterLeader[] => {
  if (typeof window === 'undefined') return CHAPTER_LEADERS;
  const stored = localStorage.getItem('m_elc_leaders');
  if (!stored) {
    localStorage.setItem('m_elc_leaders', JSON.stringify(CHAPTER_LEADERS));
    return CHAPTER_LEADERS;
  }
  return JSON.parse(stored);
};

export const INITIAL_PATRON: ChapterPatron = {
  name: 'Dr. Beatrice Wangila',
  title: 'Dean of Students',
  description: "MMUST Equity Leaders Chapter runs in complete integration with Masinde Muliro University's administration. Dr. Wangila supports academic registration approvals, project validation, and campus coordination for all EGF events.",
  imageUrl: ''
};

export const getStoredPatron = (): ChapterPatron => {
  if (typeof window === 'undefined') return INITIAL_PATRON;
  const stored = localStorage.getItem('m_elc_patron');
  if (!stored) {
    localStorage.setItem('m_elc_patron', JSON.stringify(INITIAL_PATRON));
    return INITIAL_PATRON;
  }
  return JSON.parse(stored);
};

export const INITIAL_GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'gal-1',
    url: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=600',
    caption: 'MMUST scholars planting indigenous trees at Kakamega Forest Climate Drive.',
    date: '2026-05-12',
    uploadedBy: 'Amina Hassan',
    eventName: 'Kakamega Forest Climate Action'
  },
  {
    id: 'gal-2',
    url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=600',
    caption: 'Interactive peer-to-peer mentoring and academic discussion workshop.',
    date: '2026-04-18',
    uploadedBy: 'Victor Mwangi',
    eventName: 'Academic Peer Mentorship Summit'
  },
  {
    id: 'gal-3',
    url: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&q=80&w=600',
    caption: 'Toastmasters panel speech delivery on communicative leadership structures.',
    date: '2026-05-02',
    uploadedBy: 'Collins Cheruiyot',
    eventName: 'Executive Leadership Congress'
  }
];

export const getStoredGallery = (): GalleryPhoto[] => {
  if (typeof window === 'undefined') return INITIAL_GALLERY_PHOTOS;
  const stored = localStorage.getItem('m_elc_gallery');
  if (!stored) {
    localStorage.setItem('m_elc_gallery', JSON.stringify(INITIAL_GALLERY_PHOTOS));
    return INITIAL_GALLERY_PHOTOS;
  }
  try {
    return JSON.parse(stored);
  } catch {
    return INITIAL_GALLERY_PHOTOS;
  }
};

