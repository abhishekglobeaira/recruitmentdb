import React, { useState } from 'react';
import { Candidate } from '../types';
import { UserPlus, Sparkles, AlertCircle, CheckCircle, Mail, Phone, Briefcase, MapPin, IndianRupee, Link, FileText, ArrowRight } from 'lucide-react';

interface CandidateSubmissionFormProps {
  activeRecruiterName: string;
  onSaveCandidate: (candidate: Candidate) => Promise<void>;
  onNavigateToTracker: () => void;
}

export const CandidateSubmissionForm: React.FC<CandidateSubmissionFormProps> = ({
  activeRecruiterName,
  onSaveCandidate,
  onNavigateToTracker,
}) => {
  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [techProfile, setTechProfile] = useState('');
  const [experienceYrs, setExperienceYrs] = useState<number | ''>('');
  const [currentLocation, setCurrentLocation] = useState('');
  const [currentCompany, setCurrentCompany] = useState('');
  const [noticePeriodDays, setNoticePeriodDays] = useState<number | ''>(30);
  const [currentCtcLpa, setCurrentCtcLpa] = useState<number | ''>('');
  const [expectedCtcLpa, setExpectedCtcLpa] = useState<number | ''>('');
  const [resumeSource, setResumeSource] = useState('LinkedIn');
  const [resumeFileName, setResumeFileName] = useState('');
  const [resumeFileUrl, setResumeFileUrl] = useState('');
  const [linkedInUrl, setLinkedInUrl] = useState('');
  const [gitHubUrl, setGitHubUrl] = useState('');
  const [recruiterRemarks, setRecruiterRemarks] = useState('');
  
  // UI states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [submittedCandidateName, setSubmittedCandidateName] = useState('');

  // Validate form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim()) return setErrorMsg('Candidate Name is required.');
    if (!email.trim()) return setErrorMsg('Email Address is required.');
    if (!phone.trim()) return setErrorMsg('Phone Number is required.');
    if (!techProfile.trim()) return setErrorMsg('Tech Profile / Role is required.');
    if (experienceYrs === '' || Number(experienceYrs) < 0) {
      return setErrorMsg('Please enter a valid experience in years.');
    }

    setIsSubmitting(true);
    try {
      const newCandidate: Candidate = {
        id: `CAND-${Math.floor(1000 + Math.random() * 9000)}`,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        techProfile: techProfile.trim(),
        experienceYrs: Number(experienceYrs),
        currentLocation: currentLocation.trim() || 'Remote',
        currentCompany: currentCompany.trim() || 'N/A',
        noticePeriodDays: noticePeriodDays === '' ? 0 : Number(noticePeriodDays),
        currentCtcLpa: currentCtcLpa === '' ? 0 : Number(currentCtcLpa),
        expectedCtcLpa: expectedCtcLpa === '' ? 0 : Number(expectedCtcLpa),
        resumeSource,
        resumeReceivedDate: new Date().toISOString().split('T')[0],
        resumeScreeningStatus: 'Pending',
        recruiterRemarks: recruiterRemarks.trim(),
        recruiterName: activeRecruiterName,
        resumeFileName: resumeFileName || undefined,
        resumeFileUrl: resumeFileUrl || undefined,
        linkedInUrl: linkedInUrl.trim(),
        gitHubUrl: gitHubUrl.trim(),
        
        // Initialized empty evaluation / company stages
        overallScreeningStatus: 'Pending',
        finalDecision: 'Pending',
        finalStatus: 'Pending',
      };

      await onSaveCandidate(newCandidate);
      setSubmittedCandidateName(name.trim());
      setIsSuccess(true);
      resetForm();
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred while submitting the candidate profile.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setPhone('');
    setTechProfile('');
    setExperienceYrs('');
    setCurrentLocation('');
    setCurrentCompany('');
    setNoticePeriodDays(30);
    setCurrentCtcLpa('');
    setExpectedCtcLpa('');
    setResumeSource('LinkedIn');
    setResumeFileName('');
    setResumeFileUrl('');
    setLinkedInUrl('');
    setGitHubUrl('');
    setRecruiterRemarks('');
  };

  if (isSuccess) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 text-center max-w-xl mx-auto my-6 animate-in fade-in zoom-in-95 duration-200" id="success-submission-card">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 mb-4">
          <CheckCircle className="h-8 w-8" />
        </div>
        <h3 className="text-xl font-bold text-slate-800">Candidate Profile Submitted!</h3>
        <p className="text-slate-500 text-sm mt-2">
          Candidate <span className="font-semibold text-indigo-600">{submittedCandidateName}</span> was successfully registered under recruiter <span className="font-semibold text-slate-700">{activeRecruiterName}</span>.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => setIsSuccess(false)}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl shadow-xs transition-all cursor-pointer"
          >
            Submit Another Candidate
          </button>
          <button
            onClick={onNavigateToTracker}
            className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm rounded-xl transition-all cursor-pointer flex items-center gap-1.5 justify-center"
          >
            Track in Pipeline <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden animate-in fade-in duration-300" id="candidate-submission-form-card">
      {/* Header */}
      <div className="bg-slate-50/50 px-6 py-5 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-indigo-600" />
            Candidate Submission Form
          </h3>
          <p className="text-slate-500 text-xs mt-0.5">
            Fill in the applicant details to submit a new profile under active recruiter profile.
          </p>
        </div>
        <div className="flex items-center gap-1 bg-indigo-50 text-indigo-700 text-[10px] font-black px-2.5 py-1 rounded-md uppercase tracking-wider">
          <Sparkles className="h-3 w-3" />
          Recruiter Profile Active
        </div>
      </div>

      {/* Form Body */}
      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {errorMsg && (
          <div className="bg-rose-50 border border-rose-100 text-rose-700 text-xs rounded-xl p-3 flex items-start gap-2.5" id="form-error-banner">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Submission Error:</span> {errorMsg}
            </div>
          </div>
        )}

        {/* Section 1: Personal Details */}
        <div>
          <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
            <span className="h-1 w-1 bg-indigo-500 rounded-full"></span>
            1. Personal & Contact Details
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1.5">Candidate Name *</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="e.g. Rahul Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full text-xs font-medium px-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-slate-50/10 placeholder-slate-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1.5">Email Address *</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="h-3.5 w-3.5" />
                </div>
                <input
                  type="email"
                  placeholder="rahul.sharma@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full text-xs font-medium pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-slate-50/10 placeholder-slate-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1.5">Phone Number *</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Phone className="h-3.5 w-3.5" />
                </div>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full text-xs font-medium pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-slate-50/10 placeholder-slate-400"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Technical & Professional Profile */}
        <div>
          <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
            <span className="h-1 w-1 bg-indigo-500 rounded-full"></span>
            2. Professional & Technical Profile
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold text-slate-500 mb-1.5">Tech Profile / Role *</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Briefcase className="h-3.5 w-3.5" />
                </div>
                <input
                  type="text"
                  placeholder="e.g. Senior Frontend Engineer"
                  value={techProfile}
                  onChange={(e) => setTechProfile(e.target.value)}
                  className="w-full text-xs font-medium pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-slate-50/10 placeholder-slate-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1.5">Experience (Years) *</label>
              <input
                type="number"
                step="0.1"
                min="0"
                placeholder="e.g. 5.5"
                value={experienceYrs}
                onChange={(e) => setExperienceYrs(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full text-xs font-medium px-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-slate-50/10 placeholder-slate-400"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1.5">Current Location</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <MapPin className="h-3.5 w-3.5" />
                </div>
                <input
                  type="text"
                  placeholder="e.g. Bangalore, KA"
                  value={currentLocation}
                  onChange={(e) => setCurrentLocation(e.target.value)}
                  className="w-full text-xs font-medium pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-slate-50/10 placeholder-slate-400"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Professional Financials & Notice Period */}
        <div>
          <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
            <span className="h-1 w-1 bg-indigo-500 rounded-full"></span>
            3. Financials & Notice Period
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1.5">Current Company</label>
              <input
                type="text"
                placeholder="e.g. Infosys Ltd."
                value={currentCompany}
                onChange={(e) => setCurrentCompany(e.target.value)}
                className="w-full text-xs font-medium px-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-slate-50/10 placeholder-slate-400"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1.5">Current CTC (LPA)</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <IndianRupee className="h-3 w-3" />
                </div>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  placeholder="e.g. 12.5"
                  value={currentCtcLpa}
                  onChange={(e) => setCurrentCtcLpa(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full text-xs font-medium pl-8 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-slate-50/10 placeholder-slate-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1.5">Expected CTC (LPA)</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <IndianRupee className="h-3 w-3" />
                </div>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  placeholder="e.g. 18.0"
                  value={expectedCtcLpa}
                  onChange={(e) => setExpectedCtcLpa(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full text-xs font-medium pl-8 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-slate-50/10 placeholder-slate-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1.5">Notice Period (Days)</label>
              <input
                type="number"
                min="0"
                placeholder="e.g. 30"
                value={noticePeriodDays}
                onChange={(e) => setNoticePeriodDays(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full text-xs font-medium px-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-slate-50/10 placeholder-slate-400"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Portals & Professional Links */}
        <div>
          <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
            <span className="h-1 w-1 bg-indigo-500 rounded-full"></span>
            4. Portals, Professional Links & Remarks
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1.5">Resume Source</label>
              <select
                value={resumeSource}
                onChange={(e) => setResumeSource(e.target.value)}
                className="w-full text-xs font-medium px-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-slate-50/10"
              >
                <option value="LinkedIn">LinkedIn Profile</option>
                <option value="Naukri">Naukri.com</option>
                <option value="Direct Candidate">Direct Application</option>
                <option value="Employee Referral">Employee Referral</option>
                <option value="Indeed">Indeed Portal</option>
                <option value="Other">Other Source</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1.5">LinkedIn Profile URL</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Link className="h-3.5 w-3.5" />
                </div>
                <input
                  type="url"
                  placeholder="https://linkedin.com/in/..."
                  value={linkedInUrl}
                  onChange={(e) => setLinkedInUrl(e.target.value)}
                  className="w-full text-xs font-medium pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-slate-50/10 placeholder-slate-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1.5">GitHub Profile URL</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Link className="h-3.5 w-3.5" />
                </div>
                <input
                  type="url"
                  placeholder="https://github.com/..."
                  value={gitHubUrl}
                  onChange={(e) => setGitHubUrl(e.target.value)}
                  className="w-full text-xs font-medium pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-slate-50/10 placeholder-slate-400"
                />
              </div>
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-[11px] font-bold text-slate-500 mb-1.5">Initial Recruiter Remarks & Notes</label>
            <textarea
              placeholder="Enter brief remarks on resume fitment, primary tech stack keywords, communications notes..."
              value={recruiterRemarks}
              onChange={(e) => setRecruiterRemarks(e.target.value)}
              rows={3}
              className="w-full text-xs font-medium p-3 border border-slate-200 rounded-lg focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-slate-50/10 placeholder-slate-400"
            />
          </div>

          <div className="mt-6 p-4 border border-dashed border-slate-200 rounded-2xl bg-slate-50">
            <div className="flex items-center justify-between gap-4 mb-3">
              <div>
                <h4 className="text-xs font-black uppercase tracking-wide text-slate-600">Upload Candidate CV</h4>
                <p className="text-[10px] text-slate-400">Attach the resume document so admin can review the uploaded CV.</p>
              </div>
              <span className="text-[10px] text-slate-500 uppercase font-semibold tracking-widest">Optional</span>
            </div>
            <label className="block relative cursor-pointer rounded-2xl bg-white border border-slate-200 px-4 py-6 text-center hover:border-indigo-300 transition-colors">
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
              <div className="space-y-2">
                <div className="mx-auto h-10 w-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
                  <FileText className="h-5 w-5" />
                </div>
                <p className="text-xs font-bold text-slate-700">Click to upload candidate CV</p>
                <p className="text-[10px] text-slate-400">Supported formats: PDF, DOC, DOCX, TXT</p>
              </div>
            </label>
            {resumeFileName && (
              <div className="mt-4 flex flex-col gap-2 text-sm text-slate-600">
                <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
                  <div className="flex flex-col">
                    <span className="text-[11px] font-semibold">Uploaded CV</span>
                    <span className="text-[10px] text-slate-500 truncate" title={resumeFileName}>{resumeFileName}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setResumeFileName('');
                      setResumeFileUrl('');
                    }}
                    className="text-[11px] text-rose-600 hover:text-rose-800 font-semibold"
                  >
                    Remove
                  </button>
                </div>
                {resumeFileUrl && (
                  <a
                    href={resumeFileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-indigo-700 hover:text-indigo-900 font-semibold"
                  >
                    View uploaded CV
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer actions */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <span className="text-[10px] text-slate-400 font-medium">
            * Fields marked with asterisks are mandatory. Recruiter Name locked to: <strong className="text-indigo-600 font-bold">{activeRecruiterName}</strong>
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={resetForm}
              disabled={isSubmitting}
              className="px-4 py-2 border border-slate-200 hover:bg-slate-50 font-bold text-xs rounded-xl transition-colors text-slate-600 disabled:opacity-50 cursor-pointer"
            >
              Clear Form
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs hover:shadow-md transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" />
              {isSubmitting ? 'Registering...' : 'Submit Profile'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
