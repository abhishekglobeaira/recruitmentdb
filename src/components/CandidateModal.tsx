import React, { useState, useEffect } from 'react';
import { Candidate, ResumeScreeningStatus, OverallScreeningStatus, FinalDecision, CompanyResponse, FinalStatus } from '../types';
import { X, Save, AlertCircle, Sparkles, HelpCircle } from 'lucide-react';

interface CandidateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (candidate: Candidate) => void | Promise<void>;
  candidateToEdit?: Candidate | null;
  initialStageTab?: number; // Pre-select a stage tab (1 to 4)
  forcedRecruiterName?: string; // Auto-prefills and locks recruiter if set
}

export const CandidateModal: React.FC<CandidateModalProps> = ({
  isOpen,
  onClose,
  onSave,
  candidateToEdit,
  initialStageTab = 1,
  forcedRecruiterName,
}) => {
  // Tabs: 1 = Resume, 2 = Interview, 3 = Result, 4 = Company
  const [activeTab, setActiveTab] = useState<number>(1);

  // Stage 1 Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [techProfile, setTechProfile] = useState('');
  const [experienceYrs, setExperienceYrs] = useState<number>(0);
  const [currentLocation, setCurrentLocation] = useState('');
  const [currentCompany, setCurrentCompany] = useState('');
  const [noticePeriodDays, setNoticePeriodDays] = useState<number>(30);
  const [currentCtcLpa, setCurrentCtcLpa] = useState<number>(0);
  const [expectedCtcLpa, setExpectedCtcLpa] = useState<number>(0);
  const [resumeSource, setResumeSource] = useState('LinkedIn');
  const [resumeReceivedDate, setResumeReceivedDate] = useState('');
  const [resumeScreeningStatus, setResumeScreeningStatus] = useState<ResumeScreeningStatus>('Pending');
  const [recruiterRemarks, setRecruiterRemarks] = useState('');
  const [recruiterName, setRecruiterName] = useState('');
  const [resumeFileName, setResumeFileName] = useState('');
  const [resumeFileUrl, setResumeFileUrl] = useState('');
  const [linkedInUrl, setLinkedInUrl] = useState('');
  const [gitHubUrl, setGitHubUrl] = useState('');

  // Stage 2 Fields
  const [screeningDate, setScreeningDate] = useState('');
  const [screeningTakenBy, setScreeningTakenBy] = useState('');
  const [screeningFeedback, setScreeningFeedback] = useState('');
  const [technicalMatch, setTechnicalMatch] = useState<number | ''>('');
  const [communicationRating, setCommunicationRating] = useState<number | ''>('');
  const [salaryFitment, setSalaryFitment] = useState<'Fit' | 'Unfit' | 'Negotiable' | ''>('');
  const [noticePeriodFitment, setNoticePeriodFitment] = useState<'Fit' | 'Unfit' | 'Negotiable' | ''>('');
  const [overallScreeningStatus, setOverallScreeningStatus] = useState<OverallScreeningStatus>('Pending');

  // Stage 3 Fields
  const [finalDecision, setFinalDecision] = useState<FinalDecision>('Pending');
  const [rejectionReason, setRejectionReason] = useState('');
  const [forwardingReason, setForwardingReason] = useState('');
  const [finalRecruiterRemarks, setFinalRecruiterRemarks] = useState('');
  const [decisionDate, setDecisionDate] = useState('');

  // Stage 4 Fields
  const [forwardedToCompany, setForwardedToCompany] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [clientPoc, setClientPoc] = useState('');
  const [submissionDate, setSubmissionDate] = useState('');
  const [companyResponse, setCompanyResponse] = useState<CompanyResponse>('Pending');
  const [interviewRoundDetails, setInterviewRoundDetails] = useState('');
  const [companyFeedback, setCompanyFeedback] = useState('');
  const [nextAction, setNextAction] = useState('');
  const [finalStatus, setFinalStatus] = useState<FinalStatus>('Pending');

  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Reset form with default/existing values
  useEffect(() => {
    if (candidateToEdit) {
      // Load existing candidate
      setName(candidateToEdit.name || '');
      setEmail(candidateToEdit.email || '');
      setPhone(candidateToEdit.phone || '');
      setTechProfile(candidateToEdit.techProfile || '');
      setExperienceYrs(candidateToEdit.experienceYrs || 0);
      setCurrentLocation(candidateToEdit.currentLocation || '');
      setCurrentCompany(candidateToEdit.currentCompany || '');
      setNoticePeriodDays(candidateToEdit.noticePeriodDays || 0);
      setCurrentCtcLpa(candidateToEdit.currentCtcLpa || 0);
      setExpectedCtcLpa(candidateToEdit.expectedCtcLpa || 0);
      setResumeSource(candidateToEdit.resumeSource || 'LinkedIn');
      setResumeReceivedDate(candidateToEdit.resumeReceivedDate || new Date().toISOString().split('T')[0]);
      setResumeScreeningStatus(candidateToEdit.resumeScreeningStatus || 'Pending');
      setRecruiterRemarks(candidateToEdit.recruiterRemarks || '');
      setRecruiterName(forcedRecruiterName || candidateToEdit.recruiterName || '');
      setResumeFileName(candidateToEdit.resumeFileName || '');
      setResumeFileUrl(candidateToEdit.resumeFileUrl || '');
      setLinkedInUrl(candidateToEdit.linkedInUrl || '');
      setGitHubUrl(candidateToEdit.gitHubUrl || '');

      setScreeningDate(candidateToEdit.screeningDate || '');
      setScreeningTakenBy(candidateToEdit.screeningTakenBy || '');
      setScreeningFeedback(candidateToEdit.screeningFeedback || '');
      setTechnicalMatch(candidateToEdit.technicalMatch !== undefined ? candidateToEdit.technicalMatch : '');
      setCommunicationRating(candidateToEdit.communicationRating !== undefined ? candidateToEdit.communicationRating : '');
      setSalaryFitment(candidateToEdit.salaryFitment || '');
      setNoticePeriodFitment(candidateToEdit.noticePeriodFitment || '');
      setOverallScreeningStatus(candidateToEdit.overallScreeningStatus || 'Pending');

      setFinalDecision(candidateToEdit.finalDecision || 'Pending');
      setRejectionReason(candidateToEdit.rejectionReason || '');
      setForwardingReason(candidateToEdit.forwardingReason || '');
      setFinalRecruiterRemarks(candidateToEdit.finalRecruiterRemarks || '');
      setDecisionDate(candidateToEdit.decisionDate || '');

      setForwardedToCompany(candidateToEdit.forwardedToCompany || false);
      setCompanyName(candidateToEdit.companyName || '');
      setClientPoc(candidateToEdit.clientPoc || '');
      setSubmissionDate(candidateToEdit.submissionDate || '');
      setCompanyResponse(candidateToEdit.companyResponse || 'Pending');
      setInterviewRoundDetails(candidateToEdit.interviewRoundDetails || '');
      setCompanyFeedback(candidateToEdit.companyFeedback || '');
      setNextAction(candidateToEdit.nextAction || '');
      setFinalStatus(candidateToEdit.finalStatus || 'Pending');

      setActiveTab(initialStageTab);
    } else {
      // Load blank for additions
      setName('');
      setEmail('');
      setPhone('');
      setTechProfile('');
      setExperienceYrs(0);
      setCurrentLocation('');
      setCurrentCompany('');
      setNoticePeriodDays(30);
      setCurrentCtcLpa(0);
      setExpectedCtcLpa(0);
      setResumeSource('LinkedIn');
      setResumeReceivedDate(new Date().toISOString().split('T')[0]);
      setResumeScreeningStatus('Pending');
      setRecruiterRemarks('');
      setRecruiterName(forcedRecruiterName || '');
      setResumeFileName('');
      setResumeFileUrl('');
      setLinkedInUrl('');
      setGitHubUrl('');

      setScreeningDate('');
      setScreeningTakenBy('');
      setScreeningFeedback('');
      setTechnicalMatch('');
      setCommunicationRating('');
      setSalaryFitment('');
      setNoticePeriodFitment('');
      setOverallScreeningStatus('Pending');

      setFinalDecision('Pending');
      setRejectionReason('');
      setForwardingReason('');
      setFinalRecruiterRemarks('');
      setDecisionDate('');

      setForwardedToCompany(false);
      setCompanyName('');
      setClientPoc('');
      setSubmissionDate('');
      setCompanyResponse('Pending');
      setInterviewRoundDetails('');
      setCompanyFeedback('');
      setNextAction('');
      setFinalStatus('Pending');

      setActiveTab(1);
    }
    setFormError('');
  }, [candidateToEdit, isOpen, initialStageTab]);

  // Handle stage 1 state updates to unlock higher tabs
  useEffect(() => {
    // If user shortlists from Pending, unlock Stage 2
    if (resumeScreeningStatus === 'Shortlisted' && !screeningDate && candidateToEdit) {
      setScreeningDate(new Date().toISOString().split('T')[0]);
    }
  }, [resumeScreeningStatus]);

  useEffect(() => {
    // If screening evaluates as pass, default final decision to forwarded
    if (overallScreeningStatus === 'Pass') {
      setFinalDecision('Forwarded');
      setDecisionDate(new Date().toISOString().split('T')[0]);
    } else if (overallScreeningStatus === 'Fail') {
      setFinalDecision('Rejected');
      setDecisionDate(new Date().toISOString().split('T')[0]);
    }
  }, [overallScreeningStatus]);

  useEffect(() => {
    if (finalDecision === 'Forwarded') {
      setForwardedToCompany(true);
      if (!submissionDate) {
        setSubmissionDate(new Date().toISOString().split('T')[0]);
      }
    } else {
      setForwardedToCompany(false);
    }
  }, [finalDecision]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    // Validations for Stage 1 (Required for any candidate)
    if (!name.trim()) return setFormError('Candidate Name is required.');
    if (!email.trim() || !email.includes('@')) return setFormError('Please enter a valid Email ID.');
    if (!phone.trim()) return setFormError('Phone Number is required.');
    if (!techProfile.trim()) return setFormError('Tech Profile/Role is required.');
    if (experienceYrs < 0) return setFormError('Experience cannot be negative.');
    if (!recruiterName.trim()) return setFormError('Recruiter Name is required.');

    const updatedCandidate: Candidate = {
      id: candidateToEdit?.id || `CAND-${Date.now().toString().slice(-4)}`,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      techProfile: techProfile.trim(),
      experienceYrs: Number(experienceYrs),
      currentLocation: currentLocation.trim(),
      currentCompany: currentCompany.trim(),
      noticePeriodDays: Number(noticePeriodDays),
      currentCtcLpa: Number(currentCtcLpa),
      expectedCtcLpa: Number(expectedCtcLpa),
      resumeSource,
      resumeReceivedDate,
      resumeScreeningStatus,
      recruiterRemarks: recruiterRemarks.trim(),
      recruiterName: recruiterName.trim(),
      resumeFileName: resumeFileName || undefined,
      resumeFileUrl: resumeFileUrl || undefined,
      linkedInUrl: linkedInUrl.trim() || undefined,
      gitHubUrl: gitHubUrl.trim() || undefined,

      // Stage 2
      screeningDate: screeningDate || undefined,
      screeningTakenBy: screeningTakenBy.trim() || undefined,
      screeningFeedback: screeningFeedback.trim() || undefined,
      technicalMatch: technicalMatch !== '' ? Number(technicalMatch) : undefined,
      communicationRating: communicationRating !== '' ? Number(communicationRating) : undefined,
      salaryFitment: salaryFitment || undefined,
      noticePeriodFitment: noticePeriodFitment || undefined,
      overallScreeningStatus: overallScreeningStatus || undefined,

      // Stage 3
      finalDecision: finalDecision || undefined,
      rejectionReason: rejectionReason.trim() || undefined,
      forwardingReason: forwardingReason.trim() || undefined,
      finalRecruiterRemarks: finalRecruiterRemarks.trim() || undefined,
      decisionDate: decisionDate || undefined,

      // Stage 4
      forwardedToCompany,
      companyName: companyName.trim() || undefined,
      clientPoc: clientPoc.trim() || undefined,
      submissionDate: submissionDate || undefined,
      companyResponse: companyResponse || undefined,
      interviewRoundDetails: interviewRoundDetails.trim() || undefined,
      companyFeedback: companyFeedback.trim() || undefined,
      nextAction: nextAction.trim() || undefined,
      finalStatus: finalStatus || undefined,
    };

    try {
      setIsSaving(true);
      await onSave(updatedCandidate);
      onClose();
    } catch (error: any) {
      setFormError(error.message || 'Error saving candidate');
    } finally {
      setIsSaving(false);
    }
  };

  // Helper rules to lock tabs based on progress
  const isStage2Unlocked = resumeScreeningStatus === 'Shortlisted';
  const isStage3Unlocked = isStage2Unlocked && overallScreeningStatus && overallScreeningStatus !== 'Pending';
  const isStage4Unlocked = isStage3Unlocked && finalDecision === 'Forwarded';

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div id="candidate-modal-card" className="bg-white rounded-2xl border border-slate-100 shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <Sparkles className="h-4.5 w-4.5 text-indigo-500 animate-pulse" />
              {candidateToEdit ? `Edit Candidate: ${name || 'Details'}` : 'Register New Received Resume'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Fill out applicant records across pipeline screening stages.</p>
          </div>
          <button
            id="close-modal-btn"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 bg-white border-b border-slate-100 flex gap-4 overflow-x-auto">
          <button
            id="tab-stage1"
            type="button"
            onClick={() => setActiveTab(1)}
            className={`py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-all ${
              activeTab === 1
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            1. Resume Screening
          </button>

          <button
            id="tab-stage2"
            type="button"
            disabled={!isStage2Unlocked}
            onClick={() => setActiveTab(2)}
            className={`py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-all flex items-center gap-1.5 ${
              !isStage2Unlocked ? 'opacity-40 cursor-not-allowed' : ''
            } ${
              activeTab === 2
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
            title={!isStage2Unlocked ? 'Lock: Candidate must be Shortlisted in Stage 1' : 'Screening Evaluation'}
          >
            2. evaluation Screening
          </button>

          <button
            id="tab-stage3"
            type="button"
            disabled={!isStage3Unlocked}
            onClick={() => setActiveTab(3)}
            className={`py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-all flex items-center gap-1.5 ${
              !isStage3Unlocked ? 'opacity-40 cursor-not-allowed' : ''
            } ${
              activeTab === 3
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
            title={!isStage3Unlocked ? 'Lock: Needs Screening Status Decision from Stage 2' : 'Screening Result'}
          >
            3. Screening Result
          </button>

          <button
            id="tab-stage4"
            type="button"
            disabled={!isStage4Unlocked}
            onClick={() => setActiveTab(4)}
            className={`py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-all flex items-center gap-1.5 ${
              !isStage4Unlocked ? 'opacity-40 cursor-not-allowed' : ''
            } ${
              activeTab === 4
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
            title={!isStage4Unlocked ? 'Lock: Candidate must be Forwarded in Stage 3' : 'Company Submission'}
          >
            4. Company Submission
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6 text-xs">
          
          {formError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg flex items-center gap-2">
              <AlertCircle className="h-4.5 w-4.5 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* TAB 1: RESUME SCREENING */}
          {activeTab === 1 && (
            <div className="space-y-4" id="form-tab-resume-screening">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide border-b border-slate-100 pb-1.5">Candidate Core Identity</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="modal-name" className="block text-slate-500 font-semibold mb-1">Candidate Name *</label>
                  <input
                    id="modal-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="E.g., Aarav Mehta"
                    className="w-full p-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label htmlFor="modal-email" className="block text-slate-500 font-semibold mb-1">Email ID *</label>
                  <input
                    id="modal-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="aarav@email.com"
                    className="w-full p-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label htmlFor="modal-phone" className="block text-slate-500 font-semibold mb-1">Phone Number *</label>
                  <input
                    id="modal-phone"
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 XXXXX XXXXX"
                    className="w-full p-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="modal-linkedin" className="block text-slate-500 font-semibold mb-1">LinkedIn Profile URL</label>
                  <input
                    id="modal-linkedin"
                    type="url"
                    value={linkedInUrl}
                    onChange={(e) => setLinkedInUrl(e.target.value)}
                    placeholder="https://linkedin.com/in/username"
                    className="w-full p-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label htmlFor="modal-github" className="block text-slate-500 font-semibold mb-1">GitHub / Git Portfolio Link</label>
                  <input
                    id="modal-github"
                    type="url"
                    value={gitHubUrl}
                    onChange={(e) => setGitHubUrl(e.target.value)}
                    placeholder="https://github.com/username"
                    className="w-full p-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide border-b border-slate-100 pb-1.5 pt-2">Professional Profile</h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="modal-profile" className="block text-slate-500 font-semibold mb-1">Tech Profile / Role *</label>
                  <input
                    id="modal-profile"
                    type="text"
                    required
                    value={techProfile}
                    onChange={(e) => setTechProfile(e.target.value)}
                    placeholder="E.g., Frontend Developer"
                    className="w-full p-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label htmlFor="modal-exp" className="block text-slate-500 font-semibold mb-1">Total Years of Experience *</label>
                  <input
                    id="modal-exp"
                    type="number"
                    step="0.1"
                    min="0"
                    required
                    value={experienceYrs}
                    onChange={(e) => setExperienceYrs(Number(e.target.value))}
                    className="w-full p-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label htmlFor="modal-location" className="block text-slate-500 font-semibold mb-1">Current Location</label>
                  <input
                    id="modal-location"
                    type="text"
                    value={currentLocation}
                    onChange={(e) => setCurrentLocation(e.target.value)}
                    placeholder="E.g., Bangalore"
                    className="w-full p-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="modal-company" className="block text-slate-500 font-semibold mb-1">Current Company</label>
                  <input
                    id="modal-company"
                    type="text"
                    value={currentCompany}
                    onChange={(e) => setCurrentCompany(e.target.value)}
                    placeholder="E.g., Tech Solutions Ltd"
                    className="w-full p-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label htmlFor="modal-notice" className="block text-slate-500 font-semibold mb-1">Notice Period (Days)</label>
                  <input
                    id="modal-notice"
                    type="number"
                    min="0"
                    value={noticePeriodDays}
                    onChange={(e) => setNoticePeriodDays(Number(e.target.value))}
                    className="w-full p-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="modal-ctc" className="block text-slate-500 font-semibold mb-1">Current CTC (LPA)</label>
                    <input
                      id="modal-ctc"
                      type="number"
                      step="0.1"
                      min="0"
                      value={currentCtcLpa}
                      onChange={(e) => setCurrentCtcLpa(Number(e.target.value))}
                      className="w-full p-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="modal-ectc" className="block text-slate-500 font-semibold mb-1">Expected CTC (LPA)</label>
                    <input
                      id="modal-ectc"
                      type="number"
                      step="0.1"
                      min="0"
                      value={expectedCtcLpa}
                      onChange={(e) => setExpectedCtcLpa(Number(e.target.value))}
                      className="w-full p-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>

              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide border-b border-slate-100 pb-1.5 pt-2">Screening Metrics & Ownership</h3>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label htmlFor="modal-source" className="block text-slate-500 font-semibold mb-1">Resume Source</label>
                  <select
                    id="modal-source"
                    value={resumeSource}
                    onChange={(e) => setResumeSource(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="LinkedIn">LinkedIn</option>
                    <option value="Naukri">Naukri</option>
                    <option value="Indeed">Indeed</option>
                    <option value="Employee Referral">Employee Referral</option>
                    <option value="Consultancy">Consultancy</option>
                    <option value="Direct Inbound">Direct Inbound</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="modal-received-date" className="block text-slate-500 font-semibold mb-1">Received Date *</label>
                  <input
                    id="modal-received-date"
                    type="date"
                    required
                    value={resumeReceivedDate}
                    onChange={(e) => setResumeReceivedDate(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label htmlFor="modal-screening-status" className="block text-slate-500 font-semibold mb-1">Resume Screening Status *</label>
                  <select
                    id="modal-screening-status"
                    value={resumeScreeningStatus}
                    onChange={(e) => setResumeScreeningStatus(e.target.value as ResumeScreeningStatus)}
                    className="w-full p-2 border border-emerald-200 rounded-lg font-bold text-indigo-600 bg-indigo-50/50 focus:outline-hidden"
                  >
                    <option value="Pending">Pending Review</option>
                    <option value="Shortlisted">Shortlisted for Eval</option>
                    <option value="Rejected">Rejected at CV Screen</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="modal-recruiter-name" className="block text-slate-500 font-semibold mb-1">Recruiter Name *</label>
                  <input
                    id="modal-recruiter-name"
                    type="text"
                    required
                    value={recruiterName}
                    onChange={(e) => setRecruiterName(e.target.value)}
                    disabled={!!forcedRecruiterName}
                    placeholder="E.g., Neha Sharma"
                    className={`w-full p-2 border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500 ${
                      forcedRecruiterName 
                        ? 'bg-slate-100 text-slate-500 border-slate-200 font-medium cursor-not-allowed' 
                        : 'border-slate-200'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="modal-remarks" className="block text-slate-500 font-semibold mb-1">Recruiter Remarks / Initial Fitment Notes</label>
                <textarea
                  id="modal-remarks"
                  rows={2}
                  value={recruiterRemarks}
                  onChange={(e) => setRecruiterRemarks(e.target.value)}
                  placeholder="Summarize key details from the resume, certifications, or initial observations."
                  className="w-full p-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 mt-3">
                <label className="block text-slate-700 font-bold mb-1.5 uppercase tracking-wider text-[10px] text-indigo-700">Resume/CV Document Attachment</label>
                {resumeFileName ? (
                  <div className="flex items-center justify-between p-3 bg-white border border-indigo-100 rounded-lg shadow-2xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-md">
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-xs font-bold text-slate-800 truncate" title={resumeFileName}>{resumeFileName}</span>
                        <span className="text-[10px] text-emerald-600 font-semibold">Attached Successfully</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <a
                        href={resumeFileUrl || '#'}
                        download={resumeFileName}
                        onClick={(e) => {
                          if (!resumeFileUrl || resumeFileUrl.startsWith('#') || resumeFileUrl === '') {
                            e.preventDefault();
                            alert(`Mock download: File "${resumeFileName}" is fully registered and stored locally in memory.`);
                          }
                        }}
                        className="text-[11px] text-indigo-600 hover:text-indigo-800 font-bold hover:underline cursor-pointer"
                      >
                        Download
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setResumeFileName('');
                          setResumeFileUrl('');
                        }}
                        className="text-[11px] text-rose-500 hover:text-rose-700 font-bold cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center border-2 border-dashed border-indigo-200 hover:border-indigo-400 bg-white hover:bg-indigo-50/20 p-5 rounded-lg transition-colors cursor-pointer relative group">
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.txt"
                      className="absolute inset-0 opacity-0 cursor-pointer"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (event) => {
                            const base64 = event.target?.result as string;
                            setResumeFileName(file.name);
                            setResumeFileUrl(base64);
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                    <div className="text-center">
                      <svg className="mx-auto h-8 w-8 text-indigo-400 group-hover:text-indigo-600 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      <p className="text-xs font-bold text-slate-700">Drag & drop resume or click to upload</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">Supports PDF, DOC, DOCX, TXT (Max 10MB)</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: INTERVIEW EVALUATION SCREENING */}
          {activeTab === 2 && (
            <div className="space-y-4" id="form-tab-evaluation-screening">
              <div className="bg-indigo-50 border border-indigo-100 p-3 rounded-lg text-indigo-700 flex items-start gap-2 mb-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <p className="text-[11px]">
                  <strong>Screening Evaluation:</strong> This stage is for recording notes and scoring after speaking with the candidate during the initial screening call.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="modal-eval-date" className="block text-slate-500 font-semibold mb-1">Screening Date</label>
                  <input
                    id="modal-eval-date"
                    type="date"
                    value={screeningDate}
                    onChange={(e) => setScreeningDate(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label htmlFor="modal-eval-taken-by" className="block text-slate-500 font-semibold mb-1">Screening Taken By</label>
                  <input
                    id="modal-eval-taken-by"
                    type="text"
                    value={screeningTakenBy}
                    onChange={(e) => setScreeningTakenBy(e.target.value)}
                    placeholder="Interviewer name or HR name"
                    className="w-full p-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label htmlFor="modal-eval-status" className="block text-slate-500 font-semibold mb-1">Overall Screening Status</label>
                  <select
                    id="modal-eval-status"
                    value={overallScreeningStatus}
                    onChange={(e) => setOverallScreeningStatus(e.target.value as OverallScreeningStatus)}
                    className="w-full p-2 border border-emerald-200 rounded-lg font-bold text-emerald-700 bg-emerald-50/50 focus:outline-hidden"
                  >
                    <option value="Pending">Pending Screening</option>
                    <option value="Pass">Pass (Proceed to Decision)</option>
                    <option value="Fail">Fail (Reject Candidate)</option>
                    <option value="Hold">On Hold (Keep on File)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label htmlFor="modal-eval-tech" className="block text-slate-500 font-semibold mb-1">Technical Match (1-5)</label>
                  <select
                    id="modal-eval-tech"
                    value={technicalMatch}
                    onChange={(e) => setTechnicalMatch(e.target.value ? Number(e.target.value) : '')}
                    className="w-full p-2 border border-slate-200 rounded-lg focus:outline-hidden"
                  >
                    <option value="">Select Score</option>
                    <option value="5">5 - Exceptional Match</option>
                    <option value="4">4 - Strong Match</option>
                    <option value="3">3 - Average Fit</option>
                    <option value="2">2 - Needs Training</option>
                    <option value="1">1 - Mismatch</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="modal-eval-comm" className="block text-slate-500 font-semibold mb-1">Communication Rating (1-5)</label>
                  <select
                    id="modal-eval-comm"
                    value={communicationRating}
                    onChange={(e) => setCommunicationRating(e.target.value ? Number(e.target.value) : '')}
                    className="w-full p-2 border border-slate-200 rounded-lg focus:outline-hidden"
                  >
                    <option value="">Select Rating</option>
                    <option value="5">5 - Excellent (Fluency & Clarity)</option>
                    <option value="4">4 - Very Good Communication</option>
                    <option value="3">3 - Clear & Professional</option>
                    <option value="2">2 - Workable / Medium</option>
                    <option value="1">1 - Poor / Barrier</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="modal-eval-salary" className="block text-slate-500 font-semibold mb-1">Salary Fitment</label>
                  <select
                    id="modal-eval-salary"
                    value={salaryFitment}
                    onChange={(e) => setSalaryFitment(e.target.value as any)}
                    className="w-full p-2 border border-slate-200 rounded-lg focus:outline-hidden"
                  >
                    <option value="">Select Fitment</option>
                    <option value="Fit">Within Budget (Fit)</option>
                    <option value="Unfit">Beyond Budget (Unfit)</option>
                    <option value="Negotiable">Negotiable Fitment</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="modal-eval-notice" className="block text-slate-500 font-semibold mb-1">Notice Period Fitment</label>
                  <select
                    id="modal-eval-notice"
                    value={noticePeriodFitment}
                    onChange={(e) => setNoticePeriodFitment(e.target.value as any)}
                    className="w-full p-2 border border-slate-200 rounded-lg focus:outline-hidden"
                  >
                    <option value="">Select Fitment</option>
                    <option value="Fit">Immediate / Short (Fit)</option>
                    <option value="Unfit">Too Long (Unfit)</option>
                    <option value="Negotiable">Negotiable Buyout Possible</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="modal-eval-feedback" className="block text-slate-500 font-semibold mb-1">Detailed Screening Feedback</label>
                <textarea
                  id="modal-eval-feedback"
                  rows={3}
                  value={screeningFeedback}
                  onChange={(e) => setScreeningFeedback(e.target.value)}
                  placeholder="Describe technical screening outcomes, key skills checked, weaknesses, and client presentation viability."
                  className="w-full p-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>
          )}

          {/* TAB 3: SCREENING FINAL RESULT */}
          {activeTab === 3 && (
            <div className="space-y-4" id="form-tab-screening-result">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide border-b border-slate-100 pb-1.5">Decision Panel</h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="modal-decision" className="block text-slate-500 font-semibold mb-1">Final Recruiter Decision</label>
                  <select
                    id="modal-decision"
                    value={finalDecision}
                    onChange={(e) => setFinalDecision(e.target.value as FinalDecision)}
                    className="w-full p-2 border border-indigo-200 rounded-lg font-bold text-indigo-700 bg-indigo-50/50 focus:outline-hidden"
                  >
                    <option value="Pending">Awaiting Decision</option>
                    <option value="Forwarded">Forwarded to Company / Client</option>
                    <option value="Rejected">Rejected at Screening</option>
                    <option value="Hold">Keep On Hold</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="modal-decision-date" className="block text-slate-500 font-semibold mb-1">Date of Decision</label>
                  <input
                    id="modal-decision-date"
                    type="date"
                    value={decisionDate}
                    onChange={(e) => setDecisionDate(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {finalDecision === 'Rejected' && (
                <div>
                  <label htmlFor="modal-decision-rejection" className="block text-rose-600 font-semibold mb-1">Rejection Reason *</label>
                  <textarea
                    id="modal-decision-rejection"
                    required
                    rows={2}
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Enter concrete reasons (e.g. Budget mismatch, insufficient hands-on React skill, etc.)"
                    className="w-full p-2 border border-rose-200 rounded-lg bg-rose-50/20 focus:outline-hidden focus:ring-1 focus:ring-rose-500"
                  />
                </div>
              )}

              {finalDecision === 'Forwarded' && (
                <div>
                  <label htmlFor="modal-decision-forward" className="block text-emerald-600 font-semibold mb-1">Reason for Forwarding *</label>
                  <textarea
                    id="modal-decision-forward"
                    required
                    rows={2}
                    value={forwardingReason}
                    onChange={(e) => setForwardingReason(e.target.value)}
                    placeholder="Why is this candidate a perfect fit for client submissions? E.g., immediate joiner with 4+ years of AWS experience."
                    className="w-full p-2 border border-emerald-200 rounded-lg bg-emerald-50/20 focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              )}

              <div>
                <label htmlFor="modal-decision-remarks" className="block text-slate-500 font-semibold mb-1">Final Recruiter Remarks</label>
                <textarea
                  id="modal-decision-remarks"
                  rows={2}
                  value={finalRecruiterRemarks}
                  onChange={(e) => setFinalRecruiterRemarks(e.target.value)}
                  placeholder="Any final concluding remarks about this candidate's fitment."
                  className="w-full p-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>
          )}

          {/* TAB 4: COMPANY SUBMISSION & RESPONSE */}
          {activeTab === 4 && (
            <div className="space-y-4" id="form-tab-company-submission">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                <input
                  id="modal-company-forwarded"
                  type="checkbox"
                  checked={forwardedToCompany}
                  onChange={(e) => setForwardedToCompany(e.target.checked)}
                  className="h-4 w-4 rounded-sm text-indigo-600 focus:ring-indigo-500 border-slate-300"
                />
                <label htmlFor="modal-company-forwarded" className="font-bold text-slate-700">Candidate has been forwarded to Company / Client</label>
              </div>

              {forwardedToCompany && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label htmlFor="modal-company-name" className="block text-slate-500 font-semibold mb-1">Company / Client Name *</label>
                      <input
                        id="modal-company-name"
                        type="text"
                        required
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="E.g., TCS, Google, Jio"
                        className="w-full p-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="modal-company-poc" className="block text-slate-500 font-semibold mb-1">Client Contact / POC</label>
                      <input
                        id="modal-company-poc"
                        type="text"
                        value={clientPoc}
                        onChange={(e) => setClientPoc(e.target.value)}
                        placeholder="E.g., Suresh Kumar (HR Partner)"
                        className="w-full p-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="modal-company-sub-date" className="block text-slate-500 font-semibold mb-1">Date of Submission</label>
                      <input
                        id="modal-company-sub-date"
                        type="date"
                        value={submissionDate}
                        onChange={(e) => setSubmissionDate(e.target.value)}
                        className="w-full p-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="modal-company-response" className="block text-slate-500 font-semibold mb-1">Company Response</label>
                      <select
                        id="modal-company-response"
                        value={companyResponse}
                        onChange={(e) => setCompanyResponse(e.target.value as CompanyResponse)}
                        className="w-full p-2 border border-indigo-200 rounded-lg font-bold text-indigo-700 focus:outline-hidden"
                      >
                        <option value="Pending">Pending Review</option>
                        <option value="Shortlisted">Shortlisted by Client</option>
                        <option value="Interview Scheduled">Interview Scheduled</option>
                        <option value="Selected">Selected / Offered</option>
                        <option value="Rejected">Rejected by Client</option>
                        <option value="On Hold">Placed On Hold</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="modal-company-final-status" className="block text-slate-500 font-semibold mb-1">Final Outcome Status</label>
                      <select
                        id="modal-company-final-status"
                        value={finalStatus}
                        onChange={(e) => setFinalStatus(e.target.value as FinalStatus)}
                        className="w-full p-2 border border-slate-200 rounded-lg font-semibold text-slate-700"
                      >
                        <option value="Pending">Awaiting Outcome</option>
                        <option value="In Process">Interviewing / In Process</option>
                        <option value="Selected">Offered / Selected</option>
                        <option value="Rejected">Rejected</option>
                        <option value="On Hold">On Hold</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="modal-company-interview" className="block text-slate-500 font-semibold mb-1">Interview Round Details</label>
                      <textarea
                        id="modal-company-interview"
                        rows={2}
                        value={interviewRoundDetails}
                        onChange={(e) => setInterviewRoundDetails(e.target.value)}
                        placeholder="E.g., Technical Round 1 scheduled for July 10th with Engineering Director."
                        className="w-full p-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="modal-company-feedback" className="block text-slate-500 font-semibold mb-1">Feedback from Company</label>
                      <textarea
                        id="modal-company-feedback"
                        rows={2}
                        value={companyFeedback}
                        onChange={(e) => setCompanyFeedback(e.target.value)}
                        placeholder="Client reviews notes, comments during interviewing or candidate fitment feedback."
                        className="w-full p-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="modal-company-next-action" className="block text-slate-500 font-semibold mb-1">Next Action / Steps</label>
                    <input
                      id="modal-company-next-action"
                      type="text"
                      value={nextAction}
                      onChange={(e) => setNextAction(e.target.value)}
                      placeholder="E.g., Coordinate salary slip collection or set up follow up call."
                      className="w-full p-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
          <div className="flex gap-2">
            {activeTab > 1 && (
              <button
                id="modal-back-btn"
                type="button"
                onClick={() => setActiveTab((prev) => prev - 1)}
                className="px-4 py-2 border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-100 bg-white rounded-lg transition-colors"
              >
                Back
              </button>
            )}
            
            {activeTab < 4 && (
              <button
                id="modal-next-btn"
                type="button"
                disabled={
                  (activeTab === 1 && !isStage2Unlocked) ||
                  (activeTab === 2 && !isStage3Unlocked) ||
                  (activeTab === 3 && !isStage4Unlocked)
                }
                onClick={() => setActiveTab((prev) => prev + 1)}
                className="px-4 py-2 border border-indigo-200 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 bg-indigo-50/30 rounded-lg transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
              >
                Next Section
              </button>
            )}
          </div>

          <div className="flex gap-2">
            <button
              id="modal-cancel-btn"
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-100 bg-white rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              id="modal-save-btn"
              type="submit"
              disabled={isSaving}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-xs font-bold text-white rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
            >
              {isSaving ? (
                <>
                  <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Record
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
