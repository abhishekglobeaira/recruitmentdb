import { Candidate } from '../types';

/**
 * Utility functions to export and import candidate records as CSV
 */

// Helper to sanitize cell values containing quotes or commas
const escapeCSVCell = (val: any): string => {
  if (val === undefined || val === null) return '';
  let str = String(val);
  // If string has commas, double quotes or newlines, wrap in quotes
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    str = str.replace(/"/g, '""');
    return `"${str}"`;
  }
  return str;
};

// Generates and triggers browser download of candidates CSV
export const exportCandidatesToCSV = (candidates: Candidate[], sheetName: string) => {
  const headers = [
    'ID',
    'Name',
    'Email',
    'Phone',
    'Tech Profile/Role',
    'Experience (Yrs)',
    'Current Location',
    'Current Company',
    'Notice Period (Days)',
    'Current CTC (LPA)',
    'Expected CTC (LPA)',
    'Resume Source',
    'Received Date',
    'Resume Screening Status',
    'Recruiter Remarks',
    'Recruiter Name',
    'LinkedIn URL',
    'GitHub URL',
    'Screening Date',
    'Screening Taken By',
    'Screening Feedback',
    'Technical Match (1-5)',
    'Communication Rating (1-5)',
    'Salary Fitment',
    'Notice Period Fitment',
    'Overall Screening Status',
    'Final Recruiter Decision',
    'Rejection Reason',
    'Forwarding Reason',
    'Decision Remarks',
    'Decision Date',
    'Forwarded to Client',
    'Company Name',
    'Client POC',
    'Submission Date',
    'Company Response',
    'Interview Round Details',
    'Feedback from Company',
    'Next Action',
    'Final Outcome Status',
  ];

  const rows = candidates.map((c) => [
    c.id,
    c.name,
    c.email,
    c.phone,
    c.techProfile,
    c.experienceYrs,
    c.currentLocation,
    c.currentCompany,
    c.noticePeriodDays,
    c.currentCtcLpa,
    c.expectedCtcLpa,
    c.resumeSource,
    c.resumeReceivedDate,
    c.resumeScreeningStatus,
    c.recruiterRemarks,
    c.recruiterName,
    c.linkedInUrl || '',
    c.gitHubUrl || '',
    c.screeningDate || '',
    c.screeningTakenBy || '',
    c.screeningFeedback || '',
    c.technicalMatch || '',
    c.communicationRating || '',
    c.salaryFitment || '',
    c.noticePeriodFitment || '',
    c.overallScreeningStatus || '',
    c.finalDecision || '',
    c.rejectionReason || '',
    c.forwardingReason || '',
    c.finalRecruiterRemarks || '',
    c.decisionDate || '',
    c.forwardedToCompany ? 'TRUE' : 'FALSE',
    c.companyName || '',
    c.clientPoc || '',
    c.submissionDate || '',
    c.companyResponse || '',
    c.interviewRoundDetails || '',
    c.companyFeedback || '',
    c.nextAction || '',
    c.finalStatus || '',
  ]);

  const csvContent =
    'data:text/csv;charset=utf-8,' +
    [headers.join(','), ...rows.map((r) => r.map(escapeCSVCell).join(','))].join('\n');

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  
  // Format filename beautifully with current date
  const dateStr = new Date().toISOString().split('T')[0];
  link.setAttribute('download', `Recruitment_Dashboard_${sheetName.replace(/\s+/g, '_')}_${dateStr}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// Simple robust CSV parser for browser uploads
export const parseCSVToCandidates = (text: string): Candidate[] => {
  const lines: string[] = [];
  let currentLine = '';
  let inQuotes = false;

  // Split lines accounting for newlines inside quotes
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"') {
      inQuotes = !inQuotes;
      currentLine += char;
    } else if (char === '\n' && !inQuotes) {
      lines.push(currentLine);
      currentLine = '';
    } else {
      currentLine += char;
    }
  }
  if (currentLine) {
    lines.push(currentLine);
  }

  if (lines.length <= 1) return [];

  // Parse header to map columns
  const rawHeaders = splitCSVLine(lines[0]);
  const headers = rawHeaders.map((h) => h.trim().toLowerCase());

  const candidates: Candidate[] = [];

  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    const values = splitCSVLine(lines[i]);
    if (values.length === 0) continue;

    // Helper to get value by header column index
    const getValueByHeader = (searchHeader: string, fallbackIndex?: number): string => {
      const idx = headers.findIndex((h) => h.includes(searchHeader.toLowerCase()));
      if (idx !== -1 && values[idx] !== undefined) {
        return values[idx].trim();
      }
      if (fallbackIndex !== undefined && values[fallbackIndex] !== undefined) {
        return values[fallbackIndex].trim();
      }
      return '';
    };

    // Candidate identification and safety defaults
    const name = getValueByHeader('name', 1) || 'Unknown Candidate';
    const email = getValueByHeader('email', 2) || `imported-${Date.now()}@email.com`;
    const phone = getValueByHeader('phone', 3) || '9999999999';
    const techProfile = getValueByHeader('profile', 4) || getValueByHeader('role') || 'Software Engineer';
    const experienceYrs = parseFloat(getValueByHeader('experience', 5) || '1') || 1;
    const currentLocation = getValueByHeader('location', 6) || 'Noida';
    const currentCompany = getValueByHeader('company', 7) || 'N/A';
    const noticePeriodDays = parseInt(getValueByHeader('notice', 8) || '30', 10) || 30;
    const currentCtcLpa = parseFloat(getValueByHeader('current ctc', 9) || '0') || 0;
    const expectedCtcLpa = parseFloat(getValueByHeader('expected ctc', 10) || '0') || 0;
    const resumeSource = getValueByHeader('source', 11) || 'LinkedIn';
    const resumeReceivedDate = getValueByHeader('received date', 12) || new Date().toISOString().split('T')[0];
    const resumeScreeningStatus = (getValueByHeader('screening status', 13) || 'Pending') as any;
    const recruiterRemarks = getValueByHeader('remarks', 14) || '';
    const recruiterName = getValueByHeader('recruiter name', 15) || 'System Importer';
    const linkedInUrl = getValueByHeader('linkedin url') || getValueByHeader('linkedin') || '';
    const gitHubUrl = getValueByHeader('github url') || getValueByHeader('github') || '';

    // Build Stage 1 details
    const candidate: Candidate = {
      id: `CAND-${Math.floor(1000 + Math.random() * 9000)}`,
      name,
      email,
      phone,
      techProfile,
      experienceYrs,
      currentLocation,
      currentCompany,
      noticePeriodDays,
      currentCtcLpa,
      expectedCtcLpa,
      resumeSource,
      resumeReceivedDate,
      resumeScreeningStatus,
      recruiterRemarks,
      recruiterName,
      linkedInUrl: linkedInUrl || undefined,
      gitHubUrl: gitHubUrl || undefined,
    };

    // Stage 2: Optional evaluation details mapping if they exist
    const screeningDate = getValueByHeader('screening date');
    if (screeningDate) {
      candidate.screeningDate = screeningDate;
      candidate.screeningTakenBy = getValueByHeader('screening taken');
      candidate.screeningFeedback = getValueByHeader('screening feedback');
      candidate.technicalMatch = parseFloat(getValueByHeader('technical match')) || undefined;
      candidate.communicationRating = parseFloat(getValueByHeader('communication')) || undefined;
      candidate.salaryFitment = (getValueByHeader('salary fitment') || undefined) as any;
      candidate.noticePeriodFitment = (getValueByHeader('notice fitment') || undefined) as any;
      candidate.overallScreeningStatus = (getValueByHeader('overall screening') || 'Pending') as any;
    }

    // Stage 3: Optional screening result mapping if they exist
    const finalDecision = getValueByHeader('final recruiter decision') || getValueByHeader('decision');
    if (finalDecision) {
      candidate.finalDecision = finalDecision as any;
      candidate.rejectionReason = getValueByHeader('rejection reason') || undefined;
      candidate.forwardingReason = getValueByHeader('forwarding reason') || undefined;
      candidate.finalRecruiterRemarks = getValueByHeader('decision remarks') || undefined;
      candidate.decisionDate = getValueByHeader('decision date') || undefined;
    }

    // Stage 4: Optional client submissions mapping
    const companyName = getValueByHeader('company name') || getValueByHeader('client');
    if (companyName) {
      candidate.forwardedToCompany = true;
      candidate.companyName = companyName;
      candidate.clientPoc = getValueByHeader('client poc') || undefined;
      candidate.submissionDate = getValueByHeader('submission date') || undefined;
      candidate.companyResponse = (getValueByHeader('company response') || 'Pending') as any;
      candidate.interviewRoundDetails = getValueByHeader('interview round') || undefined;
      candidate.companyFeedback = getValueByHeader('feedback from company') || undefined;
      candidate.nextAction = getValueByHeader('next action') || undefined;
      candidate.finalStatus = (getValueByHeader('final outcome status') || 'Pending') as any;
    }

    candidates.push(candidate);
  }

  return candidates;
};

// Splits a CSV line into cells, handling quoted strings containing commas
const splitCSVLine = (line: string): string[] => {
  const result: string[] = [];
  let currentCell = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      // Look ahead for escaped double quote
      if (inQuotes && line[i + 1] === '"') {
        currentCell += '"';
        i++; // skip next quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(currentCell);
      currentCell = '';
    } else {
      currentCell += char;
    }
  }
  result.push(currentCell);
  
  // Clean cells of surrounding quotes
  return result.map((cell) => {
    let clean = cell.trim();
    if (clean.startsWith('"') && clean.endsWith('"')) {
      clean = clean.slice(1, -1);
    }
    return clean;
  });
};
