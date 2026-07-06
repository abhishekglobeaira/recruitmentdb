/**
 * Types and interfaces for the Recruitment Dashboard
 */

export type ResumeScreeningStatus = 'Pending' | 'Shortlisted' | 'Rejected';

export type OverallScreeningStatus = 'Pending' | 'Pass' | 'Fail' | 'Hold';

export type FinalDecision = 'Pending' | 'Forwarded' | 'Rejected' | 'Hold';

export type CompanyResponse =
  | 'Pending'
  | 'Shortlisted'
  | 'Rejected'
  | 'Interview Scheduled'
  | 'Selected'
  | 'On Hold';

export type FinalStatus = 'Selected' | 'Rejected' | 'On Hold' | 'In Process' | 'Pending';

export interface Candidate {
  id: string;

  // --- Stage 1: Resume Screening ---
  name: string;
  email: string;
  phone: string;
  techProfile: string; // Role
  experienceYrs: number;
  currentLocation: string;
  currentCompany: string;
  noticePeriodDays: number; // in days
  currentCtcLpa: number; // LPA
  expectedCtcLpa: number; // LPA
  resumeSource: string; // e.g., LinkedIn, Naukri, Employee Referral
  resumeReceivedDate: string; // YYYY-MM-DD
  resumeScreeningStatus: ResumeScreeningStatus;
  recruiterRemarks: string;
  recruiterName: string;
  resumeFileName?: string;
  resumeFileUrl?: string;
  linkedInUrl?: string;
  gitHubUrl?: string;

  // --- Stage 2: Selected for Screening ---
  screeningDate?: string;
  screeningTakenBy?: string;
  screeningFeedback?: string;
  technicalMatch?: number; // 1-5 rating
  communicationRating?: number; // 1-5 rating
  salaryFitment?: 'Fit' | 'Unfit' | 'Negotiable';
  noticePeriodFitment?: 'Fit' | 'Unfit' | 'Negotiable';
  overallScreeningStatus?: OverallScreeningStatus;

  // --- Stage 3: Screening Result ---
  finalDecision?: FinalDecision;
  rejectionReason?: string;
  forwardingReason?: string;
  finalRecruiterRemarks?: string;
  decisionDate?: string;

  // --- Stage 4: Company Submission & Response ---
  forwardedToCompany?: boolean;
  companyName?: string;
  clientPoc?: string;
  submissionDate?: string;
  companyResponse?: CompanyResponse;
  interviewRoundDetails?: string;
  companyFeedback?: string;
  nextAction?: string;
  finalStatus?: FinalStatus;
}

export interface User {
  name: string;
  email: string;
  role: 'admin' | 'recruiter';
  isActive: boolean;
  googleId?: string;
}

export interface DashboardFilters {
  dateStart: string;
  dateEnd: string;
  techProfile: string;
  candidateStatus: string; // Custom map for any stage
  companyName: string;
  recruiterName: string;
  location: string;
  experienceMin: number;
  experienceMax: number;
}

export type ActiveTab = 'dashboard' | 'resume-screening' | 'selected-screening' | 'screening-result' | 'company-submission' | 'user-management';
