import React, { useRef, useState } from 'react';
import { Candidate, ActiveTab, ResumeScreeningStatus, OverallScreeningStatus, FinalDecision, CompanyResponse, FinalStatus } from '../types';
import {
  Mail,
  Phone,
  Building,
  AlertTriangle,
  ArrowRight,
  Edit,
  Trash2,
  Plus,
  Star,
  Upload,
} from 'lucide-react';

interface CandidateSheetsProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  candidates: Candidate[];
  onEditCandidate: (candidate: Candidate, tabNum: number) => void;
  onDeleteCandidate: (id: string) => void;
  onAddCandidates: (newCandidates: Candidate[]) => void;
  onOpenAddModal: () => void;
  onUpdateCandidate: (candidate: Candidate) => void;
  isRecruiterMode?: boolean;
  activeRecruiterName?: string;
}

export const CandidateSheets: React.FC<CandidateSheetsProps> = ({
  activeTab,
  setActiveTab,
  candidates,
  onEditCandidate,
  onDeleteCandidate,
  onAddCandidates,
  onOpenAddModal,
  onUpdateCandidate,
  isRecruiterMode = false,
  activeRecruiterName = '',
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [inlineEdits, setInlineEdits] = useState<Record<string, Partial<Candidate>>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const getInitialStageTabForCandidate = (c: Candidate): number => {
    if (c.resumeScreeningStatus !== 'Shortlisted') return 1;
    if (!c.overallScreeningStatus || c.overallScreeningStatus === 'Pending') return 2;
    if (!c.finalDecision || c.finalDecision === 'Pending') return 3;
    return 4;
  };

  // Filter candidates strictly for the selected Sheet/Tab
  const getFilteredSheetCandidates = (): { list: Candidate[]; title: string; description: string } => {
    switch (activeTab) {
      case 'resume-screening':
        return {
          list: candidates,
          title: 'Stage 1: Resume Screening Board',
          description: 'Evaluate incoming candidate profiles. Select shortlisted candidates to promote to interview evaluation.',
        };
      case 'selected-screening':
        return {
          list: candidates.filter((c) => c.resumeScreeningStatus === 'Shortlisted'),
          title: 'Stage 2: Technical Interview Evaluation',
          description: 'Score candidates on technical competency, communication skills, and verify financial fitment.',
        };
      case 'screening-result':
        return {
          list: candidates.filter(
            (c) => c.resumeScreeningStatus === 'Shortlisted' && c.overallScreeningStatus && c.overallScreeningStatus !== 'Pending'
          ),
          title: 'Stage 3: Hiring Board Decision',
          description: 'Finalize decision. Forward qualified candidates to client partners or record reason for rejection.',
        };
      case 'company-submission':
        return {
          list: candidates.filter((c) => c.finalDecision === 'Forwarded'),
          title: 'Stage 4: Client Submission & Progression',
          description: 'Submit qualified profiles to clients. Record client responses, interview coordinates, and final results.',
        };
      default:
        return {
          list: candidates,
          title: 'Full Candidate Database',
          description: 'Overview of all active candidate profiles.',
        };
    }
  };

  const { list: sheetCandidates, title: sheetTitle, description: sheetDescription } = isRecruiterMode
    ? {
        list: candidates,
        title: 'Recruiter Candidate Journey Tracker',
        description: `Single-page pipeline tracking of all candidate profiles submitted under recruiter: ${activeRecruiterName}.`,
      }
    : getFilteredSheetCandidates();

  // Trigger file upload for CSV parsing
  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const rows = text.split('\n').map((row) => row.split(','));
        // Minimal parser
        const parsed: Candidate[] = [];
        const headers = rows[0]?.map((h) => h.trim().toLowerCase());

        for (let i = 1; i < rows.length; i++) {
          const cols = rows[i];
          if (cols.length < 3 || !cols[0]) continue;

          parsed.push({
            id: `CSV-${Math.floor(1000 + Math.random() * 9000)}`,
            name: cols[0]?.trim() || 'Unknown Candidate',
            email: cols[1]?.trim() || '',
            phone: cols[2]?.trim() || '',
            techProfile: cols[3]?.trim() || 'Software Engineer',
            experienceYrs: Number(cols[4]) || 0,
            currentLocation: cols[5]?.trim() || 'Remote',
            currentCompany: cols[6]?.trim() || '',
            noticePeriodDays: Number(cols[7]) || 30,
            currentCtcLpa: Number(cols[8]) || 0,
            expectedCtcLpa: Number(cols[9]) || 0,
            resumeSource: cols[10]?.trim() || 'CSV Import',
            resumeReceivedDate: new Date().toISOString().split('T')[0],
            resumeScreeningStatus: 'Pending',
            recruiterRemarks: cols[11]?.trim() || '',
            recruiterName: activeRecruiterName || 'CSV Importer',
          });
        }

        if (parsed.length > 0) {
          onAddCandidates(parsed);
          alert(`Successfully imported ${parsed.length} candidate records from CSV!`);
        } else {
          alert('No valid candidate records found in CSV.');
        }
      } catch (err) {
        console.error(err);
        alert('Failed to parse CSV file. Ensure correct format.');
      }
    };
    reader.readAsText(file);
  };

  // Helper styles for badges
  const getResumeScreeningBadge = (status: ResumeScreeningStatus) => {
    switch (status) {
      case 'Shortlisted':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Rejected':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  const getOverallScreeningBadge = (status?: OverallScreeningStatus) => {
    switch (status) {
      case 'Pass':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Fail':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'Hold':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  const getDecisionBadge = (decision?: FinalDecision) => {
    switch (decision) {
      case 'Forwarded':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'Rejected':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'Hold':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  const getCompanyResponseBadge = (response?: CompanyResponse) => {
    switch (response) {
      case 'Selected':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Rejected':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'Interview Scheduled':
        return 'bg-sky-50 text-sky-700 border-sky-200';
      case 'On Hold':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Shortlisted':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  const getFinalStatusBadge = (status?: FinalStatus) => {
    switch (status) {
      case 'Selected':
        return 'bg-emerald-600 text-white border-emerald-700';
      case 'Rejected':
        return 'bg-rose-600 text-white border-rose-700';
      case 'On Hold':
        return 'bg-amber-500 text-white border-amber-600';
      case 'In Process':
        return 'bg-indigo-500 text-white border-indigo-600';
      default:
        return 'bg-slate-100 text-slate-600 border-slate-300';
    }
  };

  const renderStars = (rating?: number) => {
    if (!rating) return <span className="text-slate-300 font-mono text-[10px]">-</span>;
    return (
      <div className="flex items-center gap-0.5 justify-center">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={`h-3 w-3 ${i < rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200'}`}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-4" id="candidate-sheets-layout">
      {/* Table Header Controls */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-black text-slate-800 tracking-tight" id="sheet-header-title">{sheetTitle}</h2>
          <p className="text-slate-500 text-xs mt-0.5" id="sheet-header-desc">{sheetDescription}</p>
        </div>

        {/* Action Controls for Admin or Recruiter add capabilities (only allowed if they wish, or hidden in read-only tracker) */}
        {!isRecruiterMode && (
          <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-auto">
            {activeTab === 'resume-screening' && (
              <>
                <input
                  type="file"
                  accept=".csv"
                  ref={fileInputRef}
                  onChange={handleCSVUpload}
                  className="hidden"
                />
                <button
                  id="csv-upload-btn"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-1.5 px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer"
                  title="Bulk import applicants from spreadsheet"
                >
                  <Upload className="h-4 w-4 text-slate-500" />
                  Import CSV
                </button>
              </>
            )}

            <button
              id="add-candidate-btn"
              onClick={onOpenAddModal}
              className="flex items-center gap-1.5 px-4.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs rounded-xl shadow-xs transition-all cursor-pointer hover:scale-[1.01]"
            >
              <Plus className="h-4 w-4" />
              Add Candidate
            </button>
          </div>
        )}
      </div>

      {/* Sheets Grid View Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden" id="candidate-pipeline-sheet-card">
        {sheetCandidates.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center" id="empty-sheet-state">
            <AlertTriangle className="h-8 w-8 text-amber-400 mb-2" />
            <h3 className="font-bold text-slate-700 text-sm">No Candidate Records Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mt-1">
              {isRecruiterMode
                ? 'No submitted candidates found matching the filters. Submit candidates using the Submission section.'
                : activeTab === 'resume-screening'
                ? 'No resumes registered in database. Create a candidate or import a CSV file.'
                : 'No candidates currently qualify for this pipeline stage. Complete previous stages to promote.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]" id="candidate-pipeline-table">
              <thead>
                <tr className="bg-slate-50/75 border-b border-slate-100 text-slate-500 font-bold text-xs">
                  <th className="py-3.5 px-4 uppercase tracking-wider text-[10px]">Candidate Info</th>

                  {/* --- Tab Specific Headers --- */}
                  {isRecruiterMode ? (
                    <>
                      <th className="py-3.5 px-3 uppercase tracking-wider text-[10px]">Tech Profile</th>
                      <th className="py-3.5 px-2 text-center uppercase tracking-wider text-[10px]">Exp</th>
                      <th className="py-3.5 px-4 text-center bg-indigo-50/15 font-bold border-r border-slate-200/50">
                        1. Resume Screening
                      </th>
                      <th className="py-3.5 px-4 text-center bg-indigo-50/15 font-bold border-r border-slate-200/50">
                        2. Evaluation Interview
                      </th>
                      <th className="py-3.5 px-4 text-center bg-indigo-50/15 font-bold border-r border-slate-200/50">
                        3. Hiring Decision
                      </th>
                      <th className="py-3.5 px-4 text-center bg-indigo-50/15 font-bold">
                        4. Company Submission
                      </th>
                    </>
                  ) : (
                    <>
                      {activeTab === 'resume-screening' && (
                        <>
                          <th className="py-3.5 px-3 uppercase tracking-wider text-[10px]">Tech Profile</th>
                          <th className="py-3.5 px-2 text-center uppercase tracking-wider text-[10px]">Exp (Yrs)</th>
                          <th className="py-3.5 px-3 uppercase tracking-wider text-[10px]">Contact Info</th>
                          <th className="py-3.5 px-3 uppercase tracking-wider text-[10px]">Location</th>
                          <th className="py-3.5 px-3 uppercase tracking-wider text-[10px]">Current Company</th>
                          <th className="py-3.5 px-2 text-center uppercase tracking-wider text-[10px]">Notice</th>
                          <th className="py-3.5 px-3 uppercase tracking-wider text-[10px]">Current CTC</th>
                          <th className="py-3.5 px-3 uppercase tracking-wider text-[10px]">Expected CTC</th>
                          <th className="py-3.5 px-3 uppercase tracking-wider text-[10px]">Source</th>
                          <th className="py-3.5 px-3 text-center uppercase tracking-wider text-[10px]">Received Date</th>
                          <th className="py-3.5 px-3 text-center uppercase tracking-wider text-[10px]">Screening Status</th>
                          <th className="py-3.5 px-4 uppercase tracking-wider text-[10px]">Remarks</th>
                        </>
                      )}

                      {activeTab === 'selected-screening' && (
                        <>
                          <th className="py-3.5 px-3 uppercase tracking-wider text-[10px]">Tech Profile</th>
                          <th className="py-3.5 px-2 text-center uppercase tracking-wider text-[10px]">Exp</th>
                          <th className="py-3.5 px-3 uppercase tracking-wider text-[10px]">Contact Details</th>
                          <th className="py-3.5 px-3 uppercase tracking-wider text-[10px]">Interviewer</th>
                          <th className="py-3.5 px-3 uppercase tracking-wider text-[10px]">Technical Match</th>
                          <th className="py-3.5 px-3 uppercase tracking-wider text-[10px]">Comm Rating</th>
                          <th className="py-3.5 px-3 uppercase tracking-wider text-[10px]">Salary Fit</th>
                          <th className="py-3.5 px-3 uppercase tracking-wider text-[10px]">Notice Fit</th>
                          <th className="py-3.5 px-3 text-center uppercase tracking-wider text-[10px]">Evaluation Status</th>
                          <th className="py-3.5 px-4 uppercase tracking-wider text-[10px]">Feedback</th>
                        </>
                      )}

                      {activeTab === 'screening-result' && (
                        <>
                          <th className="py-3.5 px-3 uppercase tracking-wider text-[10px]">Tech Profile</th>
                          <th className="py-3.5 px-3 text-center uppercase tracking-wider text-[10px]">Decision Status</th>
                          <th className="py-3.5 px-4 uppercase tracking-wider text-[10px]">Forward/Rejection Reason</th>
                          <th className="py-3.5 px-4 uppercase tracking-wider text-[10px]">Recruiter Remarks</th>
                        </>
                      )}

                      {activeTab === 'company-submission' && (
                        <>
                          <th className="py-3.5 px-3 uppercase tracking-wider text-[10px]">Tech Profile</th>
                          <th className="py-3.5 px-3 uppercase tracking-wider text-[10px]">Company</th>
                          <th className="py-3.5 px-3 uppercase tracking-wider text-[10px]">Client POC</th>
                          <th className="py-3.5 px-3 text-center uppercase tracking-wider text-[10px]">Submission Date</th>
                          <th className="py-3.5 px-3 text-center uppercase tracking-wider text-[10px]">Client Response</th>
                          <th className="py-3.5 px-3 uppercase tracking-wider text-[10px]">Final Status</th>
                          <th className="py-3.5 px-4 uppercase tracking-wider text-[10px]">Interview Details</th>
                          <th className="py-3.5 px-4 uppercase tracking-wider text-[10px]">Company Feedback</th>
                          <th className="py-3.5 px-3 uppercase tracking-wider text-[10px]">Next Action</th>
                        </>
                      )}
                    </>
                  )}

                  {/* ONLY show Action headers for Admins! Read-only for Recruiters */}
                  {!isRecruiterMode && (
                    <th className="py-3.5 px-4 text-right uppercase tracking-wider text-[10px] sticky right-0 bg-slate-50/75 z-10 border-l border-slate-100 shadow-[-2px_0_5px_-2px_rgba(0,0,0,0.05)]">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {sheetCandidates.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/50 transition-colors group" id={`candidate-row-${c.id}`}>
                    {/* Common Info Column */}
                    <td className="py-3.5 px-4 font-semibold text-slate-800">
                      <div className="flex flex-col gap-2">
                        <div>
                          <span className="text-xs font-extrabold text-slate-800">{c.name}</span>
                          <span className="text-[10px] font-mono text-slate-400 mt-0.5 block">{c.id}</span>
                        </div>
                        {!isRecruiterMode && (
                          <div className="space-y-1 text-[10px] text-slate-500">
                            <div className="flex flex-wrap gap-2">
                              {c.email && (
                                <span className="truncate" title={c.email}>📧 {c.email}</span>
                              )}
                              {c.phone && (
                                <span className="truncate" title={c.phone}>📞 {c.phone}</span>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {c.recruiterName && <span title={c.recruiterName}>👤 {c.recruiterName}</span>}
                              {c.currentLocation && <span title={c.currentLocation}>📍 {c.currentLocation}</span>}
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {c.resumeFileName && (
                                c.resumeFileUrl ? (
                                  <a
                                    href={c.resumeFileUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-[10px] text-indigo-600 hover:text-indigo-800 truncate"
                                    title={c.resumeFileName}
                                  >
                                    CV: {c.resumeFileName}
                                  </a>
                                ) : (
                                  <span className="text-[10px] text-slate-600 truncate" title={c.resumeFileName}>CV: {c.resumeFileName}</span>
                                )
                              )}
                              {c.linkedInUrl && (
                                <a
                                  href={c.linkedInUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-[10px] text-slate-500 hover:text-indigo-700 truncate"
                                  title={c.linkedInUrl}
                                >
                                  LinkedIn
                                </a>
                              )}
                              {c.gitHubUrl && (
                                <a
                                  href={c.gitHubUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-[10px] text-slate-500 hover:text-indigo-700 truncate"
                                  title={c.gitHubUrl}
                                >
                                  GitHub
                                </a>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* --- Tab Specific Cells --- */}
                    {isRecruiterMode ? (
                      <>
                        <td className="py-3 px-3 font-semibold text-indigo-950">{c.techProfile}</td>
                        <td className="py-3 px-2 text-center font-semibold text-slate-600">{c.experienceYrs} Yrs</td>

                        {/* Stage 1: Resume Screen */}
                        <td className="py-3 px-4 text-center bg-indigo-50/5 border-r border-slate-200/40">
                          <div className="flex flex-col items-center gap-1">
                            <span className={`px-2.5 py-1 text-[11px] rounded-full font-bold border ${getResumeScreeningBadge(c.resumeScreeningStatus)}`}>
                              {c.resumeScreeningStatus}
                            </span>
                            {c.recruiterRemarks && (
                              <span className="text-[10px] text-slate-400 max-w-[120px] truncate" title={c.recruiterRemarks}>
                                {c.recruiterRemarks}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Stage 2: Evaluation Interview */}
                        <td className="py-3 px-4 text-center bg-indigo-50/5 border-r border-slate-200/40">
                          <div className="flex flex-col items-center gap-1">
                            <span className={`px-2.5 py-1 text-[11px] rounded-full font-bold border ${getOverallScreeningBadge(c.overallScreeningStatus)}`}>
                              {c.overallScreeningStatus || 'Pending'}
                            </span>
                            {c.overallScreeningStatus && c.overallScreeningStatus !== 'Pending' && (
                              <div className="flex items-center gap-1 mt-0.5 justify-center">
                                {renderStars(c.technicalMatch)}
                                {c.screeningTakenBy && (
                                  <span className="text-[10px] text-slate-400 truncate max-w-[80px]" title={c.screeningTakenBy}>
                                    by {c.screeningTakenBy}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </td>

                        {/* Stage 3: Hiring Decision */}
                        <td className="py-3 px-4 text-center bg-indigo-50/5 border-r border-slate-200/40">
                          <div className="flex flex-col items-center gap-1">
                            <span className={`px-2.5 py-1 text-[11px] rounded-full font-bold border ${getDecisionBadge(c.finalDecision)}`}>
                              {c.finalDecision || 'Pending'}
                            </span>
                            {c.finalDecision === 'Rejected' && c.rejectionReason && (
                              <span className="text-[10px] text-rose-500 max-w-[120px] truncate mt-0.5" title={c.rejectionReason}>
                                {c.rejectionReason}
                              </span>
                            )}
                            {c.finalDecision === 'Forwarded' && c.forwardingReason && (
                              <span className="text-[10px] text-emerald-600 max-w-[120px] truncate mt-0.5" title={c.forwardingReason}>
                                {c.forwardingReason}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Stage 4: Company Submission */}
                        <td className="py-3 px-4 text-center bg-indigo-50/5">
                          <div className="flex flex-col items-center gap-1">
                            {c.finalDecision === 'Forwarded' ? (
                              <>
                                <span className={`px-2 py-0.5 rounded text-[11px] font-bold border ${getFinalStatusBadge(c.finalStatus)}`}>
                                  {c.finalStatus || 'In Process'}
                                </span>
                              </>
                            ) : (
                              <span className="text-slate-300 font-mono text-[10px]">-</span>
                            )}
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        {activeTab === 'resume-screening' && (
                          <>
                            <td className="py-3 px-3 font-semibold text-indigo-950">{c.techProfile}</td>
                            <td className="py-3 px-2 text-center font-semibold text-slate-600">{c.experienceYrs} Yrs</td>
                            <td className="py-3 px-3 max-w-[180px]">
                              <div className="flex flex-col gap-0.5 text-[11px] text-slate-500">
                                <span className="flex items-center gap-1 truncate" title={c.email}>
                                  <Mail className="h-3 w-3 text-slate-400 shrink-0" /> {c.email}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Phone className="h-3 w-3 text-slate-400 shrink-0" /> {c.phone}
                                </span>
                              </div>
                            </td>
                            <td className="py-3 px-3 text-slate-500">{c.currentLocation}</td>
                            <td className="py-3 px-3 text-slate-500 max-w-[120px] truncate" title={c.currentCompany}>
                              {c.currentCompany || '-'}
                            </td>
                            <td className="py-3 px-2 text-center font-semibold text-slate-600">
                              {c.noticePeriodDays === 0 ? (
                                <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-100 text-[10px]">
                                  Immediate
                                </span>
                              ) : (
                                `${c.noticePeriodDays} Days`
                              )}
                            </td>
                            <td className="py-3 px-3 font-medium text-slate-600">{c.currentCtcLpa ? `₹${c.currentCtcLpa} L` : '-'}</td>
                            <td className="py-3 px-3 font-semibold text-indigo-700">{c.expectedCtcLpa ? `₹${c.expectedCtcLpa} L` : '-'}</td>
                            <td className="py-3 px-3 font-medium text-slate-500">{c.resumeSource}</td>
                            <td className="py-3 px-3 text-center">
                              <span className="text-slate-600 font-semibold text-[11px]" title={c.resumeReceivedDate || 'No date'}>
                                {c.resumeReceivedDate ? new Date(c.resumeReceivedDate).toLocaleDateString('en-IN') : '-'}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-center">
                              <span className={`px-2.5 py-1 text-[11px] rounded-full font-bold border ${getResumeScreeningBadge(c.resumeScreeningStatus)}`}>
                                {c.resumeScreeningStatus}
                              </span>
                            </td>
                            <td className="py-3 px-4 max-w-[200px] truncate text-slate-500" title={c.recruiterRemarks}>
                              {c.recruiterRemarks || '-'}
                            </td>
                          </>
                        )}

                        {activeTab === 'selected-screening' && (
                          <>
                            <td className="py-3 px-3 font-semibold text-indigo-950">{c.techProfile}</td>
                            <td className="py-3 px-2 text-center font-semibold text-slate-600">{c.experienceYrs} Y</td>
                            <td className="py-3 px-3 max-w-[150px]">
                              <div className="flex flex-col gap-0.5 text-[11px] text-slate-500">
                                <span className="truncate">{c.email}</span>
                                <span>{c.phone}</span>
                              </div>
                            </td>
                            <td className="py-3 px-3 text-slate-600 font-medium">{c.screeningTakenBy || '-'}</td>
                            <td className="py-3 px-3 text-center">{renderStars(c.technicalMatch)}</td>
                            <td className="py-3 px-3 text-center">{renderStars(c.communicationRating)}</td>
                            <td className="py-3 px-3 text-center">
                              {c.salaryFitment ? (
                                <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                                  c.salaryFitment === 'Fit' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                                }`}>
                                  {c.salaryFitment}
                                </span>
                              ) : '-'}
                            </td>
                            <td className="py-3 px-3 text-center">
                              {c.noticePeriodFitment ? (
                                <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                                  c.noticePeriodFitment === 'Fit' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                                }`}>
                                  {c.noticePeriodFitment}
                                </span>
                              ) : '-'}
                            </td>
                            <td className="py-3 px-3 text-center">
                              <span className={`px-2.5 py-1 text-[11px] rounded-full font-bold border ${getOverallScreeningBadge(c.overallScreeningStatus)}`}>
                                {c.overallScreeningStatus || 'Pending'}
                              </span>
                            </td>
                            <td className="py-3 px-4 max-w-[200px] truncate text-slate-500" title={c.screeningFeedback}>
                              {c.screeningFeedback || '-'}
                            </td>
                          </>
                        )}

                        {activeTab === 'screening-result' && (
                          <>
                            <td className="py-3 px-3 font-semibold text-indigo-950">{c.techProfile}</td>
                            <td className="py-3 px-3 text-center">
                              <span className={`px-2.5 py-1 text-[11px] rounded-full font-bold border ${getDecisionBadge(c.finalDecision)}`}>
                                {c.finalDecision || 'Pending'}
                              </span>
                            </td>
                            <td className="py-3 px-4 max-w-[250px] truncate text-slate-600 font-medium" title={c.finalDecision === 'Rejected' ? c.rejectionReason : c.forwardingReason}>
                              {c.finalDecision === 'Rejected' ? (
                                <span className="text-rose-600">Rejection: {c.rejectionReason || 'No reason listed'}</span>
                              ) : c.finalDecision === 'Forwarded' ? (
                                <span className="text-emerald-700">Forwarding: {c.forwardingReason || 'Qualified profile'}</span>
                              ) : (
                                '-'
                              )}
                            </td>
                            <td className="py-3 px-4 max-w-[200px] truncate text-slate-500" title={c.finalRecruiterRemarks}>
                              {c.finalRecruiterRemarks || '-'}
                            </td>
                          </>
                        )}

                        {activeTab === 'company-submission' && (
                          <>
                            <td className="py-3 px-3 font-semibold text-indigo-950">{c.techProfile}</td>
                            <td className="py-3 px-3 font-bold text-slate-700 flex items-center gap-1">
                              <Building className="h-3.5 w-3.5 text-slate-400 shrink-0" /> {c.companyName || '-'}
                            </td>
                            <td className="py-3 px-3 text-slate-600 font-semibold">{c.clientPoc || '-'}</td>
                            <td className="py-3 px-3 text-center">
                              <span className="text-slate-600 font-semibold text-[11px]" title={c.submissionDate || 'No date'}>
                                {c.submissionDate ? new Date(c.submissionDate).toLocaleDateString('en-IN') : '-'}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-center">
                              <span className={`px-2 py-0.5 rounded text-[11px] font-bold border ${getCompanyResponseBadge(c.companyResponse)}`}>
                                {c.companyResponse || 'Pending'}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-center">
                              <span className={`px-2 py-0.5 rounded text-[11px] font-bold border ${getFinalStatusBadge(c.finalStatus)}`}>
                                {c.finalStatus || 'Pending'}
                              </span>
                            </td>
                            <td className="py-3 px-4 max-w-[180px] truncate text-slate-500" title={c.interviewRoundDetails}>
                              {c.interviewRoundDetails || '-'}
                            </td>
                            <td className="py-3 px-4 max-w-[180px] truncate text-slate-500" title={c.companyFeedback}>
                              {c.companyFeedback || '-'}
                            </td>
                            <td className="py-3 px-3 text-slate-600 font-semibold">{c.nextAction || '-'}</td>
                          </>
                        )}
                      </>
                    )}

                    {/* Admin Actions Column */}
                    {!isRecruiterMode && (
                      <td className="py-3 px-4 text-right sticky right-0 bg-white group-hover:bg-slate-50 z-10 border-l border-slate-100 shadow-[-2px_0_5px_-2px_rgba(0,0,0,0.05)]">
                        <div className="flex items-center justify-end gap-1.5" id={`action-box-${c.id}`}>
                          {/* Contextual Promote Button */}
                          {activeTab === 'resume-screening' && c.resumeScreeningStatus === 'Shortlisted' && (
                            <button
                              id={`promote-btn-${c.id}`}
                              onClick={() => onEditCandidate(c, 2)}
                              className="flex items-center gap-1 px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-[11px] font-bold text-emerald-700 rounded-md transition-colors cursor-pointer"
                              title="Evaluation Screening (Stage 2)"
                            >
                              Evaluate <ArrowRight className="h-3 w-3" />
                            </button>
                          )}

                          {activeTab === 'selected-screening' && c.overallScreeningStatus && c.overallScreeningStatus !== 'Pending' && (
                            <button
                              id={`promote-btn-${c.id}`}
                              onClick={() => onEditCandidate(c, 3)}
                              className="flex items-center gap-1 px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-[11px] font-bold text-indigo-700 rounded-md transition-colors cursor-pointer"
                              title="Record Final Decision (Stage 3)"
                            >
                              Decide <ArrowRight className="h-3 w-3" />
                            </button>
                          )}

                          {activeTab === 'screening-result' && c.finalDecision === 'Forwarded' && (
                            <button
                              id={`promote-btn-${c.id}`}
                              onClick={() => onEditCandidate(c, 4)}
                              className="flex items-center gap-1 px-2 py-1 bg-violet-50 hover:bg-violet-100 text-[11px] font-bold text-violet-700 rounded-md transition-colors cursor-pointer"
                              title="Submit to Company (Stage 4)"
                            >
                              Submit <ArrowRight className="h-3 w-3" />
                            </button>
                          )}

                          {activeTab === 'company-submission' && (
                            <button
                              id={`promote-btn-${c.id}`}
                              onClick={() => onEditCandidate(c, 4)}
                              className="flex items-center gap-1 px-2 py-1 bg-sky-50 hover:bg-sky-100 text-[11px] font-bold text-sky-700 rounded-md transition-colors cursor-pointer"
                              title="Update Interview / Client Feedback"
                            >
                              Update
                            </button>
                          )}

                          {/* Generic Edit/Delete Buttons */}
                          <button
                            id={`edit-btn-${c.id}`}
                            onClick={() => onEditCandidate(c, activeTab === 'resume-screening' ? 1 : activeTab === 'selected-screening' ? 2 : activeTab === 'screening-result' ? 3 : 4)}
                            className="p-1 rounded bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-indigo-600 transition-colors cursor-pointer"
                            title="Edit all fields of this candidate"
                          >
                            <Edit className="h-3.5 w-3.5" />
                          </button>
                          {/* Quick inline edit controls for status updates */}
                          <div className="flex items-center gap-2">
                            {activeTab === 'resume-screening' && (
                              <select
                                value={(inlineEdits[c.id]?.resumeScreeningStatus as any) || c.resumeScreeningStatus}
                                onChange={(e) => setInlineEdits((prev) => ({ ...prev, [c.id]: { ...(prev[c.id] || {}), resumeScreeningStatus: e.target.value as any } }))}
                                className="text-[11px] p-1 border rounded bg-white"
                              >
                                <option value="Pending">Pending</option>
                                <option value="Shortlisted">Shortlisted</option>
                                <option value="Rejected">Rejected</option>
                              </select>
                            )}

                            {activeTab === 'selected-screening' && (
                              <select
                                value={(inlineEdits[c.id]?.overallScreeningStatus as any) || c.overallScreeningStatus || 'Pending'}
                                onChange={(e) => setInlineEdits((prev) => ({ ...prev, [c.id]: { ...(prev[c.id] || {}), overallScreeningStatus: e.target.value as any } }))}
                                className="text-[11px] p-1 border rounded bg-white"
                              >
                                <option value="Pending">Pending</option>
                                <option value="Pass">Pass</option>
                                <option value="Fail">Fail</option>
                                <option value="Hold">Hold</option>
                              </select>
                            )}

                            {activeTab === 'screening-result' && (
                              <select
                                value={(inlineEdits[c.id]?.finalDecision as any) || c.finalDecision || 'Pending'}
                                onChange={(e) => setInlineEdits((prev) => ({ ...prev, [c.id]: { ...(prev[c.id] || {}), finalDecision: e.target.value as any } }))}
                                className="text-[11px] p-1 border rounded bg-white"
                              >
                                <option value="Pending">Pending</option>
                                <option value="Forwarded">Forwarded</option>
                                <option value="Rejected">Rejected</option>
                                <option value="Hold">Hold</option>
                              </select>
                            )}

                            {inlineEdits[c.id] && (
                              <>
                                <button
                                  type="button"
                                  disabled={savingId === c.id}
                                  onClick={async () => {
                                    try {
                                      setSavingId(c.id);
                                      const updated: Candidate = { ...c, ...(inlineEdits[c.id] as any) } as Candidate;
                                      await onUpdateCandidate(updated);
                                      setInlineEdits((prev) => {
                                        const copy = { ...prev };
                                        delete copy[c.id];
                                        return copy;
                                      });
                                    } catch (err) {
                                      alert('Failed to update candidate: ' + (err as any)?.message || err);
                                    } finally {
                                      setSavingId(null);
                                    }
                                  }}
                                  className="px-2 py-1 bg-indigo-600 text-white text-[11px] rounded-md font-bold"
                                  title="Save inline changes"
                                >
                                  {savingId === c.id ? 'Saving...' : 'Save'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setInlineEdits((prev) => { const copy = { ...prev }; delete copy[c.id]; return copy; })}
                                  className="px-2 py-1 bg-slate-50 text-slate-600 text-[11px] rounded-md border"
                                  title="Cancel inline edits"
                                >
                                  Cancel
                                </button>
                              </>
                            )}
                          </div>
                          <button
                            id={`delete-btn-${c.id}`}
                            onClick={() => onDeleteCandidate(c.id)}
                            className="p-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-500 transition-colors cursor-pointer"
                            title="Delete candidate permanently"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
