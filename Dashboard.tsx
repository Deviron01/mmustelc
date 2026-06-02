import React, { useState, useMemo } from 'react';
import * as XLSX from 'xlsx';
import { 
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell
} from 'recharts';
import { User, ChapterEvent, ChapterForumPost, EventReminder, ChatMessage, DeleteConfirmRequest } from '../types';
import { 
  Award, Calendar, MapPin, CheckCircle, Clock, XCircle, Send, Globe, MessageSquare,
  ShieldCheck, Sparkles, PlusCircle, Search, Users, Trash2, Heart, GraduationCap, Phone, Mail,
  Edit, Save, UserCircle, FileSpreadsheet, Key, Check, Bell, BellRing
} from 'lucide-react';
import EventCountdown from './EventCountdown';

interface DashboardProps {
  currentUser: User;
  events: ChapterEvent[];
  forumPosts: ChapterForumPost[];
  members: User[];
  chatMessages: ChatMessage[];
  onToggleRSVP: (eventId: string) => void;
  onAddEvent: (event: Omit<ChapterEvent, 'id' | 'attendeesCount' | 'registeredEmails'>) => void;
  onDeleteEvent: (eventId: string) => void;
  onAddForumPost: (content: string) => void;
  onLikeForumPost: (postId: string) => void;
  onDeleteForumPost: (postId: string) => void;
  onUpdateCurrentUser: (user: User) => void;
  onUpdateMember: (user: User) => void;
  onDeleteMember: (userId: string) => void;
  onAddChatMessage: (content: string) => void;
  onDeleteChatMessage: (chatId: string) => void;
  onRequestConfirm?: (req: DeleteConfirmRequest) => void;
}

export default function Dashboard({
  currentUser,
  events,
  forumPosts,
  members,
  chatMessages,
  onToggleRSVP,
  onAddEvent,
  onDeleteEvent,
  onAddForumPost,
  onLikeForumPost,
  onDeleteForumPost,
  onUpdateCurrentUser,
  onUpdateMember,
  onDeleteMember,
  onAddChatMessage,
  onDeleteChatMessage,
  onRequestConfirm
}: DashboardProps) {
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'events' | 'bulletin' | 'chat' | 'admin'>('overview');

  const COLOR_ALT_COLORS = ['#5C1E1E', '#E29E25', '#A16207', '#CA8A04', '#D97706'];

  // Calculate Year of study breakdown for Recharts
  const yearBreakdownData = useMemo(() => {
    const counts: { [key: string]: number } = {
      'Year 1': 0,
      'Year 2': 0,
      'Year 3': 0,
      'Year 4': 0,
      'Year 5/Alumni': 0
    };
    
    // Group them and count
    members.forEach(m => {
      const yr = m.yearOfStudy || 'Year 1';
      if (counts[yr] !== undefined) {
        counts[yr]++;
      } else {
        counts[yr] = (counts[yr] || 0) + 1;
      }
    });

    // Convert to recharts array form
    return Object.keys(counts).map(key => ({
      name: key,
      value: counts[key],
    })).sort((a, b) => {
      const getNum = (s: string) => {
        const matches = s.match(/\d+/);
        return matches ? parseInt(matches[0], 10) : 999;
      };
      return getNum(a.name) - getNum(b.name);
    });
  }, [members]);

  // Member profile editing states
  const [isEditingSelf, setIsEditingSelf] = useState(false);
  const [selfFullName, setSelfFullName] = useState(currentUser.fullName);
  const [selfPhoneNumber, setSelfPhoneNumber] = useState(currentUser.phoneNumber);
  const [selfCourse, setSelfCourse] = useState(currentUser.course);
  const [selfYearOfStudy, setSelfYearOfStudy] = useState(currentUser.yearOfStudy);
  const [selfScholarCode, setSelfScholarCode] = useState(currentUser.scholarCode);
  const [profileSuccessMsg, setProfileSuccessMsg] = useState<string | null>(null);

  // Admin edits member states
  const [editingMember, setEditingMember] = useState<User | null>(null);
  const [memberEditFullName, setMemberEditFullName] = useState('');
  const [memberEditPhoneNumber, setMemberEditPhoneNumber] = useState('');
  const [memberEditCourse, setMemberEditCourse] = useState('');
  const [memberEditYearOfStudy, setMemberEditYearOfStudy] = useState('');
  const [memberEditScholarCode, setMemberEditScholarCode] = useState('');
  const [memberEditRole, setMemberEditRole] = useState<'member' | 'admin'>('member');
  const [adminMemberSuccessMsg, setAdminMemberSuccessMsg] = useState<string | null>(null);

  // Admin New Event states
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventDate, setNewEventDate] = useState('');
  const [newEventVenue, setNewEventVenue] = useState('');
  const [newEventCategory, setNewEventCategory] = useState<'Academics' | 'Mentorship' | 'Community Service' | 'Leadership' | 'Social'>('Mentorship');
  const [newEventDescription, setNewEventDescription] = useState('');
  const [newEventRegistrationFee, setNewEventRegistrationFee] = useState('Free');
  const [eventSuccessMsg, setEventSuccessMsg] = useState<string | null>(null);

  // Admin Directory search
  const [directorySearch, setDirectorySearch] = useState('');
  
  // Forum new post state
  const [newPostContent, setNewPostContent] = useState('');

  // Custom RSVP Event Reminder states
  const [reminders, setReminders] = useState<EventReminder[]>(() => {
    if (typeof window === 'undefined') return [];
    const stored = localStorage.getItem('m_elc_reminders');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        // ignore
      }
    }
    return [];
  });

  const [editingReminderEventId, setEditingReminderEventId] = useState<string | null>(null);
  const [reminderType, setReminderType] = useState<'email' | 'notification' | 'both'>('email');
  const [reminderLeadTime, setReminderLeadTime] = useState<'15min' | '1hour' | '24hours' | '2days'>('24hours');
  const [reminderCustomNote, setReminderCustomNote] = useState<string>('');
  const [reminderSuccessMsg, setReminderSuccessMsg] = useState<string | null>(null);

  const handleOpenReminderEditor = (ev: ChapterEvent) => {
    const existing = reminders.find(r => r.eventId === ev.id && r.userEmail === currentUser.email);
    if (existing) {
      setReminderType(existing.reminderType);
      setReminderLeadTime(existing.leadTime);
      setReminderCustomNote(existing.customNote || '');
    } else {
      setReminderType('email');
      setReminderLeadTime('24hours');
      setReminderCustomNote('');
    }
    setEditingReminderEventId(ev.id);
  };

  const handleSaveReminder = (eventId: string) => {
    const freshReminder: EventReminder = {
      eventId,
      userEmail: currentUser.email,
      reminderType,
      leadTime: reminderLeadTime,
      customNote: reminderCustomNote.trim() || undefined,
      createdAt: new Date().toISOString()
    };

    const remaining = reminders.filter(r => !(r.eventId === eventId && r.userEmail === currentUser.email));
    const updated = [...remaining, freshReminder];
    
    setReminders(updated);
    localStorage.setItem('m_elc_reminders', JSON.stringify(updated));
    setEditingReminderEventId(null);

    const eventTitle = events.find(e => e.id === eventId)?.title || 'Program';
    
    // Simulate real browser notification permission/dispatch safely inside the frame sandbox
    if (reminderType === 'notification' || reminderType === 'both') {
      try {
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification(`ELC Reminder: ${eventTitle}`, {
            body: `You scheduled a reminder for ${eventTitle}. Note: ${reminderCustomNote || 'Prepare EGF notebook.'}`
          });
        }
      } catch (err) {
        // Ignore iframe policy block issues
      }
    }

    setReminderSuccessMsg(`Reminder scheduled successfully: EGF platform will alert you ${
      reminderLeadTime === '15min' ? '15 minutes' : reminderLeadTime === '1hour' ? '1 hour' : reminderLeadTime === '24hours' ? '24 hours' : '2 days'
    } before "${eventTitle}" via ${
      reminderType === 'email' ? 'Email Digest Alert' : reminderType === 'notification' ? 'Web Notification' : 'Email & Web Alerts'
    }!`);
    
    setTimeout(() => {
      setReminderSuccessMsg(null);
    }, 6000);
  };

  const handleDeleteReminder = (eventId: string) => {
    const updated = reminders.filter(r => !(r.eventId === eventId && r.userEmail === currentUser.email));
    setReminders(updated);
    localStorage.setItem('m_elc_reminders', JSON.stringify(updated));
    setEditingReminderEventId(null);

    setReminderSuccessMsg('Your scheduled reminder was successfully cleared.');
    setTimeout(() => {
      setReminderSuccessMsg(null);
    }, 3000);
  };

  const getEventReminder = (eventId: string) => {
    return reminders.find(r => r.eventId === eventId && r.userEmail === currentUser.email);
  };

  const handleToggleRSVPWithReminders = (eventId: string) => {
    const ev = events.find(e => e.id === eventId);
    if (ev && ev.registeredEmails.includes(currentUser.email)) {
      // User is canceling, clean up reminder
      const updated = reminders.filter(r => !(r.eventId === eventId && r.userEmail === currentUser.email));
      setReminders(updated);
      localStorage.setItem('m_elc_reminders', JSON.stringify(updated));
    }
    onToggleRSVP(eventId);
  };

  // Use members list received from props
  const registeredDirectory = members;

  const handleCreateEventSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle.trim() || !newEventDate || !newEventVenue.trim() || !newEventDescription.trim()) {
      return;
    }

    onAddEvent({
      title: newEventTitle.trim(),
      date: newEventDate,
      venue: newEventVenue.trim(),
      category: newEventCategory,
      description: newEventDescription.trim(),
      registrationFee: newEventRegistrationFee.trim() || 'Free'
    });

    setEventSuccessMsg('New Chapter Event added successfully!');
    
    // Clear state
    setNewEventTitle('');
    setNewEventDate('');
    setNewEventVenue('');
    setNewEventDescription('');
    setNewEventRegistrationFee('Free');

    setTimeout(() => {
      setEventSuccessMsg(null);
    }, 3000);
  };

  const handleForumSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;
    onAddForumPost(newPostContent.trim());
    setNewPostContent('');
  };

  // Save current user edited profile credentials
  const handleSaveSelfProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selfFullName.trim()) return;

    const updated: User = {
      ...currentUser,
      fullName: selfFullName.trim(),
      phoneNumber: selfPhoneNumber.trim(),
      course: selfCourse.trim(),
      yearOfStudy: selfYearOfStudy,
      scholarCode: selfScholarCode.trim()
    };

    onUpdateCurrentUser(updated);
    setIsEditingSelf(false);
    setProfileSuccessMsg('Your active credentials have been updated successfully!');
    setTimeout(() => setProfileSuccessMsg(null), 3000);
  };

  // Open admin edit panel for selected scholar
  const handleStartEditingMember = (member: User) => {
    setEditingMember(member);
    setMemberEditFullName(member.fullName);
    setMemberEditPhoneNumber(member.phoneNumber);
    setMemberEditCourse(member.course);
    setMemberEditYearOfStudy(member.yearOfStudy);
    setMemberEditScholarCode(member.scholarCode);
    setMemberEditRole(member.role);
    setAdminMemberSuccessMsg(null);
  };

  // Save member edits by administrator
  const handleSaveMemberEditByAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember || !memberEditFullName.trim()) return;

    const updated: User = {
      ...editingMember,
      fullName: memberEditFullName.trim(),
      phoneNumber: memberEditPhoneNumber.trim(),
      course: memberEditCourse.trim(),
      yearOfStudy: memberEditYearOfStudy,
      scholarCode: memberEditScholarCode.trim(),
      role: memberEditRole
    };

    onUpdateMember(updated);
    setEditingMember(null);
    setAdminMemberSuccessMsg(`Full details updated for EGF Scholar: ${updated.fullName}!`);
    setTimeout(() => setAdminMemberSuccessMsg(null), 3000);
  };

  // Delete/Decommission searcher profile by administrator
  const handleDeleteMemberByAdmin = (userId: string, userName: string) => {
    if (onRequestConfirm) {
      onRequestConfirm({
        title: 'Decommission EGF Scholar',
        message: `Are you absolutely sure you want to permanently delete and decommission EGF scholar "${userName}" from the active ELC roster? This action cannot be undone and will revoke their portal access immediately.`,
        itemType: 'Scholar Member',
        itemName: userName,
        onConfirm: () => {
          onDeleteMember(userId);
          setAdminMemberSuccessMsg(`EGF scholar "${userName}" was successfully purged from system directory.`);
          setTimeout(() => setAdminMemberSuccessMsg(null), 3550);
        }
      });
    } else {
      if (window.confirm(`Are you sure you want to permanently delete and decommission EGF scholar "${userName}" from the active ELC roster? This action is irreversible.`)) {
        onDeleteMember(userId);
        setAdminMemberSuccessMsg(`EGF scholar "${userName}" was successfully purged from system directory.`);
        setTimeout(() => setAdminMemberSuccessMsg(null), 3550);
      }
    }
  };

  // Export roster database to real XLSX Excel spread sheet
  const handleExportDirectoryToExcel = () => {
    const tableData = members.map((user, idx) => ({
      'S/N': idx + 1,
      'Full Name': user.fullName,
      'EGF Scholar Code': user.scholarCode,
      'Email Address': user.email,
      'Mobile Phone': user.phoneNumber,
      'Year of Study': user.yearOfStudy,
      'Academic Major / Course': user.course,
      'System Role': user.role === 'admin' ? 'Executive Admin' : 'Scholar Member',
      'Registration Status Date': user.registrationDate
    }));

    // Create Worksheet
    const worksheet = XLSX.utils.json_to_sheet(tableData);
    
    // Style column widths for beauty out-of-the-box
    const wscols = [
      { wch: 6 },  // S/N
      { wch: 24 }, // Name
      { wch: 18 }, // Code
      { wch: 28 }, // Email
      { wch: 18 }, // Phone
      { wch: 14 }, // Year
      { wch: 32 }, // Course
      { wch: 16 }, // Role
      { wch: 24 }  // Date
    ];
    worksheet['!cols'] = wscols;

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'MMUST ELC Directory');
    
    // Output File using SheetJS WriteFile
    XLSX.writeFile(workbook, `MMUST_Equity_Leaders_Chapter_Roster_${new Date().getFullYear()}.xlsx`);
  };

  // Helper date conversions
  const formatEventDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      const options: Intl.DateTimeFormatOptions = { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric',
        hour: '2-digit', 
        minute: '2-digit' 
      };
      return date.toLocaleDateString('en-US', options);
    } catch {
      return dateStr;
    }
  };

  const getYearNumber = (yearStr: string): number => {
    if (!yearStr) return 999;
    const matches = yearStr.match(/\d+/);
    if (matches) {
      return parseInt(matches[0], 10);
    }
    return 999;
  };

  // Filter dynamic directory list based of search, sorted by year of study ascending
  const filteredScholars = [...registeredDirectory]
    .filter(u => 
      u.fullName.toLowerCase().includes(directorySearch.toLowerCase()) ||
      u.scholarCode.toLowerCase().includes(directorySearch.toLowerCase()) ||
      u.course.toLowerCase().includes(directorySearch.toLowerCase())
    )
    .sort((a, b) => {
      const yearA = getYearNumber(a.yearOfStudy);
      const yearB = getYearNumber(b.yearOfStudy);
      return yearA - yearB;
    });

  return (
    <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" id="dashboard-main-container">
      
      {/* Header Profile welcoming panel */}
      <div className="bg-gradient-to-r from-equity-brown via-amber-950 to-[#231F20] rounded-3xl p-6 sm:p-10 text-white shadow-xl mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-3">
          <div className="inline-flex items-center space-x-2 bg-white/10 px-3 py-1 rounded-full text-xs font-semibold text-equity-amber border border-white/5">
            <ShieldCheck className="w-4 h-4 text-equity-amber" />
            <span>Active Scholar Session</span>
          </div>

          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl tracking-tight leading-none text-white">
            Welcome back, <span className="text-equity-amber">{currentUser.fullName}</span>
          </h1>
          
          <p className="text-xs text-gray-300 font-sans max-w-xl">
            You are logged in as an <strong>{currentUser.role.toUpperCase()}</strong>. Keep track of academic milestones, register RSVPs for local Western Kenya initiatives, and post forum updates.
          </p>
        </div>

        {/* Info pill stats */}
        <div className="bg-white/5 p-4 rounded-2xl border border-white/10 text-xs font-mono space-y-2 w-full md:w-auto min-w-[200px]">
          <div className="flex justify-between border-b border-white/5 pb-1">
            <span className="text-gray-400">Scholar Code:</span>
            <span className="font-bold text-white uppercase">{currentUser.scholarCode}</span>
          </div>
          <div className="flex justify-between border-b border-white/5 pb-1">
            <span className="text-gray-400">Study Level:</span>
            <span className="font-bold text-equity-amber">{currentUser.yearOfStudy}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Course Roster:</span>
            <span className="font-bold text-white max-w-[120px] truncate" title={currentUser.course}>
              {currentUser.course}
            </span>
          </div>
        </div>
      </div>

      {/* Internal Navigation Subtabs */}
      <div className="flex border-b border-orange-100 mb-8 overflow-x-auto gap-1">
        <button
          onClick={() => setActiveSubTab('overview')}
          className={`pb-4 px-4 text-xs sm:text-sm font-bold border-b-2 whitespace-nowrap transition-colors ${
            activeSubTab === 'overview'
              ? 'border-equity-brown text-[#5C1E1E]'
              : 'border-transparent text-gray-500 hover:text-equity-brown'
          }`}
        >
          My Overview
        </button>

        <button
          onClick={() => setActiveSubTab('events')}
          className={`pb-4 px-4 text-xs sm:text-sm font-bold border-b-2 whitespace-nowrap transition-colors flex items-center space-x-1.5 ${
            activeSubTab === 'events'
              ? 'border-equity-brown text-[#5C1E1E]'
              : 'border-transparent text-gray-500 hover:text-equity-brown'
          }`}
        >
          <span>Activities Roster</span>
          <span className="bg-orange-100 text-equity-brown font-mono font-bold text-[10px] px-1.5 py-0.5 rounded-full">
            {events.length}
          </span>
        </button>

        <button
          onClick={() => setActiveSubTab('bulletin')}
          className={`pb-4 px-4 text-xs sm:text-sm font-bold border-b-2 whitespace-nowrap transition-colors flex items-center space-x-1.5 ${
            activeSubTab === 'bulletin'
              ? 'border-equity-brown text-[#5C1E1E]'
              : 'border-transparent text-gray-500 hover:text-equity-brown'
          }`}
        >
          <span>Scholars Bulletin</span>
          <span className="bg-amber-100 text-amber-800 font-mono font-bold text-[10px] px-1.5 py-0.5 rounded-full">
            {forumPosts.length}
          </span>
        </button>

        <button
          onClick={() => setActiveSubTab('chat')}
          className={`pb-4 px-4 text-xs sm:text-sm font-bold border-b-2 whitespace-nowrap transition-colors flex items-center space-x-1.5 ${
            activeSubTab === 'chat'
              ? 'border-equity-brown text-[#5C1E1E]'
              : 'border-transparent text-gray-500 hover:text-equity-brown'
          }`}
        >
          <span>Chapter Chat Room</span>
          <span className="bg-orange-100 text-equity-brown font-mono font-bold text-[10px] px-1.5 py-0.5 rounded-full">
            {chatMessages.length}
          </span>
        </button>

        {currentUser.role === 'admin' && (
          <button
            onClick={() => setActiveSubTab('admin')}
            className={`pb-4 px-4 text-xs sm:text-sm font-bold border-b-2 whitespace-nowrap transition-colors text-red-700 flex items-center space-x-1.5 ${
              activeSubTab === 'admin'
                ? 'border-red-700 font-extrabold'
                : 'border-transparent hover:text-red-750'
            }`}
          >
            <span>&bull; Admin Console</span>
          </button>
        )}
      </div>

      {/* Subtab Contents panels */}
      <div id="dashboard-functional-panels">
        
        {reminderSuccessMsg && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-250 text-emerald-800 rounded-3xl text-xs flex items-center justify-between shadow-xs animate-fade-in font-sans">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-[#1b704c] flex-shrink-0 animate-pulse" />
              <span className="font-medium">{reminderSuccessMsg}</span>
            </div>
            <button 
              type="button"
              onClick={() => setReminderSuccessMsg(null)}
              className="text-gray-400 hover:text-gray-650 font-extrabold text-xs px-2 py-1 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}
        
        {/* SECTION 1: OVERVIEW */}
        {activeSubTab === 'overview' && (
          <div className="space-y-8 animate-fade-in" id="dashboard-overview-tab">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Member stats card */}
              <div className="bg-white border border-orange-50 rounded-2xl p-6 shadow-xs flex items-start space-x-4">
                <div className="p-3 rounded-xl bg-orange-50 text-equity-amber">
                  <Calendar className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xs text-gray-450 uppercase font-mono tracking-wider font-bold">Upcoming Subscribed Activities</h3>
                  <p className="text-2xl font-extrabold text-gray-800 mt-1 font-heading">
                    {events.filter(e => e.registeredEmails.includes(currentUser.email)).length} Activities
                  </p>
                  <p className="text-[11px] text-gray-500 mt-1">RSVPs reserved & verified in chapter calendar</p>
                </div>
              </div>

              {/* Total chapters count card */}
              <div className="bg-white border border-orange-50 rounded-2xl p-6 shadow-xs flex items-start space-x-4">
                <div className="p-3 rounded-xl bg-red-50 text-[#5C1E1E]">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xs text-gray-450 uppercase font-mono tracking-wider font-bold">Kakamega Roster size</h3>
                  <p className="text-2xl font-extrabold text-gray-800 mt-1 font-heading">
                    {registeredDirectory.length} Active Scholars
                  </p>
                  <p className="text-[11px] text-gray-500 mt-1">Verified EGF scholars studying at MMUST</p>
                </div>
              </div>

              {/* Volunteer level card */}
              <div className="bg-white border border-orange-50 rounded-2xl p-6 shadow-xs flex items-start space-x-4">
                <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xs text-gray-450 uppercase font-mono tracking-wider font-bold">Completed Outreaches</h3>
                  <p className="text-2xl font-extrabold text-gray-800 mt-1 font-heading">
                    24 Initiatives
                  </p>
                  <p className="text-[11px] text-gray-500 mt-1">Tree planting, secondary tutoring & mentorships</p>
                </div>
              </div>

            </div>



            {/* Quick RSVP summary */}
            <div className="bg-white border border-orange-50/50 rounded-3xl p-6 sm:p-8 shadow-xs">
              <h2 className="font-heading font-extrabold text-lg text-[#231F20] mb-4">
                My Calendar Subscriptions
              </h2>

              {events.filter(e => e.registeredEmails.includes(currentUser.email)).length === 0 ? (
                <div className="p-6 bg-orange-50/20 text-center rounded-2xl border border-dashed border-orange-100">
                  <Clock className="w-8 h-8 text-orange-200 mx-auto mb-2" />
                  <h4 className="text-xs font-bold text-gray-600">No scheduled RSVPs</h4>
                  <p className="text-[11px] text-gray-450 mt-1">Check out the "Activities Roster" tab to subscribe to ongoing workshops.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {events
                    .filter(e => e.registeredEmails.includes(currentUser.email))
                    .map((ev) => (
                      <div
                        key={ev.id}
                        className="p-5 bg-[#FCFAF6] rounded-3xl border border-orange-100/30 space-y-3"
                      >
                        <div className="flex justify-between items-start flex-wrap gap-4">
                          <div className="space-y-1 flex-1 min-w-[250px]">
                            <span className="text-[9px] font-mono font-bold uppercase py-0.5 px-2 bg-white border border-orange-100 text-equity-brown rounded-md">
                              {ev.category}
                            </span>
                            <h4 className="font-heading font-bold text-sm text-gray-900 leading-tight">
                              {ev.title}
                            </h4>
                            <div className="flex flex-wrap gap-x-4 gap-y-1 items-center text-xs text-gray-500 font-medium">
                              <span className="flex items-center space-x-1">
                                <Calendar className="w-3.5 h-3.5 text-equity-amber animate-pulse" />
                                <span>{formatEventDate(ev.date)}</span>
                              </span>
                              <span className="flex items-center space-x-1">
                                <MapPin className="w-3.5 h-3.5 text-equity-brown" />
                                <span>{ev.venue}</span>
                              </span>
                              <span className="flex items-center">
                                <EventCountdown eventDate={ev.date} isPassed={ev.isPassed} compact={true} />
                              </span>
                            </div>
                          </div>

                          <button
                            onClick={() => handleToggleRSVPWithReminders(ev.id)}
                            className="bg-red-50 text-red-600 hover:bg-red-100 text-xs font-bold py-2 px-3.5 rounded-xl transition self-start"
                          >
                            Cancel RSVP
                          </button>
                        </div>

                        {/* Reminder Settings Trigger Section */}
                        <div className="border-t border-orange-100/40 pt-3 flex flex-col gap-2">
                          {getEventReminder(ev.id) ? (
                            <div className="p-3 bg-amber-50/80 border border-amber-200/50 rounded-2xl flex items-center justify-between text-xs font-sans gap-4 flex-wrap">
                              <div className="flex items-center space-x-2 text-[#5C1E1E]">
                                <BellRing className="w-4 h-4 text-equity-amber animate-bounce" />
                                <div>
                                  <p className="font-bold">Reminder Set Successfully!</p>
                                  <p className="text-gray-700 text-[11px]">
                                    Alert via <strong className="text-equity-brown">{getEventReminder(ev.id)?.reminderType === 'email' ? '📧 Email Digest' : getEventReminder(ev.id)?.reminderType === 'notification' ? '🔔 Web Notification' : '🌟 Email & Web Alerts'}</strong>
                                    {' '}&bull; Scheduled <strong className="text-equity-brown">{getEventReminder(ev.id)?.leadTime === '15min' ? '15 minutes' : getEventReminder(ev.id)?.leadTime === '1hour' ? '1 hour' : getEventReminder(ev.id)?.leadTime === '24hours' ? '24 hours' : '2 days'}</strong> in advance.
                                  </p>
                                  {getEventReminder(ev.id)?.customNote && (
                                    <p className="text-[10px] text-gray-500 italic mt-1 bg-white/70 px-2 py-0.5 rounded-md border border-amber-100/40 max-w-lg">
                                      Note: "{getEventReminder(ev.id)?.customNote}"
                                    </p>
                                  )}
                                </div>
                              </div>
                              <div className="flex items-center space-x-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleOpenReminderEditor(ev)}
                                  className="p-1 px-2.5 text-[10px] font-bold text-equity-brown bg-white border border-orange-100 hover:bg-orange-50 rounded-lg transition cursor-pointer"
                                >
                                  Edit Setting
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteReminder(ev.id)}
                                  className="p-1 px-2 text-[10px] text-red-650 hover:bg-red-50 rounded-lg transition font-medium cursor-pointer"
                                  title="Remove Reminder"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
                              <span className="text-gray-400 font-sans text-[11px]">No alert set yet. Want to receive reminders?</span>
                              <button
                                type="button"
                                onClick={() => handleOpenReminderEditor(ev)}
                                className="inline-flex items-center space-x-1 text-xs text-equity-brown hover:text-amber-900 font-bold bg-white hover:bg-orange-50/50 px-3 py-1.5 rounded-xl border border-orange-100/50 transition cursor-pointer"
                              >
                                <Bell className="w-3.5 h-3.5 text-equity-amber" />
                                <span>Set Notification Reminder</span>
                              </button>
                            </div>
                          )}

                          {/* Inline Reminder Edit Form */}
                          {editingReminderEventId === ev.id && (
                            <div className="p-4 bg-white border border-orange-100 rounded-2xl space-y-3 animate-fade-in text-xs font-sans mt-1">
                              <div className="flex justify-between items-center pb-1.5 border-b border-orange-50">
                                <h5 className="font-heading font-extrabold text-xs text-equity-brown flex items-center space-x-1">
                                  <Bell className="w-3.5 h-3.5 text-equity-amber" />
                                  <span>Configure Event Reminder Alert</span>
                                </h5>
                                <button
                                  type="button"
                                  onClick={() => setEditingReminderEventId(null)}
                                  className="text-[10px] text-gray-400 hover:text-gray-650 font-bold cursor-pointer"
                                >
                                  Close Box
                                </button>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                {/* Alert Channel Option */}
                                <div className="space-y-1">
                                  <label className="block text-[10px] font-bold text-gray-500 uppercase font-mono">Reminder Channel</label>
                                  <select
                                    value={reminderType}
                                    onChange={(e: any) => setReminderType(e.target.value)}
                                    className="w-full px-2.5 py-1.5 rounded-lg border border-gray-250 bg-gray-50/30 font-sans text-gray-700 focus:outline-none focus:border-equity-brown"
                                  >
                                    <option value="email">📧 Email Digest Alert</option>
                                    <option value="notification">🔔 Web Push Notification</option>
                                    <option value="both">🌟 Email & Web Push alerts</option>
                                  </select>
                                </div>

                                {/* Lead time option */}
                                <div className="space-y-1">
                                  <label className="block text-[10px] font-bold text-gray-500 uppercase font-mono">Notice Hours</label>
                                  <select
                                    value={reminderLeadTime}
                                    onChange={(e: any) => setReminderLeadTime(e.target.value)}
                                    className="w-full px-2.5 py-1.5 rounded-lg border border-gray-250 bg-gray-50/30 font-sans text-gray-700 focus:outline-none focus:border-equity-brown"
                                  >
                                    <option value="15min">15 minutes before</option>
                                    <option value="1hour">1 hour before</option>
                                    <option value="24hours">24 hours before</option>
                                    <option value="2days">2 days before</option>
                                  </select>
                                </div>
                              </div>

                              {/* Custom notes */}
                              <div className="space-y-1">
                                <label className="block text-[10px] font-bold text-gray-500 uppercase font-mono">EGF Activity Note (Optional)</label>
                                <input
                                  type="text"
                                  value={reminderCustomNote}
                                  onChange={(e) => setReminderCustomNote(e.target.value)}
                                  placeholder="e.g., Carry ELC notebook. Wear corporate uniform attire."
                                  maxLength={150}
                                  className="w-full text-xs px-3 py-1.5 rounded-lg border border-gray-255 bg-gray-50/30 placeholder:text-gray-400 text-gray-800 focus:outline-none focus:border-equity-brown"
                                />
                              </div>

                              <div className="flex items-center space-x-2 pt-1">
                                <button
                                  type="button"
                                  onClick={() => handleSaveReminder(ev.id)}
                                  className="bg-[#5C1E1E] hover:bg-amber-950 text-white font-bold text-[11px] py-1.5 px-3.5 rounded-lg transition cursor-pointer"
                                >
                                  Confirm & Schedule
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingReminderEventId(null)}
                                  className="bg-gray-100 hover:bg-gray-150 text-gray-600 font-bold text-[11px] py-1.5 px-3 rounded-lg transition border border-gray-200 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* My Scholar Profile & Credentials card */}
            <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-sm">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-100 pb-4 mb-6 gap-3">
                <div>
                  <h2 className="font-heading font-extrabold text-lg text-[#231F20] flex items-center space-x-2">
                    <UserCircle className="w-5.5 h-5.5 text-equity-brown" />
                    <span>My Scholar Profile & Credentials</span>
                  </h2>
                  <p className="text-xs text-gray-400 mt-1">
                    Manage and update your EGF academic and system directory details.
                  </p>
                </div>

                {!isEditingSelf ? (
                  <button
                    onClick={() => {
                      setSelfFullName(currentUser.fullName);
                      setSelfPhoneNumber(currentUser.phoneNumber);
                      setSelfCourse(currentUser.course);
                      setSelfYearOfStudy(currentUser.yearOfStudy);
                      setSelfScholarCode(currentUser.scholarCode);
                      setIsEditingSelf(true);
                    }}
                    className="flex items-center space-x-1.5 border border-[#5C1E1E] text-equity-brown hover:bg-orange-50/50 text-xs font-bold py-2.5 px-4 rounded-xl transition cursor-pointer font-sans"
                    id="edit-my-profile-btn"
                  >
                    <Edit className="w-3.5 h-3.5 text-equity-amber" />
                    <span>Edit Profile Details</span>
                  </button>
                ) : (
                  <button
                    onClick={() => setIsEditingSelf(false)}
                    className="text-xs text-gray-500 hover:text-gray-755 font-bold px-3 py-1.5 bg-gray-50 rounded"
                  >
                    Cancel Editing
                  </button>
                )}
              </div>

              {profileSuccessMsg && (
                <div className="mb-6 p-4 bg-emerald-50 border border-emerald-250 text-emerald-800 rounded-2xl text-xs flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 flex-shrink-0 text-emerald-600 animate-bounce" />
                  <span>{profileSuccessMsg}</span>
                </div>
              )}

              {!isEditingSelf ? (
                /* Static view grid */
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6" id="static-profile-display-grid">
                  
                  <div className="space-y-1 p-4 bg-[#FCFAF6] rounded-2xl border border-orange-50/30">
                    <span className="text-[10px] text-gray-400 uppercase font-mono tracking-wider font-semibold">Full Legal Name</span>
                    <p className="text-xs sm:text-sm font-bold text-gray-800">{currentUser.fullName}</p>
                  </div>

                  <div className="space-y-1 p-4 bg-[#FCFAF6] rounded-2xl border border-orange-50/30">
                    <span className="text-[10px] text-gray-400 uppercase font-mono tracking-wider font-semibold">Email Address</span>
                    <p className="text-xs sm:text-sm font-bold text-gray-805 truncate">{currentUser.email}</p>
                  </div>

                  <div className="space-y-1 p-4 bg-[#FCFAF6] rounded-2xl border border-orange-50/30">
                    <span className="text-[10px] text-gray-400 uppercase font-mono tracking-wider font-semibold">Phone Number</span>
                    <p className="text-xs sm:text-sm font-bold text-gray-808">{currentUser.phoneNumber}</p>
                  </div>

                  <div className="space-y-1 p-4 bg-[#FCFAF6] rounded-2xl border border-orange-50/30">
                    <span className="text-[10px] text-gray-400 uppercase font-mono tracking-wider font-semibold">EGF Scholar Code</span>
                    <p className="text-xs sm:text-sm font-mono font-bold text-equity-amber uppercase">{currentUser.scholarCode}</p>
                  </div>

                  <div className="space-y-1 p-4 bg-[#FCFAF6] rounded-2xl border border-orange-50/30">
                    <span className="text-[10px] text-gray-400 uppercase font-mono tracking-wider font-semibold">Year of Study</span>
                    <p className="text-xs sm:text-sm font-bold text-gray-800">{currentUser.yearOfStudy}</p>
                  </div>

                  <div className="space-y-1 p-4 bg-[#FCFAF6] rounded-2xl border border-orange-50/30">
                    <span className="text-[10px] text-gray-400 uppercase font-mono tracking-wider font-semibold">Academic Course</span>
                    <p className="text-xs sm:text-sm font-bold text-gray-800 truncate" title={currentUser.course}>{currentUser.course}</p>
                  </div>

                </div>
              ) : (
                /* Editable Profile Form code */
                <form onSubmit={handleSaveSelfProfile} className="space-y-5" id="self-profile-update-form">
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                    
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-gray-600 uppercase font-mono">Full Name</label>
                      <input
                        type="text"
                        required
                        value={selfFullName}
                        onChange={(e) => setSelfFullName(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-250 text-xs focus:outline-none focus:border-equity-brown bg-white font-sans text-gray-800"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-gray-620 uppercase font-mono">Phone Number</label>
                      <input
                        type="text"
                        required
                        value={selfPhoneNumber}
                        onChange={(e) => setSelfPhoneNumber(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-250 text-xs focus:outline-none focus:border-equity-brown bg-white font-sans text-gray-805"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-gray-600 uppercase font-mono">EGF Scholar Code</label>
                      <input
                        type="text"
                        required
                        value={selfScholarCode}
                        onChange={(e) => setSelfScholarCode(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-250 text-xs font-mono focus:outline-none focus:border-equity-brown bg-white text-gray-800"
                      />
                    </div>

                    <div className="space-y-1 col-span-1 sm:col-span-2">
                      <label className="text-[11px] font-bold text-gray-600 uppercase font-mono">Academic Major / Course</label>
                      <input
                        type="text"
                        required
                        value={selfCourse}
                        onChange={(e) => setSelfCourse(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-250 text-xs focus:outline-none focus:border-equity-brown bg-white font-sans text-gray-800"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-gray-600 uppercase font-mono">Current Year of Study</label>
                      <select
                        value={selfYearOfStudy}
                        onChange={(e) => setSelfYearOfStudy(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-250 text-xs focus:outline-none focus:border-equity-brown bg-white font-sans text-gray-800"
                      >
                        <option value="Year 1">Year 1</option>
                        <option value="Year 2">Year 2</option>
                        <option value="Year 3">Year 3</option>
                        <option value="Year 4">Year 4</option>
                        <option value="Year 5">Year 5</option>
                      </select>
                    </div>

                  </div>

                  <div className="flex items-center space-x-3 pt-3 border-t border-gray-100">
                    <button
                      type="submit"
                      className="bg-[#5C1E1E] hover:bg-amber-950 text-white font-bold text-xs py-2.5 px-6 rounded-xl transition flex items-center space-x-1.5 cursor-pointer shadow-md"
                    >
                      <Save className="w-3.5 h-3.5 text-equity-amber" />
                      <span>Save & Apply Updates</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditingSelf(false)}
                      className="bg-gray-150 hover:bg-gray-200 text-gray-600 font-bold text-xs py-2.5 px-5 rounded-xl transition cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* SECTION 2: ACTIVITIES ROSTER (ALL EVENTS TO RSVP) */}
        {activeSubTab === 'events' && (
          <div className="space-y-6 animate-fade-in" id="dashboard-events-tab">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="font-heading font-extrabold text-xl text-gray-900">
                  Seeded & Created Programs
                </h2>
                <p className="text-xs text-gray-505">
                  Secure your seat by keeping your active RSVPs up-to-date.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {events.map((ev) => {
                const isGoing = ev.registeredEmails.includes(currentUser.email);
                return (
                  <div
                    key={ev.id}
                    className="bg-white rounded-3xl p-6 border border-gray-100 flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex justify-between items-start">
                        <span className="bg-orange-50 text-equity-amber border border-orange-100 text-[10px] font-mono font-bold px-2.5 py-1 rounded-full uppercase">
                          {ev.category}
                        </span>
                        
                        {isGoing && (
                          <span className="text-green-600 bg-green-50 border border-green-200 text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center space-x-1">
                            <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                            <span>RSVP Verified</span>
                          </span>
                        )}
                      </div>

                      <h3 className="font-heading font-extrabold text-[#231F20] text-base leading-tight">
                        {ev.title}
                      </h3>

                      <p className="text-xs text-gray-550 leading-relaxed line-clamp-3">
                        {ev.description}
                      </p>

                      <div className="space-y-1.5 pt-2 border-t border-gray-50 text-xs text-gray-500">
                        <div className="flex items-center space-x-2">
                          <Calendar className="w-3.5 h-3.5 text-equity-amber" />
                          <span>{formatEventDate(ev.date)}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <MapPin className="w-3.5 h-3.5 text-equity-brown" />
                          <span className="truncate">{ev.venue}</span>
                        </div>
                      </div>

                      {/* Event Countdown */}
                      <EventCountdown eventDate={ev.date} isPassed={ev.isPassed} />

                      {/* Reminder Settings Trigger Section */}
                      {isGoing && (
                        <div className="border-t border-gray-100/50 pt-3 flex flex-col gap-2">
                          {getEventReminder(ev.id) ? (
                            <div className="p-3 bg-amber-50/80 border border-amber-200/50 rounded-2xl flex items-center justify-between text-xs font-sans gap-2 flex-wrap">
                              <div className="flex-1 min-w-[150px] text-[#5C1E1E]">
                                <p className="font-bold flex items-center space-x-1">
                                  <BellRing className="w-3.5 h-3.5 text-equity-amber animate-pulse mr-1" />
                                  <span>Reminder Active</span>
                                </p>
                                <p className="text-gray-700 text-[10px] mt-0.5">
                                  Alert: <strong className="text-equity-brown">{getEventReminder(ev.id)?.reminderType === 'email' ? '📧 Email' : getEventReminder(ev.id)?.reminderType === 'notification' ? '🔔 Web Push' : '🌟 Email & Web'}</strong>
                                  {' '}&bull; {getEventReminder(ev.id)?.leadTime === '15min' ? '15m before' : getEventReminder(ev.id)?.leadTime === '1hour' ? '1h before' : getEventReminder(ev.id)?.leadTime === '24hours' ? '24h before' : '2d before'}
                                </p>
                                {getEventReminder(ev.id)?.customNote && (
                                  <p className="text-[10px] text-gray-500 italic mt-1 bg-white/70 px-2 py-0.5 rounded border border-amber-100/30 truncate max-w-xs">
                                    "{getEventReminder(ev.id)?.customNote}"
                                  </p>
                                )}
                              </div>
                              <div className="flex items-center space-x-1">
                                <button
                                  type="button"
                                  onClick={() => handleOpenReminderEditor(ev)}
                                  className="p-1 px-2 text-[10px] font-bold text-equity-brown bg-white border border-orange-100 hover:bg-orange-50 rounded-lg transition overflow-hidden cursor-pointer"
                                >
                                  Configure
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteReminder(ev.id)}
                                  className="p-1 px-1.5 text-[10px] text-red-650 hover:bg-red-50 rounded-lg transition cursor-pointer font-semibold"
                                  title="Remove Reminder"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
                              <span className="text-gray-400 font-sans text-[10px]">Want to receive reminders?</span>
                              <button
                                type="button"
                                onClick={() => handleOpenReminderEditor(ev)}
                                className="inline-flex items-center space-x-1 text-[11px] text-equity-brown hover:text-amber-900 font-bold bg-gray-50 hover:bg-orange-50/50 px-2.5 py-1 rounded-xl border border-gray-200 transition cursor-pointer"
                              >
                                <Bell className="w-3 h-3 text-equity-amber" />
                                <span>Set Alert Reminder</span>
                              </button>
                            </div>
                          )}

                          {/* Inline Reminder Edit Form */}
                          {editingReminderEventId === ev.id && (
                            <div className="p-3 bg-gray-50/60 border border-gray-200/60 rounded-2xl space-y-2.5 animate-fade-in text-xs font-sans mt-1">
                              <div className="flex justify-between items-center pb-1 border-b border-gray-200/40">
                                <h5 className="font-heading font-extrabold text-[11px] text-equity-brown flex items-center space-x-1">
                                  <Bell className="w-3 h-3 text-equity-amber" />
                                  <span>Configure Event Reminder Alert</span>
                                </h5>
                                <button
                                  type="button"
                                  onClick={() => setEditingReminderEventId(null)}
                                  className="text-[9px] text-gray-400 hover:text-gray-655 font-bold cursor-pointer"
                                >
                                  Close
                                </button>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                                <div className="space-y-1">
                                  <label className="block text-[9px] font-bold text-gray-400 uppercase font-mono">Reminder Channel</label>
                                  <select
                                    value={reminderType}
                                    onChange={(e: any) => setReminderType(e.target.value)}
                                    className="w-full px-2 py-1 rounded-md border border-gray-250 bg-white text-gray-700 focus:outline-none"
                                  >
                                    <option value="email">📧 Email Digest</option>
                                    <option value="notification">🔔 Web Push</option>
                                    <option value="both">🌟 Both Channels</option>
                                  </select>
                                </div>

                                <div className="space-y-1">
                                  <label className="block text-[9px] font-bold text-gray-400 uppercase font-mono">Notice Hours</label>
                                  <select
                                    value={reminderLeadTime}
                                    onChange={(e: any) => setReminderLeadTime(e.target.value)}
                                    className="w-full px-2 py-1 rounded-md border border-gray-250 bg-white text-gray-700 focus:outline-none"
                                  >
                                    <option value="15min">15m before</option>
                                    <option value="1hour">1h before</option>
                                    <option value="24hours">24h before</option>
                                    <option value="2days">2d before</option>
                                  </select>
                                </div>
                              </div>

                              <div className="space-y-1">
                                <label className="block text-[9px] font-bold text-gray-400 uppercase font-mono">Personal Notepad (Optional)</label>
                                <input
                                  type="text"
                                  value={reminderCustomNote}
                                  onChange={(e) => setReminderCustomNote(e.target.value)}
                                  placeholder="e.g., Dress corporate. Carry notebooks."
                                  maxLength={150}
                                  className="w-full text-[11px] px-2 py-1 rounded-md border border-gray-250 bg-white placeholder:text-gray-300 text-gray-800 focus:outline-none"
                                />
                              </div>

                              <div className="flex items-center space-x-1.5 pt-0.5">
                                <button
                                  type="button"
                                  onClick={() => handleSaveReminder(ev.id)}
                                  className="bg-[#5C1E1E] hover:bg-amber-950 text-white font-bold text-[10px] py-1 px-2.5 rounded-md transition cursor-pointer"
                                >
                                  Save Alert
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingReminderEventId(null)}
                                  className="bg-white hover:bg-gray-100 text-gray-500 border border-gray-200 font-bold text-[10px] py-1 px-2 rounded-md transition cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="mt-5 pt-4 border-t border-gray-50 flex items-center justify-between">
                      <div className="text-xs">
                        <p className="text-gray-400">Total Attending</p>
                        <p className="font-bold text-gray-800">{ev.attendeesCount} Scholars</p>
                      </div>

                      <button
                        onClick={() => handleToggleRSVPWithReminders(ev.id)}
                        className={`text-xs font-bold px-4 py-2 rounded-xl transition duration-200 flex items-center space-x-1 ${
                          isGoing
                            ? 'bg-red-50 hover:bg-red-100 text-red-650'
                            : 'bg-equity-brown hover:bg-amber-900 text-white'
                        }`}
                      >
                        {isGoing ? (
                          <span>Cancel RSVP</span>
                        ) : (
                          <span>Join Initiative</span>
                        )}
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SECTION 3: SCHOLARS BULLETIN (FORUM) */}
        {activeSubTab === 'bulletin' && (
          <div className="space-y-6 animate-fade-in" id="dashboard-forum-tab">
            
            {/* Create Post Header */}
            <div className="bg-white rounded-3xl p-6 border border-orange-50/50">
              <h3 className="font-heading font-extrabold text-base text-gray-900 mb-3 flex items-center space-x-1.5">
                <Sparkles className="w-4 h-4 text-equity-amber" />
                <span>Publish Scholar Notification</span>
              </h3>

              <form onSubmit={handleForumSubmit} className="space-y-3">
                <textarea
                  required
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  placeholder="Share a general update, highlight scholarship opportunities, request revision mentorship, or announce community projects..."
                  maxLength={400}
                  rows={3}
                  className="w-full text-xs sm:text-sm p-4 rounded-2xl border border-gray-250 focus:outline-none focus:border-equity-brown bg-gray-50/50 resize-none text-gray-800"
                />

                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-gray-400 font-mono">
                    Posting as <strong>{currentUser.fullName}</strong> ({currentUser.scholarCode})
                  </span>
                  
                  <button
                    type="submit"
                    className="bg-equity-brown hover:bg-amber-900 text-white text-xs font-bold py-2.5 px-5 rounded-xl transition flex items-center space-x-1.5 shadow-sm"
                  >
                    <Send className="w-3.5 h-3.5 text-equity-amber" />
                    <span>Post Message</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Forum Post List */}
            <div className="space-y-4" id="forum-post-list">
              {forumPosts.map((post) => {
                const hasLiked = post.likedBy.includes(currentUser.email);
                const isAuthorOrAdmin = post.userEmail === currentUser.email || currentUser.role === 'admin';

                return (
                  <div
                    key={post.id}
                    className="bg-white rounded-3xl p-6 border border-gray-100 space-y-4"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex items-center space-x-3">
                        <div className="w-9 h-9 bg-orange-100 text-equity-brown rounded-xl flex items-center justify-center font-bold text-xs uppercase">
                          {post.userFullName.slice(0, 2)}
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <h4 className="font-heading font-extrabold text-xs sm:text-sm text-gray-900">
                              {post.userFullName}
                            </h4>
                            <span className={`text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded ${
                              post.role === 'admin' ? 'bg-red-50 text-equity-brown border border-red-100' : 'bg-gray-100 text-gray-500'
                            }`}>
                              {post.role === 'admin' ? 'Leader' : 'Scholar'}
                            </span>
                          </div>
                          
                          <p className="text-[10px] text-gray-400 font-mono">
                            {new Date(post.timestamp).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>

                      {isAuthorOrAdmin && (
                        <button
                          onClick={() => onDeleteForumPost(post.id)}
                          className="text-gray-450 hover:text-red-600 p-1 rounded-lg hover:bg-red-50 transition"
                          title="Delete Bulletin"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <p className="text-xs sm:text-sm text-gray-700 leading-relaxed font-sans">
                      {post.content}
                    </p>

                    <div className="pt-3 border-t border-gray-50 flex items-center space-x-4">
                      
                      {/* Like button dynamic clicker */}
                      <button
                        onClick={() => onLikeForumPost(post.id)}
                        className={`flex items-center space-x-1.5 text-xs font-bold transition ${
                          hasLiked ? 'text-red-500 font-semibold' : 'text-gray-400 hover:text-red-500'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${hasLiked ? 'fill-current text-red-500 animate-shake' : ''}`} />
                        <span>{post.likes} Likes</span>
                      </button>

                      <span className="text-[10px] text-gray-400 font-mono">
                        Author Contact: elc-fellows@mmust.ac.ke
                      </span>
                    </div>

                  </div>
                );
              })}
            </div>

          </div>
        )}

        {/* SECTION FOR REAL-TIME CHAT: CHAPTER CHAT ROOM */}
        {activeSubTab === 'chat' && (
          <div className="space-y-6 animate-fade-in" id="dashboard-chat-tab">
            <div className="bg-white border border-orange-50 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
              <div className="flex justify-between items-center flex-wrap gap-4 border-b border-gray-100 pb-4">
                <div>
                  <h2 className="font-heading font-extrabold text-[#231F20] text-xl">
                    Chapter Chat Room
                  </h2>
                  <p className="text-xs text-gray-500 mt-1">
                    Connect and communicate in real time with fellow MMUST Equity Scholars.
                  </p>
                </div>
                <div className="flex items-center space-x-2 text-[11px] font-mono font-medium text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100 font-sans">
                  <span className="h-2 w-2 rounded-full bg-emerald-600 animate-pulse" />
                  <span>Real-time Chat Connected</span>
                </div>
              </div>

              {/* Chat Message Scroll Area */}
              <div 
                className="space-y-4 max-h-[480px] overflow-y-auto pr-3 scrollbar-thin scrollbar-thumb-orange-200" 
                id="chapter-chat-scroll-feed"
              >
                {chatMessages.length === 0 ? (
                  <div className="text-center py-16 text-gray-400 space-y-3">
                    <MessageSquare className="w-12 h-12 text-orange-250/80 mx-auto" />
                    <div className="space-y-1">
                      <p className="font-bold text-gray-600 text-xs">A fresh room awaits</p>
                      <p className="text-[11px] text-gray-450 max-w-xs mx-auto">No messages have been posted in the chat yet. Start the conversation!</p>
                    </div>
                  </div>
                ) : (
                  chatMessages.map((msg) => {
                    const isSelf = msg.senderEmail.toLowerCase() === currentUser.email.toLowerCase();
                    const isMemberAdmin = msg.senderRole === 'admin';
                    return (
                      <div 
                        key={msg.id} 
                        className={`flex ${isSelf ? 'justify-end' : 'justify-start'} animate-fade-in`}
                      >
                        <div className={`max-w-[80%] rounded-2xl p-4 space-y-1.5 shadow-sm border ${
                          isSelf 
                            ? 'bg-equity-brown text-white border-amber-950 rounded-tr-none' 
                            : 'bg-gray-50 border-orange-100/30 text-gray-800 rounded-tl-none'
                        }`}>
                          <div className="flex items-center space-x-2">
                            <span className={`text-[10px] font-bold ${isSelf ? 'text-orange-200' : 'text-equity-brown'}`}>
                              {isSelf ? "You" : msg.senderName}
                            </span>
                            <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded-md font-bold uppercase ${
                              isSelf 
                                ? (isMemberAdmin ? 'bg-amber-800 text-white' : 'bg-[#EFDEC9] text-[#5C1E1E]') 
                                : (isMemberAdmin ? 'bg-red-100 text-[#5C1E1E]' : 'bg-gray-250 text-gray-600')
                            }`}>
                              {msg.senderRole === 'admin' ? 'Leader' : 'Scholar'}
                            </span>
                          </div>
                          
                          <p className="text-xs sm:text-sm whitespace-pre-wrap leading-relaxed">
                            {msg.content}
                          </p>

                          <div className="flex justify-between items-center gap-4 text-[9px] font-mono pt-1">
                            <span className={isSelf ? 'text-orange-200/70' : 'text-gray-450'}>
                              {new Date(msg.timestamp).toLocaleTimeString('en-US', {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                            {(isSelf || currentUser.role === 'admin') && (
                              <button
                                onClick={() => onDeleteChatMessage(msg.id)}
                                className={`font-bold uppercase hover:underline cursor-pointer ${
                                  isSelf ? 'text-red-350 hover:text-red-100' : 'text-red-650 hover:text-red-850'
                                }`}
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Send Chat Form input */}
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  const target = e.target as HTMLFormElement;
                  const input = target.elements.namedItem('chat-message-input') as HTMLInputElement;
                  if (!input || !input.value.trim()) return;
                  onAddChatMessage(input.value.trim());
                  input.value = '';
                  // scroll to bottom
                  setTimeout(() => {
                    const el = document.getElementById('chapter-chat-scroll-feed');
                    if (el) el.scrollTop = el.scrollHeight;
                  }, 100);
                }}
                className="flex items-center gap-3 pt-4 border-t border-gray-100"
              >
                <input
                  type="text"
                  required
                  name="chat-message-input"
                  id="chat-message-input"
                  placeholder="Ask a question or share chapter updates with EGF fellows..."
                  className="flex-grow bg-gray-50 border border-orange-100/40 rounded-xl px-4 py-3 text-xs sm:text-sm text-gray-850 focus:outline-none focus:border-equity-brown focus:bg-white transition"
                />
                <button
                  type="submit"
                  className="bg-equity-brown hover:bg-amber-900 text-white font-bold p-3 px-5 rounded-xl transition flex items-center justify-center space-x-1.5 whitespace-nowrap cursor-pointer shadow-xs"
                >
                  <Send className="w-4 h-4 text-equity-amber" />
                  <span className="hidden sm:inline">Send Message</span>
                </button>
              </form>
            </div>
          </div>
        )}

        {/* SECTION 4: ADMINISTRATOR CONTROLS VIEW (ONLY VISIBLE TO ADMINS) */}
        {activeSubTab === 'admin' && currentUser.role === 'admin' && (
          <div className="space-y-8 animate-fade-in" id="dashboard-admin-tab">
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Column: Create New Event Form Panel */}
              <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-red-100 shadow-xs h-fit space-y-5">
                
                <div className="border-b border-gray-100 pb-3">
                  <h3 className="font-heading font-extrabold text-[#231F20] text-lg flex items-center space-x-2">
                    <PlusCircle className="w-5 h-5 text-red-700" />
                    <span>Create Chapter Activity</span>
                  </h3>
                  <p className="text-[11px] text-gray-500 mt-1">
                    Added programs will display immediately on the home, events page, and member dashboards.
                  </p>
                </div>

                {eventSuccessMsg && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{eventSuccessMsg}</span>
                  </div>
                )}

                <form onSubmit={handleCreateEventSubmit} className="space-y-4">
                  
                  {/* Event Title */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-gray-700 uppercase font-mono">
                      Event Title
                    </label>
                    <input
                      type="text"
                      required
                      value={newEventTitle}
                      onChange={(e) => setNewEventTitle(e.target.value)}
                      placeholder="e.g. EGF Mentorship Outreach Summit"
                      className="w-full px-3 py-2 rounded-xl border border-gray-250 text-xs focus:outline-none focus:border-red-600 bg-gray-50/50 text-gray-800"
                    />
                  </div>

                  {/* Grid of venue and date */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-gray-700 uppercase font-mono">
                        Date & Time
                      </label>
                      <input
                        type="datetime-local"
                        required
                        value={newEventDate}
                        onChange={(e) => setNewEventDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-250 text-xs focus:outline-none focus:border-red-600 bg-gray-50/50 text-gray-800 font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-gray-700 uppercase font-mono">
                        Category Sector
                      </label>
                      <select
                        value={newEventCategory}
                        onChange={(e) => setNewEventCategory(e.target.value as any)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-250 text-xs focus:outline-none focus:border-red-600 bg-gray-50/50 text-gray-800"
                      >
                        <option value="Mentorship">Mentorship</option>
                        <option value="Academics">Academics</option>
                        <option value="Community Service">Community Service</option>
                        <option value="Leadership">Leadership</option>
                        <option value="Social">Social</option>
                      </select>
                    </div>
                  </div>

                  {/* Venue location input */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-gray-700 uppercase font-mono">
                      Venue / MMUST Hall
                    </label>
                    <input
                      type="text"
                      required
                      value={newEventVenue}
                      onChange={(e) => setNewEventVenue(e.target.value)}
                      placeholder="e.g. SPD Lecture Hall 003"
                      className="w-full px-3 py-2 rounded-xl border border-gray-250 text-xs focus:outline-none focus:border-red-600 bg-gray-50/50 text-gray-800"
                    />
                  </div>

                  {/* Registration Fee */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-gray-700 uppercase font-mono">
                      Registration Fee *
                    </label>
                    <input
                      type="text"
                      required
                      value={newEventRegistrationFee}
                      onChange={(e) => setNewEventRegistrationFee(e.target.value)}
                      placeholder="e.g. Free, or KES 150"
                      className="w-full px-3 py-2 rounded-xl border border-gray-250 text-xs focus:outline-none focus:border-red-600 bg-gray-50/50 text-gray-800 font-mono"
                    />
                  </div>

                  {/* Description text */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-gray-700 uppercase font-mono">
                      Activity Description
                    </label>
                    <textarea
                      required
                      value={newEventDescription}
                      onChange={(e) => setNewEventDescription(e.target.value)}
                      rows={3}
                      placeholder="Discuss expected outcomes, mandatory hours credits, or student support items..."
                      className="w-full p-3 rounded-xl border border-gray-250 text-xs focus:outline-none focus:border-red-600 bg-gray-50/50 resize-none text-gray-800"
                    />
                  </div>

                  {/* Submit brand button */}
                  <button
                    type="submit"
                    className="w-full bg-red-800 hover:bg-amber-950 text-white font-bold py-2.5 rounded-xl text-xs transition"
                  >
                    Publish Chapter Event
                  </button>

                </form>
              </div>

              {/* Right Column: Dynamic Searchable Membership Directory */}
              <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xs space-y-5">
                
                <div className="border-b border-gray-100 pb-3 flex justify-between items-center flex-wrap gap-3">
                  <div>
                    <h3 className="font-heading font-extrabold text-[#231F20] text-lg flex items-center space-x-1.5">
                      <Users className="w-5 h-5 text-equity-amber" />
                      <span>Membership Directory</span>
                    </h3>
                    <p className="text-[11px] text-gray-500 mt-1">
                      Showing registered scholars and local chapter administrators.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleExportDirectoryToExcel}
                      className="flex items-center space-x-1 bg-emerald-50 text-emerald-850 border border-emerald-200 hover:bg-emerald-100 text-xs font-bold py-1.5 px-3 rounded-xl transition cursor-pointer"
                      title="Export all roster members as .xlsx document"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Export Excel (.xlsx)</span>
                    </button>

                    <span className="bg-orange-100 text-[#5C1E1E] font-mono text-xs font-bold px-2.5 py-1 rounded-full">
                      {filteredScholars.length} / {registeredDirectory.length} Roster Size
                    </span>
                  </div>
                </div>

                {/* Feedbacks alert */}
                {adminMemberSuccessMsg && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center space-x-2">
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>{adminMemberSuccessMsg}</span>
                  </div>
                )}

                {/* ADMIN MEMBER EDIT MODAL PANEL (ACTIVE OVERLAY) */}
                {editingMember && (
                  <div className="p-5 bg-amber-50/20 border-2 border-dashed border-red-200 rounded-2xl space-y-4 shadow-sm animate-fade-in" id="admin-member-editor-panel">
                    <div className="flex items-center justify-between border-b border-orange-100/50 pb-2">
                      <h4 className="text-xs font-bold text-gray-800 uppercase font-mono tracking-wider flex items-center space-x-1">
                        <Edit className="w-3.5 h-3.5 text-red-700" />
                        <span>Edit Scholar: {editingMember.fullName}</span>
                      </h4>
                      <button
                        onClick={() => setEditingMember(null)}
                        className="text-[10px] text-gray-400 hover:text-gray-655 font-bold"
                      >
                        [Close]
                      </button>
                    </div>

                    <form onSubmit={handleSaveMemberEditByAdmin} className="space-y-3.5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-600 uppercase font-mono">Full Name</label>
                          <input
                            type="text"
                            required
                            value={memberEditFullName}
                            onChange={(e) => setMemberEditFullName(e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg border border-gray-250 text-xs focus:outline-none focus:border-red-600 bg-white"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-600 uppercase font-mono">Scholar Code</label>
                          <input
                            type="text"
                            required
                            value={memberEditScholarCode}
                            onChange={(e) => setMemberEditScholarCode(e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg border border-gray-250 text-xs font-mono focus:outline-none focus:border-red-655 bg-white"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-600 uppercase font-mono">Mobile Phone</label>
                          <input
                            type="text"
                            required
                            value={memberEditPhoneNumber}
                            onChange={(e) => setMemberEditPhoneNumber(e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg border border-gray-250 text-xs focus:outline-none focus:border-red-655 bg-white"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-600 uppercase font-mono">Year of Study</label>
                          <select
                            value={memberEditYearOfStudy}
                            onChange={(e) => setMemberEditYearOfStudy(e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg border border-gray-250 text-xs focus:outline-none focus:border-red-655 bg-white"
                          >
                            <option value="Year 1">Year 1</option>
                            <option value="Year 2">Year 2</option>
                            <option value="Year 3">Year 3</option>
                            <option value="Year 4">Year 4</option>
                            <option value="Year 5">Year 5</option>
                          </select>
                        </div>

                        <div className="space-y-1 sm:col-span-2">
                          <label className="text-[10px] font-bold text-gray-600 uppercase font-mono">Academic Major / Course Name</label>
                          <input
                            type="text"
                            required
                            value={memberEditCourse}
                            onChange={(e) => setMemberEditCourse(e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg border border-gray-250 text-xs focus:outline-none focus:border-red-655 bg-white"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-600 uppercase font-mono">System Role Privilege</label>
                          <select
                            value={memberEditRole}
                            onChange={(e) => setMemberEditRole(e.target.value as any)}
                            className="w-full px-3 py-1.5 rounded-lg border border-gray-250 text-xs font-bold text-[#5C1E1E] focus:outline-none focus:border-red-655 bg-white"
                          >
                            <option value="member">Scholar Member</option>
                            <option value="admin">Executive Officer (Admin)</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 pt-2">
                        <button
                          type="submit"
                          className="bg-red-805 hover:bg-amber-950 text-white font-bold text-xs py-2 px-4 rounded-xl transition cursor-pointer flex items-center space-x-1"
                        >
                          <Save className="w-3.5 h-3.5 text-equity-amber" />
                          <span>Apply Updates & Lock</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingMember(null)}
                          className="bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-bold py-2 px-3 rounded-xl transition cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {/* Filter Search Input box */}
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={directorySearch}
                    onChange={(e) => setDirectorySearch(e.target.value)}
                    placeholder="Search scholars by name, Egf code, or enrolled academic program..."
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-equity-brown bg-gray-50/50"
                  />
                </div>

                {/* Roster profiles deck list */}
                <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                  {filteredScholars.map((sc) => (
                    <div
                      key={sc.id}
                      className="p-3.5 bg-[#FCFAF6] border border-orange-50 rounded-2xl flex justify-between items-center flex-wrap gap-4"
                    >
                      <div className="space-y-1.5 max-w-[70%]">
                        <div className="flex items-center space-x-2">
                          <h4 className="font-bold text-xs truncate text-[#231F20]">
                            {sc.fullName}
                          </h4>
                          <span className={`text-[8px] font-mono font-bold uppercase px-1 py-0.5 rounded ${
                            sc.role === 'admin' ? 'bg-red-50 text-equity-brown border border-red-100' : 'bg-gray-100 text-gray-500'
                          }`}>
                            {sc.role}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-1 gap-x-4 text-[10px] text-gray-550">
                          <span className="flex items-center space-x-1">
                            <GraduationCap className="w-3.5 h-3.5 text-equity-amber" />
                            <span className="truncate">{sc.course} &bull; {sc.yearOfStudy}</span>
                          </span>
                          <span className="font-mono text-gray-400">
                            Code: {sc.scholarCode}
                          </span>
                        </div>

                        {/* Extra contact meta */}
                        <div className="flex space-x-3 text-[10px] text-gray-400 pt-0.5 border-t border-orange-100/30">
                          <span className="flex items-center space-x-1">
                            <Mail className="w-3 h-3 text-gray-400" />
                            <span>{sc.email}</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <Phone className="w-3 h-3" />
                            <span>{sc.phoneNumber}</span>
                          </span>
                        </div>

                      </div>

                      {/* ACTION CONTROLS FOR SYSTEM DIRECTORY ADMNISTRATORS */}
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleStartEditingMember(sc)}
                          className="p-1.5 text-gray-500 hover:text-[#5C1E1E] hover:bg-orange-50 border border-gray-100 rounded-xl transition cursor-pointer"
                          title="Edit scholar profile details"
                        >
                          <Edit className="w-3.5 h-3.5 text-blue-600" />
                        </button>
                        <button
                          disabled={currentUser.id === sc.id}
                          onClick={() => handleDeleteMemberByAdmin(sc.id, sc.fullName)}
                          className={`p-1.5 border rounded-xl transition cursor-pointer ${
                            currentUser.id === sc.id 
                              ? 'text-gray-300 border-gray-50 cursor-not-allowed opacity-40' 
                              : 'text-gray-500 border-gray-100 hover:text-red-600 hover:bg-red-50 hover:border-red-100'
                          }`}
                          title={currentUser.id === sc.id ? "Cannot delete yourself" : "Decommission & delete scholar from roster"}
                        >
                          <Trash2 className="w-3.5 h-3.5 text-red-650" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {filteredScholars.length === 0 && (
                    <div className="p-8 text-center text-xs text-gray-400 border border-dashed border-gray-200 rounded-2xl bg-gray-50/50">
                      No registered chapter member matches your query.
                    </div>
                  )}
                </div>

              </div>
              
            </div>

            {/* List of Admin's Created Custom Events to delete if needed */}
            <div className="bg-white rounded-3xl p-6 border border-gray-105">
              <h3 className="font-heading font-extrabold text-sm text-gray-900 mb-3 uppercase tracking-wider">
                Event Oversight & Deletion Deck
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {events.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-3 bg-[#FCFAF6] border border-orange-50 rounded-xl flex justify-between items-center"
                  >
                    <div>
                      <p className="font-bold text-xs text-[#231F20] line-clamp-1">{ev.title}</p>
                      <p className="text-[10px] text-gray-400 font-mono mt-0.5">{ev.category} &bull; {ev.attendeesCount} RSVPs</p>
                    </div>

                    <button
                      onClick={() => onDeleteEvent(ev.id)}
                      className="p-1.5 text-gray-400 hover:text-red-650 hover:bg-red-50 rounded-lg transition"
                      title="Decommission Event"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Year of Study Distribution Chart for Admin Console only */}
            <div className="bg-white border border-orange-50/50 rounded-3xl p-6 sm:p-8 shadow-xs" id="members-by-year-chart-container">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-2">
                <div>
                  <h2 className="font-heading font-extrabold text-[#231F20] text-base flex items-center space-x-2">
                    <GraduationCap className="w-5.5 h-5.5 text-equity-brown animate-pulse" />
                    <span>Scholars Year of Study Breakdown (Admin Console Only)</span>
                  </h2>
                  <p className="text-xs text-gray-450 mt-1">
                    Dynamic visualization of MMUST Equity Leaders Group active scholars partitioned by undergraduate study year.
                  </p>
                </div>
                <div className="text-xs font-mono font-bold bg-[#FCFAF6] border border-orange-100 px-3 py-1.5 rounded-xl text-equity-brown">
                  Total Active: {members.length}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* BarChart panel */}
                <div className="lg:col-span-2 h-[280px] sm:h-[325px]" id="members-by-year-barchart-wrapper">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={yearBreakdownData}
                      margin={{ top: 10, right: 10, left: -25, bottom: 5 }}
                    >
                      <XAxis 
                        dataKey="name" 
                        tick={{ fill: '#4b5563', fontSize: 11, fontWeight: 550 }}
                        axisLine={{ stroke: '#f1f5f9' }}
                        tickLine={false}
                      />
                      <YAxis 
                        tick={{ fill: '#4b5563', fontSize: 11, fontWeight: 550 }}
                        allowDecimals={false}
                        axisLine={{ stroke: '#f1f5f9' }}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#231F20',
                          border: 'none',
                          borderRadius: '12px',
                          color: '#fff',
                          fontSize: '11px',
                          boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                        }}
                        cursor={{ fill: 'rgba(92, 30, 30, 0.05)', radius: 8 }}
                      />
                      <Bar 
                        dataKey="value" 
                        name="Scholars"
                        radius={[8, 8, 0, 0]}
                        maxBarSize={60}
                      >
                        {yearBreakdownData.map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={COLOR_ALT_COLORS[index % COLOR_ALT_COLORS.length]} 
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Legend list panel */}
                <div className="bg-[#FCFAF6] rounded-2xl p-5 border border-orange-100/30 flex flex-col justify-between" id="members-by-year-legend-panel">
                  <div className="space-y-4">
                    <h3 className="font-heading font-extrabold text-[#231F20] text-xs uppercase tracking-wider font-mono">
                      Chapter distribution
                    </h3>
                    <div className="space-y-3.5">
                      {yearBreakdownData.map((item, index) => {
                        const total = members.length || 1;
                        const percentage = Math.round((item.value / total) * 100);
                        return (
                          <div key={item.name} className="flex items-center justify-between text-xs">
                            <div className="flex items-center space-x-2.5">
                              <span 
                                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                                style={{ backgroundColor: COLOR_ALT_COLORS[index % COLOR_ALT_COLORS.length] }}
                              />
                              <span className="font-bold text-gray-750">{item.name}</span>
                            </div>
                            <div className="font-mono text-gray-400 font-bold flex items-center space-x-2">
                              <span className="text-gray-900 font-extrabold">{item.value}</span>
                              <span>({percentage}%)</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-t border-orange-100/40 pt-4 mt-4 flex items-center justify-between text-xs font-mono">
                    <span className="text-gray-400 font-bold">Roster Coverage</span>
                    <span className="font-extrabold text-[#5C1E1E] bg-white border border-orange-150 px-2.5 py-1 rounded-lg">
                      100.0% Verified
                    </span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
