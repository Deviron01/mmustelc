import { useState } from 'react';
import { ChapterEvent, User } from '../types';
import { Calendar, MapPin, CheckCircle2, Award, Filter, Sparkles, AlertCircle, Ticket, ExternalLink } from 'lucide-react';
import EventCountdown from './EventCountdown';

interface EventsSectionProps {
  events: ChapterEvent[];
  currentUser: User | null;
  onOpenPortal: () => void;
  onToggleRSVP: (eventId: string) => void;
  onUpdateEvent?: (updatedEvent: ChapterEvent) => void;
}

export default function EventsSection({
  events,
  currentUser,
  onOpenPortal,
  onToggleRSVP,
  onUpdateEvent,
}: EventsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [rsvpAuthError, setRsvpAuthError] = useState<string | null>(null);

  const categories = ['All', 'Mentorship', 'Community Service', 'Academics', 'Leadership'];

  const filteredEvents = selectedCategory === 'All'
    ? events
    : events.filter(e => e.category === selectedCategory);

  const handleRSVPClick = (eventId: string) => {
    if (!currentUser) {
      setRsvpAuthError(eventId);
      // Automatically clear after a few seconds
      setTimeout(() => {
        setRsvpAuthError(null);
      }, 5000);
      return;
    }
    onToggleRSVP(eventId);
  };

  // Helper to format ISO date beautifully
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

  return (
    <section className="py-16 sm:py-24 bg-orange-50/20" id="chapter-events-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title Block */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div className="space-y-3 max-w-xl">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#E29E25]">
              Calendar & Engagements
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
              Upcoming <span className="text-equity-brown">Chapter Events</span>
            </h2>
            <p className="text-xs sm:text-sm text-gray-500">
              Join MMUST Equity Scholars in active community training, leadership summits, and public green actions in Western Kenya.
            </p>
          </div>

          {/* Filtering control */}
          <div className="flex items-center space-x-2 mt-6 md:mt-0 flex-wrap gap-y-2">
            <Filter className="w-4 h-4 text-gray-400 mr-1 flex-shrink-0" />
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 ${
                  selectedCategory === cat
                    ? 'bg-equity-brown text-white shadow-xs'
                    : 'bg-white text-gray-600 border border-gray-100 hover:bg-orange-50/30'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Events Grid Deck */}
        {filteredEvents.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-orange-50/50">
            <Sparkles className="w-10 h-10 text-orange-200 mx-auto mb-4" />
            <h3 className="text-base font-bold text-gray-800">No events found</h3>
            <p className="text-xs text-gray-400 mt-1">Check back later or change your category filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8" id="events-grid-deck">
            {filteredEvents.map((ev) => {
              const isRsvpErrorActive = rsvpAuthError === ev.id;
              const isUserAttending = currentUser ? ev.registeredEmails.includes(currentUser.email) : false;

              return (
                <div
                  key={ev.id}
                  id={`event-card-${ev.id}`}
                  className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    
                    {/* Event Tag */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-1.5 flex-wrap">
                        <span className={`text-[10px] font-mono uppercase font-bold tracking-wider px-3 py-1 rounded-full ${
                          ev.category === 'Mentorship' ? 'bg-orange-50 text-equity-amber border border-orange-100' :
                          ev.category === 'Community Service' ? 'bg-red-50 text-equity-brown border border-red-100' :
                          ev.category === 'Academics' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                          'bg-stone-50 text-stone-800 border border-stone-200'
                        }`}>
                          {ev.category}
                        </span>
                        {ev.isPassed && (
                          <span className="text-[10px] font-mono uppercase font-bold tracking-wider bg-zinc-100 text-zinc-650 border border-zinc-200 px-3 py-1 rounded-full">
                            Passed
                          </span>
                        )}
                      </div>
                      
                      <span className="text-xs font-mono font-medium text-gray-400 flex items-center space-x-1">
                        <Award className="w-3.5 h-3.5 text-equity-amber" />
                        <span>EGF Sanctioned</span>
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="font-heading font-extrabold text-gray-900 text-lg sm:text-xl line-clamp-2">
                      {ev.title}
                    </h3>

                    {/* Description */}
                    <p className="text-xs text-gray-500 leading-relaxed line-clamp-3">
                      {ev.description}
                    </p>

                    {/* Meta Details List */}
                    <div className="space-y-2 pt-2 border-t border-gray-50">
                      <div className="flex items-center space-x-2 text-xs text-gray-600">
                        <Calendar className="w-4 h-4 text-equity-amber flex-shrink-0" />
                        <span className="font-medium">{formatEventDate(ev.date)}</span>
                      </div>
                      
                      <div className="flex items-center space-x-2 text-xs text-gray-600">
                        <MapPin className="w-4 h-4 text-equity-brown flex-shrink-0" />
                        <span className="line-clamp-1">{ev.venue}</span>
                      </div>

                      {/* Registration fee display field */}
                      <div className="flex items-center space-x-2 text-xs text-gray-600">
                        <Ticket className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        <span className="font-medium">
                          Registration Fee: <span className="text-emerald-700 font-bold font-mono text-xs">{ev.registrationFee || 'Free'}</span>
                        </span>
                      </div>
                    </div>

                    {/* Countdown Timer */}
                    <EventCountdown eventDate={ev.date} isPassed={ev.isPassed} />

                  </div>

                  {/* Actions Area */}
                  <div className="mt-6 pt-5 border-t border-gray-50 flex flex-col space-y-3">
                    
                    {/* Error Warn when non-member tries to RSVP */}
                    {isRsvpErrorActive && (
                      <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex items-start space-x-2 animate-fade-in">
                        <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold">Member authentication required</p>
                          <p className="text-[11px] text-red-600 mt-0.5">
                            Please log in or register your Scholar Code to RSVP for chapter initiatives.
                          </p>
                          <button
                            onClick={onOpenPortal}
                            className="mt-2 text-[11px] font-bold text-equity-brown underline hover:text-amber-900 block"
                          >
                            Go to Login &rsaquo;
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Feedback Link displays for Passed events */}
                    {ev.isPassed && (
                      <div className="bg-orange-50/40 p-4 rounded-2xl border border-orange-100/30 text-xs space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-equity-brown text-[11px] uppercase tracking-wider font-mono">Initiative Concluded</span>
                          <span className="text-[10px] text-gray-400">RSVP Closed</span>
                        </div>
                        {ev.feedbackLink ? (
                          <div className="space-y-1.5 pt-1">
                            <p className="text-gray-500 text-[11px] leading-snug">
                              Members are highly encouraged to fill out learning outcomes & session feedback surveys.
                            </p>
                            <a
                              href={ev.feedbackLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center space-x-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] py-2 px-3.5 rounded-lg transition"
                            >
                              <span>Submit Participant Feedback</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        ) : (
                          <p className="text-gray-400 italic text-[11px]">
                            Feedback survey links will be supplied by Chapter Administrators soon. Thank you for attending.
                          </p>
                        )}
                      </div>
                    )}

                    {!ev.isPassed && (
                      <div className="flex items-center justify-between">
                        <div className="flex flex-col">
                          <span className="text-xs text-gray-400 font-medium">Scholars Confirmed</span>
                          <span id={`attendees-count-${ev.id}`} className="text-sm font-bold text-gray-800">
                            {ev.attendeesCount} Attending
                          </span>
                        </div>

                        <button
                          id={`rsvp-btn-${ev.id}`}
                          onClick={() => handleRSVPClick(ev.id)}
                          className={`px-5 py-2.5 rounded-xl font-bold text-xs transition duration-200 flex items-center space-x-1.5 ${
                            isUserAttending
                              ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-xs'
                              : 'bg-equity-brown hover:bg-amber-900 text-white'
                          }`}
                        >
                          {isUserAttending ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Going</span>
                            </>
                          ) : (
                            <span>RSVP for Event</span>
                          )}
                        </button>
                      </div>
                    )}

                    {/* Admin Interactive feedback link and state overrides on the fly */}
                    {currentUser?.role === 'admin' && (
                      <div className="mt-3 bg-red-50/20 rounded-2xl p-4 border border-red-100 flex flex-col space-y-3">
                        <p className="text-[10px] uppercase font-mono font-bold text-red-850 tracking-wider">Chapter Officer Controls</p>
                        
                        <div className="flex items-center justify-between text-xs text-gray-700">
                          <span>Activity Status:</span>
                          <button
                            onClick={() => {
                              if (onUpdateEvent) {
                                onUpdateEvent({
                                  ...ev,
                                  isPassed: !ev.isPassed
                                });
                              }
                            }}
                            className={`px-3 py-1 rounded-lg text-[10px] font-extrabold transition ${
                              ev.isPassed 
                                ? 'bg-zinc-200 text-zinc-750 hover:bg-zinc-300' 
                                : 'bg-red-100 text-red-700 hover:bg-red-200'
                            }`}
                          >
                            {ev.isPassed ? 'Convert back to Upcoming' : 'Mark Event as Passed'}
                          </button>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] text-gray-500 font-bold uppercase block tracking-wider font-mono">Feedback Survey Link URL</label>
                          <div className="flex space-x-2">
                            <input
                              type="url"
                              placeholder="https://forms.gle/..."
                              defaultValue={ev.feedbackLink || ''}
                              id={`feedback-link-input-${ev.id}`}
                              className="bg-white px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs flex-grow focus:outline-none focus:border-equity-brown font-mono"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const val = (document.getElementById(`feedback-link-input-${ev.id}`) as HTMLInputElement)?.value || '';
                                if (onUpdateEvent) {
                                  onUpdateEvent({
                                    ...ev,
                                    feedbackLink: val.trim()
                                  });
                                  alert(`Successfully and securely updated survey feedback link for: ${ev.title}`);
                                }
                              }}
                              className="bg-[#231F20] hover:bg-black text-white px-3.5 py-1.5 rounded-lg text-[11px] font-bold transition"
                            >
                              Save Link
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </section>
  );
}
