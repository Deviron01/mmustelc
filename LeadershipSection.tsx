import React, { useState } from 'react';
import { getStoredLeaders } from '../lib/stateStore';
import { ChapterLeader, ChapterPatron, User } from '../types';
import { Mail, GraduationCap, Award, MapPin, Edit, Save, X } from 'lucide-react';

interface LeadershipSectionProps {
  currentUser?: User | null;
  patron?: ChapterPatron | null;
  leaders?: ChapterLeader[];
  onUpdatePatron?: (updatedPatron: ChapterPatron) => void;
  onOpenAllLeaders?: () => void;
}

export default function LeadershipSection({ 
  currentUser, 
  patron, 
  leaders: propsLeaders,
  onUpdatePatron, 
  onOpenAllLeaders 
}: LeadershipSectionProps) {
  const leaders = propsLeaders || getStoredLeaders();

  const finalPatron = patron || {
    name: 'Dr. Beatrice Wangila',
    title: 'Dean of Students',
    description: "MMUST Equity Leaders Chapter runs in complete integration with Masinde Muliro University's administration. Dr. Wangila supports academic registration approvals, project validation, and campus coordination for all EGF events.",
    imageUrl: ''
  };

  const [isEditingPatron, setIsEditingPatron] = useState(false);
  const [editName, setEditName] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editImageUrl, setEditImageUrl] = useState('');

  const startEditing = () => {
    setEditName(finalPatron.name);
    setEditTitle(finalPatron.title);
    setEditDescription(finalPatron.description);
    setEditImageUrl(finalPatron.imageUrl || '');
    setIsEditingPatron(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim() || !editTitle.trim() || !editDescription.trim()) {
      return;
    }
    if (onUpdatePatron) {
      onUpdatePatron({
        name: editName.trim(),
        title: editTitle.trim(),
        description: editDescription.trim(),
        imageUrl: editImageUrl.trim()
      });
    }
    setIsEditingPatron(false);
  };

  return (
    <section className="py-16 sm:py-24 bg-white" id="chapter-leadership-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title Headings */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#E29E25] bg-amber-50 px-3 py-1 rounded-full">
            Executive Committee 2026/2027
          </span>
          <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight mt-3">
            Our Dynamic <span className="text-equity-brown">Leadership Team</span>
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-2">
            The MMUST ELC Chapter Executive Commitee is comprised of dedicated student scholars, overseeing chapter projects and strengthening partnerships with Equity Group Foundation sponsors.
          </p>

          {onOpenAllLeaders && (
            <div className="mt-5 flex justify-center">
              <button
                onClick={onOpenAllLeaders}
                className="inline-flex items-center space-x-2 bg-[#5C1E1E] hover:bg-amber-950 text-white font-bold text-xs sm:text-sm py-2.5 px-6 rounded-xl transition cursor-pointer shadow-md"
                id="view-all-leaders-top-cta"
              >
                <span>View All Leaders</span>
                <span className="text-equity-amber font-bold">&rarr;</span>
              </button>
            </div>
          )}
        </div>

        {/* Leaders Grid Layout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8" id="leadership-grid">
          {leaders.map((leader, index) => {
            return (
              <div
                key={leader.id || index}
                id={`leader-card-${index}`}
                className="bg-[#FCFAF6] border border-orange-50 rounded-3xl p-6 flex flex-col justify-between hover:shadow-lg transition-all duration-300 group"
              >
                <div>
                  {/* Portrait Placeholder/Layout */}
                  <div className="relative mb-6 rounded-2xl overflow-hidden aspect-video bg-orange-100 flex items-center justify-center">
                    <img
                      src={leader.imageUrl}
                      alt={leader.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    
                    {/* Role Overlay badge */}
                    <div className="absolute bottom-3 left-3 bg-equity-brown text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow-md border border-orange-200">
                      {leader.role}
                    </div>
                  </div>

                  {/* Leader details */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-heading font-extrabold text-[#231F20] text-lg">
                        {leader.name}
                      </h3>
                      <span className="text-[10px] font-mono bg-amber-100/60 text-equity-brown font-bold px-2 py-0.5 rounded-md">
                        {leader.scholarCode}
                      </span>
                    </div>

                    {/* Academic course & stats */}
                    <div className="flex items-center space-x-1.5 text-xs text-gray-500">
                      <GraduationCap className="w-4 h-4 text-equity-amber flex-shrink-0" />
                      <span>{leader.course} &bull; {leader.year}</span>
                    </div>

                    {/* Quote Box */}
                    <div className="pt-4 border-t border-orange-100/50 mt-4">
                      <p className="text-xs text-gray-600 italic leading-relaxed line-clamp-3">
                        &ldquo;{leader.quote}&rdquo;
                      </p>
                    </div>
                  </div>
                </div>

                {/* Footer action badge */}
                <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400">
                  <span className="flex items-center space-x-1">
                    <MapPin className="w-3.5 h-3.5 text-red-500" />
                    <span>MMUST Main Campus</span>
                  </span>
                  <span className="hover:text-equity-amber cursor-pointer flex items-center space-x-0.5">
                    <Mail className="w-3.5 h-3.5" />
                    <span>Contact ELC</span>
                  </span>
                </div>

              </div>
            );
          })}
        </div>

        {onOpenAllLeaders && (
          <div className="mt-12 text-center" id="view-all-leaders-bottom-container">
            <button
              onClick={onOpenAllLeaders}
              className="inline-flex items-center space-x-2 bg-[#FCFAF6] border border-[#5C1E1E]/40 hover:bg-orange-50/35 text-equity-brown font-bold text-xs py-3 px-8 rounded-xl transition cursor-pointer"
            >
              <span>View All Chapter Executive Officers ({leaders.length})</span>
              <span className="text-equity-amber font-black">&rarr;</span>
            </button>
          </div>
        )}

        {/* Chapter Patron Highlight card */}
        <div className="mt-16 bg-gradient-to-r from-equity-brown to-amber-950 rounded-3xl p-8 sm:p-10 text-white relative overflow-hidden shadow-xl" id="patron-badge">
          {/* Decorative design */}
          <div className="absolute top-0 right-0 w-24 h-full bg-white/5 skew-x-12 transform origin-top-right -z-10" />
          
          {!isEditingPatron ? (
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
              <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="w-16 h-16 bg-white/10 rounded-full overflow-hidden flex items-center justify-center text-equity-amber border border-white/20 flex-shrink-0">
                  {finalPatron.imageUrl ? (
                    <img 
                      src={finalPatron.imageUrl} 
                      alt={finalPatron.name} 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <Award className="w-8 h-8" />
                  )}
                </div>
                
                <div className="text-center md:text-left space-y-2">
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                    <span className="text-[10px] font-mono tracking-wider font-bold text-equity-amber uppercase px-2 py-0.5 bg-white/10 rounded-md">
                      Chapter Patronage
                    </span>
                  </div>
                  <h3 className="font-heading font-extrabold text-xl">
                    {finalPatron.name} &bull; <span className="text-equity-amber">{finalPatron.title}</span>
                  </h3>
                  <p className="text-xs text-gray-300 max-w-3xl leading-relaxed">
                    {finalPatron.description}
                  </p>
                </div>
              </div>

              {currentUser?.role === 'admin' && (
                <button
                  onClick={startEditing}
                  className="flex items-center space-x-1.5 bg-white/10 hover:bg-white/20 border border-white/20 hover:border-white/30 text-white font-bold text-xs py-2.5 px-4 rounded-xl transition cursor-pointer font-sans"
                  id="edit-patron-btn"
                >
                  <Edit className="w-3.5 h-3.5 text-equity-amber" />
                  <span>Edit Patron Details</span>
                </button>
              )}
            </div>
          ) : (
            /* Editing Patron Form context */
            <form onSubmit={handleSave} className="space-y-5 relative z-10 animate-fade-in" id="patron-edit-form">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center space-x-2">
                  <Edit className="w-4 h-4 text-equity-amber" />
                  <h4 className="font-heading font-extrabold text-white text-sm uppercase font-mono tracking-wider">
                    Edit Patron Credentials & Bio
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditingPatron(false)}
                  className="text-gray-300 hover:text-white text-xs font-bold"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="space-y-1 md:col-span-1 border-none">
                  <label className="text-[10px] font-bold text-gray-250 uppercase font-mono">Patron Name</label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-white/10 text-xs focus:outline-none focus:border-equity-amber bg-white/10 text-white"
                    placeholder="e.g. Dr. Beatrice Wangila"
                  />
                </div>

                <div className="space-y-1 md:col-span-1">
                  <label className="text-[10px] font-bold text-gray-250 uppercase font-mono">Patron Title / Designation</label>
                  <input
                    type="text"
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-white/10 text-xs focus:outline-none focus:border-equity-amber bg-white/10 text-white/90"
                    placeholder="e.g. Dean of Students"
                  />
                </div>

                <div className="space-y-1 md:col-span-1">
                  <label className="text-[10px] font-bold text-gray-250 uppercase font-mono">Portrait Photo Link URL (Optional)</label>
                  <input
                    type="url"
                    value={editImageUrl}
                    onChange={(e) => setEditImageUrl(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-white/10 text-xs focus:outline-none focus:border-equity-amber bg-white/10 text-white font-mono"
                    placeholder="URL address for portrait link"
                  />
                </div>

                <div className="space-y-1 md:col-span-3">
                  <label className="text-[10px] font-bold text-gray-250 uppercase font-mono">Biography & Advocacy Statement</label>
                  <textarea
                    required
                    rows={3}
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="w-full p-4 rounded-xl border border-white/10 text-xs focus:outline-none focus:border-equity-amber bg-white/10 text-white leading-relaxed"
                    placeholder="Describe how the patronage supports MMUST Equity Leaders..."
                  />
                </div>
              </div>

              <div className="flex items-center space-x-3 pt-3 border-t border-white/10">
                <button
                  type="submit"
                  className="bg-[#5C1E1E] hover:bg-amber-950 text-white font-bold text-xs py-2.5 px-6 rounded-xl transition flex items-center space-x-1.5 cursor-pointer shadow-md border border-orange-200/20"
                >
                  <Save className="w-3.5 h-3.5 text-equity-amber" />
                  <span>Apply Patron Update</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditingPatron(false)}
                  className="bg-white/10 hover:bg-white/20 text-gray-200 hover:text-white font-bold text-xs py-2.5 px-5 rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

        </div>

      </div>
    </section>
  );
}
