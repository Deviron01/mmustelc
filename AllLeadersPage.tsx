import React, { useState } from 'react';
import { ChapterLeader, User, DeleteConfirmRequest } from '../types';
import { 
  Award, Shield, CheckCircle, AlertCircle, PlusCircle, Trash2, 
  Edit, Save, BookOpen, Quote, Mail, Sparkles, Search, UserCheck, X, RefreshCw
} from 'lucide-react';

interface AllLeadersPageProps {
  currentUser: User | null;
  leaders: ChapterLeader[];
  onAddLeader: (leader: Omit<ChapterLeader, 'id'>) => void;
  onUpdateLeader: (leader: ChapterLeader) => void;
  onDeleteLeader: (leaderId: string) => void;
  onResetLeaders: () => void;
  onBackToHome: () => void;
  onRequestConfirm: (req: DeleteConfirmRequest) => void;
}


const DEFAULT_PORTRAIT_PRESETS = [
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=300',
  'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&q=80&w=300',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=300',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300'
];

export default function AllLeadersPage({
  currentUser,
  leaders,
  onAddLeader,
  onUpdateLeader,
  onDeleteLeader,
  onResetLeaders,
  onBackToHome,
  onRequestConfirm
}: AllLeadersPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal / Form trigger states
  const [isAdding, setIsAdding] = useState(false);
  const [editingLeader, setEditingLeader] = useState<ChapterLeader | null>(null);
  
  // Form fields state
  const [formName, setFormName] = useState('');
  const [formRole, setFormRole] = useState('');
  const [formCourse, setFormCourse] = useState('');
  const [formYear, setFormYear] = useState('Year 3');
  const [formScholarCode, setFormScholarCode] = useState('');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formQuote, setFormQuote] = useState('');

  // Alerts
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isAdmin = currentUser?.role === 'admin';

  // Filter leaders list
  const filteredLeaders = leaders.filter(leader => 
    leader.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    leader.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
    leader.course.toLowerCase().includes(searchQuery.toLowerCase()) ||
    leader.scholarCode.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const triggerAlert = (msg: string, isError = false) => {
    if (isError) {
      setErrorMsg(msg);
      setTimeout(() => setErrorMsg(null), 4000);
    } else {
      setSuccessMsg(msg);
      setTimeout(() => setSuccessMsg(null), 4000);
    }
  };

  const handleStartAdd = () => {
    setFormName('');
    setFormRole('');
    setFormCourse('');
    setFormYear('Year 3');
    setFormScholarCode('EGF-');
    // random image preset
    const randomImg = DEFAULT_PORTRAIT_PRESETS[Math.floor(Math.random() * DEFAULT_PORTRAIT_PRESETS.length)];
    setFormImageUrl(randomImg);
    setFormQuote('');
    setIsAdding(true);
    setEditingLeader(null);
  };

  const handleStartEdit = (leader: ChapterLeader) => {
    setEditingLeader(leader);
    setFormName(leader.name);
    setFormRole(leader.role);
    setFormCourse(leader.course);
    setFormYear(leader.year);
    setFormScholarCode(leader.scholarCode);
    setFormImageUrl(leader.imageUrl);
    setFormQuote(leader.quote);
    setIsAdding(false);
  };

  const validateForm = () : boolean => {
    if (!formName.trim() || !formRole.trim() || !formCourse.trim() || !formScholarCode.trim() || !formQuote.trim()) {
      triggerAlert('Please fulfill all required input fields of the leader descriptor form.', true);
      return false;
    }
    return true;
  };

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const leaderData = {
      name: formName.trim(),
      role: formRole.trim(),
      course: formCourse.trim(),
      year: formYear,
      scholarCode: formScholarCode.trim().toUpperCase(),
      imageUrl: formImageUrl.trim() || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=300',
      quote: formQuote.trim()
    };

    if (editingLeader) {
      // Update action
      onUpdateLeader({
        ...leaderData,
        id: editingLeader.id
      });
      triggerAlert(`Successfully revised credentials for chapter executive ${leaderData.name}`);
      setEditingLeader(null);
    } else {
      // Create action
      onAddLeader(leaderData);
      triggerAlert(`Welcome as the newly appointed Chapter Executive Officer: ${leaderData.name}!`);
      setIsAdding(false);
    }
  };

  const handleDelete = (id: string, name: string) => {
    onRequestConfirm({
      title: 'Retire Executive Officer',
      message: `Are you absolutely sure you want to retire and decommission "${name}" from the MMUST ELC Executive Committee roster? This will immediately remove their access profile from active leadership oversight.`,
      itemType: 'Executive Leader',
      itemName: name,
      onConfirm: () => {
        onDeleteLeader(id);
        triggerAlert(`Executive officer "${name}" decommissioned successfully.`);
      }
    });
  };

  const handleRestoreDefaults = () => {
    if (window.confirm('Revert entire executive board back to original founder delegates? This replaces all adjustments.')) {
      onResetLeaders();
      triggerAlert('Reinstated founder delegate committee portfolio successfully.');
    }
  };

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" id="all-leaders-page">
      
      {/* Upper Navigation Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-orange-100 pb-6 mb-10 gap-4">
        <div>
          <button
            onClick={onBackToHome}
            className="text-xs font-bold text-equity-brown hover:text-amber-950 font-sans flex items-center space-x-1 mb-2 cursor-pointer"
          >
            <span>&larr; Back to Main Portal</span>
          </button>
          <div className="flex items-center space-x-2">
            <Award className="w-6 h-6 text-equity-amber" />
            <h1 className="font-heading font-extrabold text-[#231F20] text-2xl sm:text-3xl">
              National Executive High Committee
            </h1>
          </div>
          <p className="text-xs text-gray-500 mt-1 leading-relaxed">
            The full official roll of MMUST ELC administrative officers, and committee delegation credentials.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {isAdmin && (
            <>
              <button
                onClick={handleStartAdd}
                className="bg-[#5C1E1E] hover:bg-amber-950 text-white font-bold text-xs py-2.5 px-4 rounded-xl transition flex items-center space-x-1.5 cursor-pointer shadow-md"
                id="add-new-leader-btn"
              >
                <PlusCircle className="w-4 h-4 text-equity-amber" />
                <span>Appoint New Executive</span>
              </button>
            </>
          )}

          <button
            onClick={onBackToHome}
            className="bg-white border border-[#5C1E1E]/40 text-equity-brown hover:bg-orange-50/10 text-xs font-bold py-2.5 px-4 rounded-xl transition"
          >
            Main Dashboard
          </button>
        </div>
      </div>

      {/* SUCCESS / ERROR ALERTS DISPLAY */}
      {successMsg && (
        <div className="max-w-4xl mx-auto mb-8 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs flex items-center space-x-2 animate-fade-in shadow-xs">
          <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="max-w-4xl mx-auto mb-8 p-4 bg-red-50 border border-red-200 text-red-800 rounded-2xl text-xs flex items-center space-x-2 animate-fade-in shadow-xs">
          <AlertCircle className="w-4 h-4 text-red-650 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* CORE TWO-COLUMN PANEL DESIGN: FORM & GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: ADD / EDIT OVERLAY PANEL FOR ADMINS ONLY (5 COLS) */}
        {(isAdding || editingLeader) && isAdmin ? (
          <div className="lg:col-span-5 bg-white border-2 border-orange-200/90 rounded-3xl p-6 sm:p-8 space-y-6 shadow-md relative" id="leader-form-panel">
            
            <button
              onClick={() => {
                setIsAdding(false);
                setEditingLeader(null);
              }}
              className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-gray-600 transition"
              title="Close editor form"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <span className="text-[9px] bg-red-100 text-red-900 font-bold px-2 py-0.5 rounded uppercase font-mono tracking-wider">
                Executive Desk Administration
              </span>
              <h3 className="font-heading font-extrabold text-[#231F20] text-lg">
                {editingLeader ? 'Revise Executive Details' : 'Appoint New Executive Officer'}
              </h3>
              <p className="text-[11px] text-gray-550 leading-relaxed">
                Provide legal EGF scholar coordinates and high-committee role allocations.
              </p>
            </div>

            <form onSubmit={handleSaveSubmit} className="space-y-4">
              
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-600 uppercase font-mono">Full Name of Officer</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Collins Cheruiyot"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-250 text-xs focus:outline-none focus:border-equity-brown bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-600 uppercase font-mono">ELC Portfolio Role</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Chapter Secretary"
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-250 text-xs focus:outline-none focus:border-equity-brown bg-white font-sans"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-600 uppercase font-mono">Scholar Code</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. EGF-9502"
                    value={formScholarCode}
                    onChange={(e) => setFormScholarCode(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-250 text-xs font-mono focus:outline-none focus:border-equity-brown bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2 space-y-1">
                  <label className="text-[10px] font-bold text-gray-600 uppercase font-mono">Undergraduate Course</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. BSc. Computer Science"
                    value={formCourse}
                    onChange={(e) => setFormCourse(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-250 text-xs focus:outline-none focus:border-equity-brown bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-600 uppercase font-mono">Study Year</label>
                  <select
                    value={formYear}
                    onChange={(e) => setFormYear(e.target.value)}
                    className="w-full px-2 py-2 rounded-xl border border-gray-250 text-xs focus:outline-none focus:border-equity-brown bg-white"
                  >
                    <option value="Year 1">Year 1</option>
                    <option value="Year 2">Year 2</option>
                    <option value="Year 3">Year 3</option>
                    <option value="Year 4">Year 4</option>
                    <option value="Year 5">Year 5</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-600 uppercase font-mono">Portrait Photo Link URL</label>
                <input
                  type="url"
                  placeholder="Paste direct portrait photo link"
                  value={formImageUrl}
                  onChange={(e) => setFormImageUrl(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-250 text-xs focus:outline-none focus:border-equity-brown bg-white text-gray-500 font-mono"
                />
                
                {/* Rapid photo library presets selector */}
                <div className="pt-2">
                  <p className="text-[9px] text-gray-400 mb-1 font-semibold uppercase">Or Choose Quick Preset Portrait:</p>
                  <div className="flex gap-1.5 flex-wrap">
                    {DEFAULT_PORTRAIT_PRESETS.map((preset, pIdx) => (
                      <button
                        key={pIdx}
                        type="button"
                        onClick={() => setFormImageUrl(preset)}
                        className={`w-6 h-6 rounded-full overflow-hidden border-2 transition ${
                          formImageUrl === preset ? 'border-red-650 opacity-100 scale-110' : 'border-gray-200 opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img src={preset} alt="preset" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-600 uppercase font-mono">Executive Manifesto & Quote</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Share a vision quote for other EGF scholars..."
                  value={formQuote}
                  onChange={(e) => setFormQuote(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-250 text-xs focus:outline-none focus:border-equity-brown bg-white font-sans text-gray-700 leading-normal"
                />
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
                <button
                  type="submit"
                  className="flex-grow bg-[#5C1E1E] hover:bg-amber-950 text-white font-bold text-xs py-3 px-4 rounded-xl transition flex items-center justify-center space-x-1.5 cursor-pointer shadow-md"
                >
                  <Save className="w-4 h-4 text-equity-amber" />
                  <span>{editingLeader ? 'Apply Modifications' : 'Confirm Appointment'}</span>
                </button>
                
                <button
                  type="button"
                  onClick={() => {
                    setIsAdding(false);
                    setEditingLeader(null);
                  }}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-bold py-3 px-4 rounded-xl transition"
                >
                  Cancel
                </button>
              </div>

            </form>

          </div>
        ) : (
          /* DEFAULT INFO BOX WHEN FORM IS NOT VISIBLE */
          <div className="lg:col-span-5 bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
            
            <div className="space-y-3">
              <span className="text-[10px] bg-orange-100/50 text-[#5C1E1E] font-bold px-3 py-1 rounded-full uppercase tracking-wider font-mono">
                Pillars of EGF Leadership
              </span>
              <h3 className="font-heading font-extrabold text-[#231F20] text-base">
                Governance & High Stewardship
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Chapter executives are legally bound to serve with transparency, promote high scholastic average (above CGPA 3.0), and maintain regular communication pipelines between MMUST hierarchy and Equity Group corporate offices.
              </p>
            </div>

            <div className="space-y-4 pt-4 border-t border-gray-100" id="executive-office-info">
              <div className="flex items-start space-x-3 text-xs text-gray-600">
                <div className="p-1.5 bg-orange-50 rounded-lg text-equity-amber">
                  <Shield className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-805">Yearly Democratic Elections</h4>
                  <p className="text-[11px] text-gray-400 mt-0.5">Appointed leaders hold office for one calendar academic cycle unless dissolved by 2/3 chapter quorum.</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 text-xs text-gray-600">
                <div className="p-1.5 bg-orange-50 rounded-lg text-equity-amber">
                  <UserCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-805">Equity Code Enforcement</h4>
                  <p className="text-[11px] text-gray-400 mt-0.5">Must maintain clean records with MMUST student affairs disciplinary department and high-school wings mentoring log checks.</p>
                </div>
              </div>
            </div>

            {isAdmin && !isAdding && !editingLeader && (
              <div className="pt-2">
                <button
                  onClick={handleStartAdd}
                  className="w-full bg-[#FCFAF6] border border-dashed border-[#5C1E1E]/30 hover:border-[#5C1E1E] hover:bg-orange-50/20 text-equity-brown text-xs font-bold py-3 px-4 rounded-xl transition flex items-center justify-center space-x-1"
                >
                  <PlusCircle className="w-4 h-4 text-equity-amber" />
                  <span>Appoint Dynamic Committee Member</span>
                </button>
              </div>
            )}

          </div>
        )}

        {/* RIGHT COLUMN: SEARCHABLE SEARCH BOARD & GRID OF MEMBERS (7 COLS) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* SEARCH COMPONENT & DIRECTORY COUNT */}
          <div className="bg-white border border-orange-50/50 rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-center gap-3">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-gray-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search by name, code, major..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-1.5 text-xs text-gray-805 bg-[#FCFAF6] rounded-xl border border-orange-100/40 focus:outline-none focus:border-equity-brown font-sans"
              />
            </div>

            <div className="text-[11px] font-mono font-bold text-gray-500 whitespace-nowrap bg-orange-50 px-3 py-1 rounded-lg border border-orange-100/30">
              Active Executive Roll: <strong className="text-equity-brown">{filteredLeaders.length}</strong> officers
            </div>
          </div>

          {/* DYNAMIC CARD GRID */}
          {filteredLeaders.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6" id="all-leaders-grid-container">
              {filteredLeaders.map((lead) => (
                <div
                  key={lead.id}
                  className="bg-white border border-gray-100 rounded-3xl p-5 flex flex-col justify-between hover:shadow-md transition group"
                >
                  <div>
                    {/* Portrait Frame */}
                    <div className="relative mb-4 rounded-2xl overflow-hidden aspect-video bg-orange-50 flex items-center justify-center border border-orange-50">
                      <img
                        src={lead.imageUrl}
                        alt={lead.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-102 transition"
                      />
                      <div className="absolute bottom-2.5 left-2.5 bg-equity-brown text-white text-[10px] font-bold px-2.5 py-1 rounded-md shadow-xs border border-orange-200/25">
                        {lead.role}
                      </div>
                    </div>

                    {/* Details content */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-1">
                        <h4 className="font-heading font-extrabold text-sm text-[#231F20] truncate">
                          {lead.name}
                        </h4>
                        <span className="text-[9px] font-mono bg-orange-50 text-equity-brown font-bold px-1.5 py-0.5 rounded flex-shrink-0">
                          {lead.scholarCode}
                        </span>
                      </div>

                      <div className="text-[11px] text-gray-400 font-sans flex items-center space-x-1">
                        <BookOpen className="w-3.5 h-3.5 text-equity-amber flex-shrink-0" />
                        <span className="truncate">{lead.course} &bull; {lead.year}</span>
                      </div>

                      {/* Vision Quote Box */}
                      <div className="pt-3 border-t border-dashed border-gray-100 mt-3 relative pl-4">
                        <Quote className="w-3 h-3 text-equity-amber/40 absolute left-0 top-3.5" />
                        <p className="text-[11px] text-gray-550 italic leading-relaxed line-clamp-3">
                          {lead.quote}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* ADMIN CONTROL ACCENTS AT BOTTOM OF CARD */}
                  <div className="mt-5 pt-3 border-t border-gray-100 flex items-center justify-between text-[10px] text-gray-400">
                    <span className="font-mono text-gray-400 text-[10px]">Steward Code: Certified</span>

                    {isAdmin && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleStartEdit(lead)}
                          className="p-1 px-2.5 border border-orange-200 hover:border-[#5C1E1E] hover:bg-orange-50 text-blue-600 font-bold rounded-lg transition cursor-pointer flex items-center space-x-0.5"
                          title="Modify details"
                        >
                          <Edit className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => handleDelete(lead.id, lead.name)}
                          className="p-1 px-2 border border-red-150 hover:bg-red-50 text-red-600 font-bold rounded-lg transition cursor-pointer flex items-center space-x-0.5"
                          title="Purge / Retire leader"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Retire</span>
                        </button>
                      </div>
                    )}
                  </div>

                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-12 text-center border border-gray-150 space-y-4">
              <div className="w-14 h-14 bg-orange-50 rounded-full flex items-center justify-center text-orange-400 mx-auto">
                <Search className="w-6 h-6 text-equity-amber" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-gray-800 text-sm">No executive committee officers meet your search criteria</h4>
                <p className="text-xs text-gray-400 max-w-xs mx-auto">
                  Try clearing filters or search spelling guidelines.
                </p>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
