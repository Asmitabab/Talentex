// This is the model for your JobOpenings collection.

import mongoose from 'mongoose';

const ResumeScreeningReqSchema = new mongoose.Schema({
  minimumExp: { type: Number, default: 0 },
  mustHaveSkills: { type: [String], default: [] },
  location: { type: String, default: '' },
  weightage: new mongoose.Schema({
    screening: { type: Number, default: 50 },
    quiz: { type: Number, default: 30 },
    aiVoiceCall: { type: Number, default: 20 },
  }),
  instructionsForVoiceChat: { type: [String], default: [] },
});

const TestingStepsSchema = new mongoose.Schema({
  resumeScreening: { type: Boolean, default: true },
  quiz: { type: Boolean, default: false },
  aiVoiceCall: { type: Boolean, default: false },
});

const JobOpeningsSchema = new mongoose.Schema({
  jobId: {
    type: String,
    required: [true, 'Job ID is required.'],
    unique: true,
  },
  companyId: {
    type: String,
    required: [true, 'Company ID is required.'],
  },
  jobTitle: {
    type: String,
    required: [true, 'Job title is required.'],
  },
  jd: { type: String }, // Job Description
  hrId: {
    type: String,
    required: [true, 'HR ID is required.'],
  },
  vacancies: {
    type: Number,
    default: 1,
  },
  date: {
    type: Date,
    default: Date.now,
  },
  testingRequirements: ResumeScreeningReqSchema,
  testingSteps: TestingStepsSchema,
  oaQuestions: { type: String }, // Assuming this is an ID to a QuestionSet
});

export default mongoose.models.JobOpenings || mongoose.model('JobOpenings', JobOpeningsSchema);
