export interface User {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  scholarCode: string;
  yearOfStudy: string;
  course: string;
  role: 'member' | 'admin';
  registrationDate: string;
  profileImageUrl?: string;
}

export interface ChapterEvent {
  id: string;
  title: string;
  date: string;
  venue: string;
  category: 'Academics' | 'Mentorship' | 'Community Service' | 'Leadership' | 'Social';
  description: string;
  attendeesCount: number;
  registeredEmails: string[]; // Lists of emails that RSVP'd
  isCustom?: boolean; // True if created by an admin
  registrationFee: string; // Attached registration fee
  feedbackLink?: string; // Optional surveys loop
  isPassed?: boolean; // Force or computed passed status
}

export interface ChapterForumPost {
  id: string;
  userFullName: string;
  userEmail: string;
  role: 'member' | 'admin';
  content: string;
  timestamp: string;
  likes: number;
  likedBy: string[]; // List of user emails who liked the post
}

export interface ChapterStats {
  totalScholars: number;
  completedOutreachHours: number;
  upcomingEventsCount: number;
  mentorshipCycles: number;
}

export interface ChapterLeader {
  id: string;
  name: string;
  role: string;
  course: string;
  year: string;
  scholarCode: string;
  imageUrl: string;
  quote: string;
}

export interface ChapterPatron {
  name: string;
  title: string;
  description: string;
  imageUrl?: string;
}

export interface GalleryPhoto {
  id: string;
  url: string;
  caption: string;
  date: string;
  uploadedBy: string;
  eventName?: string;
}

export interface EventReminder {
  eventId: string;
  userEmail: string;
  reminderType: 'email' | 'notification' | 'both';
  leadTime: '15min' | '1hour' | '24hours' | '2days';
  customNote?: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  senderName: string;
  senderEmail: string;
  senderRole: 'member' | 'admin';
  content: string;
  timestamp: string;
}

export interface DeleteConfirmRequest {
  title: string;
  message: string;
  itemType: string;
  itemName?: string;
  onConfirm: () => void;
}

