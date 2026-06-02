import React, { useState, useEffect } from 'react';
import { User, DeleteConfirmRequest } from '../types';
import { 
  FileText, UploadCloud, Trash2, Download, CheckCircle, Scale, 
  AlertCircle, Shield, Calendar, Award, Info, FileDown
} from 'lucide-react';

interface ConstitutionPageProps {
  currentUser: User | null;
  onRequestConfirm: (req: DeleteConfirmRequest) => void;
}

interface ConstitutionFile {
  fileName: string;
  fileSize: string;
  uploadedBy: string;
  uploadedByEmail: string;
  uploadDate: string;
  pdfDataUrl: string;
  version: string;
}

// Minimal valid single-page PDF in base64 format representing our default chapter constitution
const DEFAULT_PDF_BASE64 = 'data:application/pdf;base64,JVBERi0xLjQKMSAwIG9iaidbIDIgMCBSXSBbIDMgMCBSXSBlbmRvYmoKMiAwIG9iajw8L1R5cGUvUGFnZS9QYXJlbnQgMyAwIFIvTWVkaWFCb3hbMCAwIDU5NSA4NDJdL0NvbnRlbnRzIDQgMCBSL1Jlc291cmNlczw8L0ZvbnQ8PC9GMjw8L1R5cGUvRm9udC9TdWJ0eXBlL1R5cGUxL0Jhc2VGb250L0hlbHZldGljYT4+Pj4+Pj4+ZW5kb2JqCjMgMCBvYmo8PC9UeXBlL0NhdGFsb2cvUGFnZXMgMyAwIFI+PmVuZG9iagp0cmFpbGVyCjw8L1NpemUgNi9Sb290IDUgMCBSPj4KJSVFT0Y=';

const STORAGE_CONSTITUTION_KEY = 'm_elc_constitution';

const DRAFT_ARTICLES = [
  {
    article: 'Article I: Objective and Name',
    sections: [
      'This student forum shall officially be known as the Masinde Muliro University Equity Leaders Chapter (MMUST ELC).',
      'The primary chapter objective is to unify all current and former beneficiaries of Equity Group Foundation sponsorship programs, including Wings to Fly, Elimu Scholars, and Equity Bank leadership interns, enrolled at MMUST.',
      'The chapter shall promote student academic rigor, ethical leadership development, and active outreach initiatives across Kakamega County.'
    ]
  },
  {
    article: 'Article II: Roster of Membership',
    sections: [
      'Membership is open exclusively to certified holders of EGF Scholar Codes studying at Masinde Muliro University.',
      'To maintain active status, a member must attend at least 65% of all bi-weekly cohort convocations hold on Wednesdays.',
      'Each member commits to complete a minimum of 20 verified hours of academic mentoring or ecological volunteer drives each semester.'
    ]
  },
  {
    article: 'Article III: Leadership Committee',
    sections: [
      'The administrative responsibilities shall fall under the Executive Leadership Committee comprising the President, Vice President, Academic Director, Outreach Director, and Chapter Secretary-Treasurer.',
      'Elections shall be conducted once every academic year via anonymous secure ballots. Only active fourth-year or third-year scholars are eligible for executive nominations.',
      'Leaders are sworn to maintain exemplary ethical standing and academic performance above CGPA of 3.0.'
    ]
  },
  {
    article: 'Article IV: Community Engagement',
    sections: [
      'The chapter shall facilitate continuous green legacy initiatives, including seedling planting programs in Kakamega Forest Reserves.',
      'Secondary school visitation cycles shall be structured each term to deliver reproductive health education, career counseling, and high-school revision packs to disadvantaged institutions in Western Kenya.'
    ]
  },
  {
    article: 'Article V: Constitution Amendments',
    sections: [
      'This constitution may be amended only by a two-thirds majority vote of the entire registered scholar roster.',
      'All proposed amendments must be submitted in formal text format to the Executive Leadership Committee at least 14 days prior to debate, and must be in alignment with the larger core tenets of the Equity Group Foundation.'
    ]
  }
];

export default function ConstitutionPage({ currentUser, onRequestConfirm }: ConstitutionPageProps) {
  const [constitution, setConstitution] = useState<ConstitutionFile | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [customVersion, setCustomVersion] = useState('v1.0');

  // Load existing constitution
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_CONSTITUTION_KEY);
    if (saved) {
      try {
        setConstitution(JSON.parse(saved));
      } catch (e) {
        setConstitution(getDefaultConstitution());
      }
    } else {
      const initial = getDefaultConstitution();
      setConstitution(initial);
      localStorage.setItem(STORAGE_CONSTITUTION_KEY, JSON.stringify(initial));
    }
  }, []);

  const getDefaultConstitution = (): ConstitutionFile => {
    return {
      fileName: 'MMUST_ELC_Official_Constitution_v1.0.pdf',
      fileSize: '45 KB',
      uploadedBy: 'Viron Otieno',
      uploadedByEmail: 'ochiengviron06@gmail.com',
      uploadDate: '2026-05-10',
      pdfDataUrl: DEFAULT_PDF_BASE64,
      version: 'v1.0'
    };
  };

  const handleFileUpload = (file: File) => {
    setErrorMsg(null);
    setSuccessMsg(null);

    // Validate type and size
    if (file.type !== 'application/pdf') {
      setErrorMsg('Invalid file type! The constitution can only be uploaded as a PDF document.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('This file is too large! Maximum allowed PDF size is 5 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64Data = e.target?.result as string;
      if (!base64Data) {
        setErrorMsg('Failed to process the PDF. Please try a different document file.');
        return;
      }

      const sizeKB = Math.round(file.size / 1024);
      const sizeStr = sizeKB > 1024 ? `${(sizeKB / 1024).toFixed(1)} MB` : `${sizeKB} KB`;

      const newConstitution: ConstitutionFile = {
        fileName: file.name,
        fileSize: sizeStr,
        uploadedBy: currentUser?.fullName || 'EGF Chapter Administrator',
        uploadedByEmail: currentUser?.email || 'admin@elc.com',
        uploadDate: new Date().toISOString().split('T')[0],
        pdfDataUrl: base64Data,
        version: customVersion || 'v1.0'
      };

      setConstitution(newConstitution);
      localStorage.setItem(STORAGE_CONSTITUTION_KEY, JSON.stringify(newConstitution));
      setSuccessMsg('Chapter Constitution PDF uploaded and integrated successfully!');
    };

    reader.onerror = () => {
      setErrorMsg('Error reading file. Please inspect the PDF format and retry.');
    };

    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  const handleDeletePDF = () => {
    onRequestConfirm({
      title: 'Decommission PDF Constitution',
      message: 'Are you sure you want to permanently delete and decommission the official PDF format? Working drafted regulations will remain readable below but the downloadable format will be purged.',
      itemType: 'Chapter Constitution Document',
      itemName: constitution?.fileName || 'Constitution.pdf',
      onConfirm: () => {
        setConstitution(null);
        localStorage.removeItem(STORAGE_CONSTITUTION_KEY);
        setSuccessMsg('Chapter PDF Constitution has been deleted successfully.');
      }
    });
  };

  const isAdmin = currentUser?.role === 'admin';

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" id="constitution-page">
      
      {/* Intro Header Section */}
      <div className="text-center max-w-2xl mx-auto space-y-4 mb-12">
        <div className="inline-flex items-center space-x-2 bg-orange-50 border border-orange-200 px-3.5 py-1 rounded-full text-xs font-bold text-equity-brown uppercase font-mono tracking-wider">
          <Scale className="w-4 h-4 text-equity-amber" />
          <span>General Standing Orders & Acts</span>
        </div>
        
        <h1 className="font-heading font-extrabold text-[#231F20] text-3xl sm:text-4xl">
          The Chapter Constitution
        </h1>
        
        <p className="text-xs sm:text-sm text-gray-500 leading-relaxed max-w-xl mx-auto">
          The operational code, fundamental principles, rights of members, and administrative bylaws governing Masinde Muliro Chapter leaders and scholars in MMUST.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: ATTACHED PDF STATUS / ADMIN CONTROLS (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Main Status & Quick Save Widget */}
          <div className="bg-white rounded-3xl border border-orange-50/70 p-6 sm:p-8 shadow-md relative overflow-hidden" id="pdf-doc-widget">
            <div className="absolute top-0 right-0 w-24 h-24 bg-orange-50/40 rounded-full blur-xl -z-10" />
            
            <h2 className="font-heading font-extrabold text-base text-[#231F20] border-b border-gray-100 pb-4 mb-5 flex items-center space-x-2">
              <FileText className="w-5 h-5 text-equity-amber" />
              <span>Official PDF Document</span>
            </h2>

            {constitution ? (
              <div className="space-y-6">
                
                {/* PDF details summary box */}
                <div className="p-4 bg-[#FCFAF6] border border-orange-50 rounded-2xl flex items-start space-x-4">
                  <div className="p-3 w-12 h-12 bg-red-50 text-red-600 rounded-xl flex items-center justify-center font-bold font-mono text-xs shadow-xs">
                    PDF
                  </div>
                  <div className="space-y-1 min-w-0 flex-1">
                    <p className="font-bold text-xs text-gray-800 truncate" title={constitution.fileName}>
                      {constitution.fileName}
                    </p>
                    <div className="flex flex-wrap gap-x-3 text-[10px] text-gray-400 font-mono">
                      <span>Doc Size: <strong>{constitution.fileSize}</strong></span>
                      <span>Version: <strong>{constitution.version}</strong></span>
                    </div>
                  </div>
                </div>

                {/* Audit properties */}
                <div className="bg-gray-50/50 p-4 rounded-xl text-[11px] text-gray-500 font-mono space-y-2 border border-gray-100">
                  <div className="flex justify-between">
                    <span>Uploaded By:</span>
                    <span className="font-bold text-gray-700">{constitution.uploadedBy}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Status Date:</span>
                    <span className="font-bold text-gray-700">{constitution.uploadDate}</span>
                  </div>
                  <div className="flex justify-between items-center bg-emerald-50 text-emerald-850 px-2 py-1 rounded border border-emerald-100 mt-1">
                    <span className="flex items-center space-x-1 font-bold">
                      <Shield className="w-3 h-3 text-emerald-600" />
                      <span>Certified EGF Document</span>
                    </span>
                    <span>Ready</span>
                  </div>
                </div>

                {/* Download (Save to device) control */}
                <a
                  href={constitution.pdfDataUrl}
                  download={constitution.fileName}
                  className="w-full bg-[#5C1E1E] hover:bg-amber-950 text-white font-bold text-xs py-3.5 px-6 rounded-xl transition flex items-center justify-center space-x-2 shadow-md cursor-pointer"
                  id="download-constitution-button"
                >
                  <FileDown className="w-4 h-4 text-equity-amber" />
                  <span>Download Constitution File</span>
                </a>

                <p className="text-[10px] text-center text-gray-400 leading-snug">
                  Members are advised to save this document to their computer or phone for offline reference during official general meetings.
                </p>

              </div>
            ) : (
              <div className="text-center py-8 space-y-4">
                <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center text-orange-400 mx-auto border border-dashed border-orange-200">
                  <AlertCircle className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-700 text-sm">No PDF copy uploaded yet</h4>
                  <p className="text-xs text-gray-400 max-w-xs mx-auto mt-1">
                    The chapter executive committee has not compiled the constitution in PDF document layout. Members can view the draft articles below.
                  </p>
                </div>
              </div>
            )}

          </div>

          {/* ADMIN CONSOLE: CONSTITUTION UPLOAD & DELETION WIDGET */}
          {isAdmin && (
            <div className="bg-[#FCFAF6] border-2 border-dashed border-red-200 rounded-3xl p-6 sm:p-8 space-y-5" id="admin-constitution-console">
              
              <div className="space-y-1">
                <span className="text-[9px] bg-red-100 text-red-800 font-bold px-2 py-0.5 rounded uppercase font-mono tracking-wider">
                  Admin Control panel
                </span>
                <h3 className="font-heading font-extrabold text-[#231F20] text-base">
                  Re-Upload or Decommission PDF
                </h3>
                <p className="text-[11px] text-gray-500">
                  You have command access to update or purge the active chapter constitution.
                </p>
              </div>

              {/* Success / Error alerts */}
              {successMsg && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 flex-shrink-0 text-emerald-600" />
                  <span>{successMsg}</span>
                </div>
              )}

              {errorMsg && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Version input */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-700 uppercase font-mono">
                  Document Version Identifier
                </label>
                <input
                  type="text"
                  value={customVersion}
                  onChange={(e) => setCustomVersion(e.target.value)}
                  placeholder="e.g. v2.1"
                  className="w-full px-3 py-1.5 rounded-lg border border-gray-250 text-xs focus:outline-none focus:border-red-600 bg-white"
                />
              </div>

              {/* File upload drag zone */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-2xl p-6 text-center transition cursor-pointer ${
                  isDragging 
                    ? 'border-red-500 bg-red-50/40' 
                    : 'border-orange-200 hover:border-red-300 bg-white hover:bg-orange-50/10'
                }`}
              >
                <input
                  type="file"
                  id="constitution-pdf-uploader"
                  accept="application/pdf"
                  onChange={handleFileInputChange}
                  className="hidden"
                />
                
                <label htmlFor="constitution-pdf-uploader" className="cursor-pointer block space-y-2">
                  <UploadCloud className="w-9 h-9 text-gray-400 mx-auto" />
                  <div>
                    <p className="text-xs font-bold text-gray-700">Click to select or drag PDF file</p>
                    <p className="text-[10px] text-gray-400 mt-1">Accepts PDF format (Max 5MB)</p>
                  </div>
                </label>
              </div>

              {/* Delete / Edit reset buttons */}
              {constitution && (
                <div className="pt-2 border-t border-red-100 flex items-center justify-between">
                  <span className="text-[10px] text-gray-400 font-mono">Currently Active</span>
                  
                  <button
                    onClick={handleDeletePDF}
                    className="bg-red-50 text-red-650 hover:bg-red-100 hover:text-red-700 border border-red-200 text-xs font-bold py-2 px-3.5 rounded-xl transition flex items-center space-x-1"
                    id="delete-pdf-btn"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete PDF format</span>
                  </button>
                </div>
              )}

            </div>
          )}

        </div>

        {/* RIGHT COLUMN: BOOKLET DRAFT SECTION VIEWER (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-gray-100 p-6 sm:p-10 shadow-sm space-y-6">
          
          <div className="border-b border-gray-100 pb-4">
            <h2 className="font-heading font-extrabold text-xl text-[#231F20] flex items-center space-x-2">
              <Scale className="w-5 h-5 text-equity-brown" />
              <span>General Clauses & Bylaw Chapters</span>
            </h2>
            <p className="text-xs text-gray-400 mt-1">
              Live readable HTML interpretation of the MMUST ELC working resolutions.
            </p>
          </div>

          <div className="space-y-8 max-h-[640px] overflow-y-auto pr-2 custom-scrollbar">
            {DRAFT_ARTICLES.map((art, idx) => (
              <div key={`art-${idx}`} className="space-y-3">
                
                <h3 className="font-heading font-bold text-sm text-[#5C1E1E] uppercase tracking-wider border-l-4 border-equity-amber pl-3 flex items-center space-x-1.5">
                  <span>{art.article}</span>
                </h3>

                <div className="space-y-2.5 pl-4">
                  {art.sections.map((sect, sIdx) => (
                    <div key={`sect-${sIdx}`} className="flex items-start space-x-2">
                      <span className="font-mono text-[10px] font-bold text-equity-amber bg-orange-50 px-1.5 py-0.5 rounded mt-0.5">
                        {(sIdx + 1).toFixed(1)}
                      </span>
                      <p className="text-xs text-gray-700 leading-relaxed font-sans">
                        {sect}
                      </p>
                    </div>
                  ))}
                </div>

              </div>
            ))}
          </div>

          <div className="p-4 bg-orange-50/20 border border-orange-100/50 rounded-2xl flex items-start space-x-3 text-xs text-gray-500">
            <Info className="w-4 h-4 text-equity-amber flex-shrink-0 mt-0.5" />
            <p className="leading-snug">
              Note: This constitution was ratified by the founder delegates of the MMUST ELC. All active scholars are legally expected to defend, protect, and abide by these regulations.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
