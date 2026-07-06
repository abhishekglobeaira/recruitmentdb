import mongoose, { Schema, Document } from 'mongoose';
import { Candidate } from '../../types';

export interface CandidateDocument extends Candidate, Document {
  createdAt: Date;
  updatedAt: Date;
}

const candidateSchema = new Schema<CandidateDocument>(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, index: true },
    phone: { type: String, required: true },
    techProfile: { type: String, required: true },
    experienceYrs: { type: Number, required: true },
    currentLocation: String,
    currentCompany: String,
    noticePeriodDays: Number,
    currentCtcLpa: Number,
    expectedCtcLpa: Number,
    resumeSource: String,
    resumeReceivedDate: String,
    resumeScreeningStatus: {
      type: String,
      enum: ['Pending', 'Shortlisted', 'Rejected'],
      default: 'Pending',
    },
    recruiterRemarks: String,
    recruiterName: String,
    resumeFileName: String,
    resumeFileUrl: String,
    linkedInUrl: String,
    gitHubUrl: String,

    // Stage 2
    screeningDate: String,
    screeningTakenBy: String,
    screeningFeedback: String,
    technicalMatch: Number,
    communicationRating: Number,
    salaryFitment: {
      type: String,
      enum: ['Fit', 'Unfit', 'Negotiable'],
    },
    noticePeriodFitment: {
      type: String,
      enum: ['Fit', 'Unfit', 'Negotiable'],
    },
    overallScreeningStatus: {
      type: String,
      enum: ['Pending', 'Pass', 'Fail', 'Hold'],
    },

    // Stage 3
    finalDecision: {
      type: String,
      enum: ['Pending', 'Forwarded', 'Rejected', 'Hold'],
    },
    rejectionReason: String,
    forwardingReason: String,
    finalRecruiterRemarks: String,
    decisionDate: String,

    // Stage 4
    forwardedToCompany: Boolean,
    companyName: String,
    clientPoc: String,
    submissionDate: String,
    companyResponse: {
      type: String,
      enum: ['Pending', 'Shortlisted', 'Rejected', 'Interview Scheduled', 'Selected', 'On Hold'],
    },
    interviewRoundDetails: String,
    companyFeedback: String,
    nextAction: String,
    finalStatus: {
      type: String,
      enum: ['Selected', 'Rejected', 'On Hold', 'In Process', 'Pending'],
    },
  },
  {
    timestamps: true,
  }
);

export const CandidateModel = mongoose.model<CandidateDocument>('Candidate', candidateSchema);
