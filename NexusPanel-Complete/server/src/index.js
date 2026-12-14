import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import http from 'node:http';
import { Server as SocketIOServer } from 'socket.io';
import { PDFParse } from 'pdf-parse';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { body, validationResult } from 'express-validator';
import crypto from 'node:crypto';
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCompleteQuestionBank, getQuestionBankDashboard, rankApprovedQuestionsForCandidate } from './questionBank/questionBankGenerator.js';
import { getMcqQuestionsForCandidate, evaluateMcqAnswers, sanitizeQuestionsForCandidate, matchMcqDiscipline } from './questionBank/mcqBank.js';

async function parsePdfBuffer(buffer) {
  const parser = new PDFParse({ data: new Uint8Array(buffer) });
  await parser.load();
  const textResult = await parser.getText();
  return { text: typeof textResult === 'string' ? textResult : (textResult?.text || '') };
}

const app = express();
const httpServer = http.createServer(app);
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PATCH']
  }
});
const port = process.env.PORT || 5000;
const demoStorePath = process.env.NEXUSPANEL_DEMO_STORE_PATH || fileURLToPath(new URL('../.data/nexuspanel-demo-store.json', import.meta.url));
const emptyStore = { users: [], resumes: [], interviews: [], audits: [], questions: [], questionSets: [], mcqAssessments: [], expertInterviews: [] };
function loadDemoStore() {
  try {
    const parsed = JSON.parse(readFileSync(demoStorePath, 'utf8'));
    return { ...emptyStore, ...Object.fromEntries(Object.keys(emptyStore).map(key => [key, Array.isArray(parsed[key]) ? parsed[key] : []])) };
  } catch { return { ...emptyStore }; }
}
const memory = loadDemoStore();
function persistDemoStore() {
  mkdirSync(dirname(demoStorePath), { recursive: true });
  const temporaryPath = `${demoStorePath}.${process.pid}.tmp`;
  writeFileSync(temporaryPath, JSON.stringify(memory), { encoding: 'utf8', mode: 0o600 });
  renameSync(temporaryPath, demoStorePath);
}
const interviewStartLocks = new Set();
let isDb = Boolean(process.env.MONGO_URI);
const QUESTION_COUNT = 12;
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  passwordHash: String,
  role: { type: String, enum: ['candidate', 'admin'], default: 'candidate' },
  googleId: String,
  onboardingStep: { type: Number, default: 1 },
  dossierStatus: { type: String, default: 'PENDING' },
  profileStatus: { type: String, default: 'INCOMPLETE' },
  assessmentStatus: { type: String, default: 'NOT_STARTED' },
  profile: mongoose.Schema.Types.Mixed
}, { timestamps: true, strict: false });
const resumeSchema = new mongoose.Schema({ candidateId: mongoose.Types.ObjectId, fileName: String, extractedText: String, skills: [String], projects: [String], education: [String], experience: [String], domains: [String], uploadedAt: { type: Date, default: Date.now } });
const interviewSchema = new mongoose.Schema({
  candidateId: mongoose.Types.ObjectId,
  resumeId: mongoose.Types.ObjectId,
  resume: mongoose.Schema.Types.Mixed,
  profile: mongoose.Schema.Types.Mixed,
  role: String,
  discipline: String,
  difficulty: { type: String, default: 'Adaptive' },
  level: String,
  mode: String,
  status: { type: String, default: 'IN_PROGRESS' },
  demoRecord: { type: Boolean, default: false },
  startedAt: { type: Date, default: Date.now },
  completedAt: Date,
  questions: [mongoose.Schema.Types.Mixed],
  responses: [mongoose.Schema.Types.Mixed],
  violations: [mongoose.Schema.Types.Mixed],
  scores: mongoose.Schema.Types.Mixed,
  summary: mongoose.Schema.Types.Mixed,
  recommendation: mongoose.Schema.Types.Mixed,
  engine: String
}, { timestamps: true });

const questionSchema = new mongoose.Schema({
  questionId: { type: String, unique: true, index: true },
  questionText: { type: String, required: true },
  subject: { type: String, required: true },
  branch: { type: String, required: true },
  domain: { type: String, required: true },
  subDomain: String,
  topic: { type: String, required: true },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true },
  interviewStage: String,
  questionType: String,
  expectedSkills: [String],
  expectedConcepts: [String],
  drdoRelevance: mongoose.Schema.Types.Mixed,
  sourceType: { type: String, enum: ['OFFICIAL_RAC_DOCUMENT', 'OFFICIAL_DRDO_DOCUMENT', 'PUBLICLY_REPORTED_INTERVIEW', 'PUBLIC_INTERVIEW_PREPARATION', 'NEXUSPANEL_CURATED', 'ADMIN_CREATED', 'ADMIN_UPLOADED'], required: true },
  sourceTitle: String,
  sourceUrl: String,
  createdBy: { type: String, default: 'SYSTEM' },
  createdAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['APPROVED', 'PENDING', 'REJECTED', 'ARCHIVED'], default: 'APPROVED' },
  usageCount: { type: Number, default: 0 },
  averageScore: { type: Number, default: 0 }
}, { timestamps: true });

const questionSetSchema = new mongoose.Schema({
  setId: { type: String, unique: true, index: true },
  subject: String,
  subjectCode: String,
  setNumber: String,
  difficulty: String,
  domain: String,
  interviewStage: String,
  questionIds: [String]
}, { timestamps: true });

const mcqAssessmentSchema = new mongoose.Schema({
  candidateId: mongoose.Types.ObjectId,
  round: { type: Number, default: 1 },
  type: { type: String, default: 'MCQ_SCREENING' },
  discipline: String,
  status: { type: String, enum: ['IN_PROGRESS', 'COMPLETED', 'EXPIRED', 'PROCTORING_TERMINATED'], default: 'IN_PROGRESS' },
  questions: [mongoose.Schema.Types.Mixed],
  answers: mongoose.Schema.Types.Mixed,
  results: [mongoose.Schema.Types.Mixed],
  score: { type: Number, default: 0 },
  maxScore: { type: Number, default: 10 },
  qualifyingScore: { type: Number, default: 5.0 },
  isEligible: { type: Boolean, default: false },
  eligibilityStatus: { type: String, default: 'PENDING' },
  correctCount: { type: Number, default: 0 },
  incorrectCount: { type: Number, default: 0 },
  unansweredCount: { type: Number, default: 0 },
  violations: [{
    type: { type: String },
    severity: { type: String, default: 'high' },
    timestamp: { type: Date, default: Date.now },
    metadata: mongoose.Schema.Types.Mixed
  }],
  terminationReason: String,
  terminatedAt: Date,
  startedAt: { type: Date, default: Date.now },
  submittedAt: Date
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model('User', userSchema);
const Resume = mongoose.models.Resume || mongoose.model('Resume', resumeSchema);
const Interview = mongoose.models.Interview || mongoose.model('Interview', interviewSchema);
const Question = mongoose.models.Question || mongoose.model('Question', questionSchema);
const QuestionSet = mongoose.models.QuestionSet || mongoose.model('QuestionSet', questionSetSchema);
const MCQAssessment = mongoose.models.MCQAssessment || mongoose.model('MCQAssessment', mcqAssessmentSchema);

const expertInterviewSchema = new mongoose.Schema({
  candidateId: { type: mongoose.Schema.Types.Mixed, required: true },
  candidateName: String,
  candidateEmail: String,
  discipline: String,
  round: { type: Number, default: 3 },
  scheduledDate: { type: String, required: true },
  scheduledTime: { type: String, required: true },
  status: { type: String, enum: ['pending', 'accepted', 'rejected', 'rescheduled', 'active', 'completed'], default: 'pending' },
  adminId: mongoose.Schema.Types.Mixed,
  startTime: Date,
  endTime: Date,
  questions: [{
    question: String,
    answer: String,
    askedAt: { type: Date, default: Date.now },
    answeredAt: Date
  }],
  currentQuestion: {
    question: String,
    askedAt: Date
  },
  violations: [{
    type: { type: String },
    timestamp: { type: Date, default: Date.now },
    metadata: mongoose.Schema.Types.Mixed
  }]
}, { timestamps: true });

const ExpertInterview = mongoose.models.ExpertInterview || mongoose.model('ExpertInterview', expertInterviewSchema);

function getInterviewActionTimestamp(item) {
  if (!item) return 0;
  const candidates = [
    item.updatedAt,
    item.completedAt,
    item.submittedAt,
    item.terminatedAt,
    item.startedAt,
    item.createdAt
  ];
  if (Array.isArray(item.responses) && item.responses.length > 0) {
    const last = item.responses[item.responses.length - 1];
    if (last?.createdAt) candidates.push(last.createdAt);
  }
  let maxTime = 0;
  for (const c of candidates) {
    if (c) {
      const t = new Date(c).getTime();
      if (!isNaN(t) && t > maxTime) maxTime = t;
    }
  }
  return maxTime;
}

function validateDateOfBirth(dob) {
  if (dob === undefined || dob === null || String(dob).trim() === '') return { valid: true };
  const dobStr = String(dob).trim();
  const dobDate = new Date(dobStr);
  const year = dobStr.includes('-') ? parseInt(dobStr.split('-')[0], 10) : dobDate.getFullYear();
  if (isNaN(dobDate.getTime()) || isNaN(year) || year > 2026 || dobStr > '2026-12-31' || dobDate > new Date('2026-12-31T23:59:59.999Z')) {
    return { valid: false, message: 'Date of Birth cannot be beyond December 31, 2026.' };
  }
  return { valid: true, value: dobStr };
}

const repo = {
  async findUser(email) { return isDb ? User.findOne({ email }) : memory.users.find(u => u.email === email); },
  async userById(id) { return isDb ? User.findById(id) : memory.users.find(u => String(u._id) === String(id)); },
  async saveUser(user) {
    user.createdAt = user.createdAt || new Date().toISOString();
    user.onboardingStep = user.onboardingStep || 1;
    user.dossierStatus = user.dossierStatus || 'PENDING';
    user.profileStatus = user.profileStatus || 'INCOMPLETE';
    user.assessmentStatus = user.assessmentStatus || 'NOT_STARTED';
    if (isDb) {
      return new User({ ...user, _id: undefined }).save();
    }
    user._id = user._id || crypto.randomUUID();
    memory.users.push(user);
    persistDemoStore();
    return user;
  },
  async allUsers() {
    if (isDb) {
      return User.find({ role: 'candidate' }).sort({ createdAt: -1 }).select('-passwordHash').lean();
    }
    return memory.users
      .filter(u => u.role === 'candidate')
      .slice()
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .map(({ passwordHash, ...user }) => user);
  },
  async saveResume(data) { return isDb ? new Resume(data).save() : (data._id = crypto.randomUUID(), data.uploadedAt = new Date(), memory.resumes.push(data), persistDemoStore(), data); },
  async resumesFor(id) { return isDb ? Resume.find({ candidateId: id }).sort({ uploadedAt: -1 }) : memory.resumes.filter(r => String(r.candidateId) === String(id)).sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt)); },
  async resumeById(id) { return isDb ? Resume.findById(id) : memory.resumes.find(r => String(r._id) === String(id)); },
  async saveInterview(data) {
    if (isDb) return new Interview(data).save();
    data._id = data._id || crypto.randomUUID();
    data.createdAt = data.createdAt || new Date();
    data.updatedAt = data.updatedAt || data.createdAt;
    data.startedAt = data.startedAt || data.createdAt;
    memory.interviews.unshift(data);
    persistDemoStore();
    return data;
  },
  async interviewById(id) { return isDb ? Interview.findById(id) : memory.interviews.find(i => String(i._id) === String(id)); },
  async inProgressInterviewFor(id) { return isDb ? Interview.findOne({ candidateId: id, status: 'IN_PROGRESS' }).sort({ startedAt: -1 }) : memory.interviews.filter(i => String(i.candidateId) === String(id) && i.status === 'IN_PROGRESS').sort((a, b) => new Date(b.startedAt || 0) - new Date(a.startedAt || 0))[0] || null; },
  async interviewsFor(id) { return isDb ? Interview.find({ candidateId: id }).sort({ startedAt: -1 }) : memory.interviews.filter(i => String(i.candidateId) === String(id)).sort((a, b) => getInterviewActionTimestamp(b) - getInterviewActionTimestamp(a)); },
  async allInterviews() {
    if (isDb) return Interview.find().sort({ updatedAt: -1, completedAt: -1, startedAt: -1, createdAt: -1 }).lean();
    return [...memory.interviews].sort((a, b) => getInterviewActionTimestamp(b) - getInterviewActionTimestamp(a));
  },
  async saveInterviewDoc(i) {
    i.updatedAt = new Date();
    return isDb ? i.save() : (persistDemoStore(), i);
  },
  async saveMcqAssessment(data) {
    if (isDb) return new MCQAssessment(data).save();
    data._id = data._id || crypto.randomUUID();
    data.createdAt = data.createdAt || new Date();
    data.updatedAt = data.updatedAt || data.createdAt;
    memory.mcqAssessments = memory.mcqAssessments || [];
    memory.mcqAssessments.unshift(data);
    persistDemoStore();
    return data;
  },
  async mcqAssessmentById(id) {
    if (isDb) return MCQAssessment.findById(id);
    memory.mcqAssessments = memory.mcqAssessments || [];
    return memory.mcqAssessments.find(m => String(m._id) === String(id));
  },
  async mcqAssessmentsFor(candidateId) {
    if (isDb) return MCQAssessment.find({ candidateId }).sort({ createdAt: -1 });
    memory.mcqAssessments = memory.mcqAssessments || [];
    return memory.mcqAssessments.filter(m => String(m.candidateId) === String(candidateId)).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
  async latestMcqAssessmentFor(candidateId) {
    if (isDb) return MCQAssessment.findOne({ candidateId }).sort({ createdAt: -1 });
    memory.mcqAssessments = memory.mcqAssessments || [];
    return memory.mcqAssessments.filter(m => String(m.candidateId) === String(candidateId)).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0] || null;
  },
  async inProgressMcqFor(candidateId) {
    if (isDb) return MCQAssessment.findOne({ candidateId, status: 'IN_PROGRESS' }).sort({ createdAt: -1 });
    memory.mcqAssessments = memory.mcqAssessments || [];
    return memory.mcqAssessments.filter(m => String(m.candidateId) === String(candidateId) && m.status === 'IN_PROGRESS').sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0] || null;
  },
  async allMcqAssessments() {
    if (isDb) return MCQAssessment.find().sort({ createdAt: -1 }).lean();
    memory.mcqAssessments = memory.mcqAssessments || [];
    return [...memory.mcqAssessments].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
  async saveMcqDoc(m) {
    m.updatedAt = new Date();
    return isDb ? m.save() : (persistDemoStore(), m);
  },
  async saveExpertInterview(data) {
    if (isDb) return new ExpertInterview(data).save();
    data._id = data._id || crypto.randomUUID();
    data.createdAt = data.createdAt || new Date();
    data.updatedAt = data.updatedAt || data.createdAt;
    memory.expertInterviews = memory.expertInterviews || [];
    memory.expertInterviews.unshift(data);
    persistDemoStore();
    return data;
  },
  async expertInterviewById(id) {
    if (isDb) return ExpertInterview.findById(id);
    memory.expertInterviews = memory.expertInterviews || [];
    return memory.expertInterviews.find(m => String(m._id) === String(id));
  },
  async expertInterviewsFor(candidateId) {
    if (isDb) return ExpertInterview.find({ candidateId }).sort({ createdAt: -1 });
    memory.expertInterviews = memory.expertInterviews || [];
    return memory.expertInterviews.filter(m => String(m.candidateId) === String(candidateId)).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
  async latestExpertInterviewFor(candidateId) {
    if (isDb) return ExpertInterview.findOne({ candidateId }).sort({ createdAt: -1 });
    memory.expertInterviews = memory.expertInterviews || [];
    return memory.expertInterviews.filter(m => String(m.candidateId) === String(candidateId)).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0] || null;
  },
  async allExpertInterviews() {
    if (isDb) return ExpertInterview.find().sort({ createdAt: -1 }).lean();
    memory.expertInterviews = memory.expertInterviews || [];
    return [...memory.expertInterviews].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  },
  async saveExpertInterviewDoc(doc) {
    doc.updatedAt = new Date();
    return isDb ? doc.save() : (persistDemoStore(), doc);
  },
  async allQuestions(filter = {}) {
    if (isDb) return Question.find(filter).lean();
    return memory.questions.filter(q => {
      if (filter.subject && q.subject !== filter.subject && q.branch !== filter.subject) return false;
      if (filter.difficulty && q.difficulty.toLowerCase() !== filter.difficulty.toLowerCase()) return false;
      if (filter.status && q.status !== filter.status) return false;
      return true;
    });
  },
  async questionById(id) {
    if (isDb) return Question.findOne({ $or: [{ _id: id }, { questionId: id }] });
    return memory.questions.find(q => String(q._id) === String(id) || q.questionId === id);
  },
  async saveQuestion(data) {
    if (isDb) return new Question(data).save();
    data._id = data._id || crypto.randomUUID();
    data.createdAt = data.createdAt || new Date();
    data.status = data.status || 'APPROVED';
    data.usageCount = data.usageCount || 0;
    data.averageScore = data.averageScore || 0;
    memory.questions.push(data);
    persistDemoStore();
    return data;
  },
  async updateQuestion(id, updates) {
    if (isDb) return Question.findOneAndUpdate({ $or: [{ _id: id }, { questionId: id }] }, updates, { new: true });
    const idx = memory.questions.findIndex(q => String(q._id) === String(id) || q.questionId === id);
    if (idx !== -1) {
      memory.questions[idx] = { ...memory.questions[idx], ...updates };
      persistDemoStore();
      return memory.questions[idx];
    }
    return null;
  },
  async deleteQuestion(id) {
    if (isDb) {
      const res = await Question.deleteOne({ $or: [{ _id: id }, { questionId: id }] });
      return Boolean(res && res.deletedCount > 0);
    }
    const idx = memory.questions.findIndex(q => String(q._id) === String(id) || q.questionId === id);
    if (idx !== -1) {
      memory.questions.splice(idx, 1);
      persistDemoStore();
      return true;
    }
    return false;
  },
  async allQuestionSets() {
    if (isDb) return QuestionSet.find().lean();
    return memory.questionSets || [];
  },
  async saveQuestionSet(data) {
    if (isDb) return new QuestionSet(data).save();
    data._id = data._id || crypto.randomUUID();
    memory.questionSets.push(data);
    persistDemoStore();
    return data;
  },
  async bulkSaveQuestions(qList) {
    if (isDb) {
      await Question.insertMany(qList, { ordered: false }).catch(() => {});
    } else {
      memory.questions = memory.questions || [];
      for (const q of qList) {
        if (!memory.questions.some(existing => existing.questionId === q.questionId)) {
          memory.questions.push({ ...q, _id: q._id || crypto.randomUUID(), createdAt: q.createdAt || new Date() });
        }
      }
      persistDemoStore();
    }
  },
  async bulkSaveQuestionSets(sList) {
    if (isDb) {
      await QuestionSet.insertMany(sList, { ordered: false }).catch(() => {});
    } else {
      memory.questionSets = memory.questionSets || [];
      for (const s of sList) {
        if (!memory.questionSets.some(existing => existing.setId === s.setId)) {
          memory.questionSets.push({ ...s, _id: s._id || crypto.randomUUID() });
        }
      }
      persistDemoStore();
    }
  },
  persist() { if (!isDb) persistDemoStore(); }
};
app.use(helmet());
const allowedOrigins = new Set([process.env.CLIENT_URL || 'http://localhost:5173', 'http://localhost:5173', 'http://127.0.0.1:5173']);
app.use(cors({ origin: (origin, callback) => callback(null, !origin || allowedOrigins.has(origin)) }));
app.use(express.json({ limit: '1mb' }));
app.use('/api', rateLimit({ windowMs: 60_000, limit: 120 }));
app.use((req, res, next) => { req.dbMode = isDb ? 'mongodb' : 'local JSON demo store'; next(); });
const audit = (action, actorId, interviewId) => { const e = { action, actorId, interviewId, at: new Date() }; memory.audits.push(e); };
const tokenFor = user => jwt.sign({ sub: String(user._id), role: user.role, name: user.name }, process.env.JWT_SECRET || 'local-prototype-secret-change-me', { expiresIn: '12h' });
function auth(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
  try { if (!token) throw new Error(); req.auth = jwt.verify(token, process.env.JWT_SECRET || 'local-prototype-secret-change-me'); next(); }
  catch { res.status(401).json({ message: 'Please sign in to continue.' }); }
}
const candidate = (req, res, next) => req.auth?.role === 'candidate' ? next() : res.status(403).json({ message: 'Candidate access required.' });
const admin = (req, res, next) => req.auth?.role === 'admin' ? next() : res.status(403).json({ message: 'Administrator access required.' });
const ownInterview = async (req, res, next) => {
  try { const item = await repo.interviewById(req.params.id); if (!item) return res.status(404).json({ message: 'Interview not found.' }); if (req.auth.role !== 'admin' && String(item.candidateId) !== req.auth.sub) return res.status(404).json({ message: 'Interview not found.' }); req.interview = item; next(); }
  catch { res.status(400).json({ message: 'Invalid interview reference.' }); }
};
const validate = (req, res, next) => { const errors = validationResult(req); if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg }); next(); };
const labels = ['Introduction', 'Academic foundations', 'Fundamental technical', 'Applied technical', 'Intermediate technical', 'Advanced technical', 'Problem solving', 'Technical design', 'Advanced reasoning', 'Research / specialization', 'Techno-managerial', 'Reflection'];
const BOARD_12_STAGES = [
  'Identity & Credentials Verification',
  'Academic & Theoretical Foundations',
  'Core Engineering Depth',
  'Applied Defense Systems',
  'Architecture & Algorithmic Rigor',
  'Problem-Solving & Edge Cases',
  'Project & Laboratory Defense',
  'Advanced System Trade-offs',
  'Fault Tolerance & Security',
  'System Scalability & R&D Viability',
  'Psycho-Technical & Stress Tolerance',
  'Final Synthesis & Board Deliberation'
];
const BOARD_PERSONAS = [
  { id: 'chairman', name: "Dr. Vikramaditya Prasad, Sc. 'G'", role: 'RAC Board Chairman', org: 'Recruitment & Assessment Centre, DRDO', focus: 'Assessment Governance, Holistic Competence & Suitability' },
  { id: 'academic', name: 'Prof. K. R. Sundaresan, Ph.D.', role: 'External Academic Expert', org: 'Dept. of Computer Science & Systems, IIT', focus: 'Algorithmic Foundations & Mathematical Rigor' },
  { id: 'scientist', name: "Dr. Ananya Roy, Sc. 'F'", role: 'DRDO Lab Domain Scientist', org: 'Defense R&D Laboratory (DRDL / CAIR)', focus: 'Applied Defense Systems & Real-Time Architectures' },
  { id: 'architect', name: "Shri Arvind Nair, Sc. 'E'", role: 'Specialized Systems Architect', org: 'Combat Systems & Integration Directorate', focus: 'Implementation Mechanics & Hardware/Software Trade-offs' },
  { id: 'psychologist', name: 'Dr. P. S. Deshmukh', role: 'Psycho-Technical Assessor', org: 'Directorate of Cognitive Assessment & Human Factors', focus: 'Stress Resistance, Technical Integrity & Clarity Under Pressure' }
];
const STAGE_PERSONA_MAP = [
  BOARD_PERSONAS[0], // Q1: Chairman
  BOARD_PERSONAS[1], // Q2: Academic Expert
  BOARD_PERSONAS[2], // Q3: Domain Scientist
  BOARD_PERSONAS[2], // Q4: Domain Scientist
  BOARD_PERSONAS[1], // Q5: Academic Expert
  BOARD_PERSONAS[1], // Q6: Academic Expert
  BOARD_PERSONAS[3], // Q7: Systems Architect
  BOARD_PERSONAS[2], // Q8: Domain Scientist
  BOARD_PERSONAS[4], // Q9: Psycho-Technical
  BOARD_PERSONAS[1], // Q10: Academic Expert
  BOARD_PERSONAS[4], // Q11: Psycho-Technical
  BOARD_PERSONAS[0]  // Q12: Chairman
];
const stageCategories = ['introduction', 'academic-foundations', 'fundamental-technical', 'applied-technical', 'intermediate-technical', 'advanced-technical', 'problem-solving', 'technical-design', 'advanced-reasoning', 'research-specialization', 'techno-managerial', 'reflection'];
const skillTokens = [
  'Java', 'Spring Boot', 'MongoDB', 'REST API', 'Python', 'Machine Learning', 'React', 'SQL', 'C++',
  'Electronics', 'CAD', 'Aerospace', 'Docker', 'Kubernetes', 'Node.js', 'Express', 'TypeScript',
  'JavaScript', 'PyTorch', 'TensorFlow', 'Deep Learning', 'Computer Vision', 'NLP', 'Data Science',
  'Pandas', 'NumPy', 'Scikit-Learn', 'AWS', 'GCP', 'Azure', 'Git', 'Linux', 'Embedded Systems',
  'Signal Processing', 'Microcontrollers', 'FPGA', 'Verilog', 'VHDL', 'MATLAB', 'Simulink',
  'Robotics', 'Control Systems', 'Thermal Systems', 'Fluid Dynamics', 'Finite Element Analysis',
  'FEA', 'SolidWorks', 'VLSI', 'PCB Design', 'Cybersecurity', 'Network Security', 'Cryptography',
  'Data Structures', 'Algorithms', 'Database Management', 'System Design', 'Cloud Computing'
];
function domainsForSkills(skills) {
  return [...new Set(skills.map(s => {
    if (/machine|python|pytorch|tensorflow|deep learning|vision|nlp/i.test(s)) return 'Artificial Intelligence';
    if (/mongo|sql|database|pandas|data science/i.test(s)) return 'Data Systems';
    if (/electronics|embedded|signal|fpga|verilog|vhdl|vlsi|pcb|microcontroller/i.test(s)) return 'Electronics & Embedded Systems';
    if (/aerospace|flight|matlab|simulink/i.test(s)) return 'Aerospace Engineering';
    if (/cad|thermal|fluid|fea|solidworks|mechanical|robotics|control/i.test(s)) return 'Mechanical Engineering';
    return 'Software Development';
  }))];
}

export const STANDARD_DISCIPLINES = [
  'Computer Science', 'AI/ML', 'Data Science', 'Electronics', 'Electrical',
  'Mechanical', 'Aerospace', 'Chemical', 'Civil', 'Materials & Metallurgical',
  'Physics', 'Mathematics / Operations Research'
];

export function normalizeDiscipline(val) {
  if (!val || typeof val !== 'string') return null;
  const cleaned = val.trim();
  if (!cleaned) return null;
  const match = STANDARD_DISCIPLINES.find(d => d.toLowerCase() === cleaned.toLowerCase());
  if (match) return match;
  if (/comp|software|cse|it|information tech/i.test(cleaned)) return 'Computer Science';
  if (/ai|artificial intel|machine learn|deep learn/i.test(cleaned)) return 'AI/ML';
  if (/data sci|data analy|big data/i.test(cleaned)) return 'Data Science';
  if (/ece|electronic|embedded|vlsi|telecom/i.test(cleaned)) return 'Electronics';
  if (/eee|electrical|power sys/i.test(cleaned)) return 'Electrical';
  if (/mech|cad|thermo|automobile|manufacturing/i.test(cleaned)) return 'Mechanical';
  if (/aero|avionics|space|flight/i.test(cleaned)) return 'Aerospace';
  if (/chem|process eng/i.test(cleaned)) return 'Chemical';
  if (/civil|structur|construct/i.test(cleaned)) return 'Civil';
  if (/metallurg|material/i.test(cleaned)) return 'Materials & Metallurgical';
  if (/physic/i.test(cleaned)) return 'Physics';
  if (/math|operat.*research|statist/i.test(cleaned)) return 'Mathematics / Operations Research';
  return cleaned;
}

export function resolveDisciplineFromResume(resume) {
  if (!resume) return null;
  // 1. Check domains inferred during CV parsing
  const domains = Array.isArray(resume.domains) ? resume.domains : [];
  for (const d of domains) {
    if (/Artificial Intelligence/i.test(d)) return 'AI/ML';
    if (/Data Systems/i.test(d)) return 'Data Science';
    if (/Electronics & Embedded Systems/i.test(d)) return 'Electronics';
    if (/Aerospace Engineering/i.test(d)) return 'Aerospace';
    if (/Mechanical Engineering/i.test(d)) return 'Mechanical';
    if (/Software Development/i.test(d)) return 'Computer Science';
  }

  // 2. Check education, skills, and extracted text from CV
  const textToScan = [
    ...(resume.education || []),
    ...(resume.skills || []),
    resume.extractedText || ''
  ].join(' ').slice(0, 15000);

  if (/aerospace|aeronautic|avionics|flight dynamics/i.test(textToScan)) return 'Aerospace';
  if (/mechanical|thermodynamics|fluid dynamics|solidworks|cad\/cam|automotive/i.test(textToScan)) return 'Mechanical';
  if (/electronics|embedded systems|vlsi|verilog|vhdl|signal processing|microcontroller|ece/i.test(textToScan)) return 'Electronics';
  if (/electrical engineering|power electronics|high voltage|electric machines|eee/i.test(textToScan)) return 'Electrical';
  if (/chemical engineering|chemical process|reaction engineering/i.test(textToScan)) return 'Chemical';
  if (/civil engineering|structural engineering|geotechnical|concrete/i.test(textToScan)) return 'Civil';
  if (/materials science|metallurgy|metallurgical/i.test(textToScan)) return 'Materials & Metallurgical';
  if (/artificial intelligence|machine learning|deep learning|neural networks|computer vision|nlp/i.test(textToScan)) return 'AI/ML';
  if (/data science|data analytics|pandas|scikit-learn/i.test(textToScan)) return 'Data Science';
  if (/computer science|software engineering|algorithms|data structures|web development|distributed systems|cse/i.test(textToScan)) return 'Computer Science';
  if (/quantum physics|optics|solid state physics/i.test(textToScan)) return 'Physics';
  if (/applied mathematics|operations research|linear programming/i.test(textToScan)) return 'Mathematics / Operations Research';

  return null;
}

export function resolveCandidateDiscipline(profile = {}, resume = null) {
  // Priority 1: First use the discipline already stored in candidate profile / dossier
  const profileDiscipline = normalizeDiscipline(profile.discipline || profile.branch || profile.domain);
  if (profileDiscipline) {
    return { discipline: profileDiscipline, source: 'profile' };
  }

  // Priority 2: Use CV / resume parsing functionality to identify candidate's discipline from uploaded CV
  if (resume) {
    const resumeDiscipline = resolveDisciplineFromResume(resume);
    if (resumeDiscipline) {
      return { discipline: resumeDiscipline, source: 'resume' };
    }
  }

  // Priority 3: Cannot be determined
  return { discipline: null, source: null };
}

function extractResume(text) {
  const lowerText = text.toLowerCase();
  const skills = skillTokens.filter(s => lowerText.includes(s.toLowerCase()));
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const sections = (key) => lines.filter(line => new RegExp(key, 'i').test(line)).slice(0, 8);
  const certifications = sections('certif|accreditat|license');
  const researchAreas = sections('research|publication|patent|thesis');
  const keywords = [...new Set([...skills, ...domainsForSkills(skills)])].slice(0, 15);
  return {
    skills,
    projects: sections('project'),
    education: sections('education|university|college|degree|bachelor|master|phd|b\\.tech|m\\.tech'),
    experience: sections('experience|engineer|intern|developer|researcher|analyst|work'),
    certifications,
    researchAreas,
    keywords,
    domains: domainsForSkills(skills)
  };
}
function cleanEvidence(value = '') { return String(value).replace(/^(skills?|education|experience|project|research|domain|certifications?)\s*:\s*/i, '').trim(); }
function candidateEvidence(interview) {
  const resume = interview.resume || {};
  const profile = interview.profile || {};
  const evidence = [];
  const add = (type, value, source, skill = '') => { const clean = cleanEvidence(value); if (clean) evidence.push({ type, value: clean, source, skill: cleanEvidence(skill || clean), resumeEvidence: `${source}: ${clean}` }); };
  const skillForDomain = domain => {
    const patterns = {
      'Software Development': /java|spring|rest|react|python|c\+\+|node|typescript|docker/i,
      'Data Systems': /mongo|sql|database|pandas/i,
      'Artificial Intelligence': /machine learning|python|ai|pytorch|tensorflow|vision|nlp/i,
      'Electronics & Embedded Systems': /electronics|embedded|signal|fpga|vhdl|vlsi|microcontroller/i,
      'Aerospace Engineering': /aerospace|flight|matlab|simulink/i,
      'Mechanical Engineering': /cad|thermal|fluid|fea|solidworks|mechanical|robotics/i
    };
    return (resume.skills || []).find(skill => patterns[domain]?.test(skill)) || (resume.skills || [])[0] || domain;
  };
  for (const value of resume.projects || []) add('project', value, 'Uploaded resume project', (resume.skills || [])[0] || (profile.expertise || [])[0] || interview.discipline);
  for (const value of resume.skills || []) add('skill', value, 'Uploaded resume skill');
  for (const value of resume.experience || []) add('experience', value, 'Uploaded resume experience', (resume.skills || [])[0] || interview.discipline);
  for (const value of resume.education || []) add('education', value, 'Uploaded resume education', interview.discipline);
  for (const value of resume.certifications || []) add('certification', value, 'Uploaded resume certification', (resume.skills || [])[0] || interview.discipline);
  for (const value of resume.researchAreas || []) add('research', value, 'Uploaded resume research area', (resume.skills || [])[0] || interview.discipline);
  for (const value of resume.domains || []) add('domain', value, 'Domain inferred from uploaded resume skills', skillForDomain(value));
  for (const value of profile.expertise || []) add('profile expertise', value, 'Candidate profile expertise');
  if (profile.degree || profile.institution) add('profile education', [profile.degree, profile.institution].filter(Boolean).join(' at '), 'Candidate profile education', profile.discipline || interview.discipline);
  if (profile.experienceYears > 0) add('profile experience', `${profile.experienceYears} years of experience`, 'Candidate profile experience', (profile.expertise || [])[0] || profile.discipline || interview.discipline);
  if (profile.discipline) add('profile discipline', profile.discipline, 'Candidate profile discipline');
  return evidence.filter((item, index, items) => items.findIndex(other => other.type === item.type && other.value.toLowerCase() === item.value.toLowerCase()) === index);
}
function isStrongResponse(response) {
  return response.overallScore >= 8 || (response.technicalKnowledgeScore >= 8 && response.relevanceScore >= 8 && response.depthScore >= 7);
}
function buildPanelFollowUpContext(interview, stage, persona) {
  const n = interview.questions?.length || 0;
  const priorQ = interview.questions?.at(-1);
  const priorResp = interview.responses?.at(-1);
  let panelObservation = '';
  let followUpReason = '';
  let isFollowUp = false;

  if (priorQ && priorResp) {
    isFollowUp = true;
    const score = priorResp.overallScore != null ? priorResp.overallScore : 7.0;
    const priorTopic = priorQ.topic || priorQ.expectedSkills?.[0] || 'the core engineering concept';
    if (score >= 7.5) {
      panelObservation = `Candidate articulated ${priorTopic} with strong technical accuracy (${score}/10). ${persona.role} ${persona.name} is following up to probe advanced trade-offs, operational failure modes, and mission-critical reliability under DRDO standards.`;
      followUpReason = `Targeted follow-up formulated by ${persona.role} based on candidate's strong foundation in ${priorTopic}.`;
    } else if (score >= 5.0) {
      panelObservation = `Candidate showed basic familiarity with ${priorTopic} (${score}/10) with gaps in system reasoning. ${persona.role} ${persona.name} is directing a targeted follow-up to test specific implementation constraints and core principles.`;
      followUpReason = `Follow-up formulated by ${persona.role} to evaluate key missing concepts and reasoning steps in ${priorTopic}.`;
    } else {
      panelObservation = `Candidate experienced difficulties with ${priorTopic} (${score}/10). The Board is adapting the technical inquiry to probe foundational principles and verify baseline competence.`;
      followUpReason = `Adaptive foundational follow-up directed by ${persona.role} following limited response on ${priorTopic}.`;
    }
  } else {
    panelObservation = `${persona.role} ${persona.name} initiates Stage 1 Board Assessment to evaluate fundamental engineering credentials.`;
    followUpReason = `Initial technical inquiry selected by ${persona.role} based on candidate profile.`;
  }
  return { panelObservation, followUpReason, isFollowUp, timeLimit: 240 };
}

function questionForEvidence(interview, evidence, mode = 'standard', variation = 0) {
  const n = interview.questions.length;
  const prior = interview.responses.at(-1);
  const stage = BOARD_12_STAGES[Math.min(n, BOARD_12_STAGES.length - 1)] || labels[Math.min(n, labels.length - 1)];
  const persona = STAGE_PERSONA_MAP[Math.min(n, STAGE_PERSONA_MAP.length - 1)] || BOARD_PERSONAS[0];
  const panelCtx = buildPanelFollowUpContext(interview, stage, persona);
  const skill = evidence.skill || evidence.value;
  const project = (interview.resume?.projects || []).map(cleanEvidence)[0];
  const context = project && evidence.type !== 'project' ? ` in the context of your project “${project}”` : '';
  let question;
  const strongAngles = ['performance under growth', 'a failure scenario', 'security and validation', 'maintainability', 'resource constraints', 'testing and observability', 'compatibility', 'data integrity', 'operational rollback', 'edge cases', 'an alternative design', 'measurable success criteria'];
  const weakAngles = ['the core purpose', 'one key component', 'a simple example', 'when it is useful', 'a basic limitation', 'how it connects to your project', 'the input and output', 'a common failure', 'a foundational trade-off', 'how you would test it', 'a basic alternative', 'the expected result'];
  if (mode === 'strong') {
    question = `Your ${evidence.type} evidence identifies “${evidence.value}”. Going deeper${context}, analyze ${strongAngles[variation % strongAngles.length]} involving ${skill}, and justify how you would validate your approach.`;
  } else if (mode === 'weak') {
    question = `Your ${evidence.type} evidence identifies “${evidence.value}”. At a foundational level${context}, explain ${weakAngles[variation % weakAngles.length]} of ${skill} and give one concrete example from your work.`;
  } else if (evidence.type === 'project') {
    question = `Your resume names the project “${evidence.value}”. Describe your specific contribution and explain how ${skill} was applied to a technical requirement in that project.`;
  } else if (evidence.type.includes('education')) {
    question = `Your ${evidence.source.toLowerCase()} records “${evidence.value}”. Explain one concept from this background that you have applied to ${skill} or your ${interview.discipline} work.`;
  } else if (evidence.type.includes('experience')) {
    question = `Your ${evidence.source.toLowerCase()} records “${evidence.value}”. Describe a task from that experience involving ${skill}, the approach you took, and how you assessed the result.`;
  } else if (evidence.type === 'domain') {
    question = `Your resume evidence indicates the ${evidence.value} domain through ${skill}. Explain a technical problem in this domain and the trade-offs you would consider in solving it.`;
  } else {
    question = `Your ${evidence.source.toLowerCase()} lists “${evidence.value}”. Explain how you have applied ${skill}${context}, including one implementation detail and a trade-off.`;
  }
  if (mode === 'standard' && variation > 0) question += ` For this follow-up, focus on ${strongAngles[variation % strongAngles.length]}.`;
  const existingQuestions = new Set(interview.questions.map(q => q.question.toLowerCase()));
  if (existingQuestions.has(question.toLowerCase())) {
    question += ` (Aspect ${variation + 1})`;
  }
  const difficulty = mode === 'strong' ? 'hard' : mode === 'weak' ? 'foundational' : n < 2 ? 'easy' : n < 6 ? 'medium' : 'hard';
  const category = stageCategories[Math.min(n, stageCategories.length - 1)] || 'technical';
  const relevanceReason = `Selected from ${evidence.source.toLowerCase()}: “${evidence.value}”. The question evaluates ${skill} using evidence supplied by this candidate${project ? ` and the resume project “${project}”` : ''}; it is aligned to the selected ${interview.discipline} discipline and ${interview.role} role.`;
  const difficultyReason = mode === 'strong' ? `Raised to advanced depth because the previous response met the strong-answer rubric (knowledge ${prior?.technicalKnowledgeScore}/10, relevance ${prior?.relevanceScore}/10, depth ${prior?.depthScore}/10; overall ${prior?.overallScore}/10). It follows up on the same resume evidence (${evidence.value}).` : mode === 'weak' ? `Reduced to foundational level because the previous answer scored ${prior?.overallScore}/10; it revisits the same resume evidence (${evidence.value}) without repeating the earlier question.` : `Set to ${difficulty} for question ${n + 1} of the ${interview.level} interview progression.`;
  return {
    questionNumber: n + 1,
    question,
    stage,
    difficulty,
    category,
    topic: evidence.value,
    expectedSkills: [...new Set([skill, ...(evidence.type === 'project' ? (interview.resume?.skills || []).slice(0, 2) : [])])],
    relevanceScore: evidence.type.startsWith('profile') ? 8 : 9,
    relevanceReason,
    difficultyReason,
    candidateEvidence: { type: evidence.type, value: evidence.value, source: evidence.source },
    resumeEvidence: evidence.resumeEvidence,
    candidateSkill: skill,
    generationEngine: 'fallback',
    timeLimit: 240,
    panelInterrogator: persona,
    panelObservation: panelCtx.panelObservation,
    followUpReason: panelCtx.followUpReason,
    isFollowUp: panelCtx.isFollowUp
  };
}
async function chooseQuestion(interview) {
  const evidence = candidateEvidence(interview);
  if (!evidence.length) throw new Error('Candidate resume or profile evidence is required to generate relevant interview questions.');

  const n = interview.questions.length;
  const stage = BOARD_12_STAGES[Math.min(n, BOARD_12_STAGES.length - 1)] || labels[Math.min(n, labels.length - 1)];
  const persona = STAGE_PERSONA_MAP[Math.min(n, STAGE_PERSONA_MAP.length - 1)] || BOARD_PERSONAS[0];
  const panelCtx = buildPanelFollowUpContext(interview, stage, persona);

  const availableApprovedQuestions = await repo.allQuestions({ status: 'APPROVED' });
  if (availableApprovedQuestions.length > 0) {
    const selected = rankApprovedQuestionsForCandidate(interview, evidence, availableApprovedQuestions);
    if (selected) {
      const questionNumber = interview.questions.length + 1;
      return {
        questionNumber,
        questionId: selected.questionId,
        question: selected.questionText,
        stage: selected.interviewStage || stage,
        difficulty: selected.difficulty ? selected.difficulty.toLowerCase() : 'medium',
        category: selected.questionType || 'technical',
        subject: selected.subject,
        branch: selected.branch,
        domain: selected.domain,
        subDomain: selected.subDomain,
        topic: selected.topic,
        expectedSkills: selected.expectedSkills || [],
        expectedConcepts: selected.expectedConcepts || [],
        modelAnswer: selected.modelAnswer || '',
        expectedReasoning: selected.expectedReasoning || [],
        keyTechnicalPoints: selected.keyTechnicalPoints || [],
        acceptableAlternatives: selected.acceptableAlternatives || [],
        commonMistakes: selected.commonMistakes || [],
        partialCreditGuidance: selected.partialCreditGuidance || [],
        rubric: selected.rubric || [],
        drdoRelevance: selected.drdoRelevance,
        sourceType: selected.sourceType,
        sourceTitle: selected.sourceTitle,
        sourceUrl: selected.sourceUrl,
        relevanceScore: selected.relevanceScore || 9,
        relevanceReason: selected.relevanceReason,
        difficultyReason: selected.difficultyReason,
        candidateEvidence: selected.candidateEvidence,
        resumeEvidence: selected.resumeEvidence,
        candidateSkill: selected.candidateSkill,
        generationEngine: 'approved_question_bank',
        timeLimit: 240,
        panelInterrogator: persona,
        panelObservation: panelCtx.panelObservation,
        followUpReason: panelCtx.followUpReason,
        isFollowUp: panelCtx.isFollowUp
      };
    }
  }

  const priorQuestion = interview.questions.at(-1);
  const priorResponse = interview.responses.at(-1);
  if (priorQuestion && priorResponse && isStrongResponse(priorResponse)) {
    const anchor = evidence.find(item => item.type === priorQuestion.candidateEvidence?.type && item.value === priorQuestion.candidateEvidence?.value) || evidence[0];
    return questionForEvidence(interview, anchor, 'strong', interview.questions.length);
  }
  if (priorQuestion && priorResponse && priorResponse.overallScore <= 4) {
    const anchor = evidence.find(item => item.type === priorQuestion.candidateEvidence?.type && item.value === priorQuestion.candidateEvidence?.value) || evidence[0];
    return questionForEvidence(interview, anchor, 'weak', interview.questions.length);
  }
  const asked = new Set(interview.questions.map(item => item.candidateEvidence?.value));
  const next = evidence.find(item => !asked.has(item.value)) || evidence[interview.questions.length % evidence.length];
  return questionForEvidence(interview, next, 'standard', interview.questions.length);
}
async function nextQuestion(interview) {
  const fallback = await chooseQuestion(interview);
  if (fallback.generationEngine === 'approved_question_bank') {
    return fallback;
  }
  if (!process.env.GEMINI_API_KEY) return fallback;
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-2.0-flash' });
    const evidence = { candidateEvidence: fallback.candidateEvidence, resumeEvidence: fallback.resumeEvidence, candidateSkill: fallback.candidateSkill, discipline: interview.discipline, role: interview.role, level: interview.level, mode: interview.mode, resumeSkills: interview.resume?.skills || [], resumeEducation: interview.resume?.education || [], resumeExperience: interview.resume?.experience || [], resumeProjects: interview.resume?.projects || [], resumeDomains: interview.resume?.domains || [], expertise: interview.profile?.expertise || [], previousQuestions: (interview.questions || []).map(q => q.question), previousAnswers: (interview.responses || []).map(r => ({ answer: r.answerText, score: r.overallScore })) };
    const prompt = `You are ${fallback.panelInterrogator?.name || "Dr. Ananya Roy, Sc. 'F'"} (${fallback.panelInterrogator?.role || 'DRDO Lab Domain Scientist'}) deliberating in an official DRDO Board Room Interview. Board observation on previous question: "${fallback.panelObservation}". Generate one follow-up interview question anchored specifically to candidateEvidence and resumeEvidence below. Do not ask a generic introduction, invent resume facts, introduce unrelated skills, ask about protected characteristics, or make recruitment decisions. RelevanceReason must name the exact resume/profile evidence and how it caused this question to be selected. Difficulty must follow fallback difficulty. Avoid every previous question. Return JSON only with question, difficulty, category, topic, expectedSkills (array), relevanceScore (0-10), relevanceReason, difficultyReason.\nCandidate data: ${JSON.stringify(evidence)}\nFallback stage: ${fallback.stage}; fallback difficulty: ${fallback.difficulty}; fallback question: ${fallback.question}`;
    const generated = await model.generateContent(prompt);
    const data = JSON.parse(generated.response.text().replace(/^```(?:json)?|```$/g, '').trim());
    const evidenceTerms = [fallback.candidateEvidence.value, fallback.candidateSkill].filter(Boolean).map(term => term.toLowerCase());
    const questionText = typeof data.question === 'string' ? data.question.toLowerCase() : '';
    const reasonText = typeof data.relevanceReason === 'string' ? data.relevanceReason.toLowerCase() : '';
    const previous = new Set(interview.questions.map(item => item.question.toLowerCase()));
    if (typeof data.question !== 'string' || data.question.length < 12 || data.question.length > 1000 || previous.has(data.question.toLowerCase()) || typeof data.category !== 'string' || !data.category.trim() || typeof data.topic !== 'string' || !data.topic.trim() || !Array.isArray(data.expectedSkills) || data.expectedSkills.length === 0 || data.expectedSkills.length > 12 || !data.expectedSkills.some(skill => evidenceTerms.includes(String(skill).toLowerCase())) || !evidenceTerms.some(term => questionText.includes(term)) || !evidenceTerms.some(term => reasonText.includes(term)) || typeof data.relevanceScore !== 'number' || data.relevanceScore < 0 || data.relevanceScore > 10 || data.difficulty !== fallback.difficulty || typeof data.relevanceReason !== 'string' || !data.relevanceReason.trim() || typeof data.difficultyReason !== 'string' || !data.difficultyReason.trim()) return fallback;
    return { ...fallback, ...data, questionNumber: interview.questions.length + 1, candidateEvidence: fallback.candidateEvidence, resumeEvidence: fallback.resumeEvidence, candidateSkill: fallback.candidateSkill, generationEngine: 'gemini', timeLimit: 240, panelInterrogator: fallback.panelInterrogator, panelObservation: fallback.panelObservation, followUpReason: fallback.followUpReason, isFollowUp: fallback.isFollowUp };
  } catch { return fallback; }
}
function fallbackEvaluate(question, answer) {
  const text = String(answer || '').trim();
  const lowerAns = text.toLowerCase();
  const words = text.split(/\s+/).filter(Boolean);

  const rubricList = Array.isArray(question.rubric) && question.rubric.length > 0
    ? question.rubric
    : [
        { criterion: 'Technical Concept Correctness', maxMarks: 3, description: 'Demonstrates core concept accurately' },
        { criterion: 'Core Method & Reasoning', maxMarks: 3, description: 'Logical steps and reasoning' },
        { criterion: 'Application & Technical Accuracy', maxMarks: 2, description: 'Technical accuracy and domain detail' },
        { criterion: 'Completeness of Explanation', maxMarks: 2, description: 'Complete explanation without contradictions' }
      ];

  const expectedConcepts = (question.expectedConcepts || []).map(String);
  const expectedReasoning = (question.expectedReasoning || []).map(String);
  const acceptableAlternatives = (question.acceptableAlternatives || []).map(String);
  const commonMistakes = (question.commonMistakes || []).map(String);
  const keyPoints = (question.keyTechnicalPoints || []).map(String);
  const expectedSkills = (question.expectedSkills || []).map(String);

  const missingConcepts = expectedConcepts.filter(c => !lowerAns.includes(c.toLowerCase()));
  const incorrectConcepts = commonMistakes.filter(m => {
    const cleanM = m.toLowerCase().replace(/^(confusing|claiming|assuming|misunderstanding|overlooking|incorrectly|wrongly)\s+/i, '').trim();
    return lowerAns.includes(cleanM) || lowerAns.includes(m.toLowerCase());
  });
  const matchedAlt = acceptableAlternatives.find(alt => lowerAns.includes(alt.toLowerCase()));

  const matchedReasoningCount = expectedReasoning.filter(r => {
    const step = r.toLowerCase();
    if (lowerAns.includes(step)) return true;
    const stopwords = new Set(['to', 'with', 'the', 'in', 'and', 'through', 'a', 'an', 'of', 'for', 'by']);
    const rWords = step.split(/\s+/).filter(w => w.length > 2 && !stopwords.has(w));
    if (rWords.length === 0) return false;
    const matched = rWords.filter(w => {
      const stem = w.length > 4 ? w.slice(0, 4) : w;
      return lowerAns.includes(stem);
    });
    return (matched.length / rWords.length) >= 0.6;
  }).length;
  const reasoningAssessment = expectedReasoning.length > 0
    ? (matchedReasoningCount === expectedReasoning.length
        ? "Demonstrated all required reasoning steps."
        : matchedReasoningCount > 0
        ? `Demonstrated ${matchedReasoningCount} of ${expectedReasoning.length} required reasoning steps.`
        : "Missing key required reasoning steps.")
    : (words.length >= 20 ? "Sufficient explanation provided." : "Brief explanation with minimal reasoning.");

  const hasExplanatoryVerbs = /(?:is|are|uses|compares|generates|adjusts|controls|provides|eliminates|reduces|increases|converts|produces|causes)\b/i.test(lowerAns);
  const isNoAnswer = /(?:don'?t know|no idea|cannot answer|not sure|unsure|do not know)\b/i.test(lowerAns);
  const matchedConceptsCount = expectedConcepts.length - missingConcepts.length;
  const hasDemonstratedConcepts = matchedConceptsCount > 0 || Boolean(matchedAlt);
  const zeroConceptCredit = expectedConcepts.length > 0 && !hasDemonstratedConcepts;

  let rubricScore = 0;
  let rubricMaxScore = 0;
  const rubricAssessment = [];

  for (const item of rubricList) {
    const maxMarks = Number(item.maxMarks) || 2;
    rubricMaxScore += maxMarks;

    let awardedMarks = 0;
    let justification = '';

    if (words.length < 4) {
      awardedMarks = 0;
      justification = `Minimal or no response provided for '${item.criterion}'.`;
    } else if (zeroConceptCredit || isNoAnswer) {
      awardedMarks = 0;
      justification = `Response did not demonstrate relevant technical concepts required for '${item.criterion}'.`;
    } else {
      const conceptRatio = expectedConcepts.length > 0 ? (matchedConceptsCount / expectedConcepts.length) : Math.min(1, words.length / 40);
      let scoreRatio = conceptRatio * 0.55;

      if (matchedAlt) {
        scoreRatio = Math.max(scoreRatio, 0.75);
      }

      if (matchedReasoningCount > 0 && expectedReasoning.length > 0) {
        scoreRatio += (matchedReasoningCount / expectedReasoning.length) * 0.35;
      } else if (expectedReasoning.length === 0 && words.length >= 25) {
        scoreRatio += Math.min(0.35, words.length / 70);
      }

      if (hasExplanatoryVerbs && words.length >= 20) {
        scoreRatio += 0.15;
      }

      if (incorrectConcepts.length > 0) {
        scoreRatio -= 0.30 * incorrectConcepts.length;
      }

      // Keyword-only answer detection: list of keywords without explanatory structure
      if (!hasExplanatoryVerbs || (words.length < 15 && expectedConcepts.length > 0 && missingConcepts.length < expectedConcepts.length)) {
        scoreRatio = Math.min(scoreRatio, 0.4);
      }

      scoreRatio = Math.max(0, Math.min(1, scoreRatio));
      awardedMarks = Math.round(scoreRatio * maxMarks);

      if (awardedMarks === maxMarks) {
        justification = `Fully met criterion '${item.criterion}'.`;
      } else if (awardedMarks > 0) {
        justification = `Partially met criterion '${item.criterion}'. ${missingConcepts.length ? `Missing concept(s): ${missingConcepts.join(', ')}.` : ''}`;
      } else {
        justification = `Failed to satisfy criterion '${item.criterion}'.`;
      }
    }

    rubricAssessment.push({
      criterion: item.criterion,
      maxMarks,
      awardedMarks,
      justification
    });
    rubricScore += awardedMarks;
  }

  const technicalKnowledgeScore = Math.min(10, Math.max(0, Math.round((rubricScore / Math.max(1, rubricMaxScore)) * 10)));

  const partialCreditApplied = rubricScore > 0 && rubricScore < rubricMaxScore && words.length >= 4;
  const partialCreditReason = partialCreditApplied
    ? (matchedAlt
        ? "Partial credit granted for valid alternative approach specified in rubric."
        : incorrectConcepts.length > 0
        ? "Partial credit granted for correct concepts, but penalized for technical errors/mistakes."
        : "Partial credit granted for partially correct concepts/reasoning according to question rubric.")
    : (rubricScore >= rubricMaxScore
        ? "Full credit awarded per question rubric."
        : "No partial credit awarded.");

  const finalTechnicalJustification = `Rubric Score: ${rubricScore}/${rubricMaxScore} (${Math.round((rubricScore / Math.max(1, rubricMaxScore)) * 100)}%). ${partialCreditReason}`;

  const matchedSkillCount = expectedSkills.filter(s => lowerAns.includes(s.toLowerCase())).length;
  let relevanceScore, depthScore, reasoningScore, communicationScore, confidenceScore;

  if (words.length < 4) {
    relevanceScore = 1;
    depthScore = 1;
    reasoningScore = 1;
    communicationScore = 1;
    confidenceScore = 1;
  } else if (zeroConceptCredit || isNoAnswer) {
    relevanceScore = isNoAnswer ? 1 : Math.min(2, Math.max(1, Math.round(words.length / 30)));
    depthScore = 1;
    reasoningScore = 0;
    communicationScore = isNoAnswer ? 1 : Math.min(3, Math.max(1, Math.round(words.length / 25)));
    confidenceScore = isNoAnswer ? 1 : 2;
  } else {
    const conceptRatio = expectedConcepts.length > 0 ? (matchedConceptsCount / expectedConcepts.length) : Math.min(1, words.length / 40);
    const scoreRatio = rubricScore / Math.max(1, rubricMaxScore);
    relevanceScore = Math.min(10, Math.max(2, Math.round((conceptRatio * 5) + (matchedReasoningCount > 0 ? 2 : 0) + (matchedSkillCount > 0 ? 2 : 0) + (words.length >= 20 ? 1 : 0))));
    depthScore = Math.min(10, Math.max(1, Math.round((scoreRatio * 7) + Math.min(3, words.length / 35))));
    reasoningScore = expectedReasoning.length > 0 ? Math.min(10, Math.max(0, Math.round((matchedReasoningCount / expectedReasoning.length) * 10))) : Math.min(10, Math.max(1, Math.round(scoreRatio * 10)));
    communicationScore = Math.min(10, Math.max(2, Math.round(3 + Math.min(7, words.length / 18))));
    confidenceScore = Math.min(10, Math.max(3, Math.round(4 + (scoreRatio * 5))));
  }

  const overallScore = Number((
    technicalKnowledgeScore * 0.30 +
    relevanceScore * 0.20 +
    depthScore * 0.15 +
    reasoningScore * 0.15 +
    communicationScore * 0.10 +
    confidenceScore * 0.10
  ).toFixed(1));

  return {
    relevanceScore,
    technicalKnowledgeScore,
    depthScore,
    reasoningScore,
    communicationScore,
    confidenceScore,
    overallScore,
    rubricAssessment,
    rubricScore,
    rubricMaxScore,
    partialCreditApplied,
    partialCreditReason,
    missingConcepts,
    incorrectConcepts,
    reasoningAssessment,
    finalTechnicalJustification,
    feedback: words.length < 8 || zeroConceptCredit
      ? (isNoAnswer ? 'Candidate indicated lack of knowledge on this question.' : 'The response misses core technical concepts required by the question rubric.')
      : `Evaluated against question rubric (${rubricScore}/${rubricMaxScore} marks awarded). ${finalTechnicalJustification}`,
    strengths: (rubricScore >= 7 && words.length >= 20) ? ['Demonstrated solid understanding of question requirements'] : [],
    improvements: missingConcepts.length > 0 ? [`Address missing concepts: ${missingConcepts.join(', ')}`] : (rubricScore < rubricMaxScore ? ['Provide deeper reasoning and edge-case discussion'] : []),
    evaluationEngine: 'fallback'
  };
}
async function evaluate(question, answer) {
  if (!process.env.GEMINI_API_KEY) return fallbackEvaluate(question, answer);
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-2.0-flash' });

    const qText = question.question || question.questionText || '';
    const qCategory = question.category || question.questionType || 'technical';
    const qDifficulty = question.difficulty || 'medium';
    const expectedConcepts = question.expectedConcepts || [];
    const expectedReasoning = question.expectedReasoning || [];
    const keyTechnicalPoints = question.keyTechnicalPoints || [];
    const acceptableAlternatives = question.acceptableAlternatives || [];
    const commonMistakes = question.commonMistakes || [];
    const modelAnswer = question.modelAnswer || '';
    const rubric = (Array.isArray(question.rubric) && question.rubric.length > 0)
      ? question.rubric
      : [
          { criterion: 'Technical Concept Correctness', maxMarks: 3, description: 'Demonstrates core concept accurately' },
          { criterion: 'Core Method & Reasoning', maxMarks: 3, description: 'Logical steps and reasoning' },
          { criterion: 'Application & Technical Accuracy', maxMarks: 2, description: 'Technical accuracy and domain detail' },
          { criterion: 'Completeness of Explanation', maxMarks: 2, description: 'Complete explanation without contradictions' }
        ];
    const partialCreditGuidance = question.partialCreditGuidance || [];

    const prompt = `You are a rigorous engineering interview evaluator. Evaluate the candidate's answer strictly against THIS QUESTION'S SPECIFIC RUBRIC.

QUESTION SPECIFICATIONS:
- Question Text: "${qText}"
- Category/Type: "${qCategory}"
- Difficulty: "${qDifficulty}"
- Model Answer: "${modelAnswer}"
- Expected Concepts: ${JSON.stringify(expectedConcepts)}
- Required Reasoning Steps: ${JSON.stringify(expectedReasoning)}
- Key Technical Points: ${JSON.stringify(keyTechnicalPoints)}
- Acceptable Alternative Approaches: ${JSON.stringify(acceptableAlternatives)}
- Common Mistakes: ${JSON.stringify(commonMistakes)}
- Exact Rubric: ${JSON.stringify(rubric)}
- Partial Credit Guidance: ${JSON.stringify(partialCreditGuidance)}

CANDIDATE ANSWER:
"${answer}"

EVALUATION INSTRUCTIONS:
1. Evaluate the candidate answer against EACH criterion in the Exact Rubric above.
2. Do not use generic keyword matching. Do not award credit merely because keywords appear without demonstrated understanding.
3. Judge whether candidate demonstrates the required concepts and step-by-step reasoning.
4. Accept technically valid alternative approaches listed in acceptableAlternatives or scientifically sound alternatives.
5. Award partial credit when reasoning is substantially correct but incomplete, or for minor calculation/arithmetic errors per partialCreditGuidance.
6. Do NOT award full credit for a correct final answer obtained through incorrect, invalid, or missing reasoning.
7. Penalize contradictions, incorrect technical claims, and common mistakes.
8. Distinguish missing explanation from incorrect explanation.
9. Return valid JSON strictly adhering to this schema:
{
  "rubricAssessment": [
    {
      "criterion": "exact criterion name from rubric",
      "maxMarks": number,
      "awardedMarks": number,
      "justification": "specific string justification"
    }
  ],
  "rubricScore": number (sum of awardedMarks),
  "rubricMaxScore": number (sum of maxMarks),
  "partialCreditApplied": boolean,
  "partialCreditReason": "string explanation of partial credit decision",
  "missingConcepts": ["concept1", "concept2"],
  "incorrectConcepts": ["mistake1"],
  "reasoningAssessment": "string assessing reasoning quality",
  "finalTechnicalJustification": "summary technical justification string",
  "relevanceScore": number (0-10),
  "depthScore": number (0-10),
  "reasoningScore": number (0-10),
  "communicationScore": number (0-10),
  "confidenceScore": number (0-10),
  "feedback": "string feedback for candidate",
  "strengths": ["strength1"],
  "improvements": ["improvement1"]
}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().replace(/^```(?:json)?|```$/g, '').trim();
    const parsed = JSON.parse(text);

    const rubricAssessment = Array.isArray(parsed.rubricAssessment) ? parsed.rubricAssessment : [];
    const rubricMaxScore = typeof parsed.rubricMaxScore === 'number' && parsed.rubricMaxScore > 0
      ? parsed.rubricMaxScore
      : rubricAssessment.reduce((sum, item) => sum + (Number(item.maxMarks) || 0), 0) || 10;

    const rubricScore = typeof parsed.rubricScore === 'number'
      ? parsed.rubricScore
      : rubricAssessment.reduce((sum, item) => sum + (Number(item.awardedMarks) || 0), 0);

    const technicalKnowledgeScore = Math.min(10, Math.max(0, Math.round((rubricScore / Math.max(1, rubricMaxScore)) * 10)));

    const relevanceScore = Math.min(10, Math.max(0, Math.round(Number(parsed.relevanceScore) || 0)));
    const depthScore = Math.min(10, Math.max(0, Math.round(Number(parsed.depthScore) || 0)));
    const reasoningScore = Math.min(10, Math.max(0, Math.round(Number(parsed.reasoningScore) || 0)));
    const communicationScore = Math.min(10, Math.max(0, Math.round(Number(parsed.communicationScore) || 0)));
    const confidenceScore = Math.min(10, Math.max(0, Math.round(Number(parsed.confidenceScore) || 0)));

    const overallScore = Number((
      technicalKnowledgeScore * 0.30 +
      relevanceScore * 0.20 +
      depthScore * 0.15 +
      reasoningScore * 0.15 +
      communicationScore * 0.10 +
      confidenceScore * 0.10
    ).toFixed(1));

    return {
      relevanceScore,
      technicalKnowledgeScore,
      depthScore,
      reasoningScore,
      communicationScore,
      confidenceScore,
      overallScore,
      rubricAssessment,
      rubricScore,
      rubricMaxScore,
      partialCreditApplied: Boolean(parsed.partialCreditApplied),
      partialCreditReason: String(parsed.partialCreditReason || ''),
      missingConcepts: Array.isArray(parsed.missingConcepts) ? parsed.missingConcepts : [],
      incorrectConcepts: Array.isArray(parsed.incorrectConcepts) ? parsed.incorrectConcepts : [],
      reasoningAssessment: String(parsed.reasoningAssessment || ''),
      finalTechnicalJustification: String(parsed.finalTechnicalJustification || ''),
      feedback: String(parsed.feedback || ''),
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
      improvements: Array.isArray(parsed.improvements) ? parsed.improvements : [],
      evaluationEngine: 'gemini'
    };
  } catch (err) {
    console.error('Gemini evaluation failed, falling back to deterministic rubric evaluator:', err);
    return fallbackEvaluate(question, answer);
  }
}
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 }, fileFilter: (req, file, cb) => file.mimetype === 'application/pdf' && file.originalname.toLowerCase().endsWith('.pdf') ? cb(null, true) : cb(new Error('Unable to process CV. Please try again.')) });
function getEffectiveCandidateProgress(user, resumes = [], interviews = []) {
  const hasCompletedInterview = interviews.some(i => i.status === 'COMPLETED');
  const hasInProgressInterview = interviews.some(i => i.status === 'IN_PROGRESS');
  const hasResume = resumes.length > 0;
  const p = user.profile?.toObject?.() || user.profile || {};
  const hasProfile = user.profileStatus === 'COMPLETED' || Boolean(p.discipline || p.degree || p.institution || p.phone || p.aboutMe || (p.expertise && p.expertise.length > 0));

  let step = 1;
  if (hasCompletedInterview) step = 4;
  else if (hasInProgressInterview || (hasResume && hasProfile)) step = 3;
  else if (hasResume) step = 2;
  else step = 1;

  const isDossierComplete = user.dossierStatus === 'COMPLETED' || hasResume;
  const isProfileComplete = hasProfile;
  const assessmentStatus = hasCompletedInterview ? 'COMPLETED' : hasInProgressInterview ? 'IN_PROGRESS' : 'NOT_STARTED';

  return {
    onboardingStep: Math.max(user.onboardingStep || 1, step),
    dossierStatus: isDossierComplete ? 'COMPLETED' : 'PENDING',
    profileStatus: isProfileComplete ? 'COMPLETED' : 'INCOMPLETE',
    assessmentStatus
  };
}

app.get('/api/auth/google', (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const redirectUri = process.env.GOOGLE_REDIRECT_URI || `${req.protocol}://${req.get('host')}/api/auth/google/callback`;
  if (!clientId) {
    return res.redirect(`${clientUrl}/login?error=${encodeURIComponent('Google OAuth is not configured on the server. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.')}`);
  }
  const state = crypto.randomBytes(16).toString('hex');
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', 'openid email profile');
  url.searchParams.set('prompt', 'select_account');
  url.searchParams.set('access_type', 'offline');
  url.searchParams.set('state', state);
  res.redirect(url.toString());
});

app.get('/api/auth/google/url', (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI || `${req.protocol}://${req.get('host')}/api/auth/google/callback`;
  if (!clientId) {
    return res.status(503).json({
      configured: false,
      message: 'Google OAuth is not configured. Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in server environment.'
    });
  }
  const state = crypto.randomBytes(16).toString('hex');
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', 'openid email profile');
  url.searchParams.set('prompt', 'select_account');
  url.searchParams.set('access_type', 'offline');
  url.searchParams.set('state', state);
  res.json({ configured: true, url: url.toString() });
});

app.get('/api/auth/google/callback', async (req, res) => {
  const { code, error } = req.query;
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  if (error || !code) {
    return res.redirect(`${clientUrl}/login?error=${encodeURIComponent(error || 'Google authentication was cancelled.')}`);
  }
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI || `${req.protocol}://${req.get('host')}/api/auth/google/callback`;
  if (!clientId || !clientSecret) {
    return res.redirect(`${clientUrl}/login?error=${encodeURIComponent('Google OAuth is not configured on the server.')}`);
  }
  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: String(code),
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code'
      })
    });
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      console.error('Google token exchange error:', tokenData);
      return res.redirect(`${clientUrl}/login?error=${encodeURIComponent('Failed to exchange Google authorization code.')}`);
    }
    const userRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` }
    });
    const googleUser = await userRes.json();
    if (!userRes.ok || !googleUser.email) {
      return res.redirect(`${clientUrl}/login?error=${encodeURIComponent('Unable to retrieve user info from Google.')}`);
    }

    const email = googleUser.email.toLowerCase().trim();
    let user = await repo.findUser(email);
    let isNew = false;
    if (!user) {
      isNew = true;
      const newUser = {
        _id: crypto.randomUUID(),
        name: googleUser.name || email.split('@')[0],
        email,
        googleId: googleUser.sub,
        role: 'candidate',
        onboardingStep: 1,
        dossierStatus: 'PENDING',
        profileStatus: 'INCOMPLETE',
        assessmentStatus: 'NOT_STARTED',
        createdAt: new Date().toISOString(),
        profile: {}
      };
      user = await repo.saveUser(newUser);
    } else {
      if (user.role !== 'candidate') {
        return res.redirect(`${clientUrl}/login?error=${encodeURIComponent('Google authentication is only permitted for candidate accounts.')}`);
      }
      if (!user.googleId) {
        user.googleId = googleUser.sub;
        if (!isDb) {
          const u = memory.users.find(x => x.email === email);
          if (u) u.googleId = googleUser.sub;
          persistDemoStore();
        } else {
          await User.updateOne({ email }, { $set: { googleId: googleUser.sub } });
        }
      }
    }

    const token = tokenFor(user);
    const userPayload = encodeURIComponent(JSON.stringify({
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      onboardingStep: user.onboardingStep || 1,
      dossierStatus: user.dossierStatus || 'PENDING',
      profileStatus: user.profileStatus || 'INCOMPLETE',
      assessmentStatus: user.assessmentStatus || 'NOT_STARTED'
    }));
    res.redirect(`${clientUrl}/login?token=${token}&user=${userPayload}&isNew=${isNew}`);
  } catch (err) {
    console.error('Google OAuth callback failed:', err);
    res.redirect(`${clientUrl}/login?error=${encodeURIComponent('An error occurred during Google sign in.')}`);
  }
});

app.post('/api/auth/google', async (req, res) => {
  const { credential } = req.body;
  if (!credential) return res.status(400).json({ message: 'Google credential token is required.' });
  try {
    const checkRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
    const payload = await checkRes.json();
    if (!checkRes.ok || !payload.email) {
      return res.status(401).json({ message: 'Invalid Google credential token.' });
    }
    if (process.env.GOOGLE_CLIENT_ID && payload.aud !== process.env.GOOGLE_CLIENT_ID) {
      return res.status(401).json({ message: 'Google client ID mismatch.' });
    }
    const email = payload.email.toLowerCase().trim();
    let user = await repo.findUser(email);
    let isNew = false;
    if (!user) {
      isNew = true;
      const newUser = {
        _id: crypto.randomUUID(),
        name: payload.name || email.split('@')[0],
        email,
        googleId: payload.sub,
        role: 'candidate',
        onboardingStep: 1,
        dossierStatus: 'PENDING',
        profileStatus: 'INCOMPLETE',
        assessmentStatus: 'NOT_STARTED',
        createdAt: new Date().toISOString(),
        profile: {}
      };
      user = await repo.saveUser(newUser);
    } else {
      if (user.role !== 'candidate') {
        return res.status(403).json({ message: 'Google authentication is only permitted for candidate accounts.' });
      }
      if (!user.googleId) {
        user.googleId = payload.sub;
        if (!isDb) {
          const u = memory.users.find(x => x.email === email);
          if (u) u.googleId = payload.sub;
          persistDemoStore();
        } else {
          await User.updateOne({ email }, { $set: { googleId: payload.sub } });
        }
      }
    }
    res.json({
      token: tokenFor(user),
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        onboardingStep: user.onboardingStep || 1,
        dossierStatus: user.dossierStatus || 'PENDING'
      },
      isNew
    });
  } catch (err) {
    console.error('Google token verification failed:', err);
    res.status(500).json({ message: 'Failed to verify Google identity.' });
  }
});

app.post('/api/auth/register', [body('name').trim().isLength({ min: 2, max: 100 }), body('email').isEmail().normalizeEmail(), body('password').isLength({ min: 8 })], validate, async (req, res, next) => {
  try {
    if (req.body.role === 'admin') {
      return res.status(403).json({ message: 'Admin accounts cannot be registered publicly.' });
    }
    if (await repo.findUser(req.body.email)) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }
    if (req.body.dateOfBirth !== undefined && req.body.dateOfBirth !== null && String(req.body.dateOfBirth).trim() !== '') {
      const dobCheck = validateDateOfBirth(req.body.dateOfBirth);
      if (!dobCheck.valid) {
        return res.status(400).json({ message: dobCheck.message });
      }
    }
    const input = {
      _id: crypto.randomUUID(),
      name: req.body.name,
      email: req.body.email,
      passwordHash: await bcrypt.hash(req.body.password, 12),
      role: 'candidate',
      onboardingStep: 1,
      dossierStatus: 'PENDING',
      profileStatus: 'INCOMPLETE',
      assessmentStatus: 'NOT_STARTED',
      createdAt: new Date().toISOString(),
      profile: req.body.dateOfBirth ? { dateOfBirth: String(req.body.dateOfBirth).trim() } : {}
    };
    const user = await repo.saveUser(input);
    res.status(201).json({
      token: tokenFor(user),
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        onboardingStep: user.onboardingStep,
        dossierStatus: user.dossierStatus,
        profileStatus: user.profileStatus,
        assessmentStatus: user.assessmentStatus
      }
    });
  } catch (e) { next(e); }
});

app.post('/api/auth/login', [body('email').isEmail().normalizeEmail(), body('password').notEmpty()], validate, async (req, res, next) => {
  try {
    const user = await repo.findUser(req.body.email);
    if (!user || !await bcrypt.compare(req.body.password, user.passwordHash)) {
      return res.status(401).json({ message: 'Email or password is incorrect.' });
    }
    const resumes = user.role === 'candidate' ? await repo.resumesFor(user._id) : [];
    const interviews = user.role === 'candidate' ? await repo.interviewsFor(user._id) : [];
    const progress = user.role === 'candidate' ? getEffectiveCandidateProgress(user, resumes, interviews) : {};
    res.json({
      token: tokenFor(user),
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        ...progress
      }
    });
  } catch (e) { next(e); }
});

app.get('/api/auth/me', auth, async (req, res) => {
  const user = await repo.userById(req.auth.sub);
  if (!user) return res.status(401).json({ message: 'Account not found.' });
  const resumes = user.role === 'candidate' ? await repo.resumesFor(user._id) : [];
  const interviews = user.role === 'candidate' ? await repo.interviewsFor(user._id) : [];
  const progress = user.role === 'candidate' ? getEffectiveCandidateProgress(user, resumes, interviews) : {};
  res.json({
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    profile: user.profile,
    ...progress
  });
});

app.get('/api/candidate/progress', auth, candidate, async (req, res) => {
  const user = await repo.userById(req.auth.sub);
  if (!user) return res.status(404).json({ message: 'Candidate not found.' });
  const resumes = await repo.resumesFor(req.auth.sub);
  const interviews = await repo.interviewsFor(req.auth.sub);
  res.json(getEffectiveCandidateProgress(user, resumes, interviews));
});
app.get('/api/profile', auth, candidate, async (req, res) => {
  try {
    const user = await repo.userById(req.auth.sub);
    if (!user) return res.status(404).json({ message: 'Candidate account not found.' });
    const profile = user.profile?.toObject?.() || user.profile || {};
    res.json({ ...profile, name: user.name, email: user.email });
  } catch (error) { res.status(500).json({ message: 'Unable to load the candidate profile.' }); }
});

// OTP & Address Proof functionality deactivated/removed per requirements

app.put('/api/profile', auth, candidate, async (req, res) => {
  try {
    const user = await repo.userById(req.auth.sub);
    if (!user || user.role !== 'candidate') return res.status(404).json({ message: 'Candidate account not found.' });

    const input = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
    const name = input.name === undefined ? user.name : String(input.name).trim();
    if (!name || name.length > 100) return res.status(400).json({ message: 'Full name must contain between 1 and 100 characters.' });

    const email = input.email === undefined ? user.email : String(input.email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ message: 'Enter a valid email address.' });
    if (email !== user.email) {
      const existing = await repo.findUser(email);
      if (existing && String(existing._id) !== String(user._id)) return res.status(409).json({ message: 'That email address is already in use.' });
    }

    const currentProfile = user.profile?.toObject?.() || user.profile || {};
    const nextProfile = { ...currentProfile };

    if (input.dateOfBirth !== undefined && input.dateOfBirth !== null && String(input.dateOfBirth).trim() !== '') {
      const dobCheck = validateDateOfBirth(input.dateOfBirth);
      if (!dobCheck.valid) {
        return res.status(400).json({ message: dobCheck.message });
      }
    }

    const stringFields = [
      'phone', 'institution', 'degree', 'discipline', 'education', 'dateOfBirth', 'gender',
      'addressLine1', 'addressLine2', 'city', 'state', 'pinCode', 'aboutMe',
      'currentOrganization', 'currentRole', 'targetRole', 'role', 'linkedIn', 'linkedin', 'gitHub', 'github', 'portfolio'
    ];
    for (const field of stringFields) {
      if (input[field] === undefined) continue;
      const value = String(input[field] ?? '').trim();
      if (value.length > 1000) return res.status(400).json({ message: `${field} is too long.` });
      if (value) {
        nextProfile[field] = value;
        if (field === 'targetRole' || field === 'role') {
          nextProfile.targetRole = value;
          nextProfile.role = value;
        }
        if (field === 'linkedin' || field === 'linkedIn') {
          nextProfile.linkedIn = value;
          nextProfile.linkedin = value;
        }
        if (field === 'github' || field === 'gitHub') {
          nextProfile.gitHub = value;
          nextProfile.github = value;
        }
      } else {
        delete nextProfile[field];
      }
    }

    for (const [field, minimum, maximum, label] of [
      ['graduationYear', 1950, new Date().getFullYear() + 10, 'Graduation year'],
      ['experienceYears', 0, 80, 'Years of experience'],
    ]) {
      if (input[field] === undefined) continue;
      if (input[field] === '' || input[field] === null) { delete nextProfile[field]; continue; }
      const value = typeof input[field] === 'number' ? input[field] : Number(String(input[field]).trim());
      if (!Number.isInteger(value) || value < minimum || value > maximum) return res.status(400).json({ message: `${label} must be a whole number from ${minimum} to ${maximum}.` });
      nextProfile[field] = value;
    }

    const arrayFields = ['expertise', 'areasOfInterest', 'projects', 'certifications', 'languages'];
    for (const field of arrayFields) {
      if (input[field] !== undefined) {
        const raw = input[field];
        const values = Array.isArray(raw) ? raw : String(raw ?? '').split(',');
        const cleaned = values.map(value => String(value).trim()).filter(Boolean);
        nextProfile[field] = [...new Set(cleaned)];
      }
    }

    user.name = name;
    user.email = email;
    if (!user.onboardingStep || user.onboardingStep < 3) {
      const resumes = await repo.resumesFor(user._id);
      user.onboardingStep = resumes.length ? 3 : 2;
    }
    user.profileStatus = 'COMPLETED';
    if (isDb) {
      user.set('profile', nextProfile);
      user.set('onboardingStep', user.onboardingStep);
      user.set('profileStatus', 'COMPLETED');
      user.markModified('profile');
      await user.save();
    } else {
      user.profile = nextProfile;
      if (typeof repo.persist === 'function') {
        repo.persist();
      } else {
        persistDemoStore();
      }
    }
    res.json({ ...nextProfile, name: user.name, email: user.email, onboardingStep: user.onboardingStep, profileStatus: user.profileStatus });
  } catch (error) {
    console.error('Profile update failed:', error);
    if (error?.code === 11000) return res.status(409).json({ message: 'That email address is already in use.' });
    if (error?.message) return res.status(400).json({ message: error.message });
    res.status(500).json({ message: 'Unable to save the profile. Please retry.' });
  }
});

app.post('/api/resumes', auth, candidate, (req, res, next) => upload.single('resume')(req, res, e => e ? res.status(400).json({ message: 'Unable to process CV. Please try again.' }) : next()), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Choose a PDF resume.' });
    if (req.file.buffer.subarray(0, 1024).indexOf(Buffer.from('%PDF-')) === -1) return res.status(400).json({ message: "Unable to process CV. Please try again." });
    const parsed = await parsePdfBuffer(req.file.buffer);
    const extractedText = (parsed.text || '').slice(0, 30_000);
    if (!extractedText.trim()) return res.status(400).json({ message: "Unable to process CV. Please try again." });
    const data = await repo.saveResume({ candidateId: req.auth.sub, fileName: req.file.originalname, extractedText, ...extractResume(extractedText) });
    const user = await repo.userById(req.auth.sub);
    if (user) {
      if (!user.onboardingStep || user.onboardingStep < 2) user.onboardingStep = 2;
      user.dossierStatus = 'COMPLETED';
      if (isDb) {
        await User.updateOne({ _id: user._id }, { $set: { onboardingStep: user.onboardingStep, dossierStatus: 'COMPLETED' } });
      } else {
        persistDemoStore();
      }
    }
    res.status(201).json({ id: String(data._id), fileName: data.fileName, extractedText: data.extractedText, skills: data.skills, projects: data.projects, education: data.education, experience: data.experience, domains: data.domains, uploadedAt: data.uploadedAt || new Date() });
  } catch (e) {
    if (e?.name === 'PasswordException' || e?.name === 'InvalidPDFException' || /pdf|xref|document/i.test(e?.message || '')) return res.status(400).json({ message: "Unable to process CV. Please try again." });
    next(e);
  }
});
app.get('/api/resumes', auth, candidate, async (req, res) => res.json(await repo.resumesFor(req.auth.sub)));

// ==================================================
// ROUND 1 — MCQ SCREENING ASSESSMENT ENDPOINTS
// ==================================================

app.post('/api/mcq/start', auth, candidate, async (req, res, next) => {
  try {
    // 1. Check if candidate already has an in-progress MCQ session
    const existingActive = await repo.inProgressMcqFor(req.auth.sub);
    if (existingActive) {
      const current = existingActive.toObject?.() || existingActive;
      return res.json({
        ...current,
        questions: sanitizeQuestionsForCandidate(current.questions),
        resumed: true
      });
    }

    // 2. Check if candidate already completed MCQ
    const latest = await repo.latestMcqAssessmentFor(req.auth.sub);
    if (latest && latest.status === 'COMPLETED') {
      const cur = latest.toObject?.() || latest;
      return res.json({
        alreadyCompleted: true,
        ...cur,
        questions: sanitizeQuestionsForCandidate(cur.questions)
      });
    }

    // 3. Resolve candidate discipline from profile (Priority 1) or CV (Priority 2)
    const user = await repo.userById(req.auth.sub);
    if (!user || user.role !== 'candidate') return res.status(401).json({ message: 'Candidate account not found.' });
    const profile = user.profile?.toObject?.() || user.profile || {};
    const resumes = await repo.resumesFor(req.auth.sub);
    const { discipline: resolvedDiscipline } = resolveCandidateDiscipline(profile, resumes[0]);
    if (!resolvedDiscipline) {
      return res.status(400).json({
        message: 'Unable to automatically determine your engineering discipline. Please specify your Discipline in Profile Details or upload your CV before launching the assessment.'
      });
    }

    // 4. Select exactly 10 unique, discipline-relevant MCQs (with 4 options each)
    const rawQuestions = getMcqQuestionsForCandidate(resolvedDiscipline, 10);
    const mcqSession = {
      candidateId: req.auth.sub,
      round: 1,
      type: 'MCQ_SCREENING',
      discipline: resolvedDiscipline,
      status: 'IN_PROGRESS',
      questions: rawQuestions,
      answers: {},
      score: 0,
      maxScore: 10,
      qualifyingScore: 5.0,
      isEligible: false,
      eligibilityStatus: 'PENDING',
      startedAt: new Date()
    };

    const saved = await repo.saveMcqAssessment(mcqSession);
    audit('MCQ_ROUND_STARTED', req.auth.sub, saved._id);

    // Never expose correct answers before submission!
    res.status(201).json({
      ...saved,
      questions: sanitizeQuestionsForCandidate(rawQuestions)
    });
  } catch (e) { next(e); }
});

app.get('/api/mcq/status', auth, candidate, async (req, res, next) => {
  try {
    const latest = await repo.latestMcqAssessmentFor(req.auth.sub);
    if (!latest) return res.json({ hasMcq: false, isEligible: false, status: 'NOT_STARTED' });
    const isEligible = latest.status === 'COMPLETED' && (latest.isEligible || latest.score >= 5.0);
    res.json({
      hasMcq: true,
      mcqId: latest._id,
      status: latest.status,
      score: latest.score,
      maxScore: latest.maxScore || 10,
      isEligible,
      eligibilityStatus: latest.status === 'PROCTORING_TERMINATED' ? 'DISQUALIFIED_PROCTORING' : latest.eligibilityStatus,
      terminationReason: latest.terminationReason || null,
      terminatedAt: latest.terminatedAt || null,
      submittedAt: latest.submittedAt
    });
  } catch (e) { next(e); }
});

app.get('/api/mcq/:id', auth, async (req, res, next) => {
  try {
    const mcq = await repo.mcqAssessmentById(req.params.id);
    if (!mcq) return res.status(404).json({ message: 'MCQ assessment session not found.' });
    if (req.auth.role === 'candidate' && String(mcq.candidateId) !== String(req.auth.sub)) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    const data = mcq.toObject?.() || mcq;
    // Strip correct answers if candidate is currently taking it
    if (req.auth.role === 'candidate' && data.status === 'IN_PROGRESS') {
      return res.json({
        ...data,
        questions: sanitizeQuestionsForCandidate(data.questions)
      });
    }

    res.json(data);
  } catch (e) { next(e); }
});

app.post('/api/mcq/:id/submit', auth, candidate, async (req, res, next) => {
  try {
    const mcq = await repo.mcqAssessmentById(req.params.id);
    if (!mcq) return res.status(404).json({ message: 'MCQ assessment session not found.' });
    if (String(mcq.candidateId) !== String(req.auth.sub)) return res.status(403).json({ message: 'Access denied.' });
    if (mcq.status === 'COMPLETED') return res.status(409).json({ message: 'This MCQ assessment has already been submitted.' });

    const candidateAnswers = req.body.answers || {};
    const evalResult = evaluateMcqAnswers(mcq.questions, candidateAnswers);

    mcq.status = 'COMPLETED';
    mcq.submittedAt = new Date();
    mcq.answers = candidateAnswers;
    mcq.score = evalResult.score;
    mcq.maxScore = evalResult.maxScore;
    mcq.qualifyingScore = evalResult.qualifyingScore;
    mcq.isEligible = evalResult.isEligible;
    mcq.eligibilityStatus = evalResult.eligibilityStatus;
    mcq.correctCount = evalResult.correctCount;
    mcq.incorrectCount = evalResult.incorrectCount;
    mcq.unansweredCount = evalResult.unansweredCount;
    mcq.results = evalResult.breakdown;

    const saved = isDb ? await mcq.save() : await repo.saveMcqDoc(mcq);
    audit('MCQ_ROUND_COMPLETED', req.auth.sub, saved._id);

    // Update candidate progress state
    const user = await repo.userById(req.auth.sub);
    if (user) {
      user.assessmentStatus = evalResult.isEligible ? 'ROUND_1_PASSED' : 'ROUND_1_FAILED';
      user.mcqScore = evalResult.score;
      user.mcqEligible = evalResult.isEligible;
      if (isDb) await user.save();
      else await repo.saveUser(user);
    }

    res.json({
      success: true,
      mcqId: saved._id,
      score: evalResult.score,
      maxScore: evalResult.maxScore,
      qualifyingScore: evalResult.qualifyingScore,
      isEligible: evalResult.isEligible,
      eligibilityStatus: evalResult.eligibilityStatus,
      correctCount: evalResult.correctCount,
      incorrectCount: evalResult.incorrectCount,
      unansweredCount: evalResult.unansweredCount,
      breakdown: evalResult.breakdown
    });
  } catch (e) { next(e); }
});

app.post('/api/mcq/:id/violation', auth, candidate, async (req, res, next) => {
  try {
    const allowed = ['NO_FACE', 'MULTIPLE_FACES', 'TAB_SWITCH', 'FULLSCREEN_EXIT', 'CAMERA_UNAVAILABLE'];
    if (!allowed.includes(req.body.type)) {
      return res.status(400).json({ message: 'Unknown monitoring event.' });
    }
    const mcq = await repo.mcqAssessmentById(req.params.id);
    if (!mcq) return res.status(404).json({ message: 'MCQ assessment session not found.' });
    if (String(mcq.candidateId) !== String(req.auth.sub)) return res.status(403).json({ message: 'Access denied.' });

    if (mcq.status === 'PROCTORING_TERMINATED') {
      return res.status(409).json({
        message: 'This MCQ assessment has already been terminated by the proctoring system.',
        status: mcq.status,
        terminationReason: mcq.terminationReason
      });
    }

    const input = req.body.metadata && typeof req.body.metadata === 'object' && !Array.isArray(req.body.metadata) ? req.body.metadata : {};
    const metadata = {};
    if (typeof input.source === 'string') metadata.source = input.source.slice(0, 80);
    if (typeof input.reason === 'string') metadata.reason = input.reason.slice(0, 160);
    if (Number.isInteger(input.faceCount) && input.faceCount >= 0 && input.faceCount <= 20) metadata.faceCount = input.faceCount;

    mcq.status = 'PROCTORING_TERMINATED';
    mcq.terminationReason = req.body.type;
    mcq.terminatedAt = new Date();
    mcq.isEligible = false;
    mcq.eligibilityStatus = 'DISQUALIFIED_PROCTORING';
    mcq.violations = mcq.violations || [];
    mcq.violations.push({
      type: req.body.type,
      severity: ['low', 'medium', 'high'].includes(req.body.severity) ? req.body.severity : 'high',
      timestamp: new Date(),
      metadata
    });

    const saved = isDb ? await mcq.save() : await repo.saveMcqDoc(mcq);
    audit('MCQ_PROCTORING_TERMINATED', req.auth.sub, saved._id);

    const user = await repo.userById(req.auth.sub);
    if (user) {
      user.assessmentStatus = 'ROUND_1_FAILED';
      user.mcqEligible = false;
      if (isDb) await user.save();
      else await repo.saveUser(user);
    }

    res.json({
      success: true,
      message: 'MCQ assessment terminated due to proctoring violation.',
      status: mcq.status,
      terminationReason: mcq.terminationReason,
      terminatedAt: mcq.terminatedAt
    });
  } catch (e) { next(e); }
});

// ==================================================
// ROUND 2 — EXISTING TECHNICAL INTERVIEW
// ==================================================

app.post('/api/interviews/start', auth, candidate, async (req, res, next) => {
  if (interviewStartLocks.has(req.auth.sub)) return res.status(409).json({ message: 'Interview setup is already being processed. Wait a moment and retry.' });
  interviewStartLocks.add(req.auth.sub);
  try {
    const existing = await repo.inProgressInterviewFor(req.auth.sub);
    if (existing) {
      const current = existing.toObject?.() || existing;
      if (!current.questions?.length) return res.status(409).json({ message: 'An interview is already in progress but has no question. Contact support to recover this session.' });
      return res.status(200).json({ ...current, resumed: true });
    }

    // STRICT ELIGIBILITY GATE ENFORCEMENT:
    // Round 2 Technical Interview is accessible ONLY after qualifying Round 1 MCQ screening (score >= 5.0/10)
    const mcq = await repo.latestMcqAssessmentFor(req.auth.sub);
    if (mcq?.status === 'PROCTORING_TERMINATED') {
      return res.status(403).json({
        message: 'Your assessment was terminated due to a proctoring violation during the Round 1 MCQ screening round.',
        terminated: true,
        terminationReason: mcq.terminationReason,
        isEligible: false
      });
    }
    if (!mcq || mcq.status !== 'COMPLETED' || mcq.score < 5.0) {
      return res.status(403).json({
        message: 'Candidate is not eligible for Round 2 Technical Interview. A minimum score of 5.0/10 in the Round 1 MCQ Screening is required.',
        requiresMcq: true,
        mcqScore: mcq?.score ?? null,
        isEligible: false
      });
    }

    const resumes = await repo.resumesFor(req.auth.sub);
    const user = await repo.userById(req.auth.sub);
    if (!user || user.role !== 'candidate') return res.status(401).json({ message: 'Candidate account is no longer available. Sign in again.' });
    const profile = user.profile?.toObject?.() || user.profile || {};
    const selectedResume = resumes[0];
    const resumeEvidence = selectedResume ? { fileName: selectedResume.fileName, extractedText: String(selectedResume.extractedText || '').slice(0, 30000), skills: selectedResume.skills || [], education: selectedResume.education || [], experience: selectedResume.experience || [], projects: selectedResume.projects || [], domains: selectedResume.domains || [] } : null;

    // Automatic discipline determination with strict priority:
    // Priority 1: First use the discipline already stored in candidate profile / dossier
    // Priority 2: Use CV / resume parsing functionality to identify candidate's discipline from uploaded CV
    // Priority 3: If still undetermined, handle gracefully with a clear error prompt rather than silently selecting an unrelated discipline
    const { discipline: resolvedDiscipline, source: disciplineSource } = resolveCandidateDiscipline(profile, selectedResume);
    if (!resolvedDiscipline) {
      return res.status(400).json({
        message: 'Unable to automatically determine your engineering discipline. Please specify your Discipline in Profile Details or upload your CV before launching the assessment.'
      });
    }

    // Role / position automatically retrieved from candidate profile
    const resolvedRole = (profile.targetRole || profile.role || profile.currentRole || 'Technical Engineer').trim();

    const selectedDifficulty = 'Adaptive';
    const interview = {
      candidateId: req.auth.sub,
      round: 2,
      mcqAssessmentId: mcq._id,
      mcqScore: mcq.score,
      resumeId: selectedResume?._id,
      resume: resumeEvidence,
      profile,
      role: resolvedRole,
      discipline: resolvedDiscipline,
      difficulty: selectedDifficulty,
      level: selectedDifficulty,
      mode: req.body.mode || 'Technical',
      status: 'IN_PROGRESS',
      questions: [],
      responses: [],
      violations: [],
      engine: process.env.GEMINI_API_KEY ? 'gemini/fallback' : 'fallback'
    };
    if (!candidateEvidence(interview).length) return res.status(400).json({ message: 'Add resume evidence or complete your candidate profile expertise before starting a tailored interview.' });
    interview.questions.push(await nextQuestion(interview));
    const saved = await repo.saveInterview(interview);
    audit('INTERVIEW_STARTED', req.auth.sub, saved._id);
    res.status(201).json(saved);
  } catch (e) {
    console.error('Interview start failed:', e);
    const status = Number.isInteger(e.statusCode) ? e.statusCode : 500;
    const message = e.publicMessage || (status < 500 ? e.message : 'The interview could not be created. Check your candidate profile and resume, then retry.');
    res.status(status).json({ message });
  } finally { interviewStartLocks.delete(req.auth.sub); }
});
app.get('/api/interviews', auth, async (req, res, next) => { try { const items = req.auth.role === 'admin' ? await repo.allInterviews() : await repo.interviewsFor(req.auth.sub); res.json(items); } catch (e) { next(e); } });
app.get('/api/interviews/:id', auth, ownInterview, (req, res) => {
  if (req.interview.status === 'COMPLETED' && (!req.interview.recommendation || typeof req.interview.recommendation !== 'object' || (req.interview.scores?.overall < 6.0 && req.interview.recommendation.recommended))) {
    req.interview.recommendation = generateRecommendation(req.interview.scores, req.interview);
  }
  res.json(req.interview);
});


// ---- CV cross-verification: compares what the candidate typed in the profile with what the uploaded CV actually says ----
const DEGREE_WORDS = { 'b.tech': /b\.?\s?tech|bachelor of technology/i, 'b.e.': /\bb\.?\s?e\.?\b|bachelor of engineering/i, 'b.sc': /b\.?\s?sc|bachelor of science/i, 'm.tech': /m\.?\s?tech|master of technology/i, 'm.sc': /m\.?\s?sc|master of science/i, 'm.s.': /\bm\.?\s?s\.?\b|master of science/i, 'mba': /\bmba\b/i, 'ph.d.': /ph\.?\s?d|doctorate|doctor of philosophy/i, 'diploma': /diploma/i };
const DISCIPLINE_WORDS = { 'Computer Science': /computer|software|information technology|\bcse\b|\bit\b/i, 'AI/ML': /artificial|machine learning|\bai\b|\bml\b/i, 'Data Science': /data science|analytics|statistics/i, 'Electronics': /electronics|communication|\bece\b|\betc\b|vlsi|embedded/i, 'Electrical': /electrical|\beee?\b|power systems/i, 'Mechanical': /mechanical|\bme\b|thermal|manufacturing/i, 'Aerospace': /aerospace|aeronautical|aviation/i, 'Chemical': /chemical/i, 'Civil': /civil|structural/i, 'Materials & Metallurgical': /material|metallurg/i, 'Physics': /physics/i, 'Mathematics / Operations Research': /mathematic|operations research|statistic/i };
function cvVerification(profile = {}, resume = null) {
  if (!resume || !resume.extractedText && !(resume.skills || []).length) {
    return { score: 0, checked: 0, matched: 0, checks: [], note: 'No CV was on file, so nothing could be verified.' };
  }
  const text = String(resume.extractedText || [...(resume.education || []), ...(resume.experience || []), ...(resume.projects || []), ...(resume.skills || [])].join('\n'));
  const lower = text.toLowerCase();
  const checks = [];
  const add = (label, claimed, ok, weight = 1, detail = '') => checks.push({ label, claimed: String(claimed), ok: !!ok, weight, detail });
  const inst = String(profile.institution || '').trim();
  if (inst) {
    const words = inst.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 2 && !['the', 'and', 'college', 'university', 'institute', 'of'].includes(w));
    const compact = inst.toLowerCase().replace(/[^a-z0-9]/g, '');
    const hit = lower.replace(/[^a-z0-9]/g, '').includes(compact) || (words.length && words.every(w => lower.includes(w)));
    add('College / University', inst, hit, 2, hit ? 'Found in CV' : 'Not found in CV');
  }
  const deg = String(profile.degree || '').toLowerCase();
  if (deg && DEGREE_WORDS[deg]) { const ok = DEGREE_WORDS[deg].test(text); add('Degree', profile.degree, ok, 2, ok ? 'Found in CV' : 'Not found in CV'); }
  if (profile.discipline && DISCIPLINE_WORDS[profile.discipline]) { const ok = DISCIPLINE_WORDS[profile.discipline].test(text); add('Discipline', profile.discipline, ok, 2, ok ? 'Found in CV' : 'CV does not mention this branch'); }
  if (profile.graduationYear) { const ok = new RegExp(`\\b${String(profile.graduationYear).replace(/\D/g, '')}\\b`).test(text); add('Graduation year', profile.graduationYear, ok, 1, ok ? 'Found in CV' : 'Year not found in CV'); }
  const org = String(profile.currentOrganization || '').trim();
  if (org) { const ok = lower.replace(/[^a-z0-9]/g, '').includes(org.toLowerCase().replace(/[^a-z0-9]/g, '')); add('Organization', org, ok, 1.5, ok ? 'Found in CV' : 'Not found in CV'); }
  const role = String(profile.currentRole || '').trim();
  if (role && !/^student$/i.test(role)) { const words = role.toLowerCase().split(/\W+/).filter(w => w.length > 2); const ok = words.length && words.some(w => lower.includes(w)); add('Current role', role, ok, 1, ok ? 'Found in CV' : 'Not found in CV'); }
  const yrs = Number(profile.experienceYears);
  if (Number.isFinite(yrs) && yrs > 0) {
    const m = [...text.matchAll(/(\d{1,2})\+?\s*(?:years?|yrs?)/gi)].map(x => Number(x[1]));
    const hasExperienceSection = (resume.experience || []).length > 0;
    const ok = m.length ? m.some(n => Math.abs(n - yrs) <= 1) : hasExperienceSection;
    add('Years of experience', yrs, ok, 1, ok ? 'Consistent with CV' : 'CV does not support this');
  }
  const claimedSkills = (Array.isArray(profile.expertise) ? profile.expertise : String(profile.expertise || '').split(',')).map(x => x.trim()).filter(Boolean);
  for (const sk of claimedSkills.slice(0, 8)) { const ok = lower.includes(sk.toLowerCase()); add('Skill', sk, ok, 0.75, ok ? 'Found in CV' : 'Not found in CV'); }
  if (!checks.length) return { score: 0, checked: 0, matched: 0, checks, note: 'Profile has no details to compare against the CV yet.' };
  const total = checks.reduce((a, c) => a + c.weight, 0);
  const got = checks.reduce((a, c) => a + (c.ok ? c.weight : 0), 0);
  return { score: Math.round((got / total) * 100), checked: checks.length, matched: checks.filter(c => c.ok).length, checks, note: '' };
}
function withCv(scores, interview) {
  const resume = interview.resume ? { ...interview.resume, extractedText: interview.resume.extractedText || '' } : null;
  const v = cvVerification(interview.profile || {}, resume);
  return { ...scores, cvVerification: v.score, cvChecks: v.checks, cvNote: v.note };
}

function aggregate(responses, questions = [], weights = { technicalKnowledge: 0.30, relevance: 0.20, depth: 0.15, problemSolving: 0.15, communication: 0.10, confidence: 0.10 }) {
  const avg = key => Number((responses.reduce((s, r) => s + (r[key] || 0), 0) / Math.max(1, responses.length)).toFixed(1));
  const technicalKnowledge = avg('technicalKnowledgeScore');
  const relevance = avg('relevanceScore');
  const depth = avg('depthScore');
  const problemSolving = avg('reasoningScore');
  const communication = avg('communicationScore');
  const confidence = avg('confidenceScore');
  const questionRelevance = questions.length ? Number((questions.reduce((s, q) => s + (q.relevanceScore || 0), 0) / questions.length).toFixed(1)) : relevance;
  const overall = Number((
    technicalKnowledge * weights.technicalKnowledge +
    relevance * weights.relevance +
    depth * weights.depth +
    problemSolving * weights.problemSolving +
    communication * weights.communication +
    confidence * weights.confidence
  ).toFixed(1));
  return { technicalKnowledge, relevance, depth, problemSolving, communication, confidence, overall, questionRelevance };
}

function generateRecommendation(scores = {}, interview = {}) {
  const overall = typeof scores.overall === 'number' ? scores.overall : 0;
  const technical = typeof scores.technicalKnowledge === 'number' ? scores.technicalKnowledge : 0;
  const problemSolving = typeof scores.problemSolving === 'number' ? scores.problemSolving : 0;
  const communication = typeof scores.communication === 'number' ? scores.communication : 0;
  const depth = typeof scores.depth === 'number' ? scores.depth : 0;
  const relevance = typeof scores.relevance === 'number' ? scores.relevance : 0;

  // Extract demonstrated skills from responses: rubric assessments, expected skills matched, and strengths
  const responses = interview.responses || [];
  const questions = interview.questions || [];
  const demonstratedSkills = [];
  const domainScores = {};
  let totalRubricEarned = 0;
  let totalRubricMax = 0;

  for (let i = 0; i < responses.length; i++) {
    const r = responses[i];
    const q = questions[i] || {};
    // Collect skills from high-scoring responses
    if (r.overallScore >= 6.0) {
      for (const s of (r.strengths || [])) if (s && !demonstratedSkills.includes(s)) demonstratedSkills.push(s);
      for (const s of (q.expectedSkills || [])) if (s && !demonstratedSkills.includes(s)) demonstratedSkills.push(s);
    }
    // Aggregate rubric scores per domain/topic
    const domain = q.domain || q.subject || q.branch || 'General';
    if (!domainScores[domain]) domainScores[domain] = { earned: 0, max: 0, count: 0 };
    domainScores[domain].earned += (r.rubricScore || 0);
    domainScores[domain].max += (r.rubricMaxScore || 10);
    domainScores[domain].count++;
    totalRubricEarned += (r.rubricScore || 0);
    totalRubricMax += (r.rubricMaxScore || 10);
  }

  // Minimum recommendation rule: score < 6.0/10 MUST NOT be recommended
  if (overall < 6.0) {
    const improvementAreas = [];
    if (technical < 5) improvementAreas.push('Strengthen fundamental domain and technical concepts.');
    if (problemSolving < 5) improvementAreas.push('Practice structured technical problem-solving with concrete examples and trade-offs.');
    if (communication < 5) improvementAreas.push('Improve clarity and structure in technical communication.');
    if (improvementAreas.length === 0) {
      improvementAreas.push('Review assessment rubric criteria and deepen conceptual understanding.');
    }
    improvementAreas.push('Complete additional training and retake the assessment once prerequisite competencies are reinforced.');
    return {
      recommended: false,
      status: 'NOT_RECOMMENDED',
      role: null,
      title: 'No role recommendation at this time',
      reason: `Your current assessment score is ${overall.toFixed(1)}/10, which is below the minimum 6.0/10 threshold for role recommendations. Consider improving your assessment performance and skills before retaking the assessment.`,
      feedback: improvementAreas,
      demonstratedSkills: [],
      domainPerformance: domainScores,
      thresholdMet: false
    };
  }

  const discipline = (interview.discipline || interview.profile?.discipline || 'General Engineering').toLowerCase();
  const interviewRole = interview.role || '';

  // Verify the candidate actually demonstrated technical competence via rubric
  const rubricRatio = totalRubricMax > 0 ? (totalRubricEarned / totalRubricMax) : (overall / 10);

  let recommendedRole = 'Technical Engineer';
  let roleRationale = '';

  if (discipline.includes('computer') || discipline.includes('software')) {
    if (technical >= 7.5 && problemSolving >= 7.0 && rubricRatio >= 0.6) {
      recommendedRole = 'Software Development Engineer';
      roleRationale = 'demonstrated strong programming, algorithmic problem-solving, and system design aptitude';
    } else {
      recommendedRole = 'Junior Software Engineer';
      roleRationale = 'demonstrated solid fundamental software engineering principles and structured reasoning';
    }
  } else if (discipline.includes('ai') || discipline.includes('data')) {
    if (technical >= 7.5 && rubricRatio >= 0.6) {
      recommendedRole = 'Machine Learning Engineer';
      roleRationale = 'demonstrated strong mathematical foundations, model development, and data systems knowledge';
    } else {
      recommendedRole = 'Associate Data Analyst / Engineer';
      roleRationale = 'demonstrated good data literacy, statistical understanding, and analytical reasoning';
    }
  } else if (discipline.includes('electronic') || discipline.includes('electrical')) {
    recommendedRole = 'Hardware & Embedded Systems Engineer';
    roleRationale = 'demonstrated deep comprehension of circuit principles, signals, and embedded hardware architectures';
  } else if (discipline.includes('mechanical') || discipline.includes('aerospace')) {
    recommendedRole = 'Mechanical Systems & Design Engineer';
    roleRationale = 'demonstrated solid understanding of mechanical principles, thermal/structural analysis, and CAD systems';
  } else if (discipline.includes('chemical') || discipline.includes('material')) {
    recommendedRole = 'Process & Materials Engineer';
    roleRationale = 'demonstrated sound grasp of chemical processes, reaction engineering, and materials characterization';
  } else if (discipline.includes('civil')) {
    recommendedRole = 'Structural & Infrastructure Engineer';
    roleRationale = 'demonstrated competence in structural mechanics, project planning, and civil engineering specifications';
  } else if (discipline.includes('physics')) {
    recommendedRole = 'Applied Physics & Research Engineer';
    roleRationale = 'demonstrated understanding of fundamental and applied physics principles';
  } else if (discipline.includes('math') || discipline.includes('operations')) {
    recommendedRole = 'Operations Research & Analytics Engineer';
    roleRationale = 'demonstrated proficiency in mathematical modelling and analytical methods';
  } else {
    if (communication >= 7.5 && problemSolving >= 7.0) {
      recommendedRole = 'Technical Operations & Project Lead';
      roleRationale = 'demonstrated strong organizational, communication, and technical problem-solving capabilities';
    } else {
      recommendedRole = interviewRole && interviewRole !== 'Technical Engineer' ? interviewRole : 'Engineering Associate';
      roleRationale = `demonstrated eligible competencies aligned with ${interview.discipline || 'engineering'}`;
    }
  }

  // Build evidence-based reason
  const skillSummary = demonstratedSkills.length > 0
    ? ` Demonstrated skills include: ${demonstratedSkills.slice(0, 6).join(', ')}.`
    : '';

  return {
    recommended: true,
    status: 'RECOMMENDED',
    role: recommendedRole,
    title: `Recommended Role: ${recommendedRole}`,
    reason: `Your assessment performance indicates ${roleRationale}, with an overall score of ${overall.toFixed(1)}/10 (Technical: ${technical.toFixed(1)}/10, Problem Solving: ${problemSolving.toFixed(1)}/10, Depth: ${depth.toFixed(1)}/10).${skillSummary}`,
    feedback: [
      'Eligible for direct interview progression with hiring panel.',
      'Continue refining domain specialization and complex systems design.',
      'Maintain current strengths in structured technical communication.'
    ],
    demonstratedSkills,
    domainPerformance: domainScores,
    thresholdMet: true
  };
}

app.post('/api/interviews/:id/skip', auth, candidate, ownInterview, async (req, res, next) => {
  try {
    const i = req.interview;
    if (i.status === 'PROCTORING_TERMINATED' || i.status === 'COMPLETED') {
      return res.status(409).json({ message: 'This interview has already ended.', status: i.status, terminationReason: i.terminationReason });
    }
    if (i.status !== 'IN_PROGRESS') return res.status(409).json({ message: 'This interview is no longer accepting answers.' });
    const current = i.questions.at(-1);
    if (!current) return res.status(400).json({ message: 'No active question found to skip.' });
    if (i.responses.some(r => String(r.questionId) === String(current._id || current.questionNumber))) {
      return res.status(409).json({ message: 'This question has already been answered or skipped.' });
    }

    // Assign strictly 0 marks. Do not evaluate with AI or fallback evaluator.
    const response = {
      questionId: current._id || current.questionNumber,
      answerText: '[Question Skipped by Candidate]',
      answerMode: 'skipped',
      responseTime: req.body.responseTime || 0,
      isSkipped: true,
      status: 'SKIPPED',
      overallScore: 0,
      score: 0,
      technicalKnowledgeScore: 0,
      relevanceScore: 0,
      depthScore: 0,
      reasoningScore: 0,
      communicationScore: 0,
      confidenceScore: 0,
      feedback: 'Question was skipped by candidate. 0 marks awarded.',
      strengths: [],
      improvements: ['Question was skipped without technical response.'],
      rubricAssessment: (current.rubric || []).map(r => ({
        criterion: r.criterion,
        pointsEarned: 0,
        pointsPossible: r.points || 2,
        rationale: 'Question was skipped. 0 marks awarded.'
      })),
      createdAt: new Date()
    };

    i.responses.push(response);
    const finished = i.responses.length >= QUESTION_COUNT;
    if (finished) {
      i.status = 'COMPLETED';
      i.completedAt = new Date();
      i.scores = withCv(aggregate(i.responses, i.questions), i);
      i.recommendation = generateRecommendation(i.scores, i);
      i.summary = {
        technicalSummary: `Average technical knowledge: ${i.scores.technicalKnowledge}/10.`,
        communicationSummary: `Average communication: ${i.scores.communication}/10.`,
        strengths: [...new Set(i.responses.flatMap(r => r.strengths))],
        improvementAreas: [...new Set(i.responses.flatMap(r => r.improvements))],
        overallSummary: 'Assessment is based on recorded interview responses and skipped questions.'
      };

      const candidateUser = await repo.userById(req.auth.sub);
      if (candidateUser) {
        candidateUser.onboardingStep = 4;
        candidateUser.assessmentStatus = 'COMPLETED';
        if (isDb) {
          await User.updateOne({ _id: candidateUser._id }, { $set: { onboardingStep: 4, assessmentStatus: 'COMPLETED' } });
        } else {
          persistDemoStore();
        }
      }
    } else {
      const nextItem = await nextQuestion(i);
      i.questions.push(nextItem);
    }
    await repo.saveInterviewDoc(i);
    audit('QUESTION_SKIPPED', req.auth.sub, i._id);
    res.json({ response, completed: finished, interview: i });
  } catch (e) { next(e); }
});

app.post('/api/interviews/:id/answer', auth, candidate, ownInterview, async (req, res, next) => {
  try {
    const i = req.interview;
    if (i.status === 'PROCTORING_TERMINATED' || i.status === 'COMPLETED') {
      return res.status(409).json({ message: 'This interview has already been terminated by the proctoring system.', status: i.status, terminationReason: i.terminationReason });
    }
    if (i.status !== 'IN_PROGRESS') return res.status(409).json({ message: 'This interview is no longer accepting answers.' });
    const current = i.questions.at(-1);
    if (!current) return res.status(400).json({ message: 'No active question found.' });
    if (i.responses.some(r => String(r.questionId) === String(current._id || current.questionNumber))) return res.status(409).json({ message: 'This question has already been answered.' });

    let response;
    if (req.body.skipped === true) {
      // Enforce 0 marks directly without running AI/fallback evaluation
      response = {
        questionId: current._id || current.questionNumber,
        answerText: '[Question Skipped by Candidate]',
        answerMode: 'skipped',
        responseTime: req.body.responseTime || 0,
        isSkipped: true,
        status: 'SKIPPED',
        overallScore: 0,
        score: 0,
        technicalKnowledgeScore: 0,
        relevanceScore: 0,
        depthScore: 0,
        reasoningScore: 0,
        communicationScore: 0,
        confidenceScore: 0,
        feedback: 'Question was skipped by candidate. 0 marks awarded.',
        strengths: [],
        improvements: ['Question was skipped without technical response.'],
        rubricAssessment: (current.rubric || []).map(r => ({
          criterion: r.criterion,
          pointsEarned: 0,
          pointsPossible: r.points || 2,
          rationale: 'Question was skipped. 0 marks awarded.'
        })),
        createdAt: new Date()
      };
    } else {
      const answerText = typeof req.body.answer === 'string' ? req.body.answer.trim() : '';
      if (!answerText) return res.status(400).json({ message: 'Answer is required.' });
      if (answerText.length > 12000) return res.status(400).json({ message: 'Answer exceeds maximum allowed length.' });
      const result = await evaluate(current, answerText);
      response = { questionId: current._id || current.questionNumber, answerText, answerMode: req.body.answerMode || 'text', responseTime: req.body.responseTime || 0, ...result, createdAt: new Date() };
    }

    i.responses.push(response);
    const finished = i.responses.length >= QUESTION_COUNT;
    if (finished) {
      i.status = 'COMPLETED';
      i.completedAt = new Date();
      i.scores = withCv(aggregate(i.responses, i.questions), i);
      i.recommendation = generateRecommendation(i.scores, i);
      i.summary = { technicalSummary: `Average technical knowledge: ${i.scores.technicalKnowledge}/10.`, communicationSummary: `Average communication: ${i.scores.communication}/10.`, strengths: [...new Set(i.responses.flatMap(r => r.strengths))], improvementAreas: [...new Set(i.responses.flatMap(r => r.improvements))], overallSummary: 'Assessment is based only on recorded interview responses and skipped questions.' };

      const candidateUser = await repo.userById(req.auth.sub);
      if (candidateUser) {
        candidateUser.onboardingStep = 4;
        candidateUser.assessmentStatus = 'COMPLETED';
        if (isDb) {
          await User.updateOne({ _id: candidateUser._id }, { $set: { onboardingStep: 4, assessmentStatus: 'COMPLETED' } });
        } else {
          persistDemoStore();
        }
      }
    } else {
      const nextItem = await nextQuestion(i);
      i.questions.push(nextItem);
    }
    await repo.saveInterviewDoc(i);
    audit(req.body.skipped === true ? 'QUESTION_SKIPPED' : 'QUESTION_ANSWERED', req.auth.sub, i._id);
    res.json({ response, completed: finished, interview: i });
  } catch (e) { next(e); }
});

app.post('/api/interviews/:id/violation', auth, candidate, ownInterview, async (req, res, next) => {
  try {
    const allowed = ['NO_FACE','MULTIPLE_FACES','TAB_SWITCH','FULLSCREEN_EXIT','CAMERA_UNAVAILABLE'];
    if (!allowed.includes(req.body.type)) return res.status(400).json({ message: 'Unknown monitoring event.' });
    const i = req.interview;
    if (i.status === 'PROCTORING_TERMINATED') {
      return res.status(409).json({ message: 'This interview has already been terminated by the proctoring system.', status: i.status, terminationReason: i.terminationReason });
    }
    const input = req.body.metadata && typeof req.body.metadata === 'object' && !Array.isArray(req.body.metadata) ? req.body.metadata : {};
    const metadata = {};
    if (typeof input.source === 'string') metadata.source = input.source.slice(0, 80);
    if (typeof input.reason === 'string') metadata.reason = input.reason.slice(0, 160);
    if (Number.isInteger(input.faceCount) && input.faceCount >= 0 && input.faceCount <= 20) metadata.faceCount = input.faceCount;

    // Autosubmit/persist current candidate answer if provided with violation
    if (typeof req.body.answer === 'string' && req.body.answer.trim()) {
      const current = i.questions.at(-1);
      if (current && !i.responses.some(r => String(r.questionId) === String(current._id || current.questionNumber))) {
        const result = await evaluate(current, req.body.answer.trim());
        const response = { questionId: current._id || current.questionNumber, answerText: req.body.answer.trim(), answerMode: req.body.answerMode || 'text', responseTime: req.body.responseTime || 0, ...result, createdAt: new Date() };
        i.responses.push(response);
      }
    }

    i.violations.push({ type: req.body.type, severity: ['low','medium','high'].includes(req.body.severity) ? req.body.severity : 'high', timestamp: new Date(), duration: Number.isFinite(req.body.duration) ? Math.max(0, Math.min(3600, Math.round(req.body.duration))) : 0, metadata });

    if (i.status === 'IN_PROGRESS') {
      i.status = 'PROCTORING_TERMINATED';
      i.terminationReason = req.body.type;
      i.terminatedAt = new Date();
    }

    await repo.saveInterviewDoc(i);
    audit('PROCTORING_TERMINATED', req.auth.sub, i._id);
    res.status(201).json({ recorded: true, terminated: true, status: i.status, terminationReason: i.terminationReason });
  } catch (e) { next(e); }
});

app.post('/api/admin/interviews/:id/override', auth, admin, ownInterview, [
  body('responseIndex').isInt({ min: 0, max: 15 }),
  body('score').isFloat({ min: 0, max: 10 }),
  body('comment').trim().isLength({ min: 2, max: 1000 })
], validate, async (req, res, next) => {
  try {
    const i = req.interview;
    const idx = req.body.responseIndex;
    if (!i.responses[idx]) return res.status(404).json({ message: 'Response entry not found.' });
    const resp = i.responses[idx];
    if (resp.originalAIScore === undefined) {
      resp.originalAIScore = resp.overallScore;
    }
    resp.finalReviewedScore = Number(req.body.score.toFixed(1));
    resp.overallScore = resp.finalReviewedScore;
    resp.reviewerComment = req.body.comment;
    resp.reviewedBy = req.auth.name || 'Administrator';
    resp.reviewedAt = new Date();
    i.scores = withCv(aggregate(i.responses, i.questions), i);
    i.recommendation = generateRecommendation(i.scores, i);
    await repo.saveInterviewDoc(i);
    audit('SCORE_OVERRIDDEN', req.auth.sub, i._id);
    res.json({ message: 'Response score reviewed and updated successfully.', response: resp, scores: i.scores, recommendation: i.recommendation });
  } catch (e) { next(e); }
});

function wrapText(text, maxChars) {
  const words = String(text || '').split(' ');
  const lines = [];
  let currentLine = '';
  for (const w of words) {
    if ((currentLine + ' ' + w).length <= maxChars) {
      currentLine = currentLine ? currentLine + ' ' + w : w;
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = w;
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines;
}

async function generatePDFReport(interview, candidateUser) {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const PAGE_WIDTH = 612;
  const PAGE_HEIGHT = 792;
  const MARGIN_X = 45;
  const MARGIN_Y = 45;
  const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;
  let page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = PAGE_HEIGHT - MARGIN_Y;
  const newPage = () => { page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]); y = PAGE_HEIGHT - MARGIN_Y; };
  const checkSpace = (needed) => { if (y - needed < MARGIN_Y + 30) newPage(); };
  page.drawText('NexusPanel | Technical Assessment Report', { x: MARGIN_X, y, size: 16, font: bold, color: rgb(0.1, 0.2, 0.4) });
  y -= 16;
  page.drawText('Academic/Hackathon Prototype — Not an Official DRDO/RAC System', { x: MARGIN_X, y, size: 8, font, color: rgb(0.4, 0.4, 0.4) });
  y -= 14;
  page.drawLine({ start: { x: MARGIN_X, y }, end: { x: PAGE_WIDTH - MARGIN_X, y }, thickness: 1, color: rgb(0.8, 0.85, 0.9) });
  y -= 18;
  checkSpace(90);
  page.drawRectangle({ x: MARGIN_X, y: y - 80, width: CONTENT_WIDTH, height: 80, color: rgb(0.96, 0.97, 0.99), borderColor: rgb(0.85, 0.88, 0.93), borderWidth: 1 });
  let iy = y - 18;
  page.drawText(`Candidate: ${candidateUser?.name || 'Candidate'}`, { x: MARGIN_X + 12, y: iy, size: 11, font: bold, color: rgb(0.1, 0.15, 0.25) });
  page.drawText(`Email: ${candidateUser?.email || 'N/A'}`, { x: MARGIN_X + 280, y: iy, size: 10, font, color: rgb(0.2, 0.25, 0.35) });
  iy -= 16;
  page.drawText(`Discipline: ${interview.discipline || 'N/A'}`, { x: MARGIN_X + 12, y: iy, size: 10, font, color: rgb(0.2, 0.25, 0.35) });
  page.drawText(`Role: ${interview.role || 'N/A'}`, { x: MARGIN_X + 280, y: iy, size: 10, font, color: rgb(0.2, 0.25, 0.35) });
  iy -= 16;
  page.drawText(`Level: ${interview.level || 'Intermediate'} | Mode: ${interview.mode || 'Technical'}`, { x: MARGIN_X + 12, y: iy, size: 10, font, color: rgb(0.2, 0.25, 0.35) });
  page.drawText(`Date: ${new Date(interview.completedAt || interview.startedAt || Date.now()).toLocaleDateString()}`, { x: MARGIN_X + 280, y: iy, size: 10, font, color: rgb(0.2, 0.25, 0.35) });
  iy -= 16;
  page.drawText(`Evaluation Engine: ${interview.engine || 'fallback'} | Status: ${interview.status}`, { x: MARGIN_X + 12, y: iy, size: 9, font, color: rgb(0.4, 0.45, 0.5) });
  y -= 95;
  checkSpace(65);
  const scores = interview.scores || {};
  const overall10 = scores.overall ?? 0;
  const overall100 = Math.round(overall10 * 10);
  page.drawRectangle({ x: MARGIN_X, y: y - 50, width: CONTENT_WIDTH, height: 50, color: rgb(0.92, 0.95, 0.98), borderColor: rgb(0.3, 0.5, 0.7), borderWidth: 1 });
  page.drawText(`OVERALL SIMULATION SCORE: ${overall10} / 10 (${overall100} / 100)`, { x: MARGIN_X + 14, y: y - 22, size: 13, font: bold, color: rgb(0.1, 0.3, 0.6) });
  page.drawText(`Question Relevance Avg: ${scores.questionRelevance ?? 0}/10 | Responses Evaluated: ${interview.responses?.length || 0}/12`, { x: MARGIN_X + 14, y: y - 38, size: 9, font, color: rgb(0.3, 0.35, 0.4) });
  y -= 65;
  checkSpace(40);
  page.drawText('Rubric Weightings: Tech Knowledge 30% | Response Relevance 20% | Depth 15% | Problem Solving 15% | Comm 10% | Pres 10%', { x: MARGIN_X, y, size: 8, font, color: rgb(0.4, 0.45, 0.5) });
  y -= 14;
  const categories = [['Technical Knowledge', scores.technicalKnowledge], ['Response Relevance', scores.relevance], ['Depth', scores.depth], ['Problem Solving', scores.problemSolving], ['Communication', scores.communication], ['Presentation', scores.confidence]];
  page.drawText(categories.map(([l, v]) => `${l}: ${v ?? '—'}/10`).join(' | '), { x: MARGIN_X, y, size: 8, font: bold, color: rgb(0.15, 0.2, 0.3) });
  y -= 25;
  const rec = interview.recommendation || generateRecommendation(scores, interview);
  checkSpace(46);
  page.drawRectangle({
    x: MARGIN_X,
    y: y - 42,
    width: CONTENT_WIDTH,
    height: 42,
    color: rec.recommended ? rgb(0.93, 0.98, 0.95) : rgb(0.99, 0.95, 0.95),
    borderColor: rec.recommended ? rgb(0.1, 0.6, 0.3) : rgb(0.8, 0.3, 0.3),
    borderWidth: 1
  });
  page.drawText(
    rec.recommended ? `RECOMMENDED ROLE: ${rec.role.toUpperCase()}` : 'RECOMMENDATION: NO ROLE RECOMMENDATION AT THIS TIME (SCORE < 6.0/10)',
    { x: MARGIN_X + 12, y: y - 18, size: 10, font: bold, color: rec.recommended ? rgb(0.05, 0.45, 0.2) : rgb(0.7, 0.15, 0.15) }
  );
  page.drawText(
    rec.reason.slice(0, 115),
    { x: MARGIN_X + 12, y: y - 32, size: 8, font, color: rgb(0.25, 0.3, 0.35) }
  );
  y -= 52;
  if (interview.summary) {
    checkSpace(60);
    page.drawText('ASSESSMENT SUMMARY', { x: MARGIN_X, y, size: 11, font: bold, color: rgb(0.1, 0.2, 0.4) });
    y -= 14;
    if (interview.summary.overallSummary) {
      page.drawText(interview.summary.overallSummary.slice(0, 140), { x: MARGIN_X, y, size: 9, font, color: rgb(0.2, 0.2, 0.2) });
      y -= 14;
    }
    if (interview.summary.strengths?.length) {
      page.drawText(`Key Strengths: ${interview.summary.strengths.slice(0, 4).join(', ')}`, { x: MARGIN_X, y, size: 9, font, color: rgb(0.1, 0.4, 0.2) });
      y -= 14;
    }
    if (interview.summary.improvementAreas?.length) {
      page.drawText(`Areas for Improvement: ${interview.summary.improvementAreas.slice(0, 4).join(', ')}`, { x: MARGIN_X, y, size: 9, font, color: rgb(0.6, 0.3, 0.1) });
      y -= 14;
    }
    y -= 10;
  }
  checkSpace(30);
  page.drawText('DETAILED QUESTION & RESPONSE EVALUATION', { x: MARGIN_X, y, size: 11, font: bold, color: rgb(0.1, 0.2, 0.4) });
  y -= 18;
  for (let idx = 0; idx < (interview.questions || []).length; idx++) {
    const q = interview.questions[idx];
    const r = interview.responses?.[idx];
    checkSpace(85);
    page.drawRectangle({ x: MARGIN_X, y: y - 75, width: CONTENT_WIDTH, height: 75, color: rgb(0.98, 0.98, 0.99), borderColor: rgb(0.88, 0.9, 0.94), borderWidth: 1 });
    let qy = y - 16;
    page.drawText(`Q${idx + 1} [${(q.stage || 'Question').toUpperCase()}] - Topic: ${(q.topic || 'General').slice(0, 30)} | Difficulty: ${q.difficulty || 'medium'}`, { x: MARGIN_X + 8, y: qy, size: 9.5, font: bold, color: rgb(0.15, 0.25, 0.45) });
    page.drawText(`Q Rel: ${q.relevanceScore}/10 | Ans Score: ${r?.overallScore ?? '—'}/10`, { x: MARGIN_X + 350, y: qy, size: 9, font: bold, color: rgb(0.2, 0.4, 0.3) });
    qy -= 14;
    const wrappedQ = wrapText(q.question || '', 95).slice(0, 2);
    for (const qline of wrappedQ) {
      page.drawText(qline, { x: MARGIN_X + 8, y: qy, size: 8.5, font, color: rgb(0.1, 0.1, 0.1) });
      qy -= 11;
    }
    if (q.candidateEvidence) {
      page.drawText(`Evidence Anchor: ${q.candidateEvidence.source || 'Resume'} -> ${q.candidateEvidence.value || ''}`, { x: MARGIN_X + 8, y: qy, size: 7.5, font, color: rgb(0.4, 0.45, 0.5) });
      qy -= 11;
    }
    if (r) {
      const isSkipped = r.isSkipped || r.status === 'SKIPPED';
      const respText = isSkipped ? 'Status: [SKIPPED BY CANDIDATE - 0 MARKS]' : (r.answerText ? `Ans: "${r.answerText.slice(0, 110)}${r.answerText.length > 110 ? '...' : ''}"` : 'No answer submitted');
      page.drawText(respText, { x: MARGIN_X + 8, y: qy, size: 8, font: isSkipped ? bold : font, color: isSkipped ? rgb(0.65, 0.1, 0.1) : rgb(0.2, 0.25, 0.35) });
      qy -= 11;
      const scoresText = isSkipped
        ? 'Question Skipped: 0/10 marks allocated across all evaluation criteria'
        : `Know: ${r.technicalKnowledgeScore}/10 | Rel: ${r.relevanceScore}/10 | Depth: ${r.depthScore}/10 | Prob: ${r.reasoningScore}/10 | Comm: ${r.communicationScore}/10${r.finalReviewedScore !== undefined ? ` (Admin Reviewed: ${r.finalReviewedScore}/10)` : ''}`;
      page.drawText(scoresText, { x: MARGIN_X + 8, y: qy, size: 7.5, font, color: rgb(0.3, 0.35, 0.4) });
    }
    y -= 85;
  }
  checkSpace(60);
  page.drawText('PROCTORING & MONITORING AUDIT', { x: MARGIN_X, y, size: 11, font: bold, color: rgb(0.1, 0.2, 0.4) });
  y -= 15;
  const violations = interview.violations || [];
  if (violations.length === 0) {
    page.drawText('No monitoring violations recorded during this simulation session.', { x: MARGIN_X, y, size: 9, font, color: rgb(0.2, 0.5, 0.3) });
    y -= 16;
  } else {
    page.drawText(`Total monitoring events recorded: ${violations.length}`, { x: MARGIN_X, y, size: 9, font: bold, color: rgb(0.6, 0.3, 0.1) });
    y -= 14;
    for (const v of violations.slice(0, 5)) {
      checkSpace(14);
      page.drawText(`• Event: ${v.type} | Severity: ${v.severity} | Time: ${new Date(v.timestamp).toLocaleTimeString()}${v.duration ? ` | Duration: ${v.duration}s` : ''}`, { x: MARGIN_X + 10, y, size: 8, font, color: rgb(0.4, 0.2, 0.2) });
      y -= 12;
    }
    y -= 5;
  }
  checkSpace(55);
  y -= 10;
  page.drawRectangle({ x: MARGIN_X, y: y - 45, width: CONTENT_WIDTH, height: 45, color: rgb(0.98, 0.95, 0.95), borderColor: rgb(0.85, 0.6, 0.6), borderWidth: 1 });
  page.drawText('IMPORTANT DISCLAIMER', { x: MARGIN_X + 10, y: y - 14, size: 8.5, font: bold, color: rgb(0.6, 0.1, 0.1) });
  page.drawText('NexusPanel is an academic/hackathon prototype software system inspired by problem statement PSWB01.', { x: MARGIN_X + 10, y: y - 26, size: 7.5, font, color: rgb(0.3, 0.1, 0.1) });
  page.drawText('It is NOT an official DRDO/RAC system and does NOT make actual recruitment, selection, or rejection decisions.', { x: MARGIN_X + 10, y: y - 36, size: 7.5, font, color: rgb(0.3, 0.1, 0.1) });

  const totalPages = pdf.getPageCount();
  for (let pIdx = 0; pIdx < totalPages; pIdx++) {
    const curPage = pdf.getPage(pIdx);
    curPage.drawLine({ start: { x: MARGIN_X, y: MARGIN_Y + 15 }, end: { x: PAGE_WIDTH - MARGIN_X, y: MARGIN_Y + 15 }, thickness: 0.5, color: rgb(0.85, 0.88, 0.9) });
    curPage.drawText('NexusPanel — PSWB01 Web Based Selector-Applicant Simulation Software Prototype', { x: MARGIN_X, y: MARGIN_Y, size: 7.5, font, color: rgb(0.5, 0.55, 0.6) });
    curPage.drawText(`Page ${pIdx + 1} of ${totalPages}`, { x: PAGE_WIDTH - MARGIN_X - 50, y: MARGIN_Y, size: 7.5, font, color: rgb(0.5, 0.55, 0.6) });
  }

  return pdf.save();
}

app.get('/api/interviews/:id/report', auth, ownInterview, async (req, res, next) => {
  try {
    const i = req.interview;
    const candidateUser = await repo.userById(i.candidateId);
    const pdfBytes = await generatePDFReport(i, candidateUser);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="nexuspanel-assessment-${i._id}.pdf"`);
    res.send(Buffer.from(pdfBytes));
    audit('REPORT_GENERATED', req.auth.sub, i._id);
  } catch (e) { next(e); }
});

app.get('/api/admin/stats', auth, admin, async (req, res, next) => { try { const interviews = await repo.allInterviews(); const users = await repo.allUsers(); const completed = interviews.filter(i => i.status === 'COMPLETED'); const mean = (arr, get) => arr.length ? Number((arr.reduce((s, x) => s + get(x), 0) / arr.length).toFixed(1)) : 0; res.json({ candidates: users.length, interviews: interviews.length, completed: completed.length, averageScore: mean(completed, i => i.scores?.overall || 0), averageQuestionRelevance: mean(interviews.flatMap(i => i.questions || []), q => q.relevanceScore || 0), averageResponseRelevance: mean(interviews.flatMap(i => i.responses || []), r => r.relevanceScore || 0), violations: interviews.reduce((n, i) => n + (i.violations?.length || 0), 0), recentInterviews: interviews.slice(0, 6) }); } catch (e) { next(e); } });
app.get('/api/admin/candidates', auth, admin, async (req, res) => {
  const users = await repo.allUsers();
  const enriched = await Promise.all(users.map(async u => {
    const mcq = await repo.latestMcqAssessmentFor(u._id);
    return {
      ...u,
      mcqScore: mcq?.score ?? null,
      mcqStatus: mcq?.status ?? null,
      mcqEligible: mcq?.isEligible ?? false,
      mcqAssessment: mcq ? {
        _id: mcq._id,
        score: mcq.score,
        maxScore: mcq.maxScore || 10,
        status: mcq.status,
        isEligible: mcq.isEligible,
        eligibilityStatus: mcq.eligibilityStatus,
        correctCount: mcq.correctCount,
        incorrectCount: mcq.incorrectCount,
        unansweredCount: mcq.unansweredCount
      } : null
    };
  }));
  res.json(enriched);
});
app.get('/api/admin/candidates/:id', auth, admin, async (req, res, next) => {
  try {
    const user = await repo.userById(req.params.id);
    if (!user || user.role !== 'candidate') return res.status(404).json({ message: 'Candidate not found.' });
    const { passwordHash, ...safeCandidate } = user.toObject?.() || user;
    const interviews = await repo.interviewsFor(req.params.id);
    const mcq = await repo.latestMcqAssessmentFor(req.params.id);
    res.json({ candidate: safeCandidate, interviews, mcqAssessment: mcq || null });
  } catch (e) { next(e); }
});
app.get('/api/admin/interviews', auth, admin, async (req, res) => res.json(await repo.allInterviews()));
app.get('/api/admin/interviews/:id', auth, admin, async (req, res, next) => {
  try {
    const i = await repo.interviewById(req.params.id);
    if (!i) return res.status(404).json({ message: 'Interview not found.' });
    const interviewData = i.toObject?.() || { ...i };
    if (interviewData.candidateId) {
      interviewData.mcqAssessment = await repo.latestMcqAssessmentFor(interviewData.candidateId);
    }
    res.json(interviewData);
  } catch (e) { next(e); }
});

// --- ROUND 3 EXPERT INTERVIEW ENDPOINTS ---
app.post('/api/expert-interviews/schedule', auth, candidate, async (req, res, next) => {
  try {
    const { scheduledDate, scheduledTime } = req.body;
    if (!scheduledDate || !scheduledTime) {
      return res.status(400).json({ message: 'Both scheduled date and time are required.' });
    }

    // Verify Round 2 completion
    const completedInterviews = await repo.interviewsFor(req.auth.sub);
    const hasCompletedRound2 = completedInterviews.some(i => i.status === 'COMPLETED');
    if (!hasCompletedRound2) {
      return res.status(403).json({
        message: 'You must successfully complete Round 2 (Technical Interview) before scheduling Round 3.'
      });
    }

    const user = await repo.userById(req.auth.sub);
    const discipline = user?.profile?.discipline || user?.discipline || 'General Engineering';

    const interview = await repo.saveExpertInterview({
      candidateId: req.auth.sub,
      candidateName: user?.name || 'Candidate',
      candidateEmail: user?.email || '',
      discipline,
      round: 3,
      scheduledDate: String(scheduledDate).trim(),
      scheduledTime: String(scheduledTime).trim(),
      status: 'pending',
      questions: [],
      violations: []
    });

    res.status(201).json({ success: true, expertInterview: interview });
  } catch (err) {
    next(err);
  }
});

app.get('/api/expert-interviews/my', auth, candidate, async (req, res, next) => {
  try {
    const list = await repo.expertInterviewsFor(req.auth.sub);
    const latest = await repo.latestExpertInterviewFor(req.auth.sub);
    res.json({ expertInterviews: list, latest });
  } catch (err) {
    next(err);
  }
});

app.get('/api/expert-interviews/:id', auth, async (req, res, next) => {
  try {
    const item = await repo.expertInterviewById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Expert interview not found.' });
    if (req.auth.role !== 'admin' && String(item.candidateId) !== String(req.auth.sub)) {
      return res.status(403).json({ message: 'Access denied.' });
    }
    res.json({ expertInterview: item });
  } catch (err) {
    next(err);
  }
});

app.post('/api/expert-interviews/:id/answer', auth, candidate, async (req, res, next) => {
  try {
    const item = await repo.expertInterviewById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Expert interview not found.' });
    if (String(item.candidateId) !== String(req.auth.sub)) {
      return res.status(403).json({ message: 'Access denied.' });
    }
    if (item.status !== 'active') {
      return res.status(400).json({ message: 'Expert interview is not active.' });
    }
    const { answer } = req.body;
    if (!answer || !String(answer).trim()) {
      return res.status(400).json({ message: 'Answer text is required.' });
    }

    item.questions = item.questions || [];
    let lastQ = null;
    if (item.questions.length > 0) {
      lastQ = item.questions[item.questions.length - 1];
      lastQ.answer = String(answer).trim();
      lastQ.answeredAt = new Date();
    }
    item.currentQuestion = null;
    await repo.saveExpertInterviewDoc(item);
    io.to(String(item._id)).emit('answer-received', { answer: String(answer).trim(), question: lastQ });
    io.to(String(item._id)).emit('interview-updated', item);
    res.json({ success: true, expertInterview: item });
  } catch (err) {
    next(err);
  }
});

app.post('/api/expert-interviews/:id/violation', auth, candidate, async (req, res, next) => {
  try {
    const item = await repo.expertInterviewById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Expert interview not found.' });
    item.violations = item.violations || [];
    item.violations.push({
      type: req.body.type || 'MONITORING_EVENT',
      severity: req.body.severity || 'medium',
      timestamp: new Date(),
      metadata: req.body.metadata || {}
    });
    await repo.saveExpertInterviewDoc(item);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

app.get('/api/admin/expert-interviews', auth, admin, async (req, res, next) => {
  try {
    const list = await repo.allExpertInterviews();
    res.json({ expertInterviews: list });
  } catch (err) {
    next(err);
  }
});

app.patch('/api/admin/expert-interviews/:id/status', auth, admin, async (req, res, next) => {
  try {
    const { status, scheduledDate, scheduledTime } = req.body;
    if (!['pending', 'accepted', 'rejected', 'rescheduled', 'active', 'completed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value.' });
    }
    const item = await repo.expertInterviewById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Expert interview not found.' });

    if (status === 'rescheduled') {
      if (scheduledDate) item.scheduledDate = String(scheduledDate).trim();
      if (scheduledTime) item.scheduledTime = String(scheduledTime).trim();
    }
    if (status === 'active' && !item.startTime) {
      item.startTime = new Date();
    }
    if (status === 'completed') {
      item.endTime = new Date();
    }
    item.status = status;
    item.adminId = req.auth.sub;
    await repo.saveExpertInterviewDoc(item);
    io.to(String(item._id)).emit('status-updated', { status, interview: item });
    if (status === 'completed') {
      io.to(String(item._id)).emit('interview-ended', { interview: item });
    }
    res.json({ success: true, expertInterview: item });
  } catch (err) {
    next(err);
  }
});

app.post('/api/admin/expert-interviews/:id/question', auth, admin, async (req, res, next) => {
  try {
    const { question } = req.body;
    if (!question || !String(question).trim()) {
      return res.status(400).json({ message: 'Question text is required.' });
    }
    const item = await repo.expertInterviewById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Expert interview not found.' });
    if (item.status !== 'active') {
      return res.status(400).json({ message: 'Interview must be in active status to send questions.' });
    }

    item.questions = item.questions || [];
    const qObj = {
      question: String(question).trim(),
      answer: '',
      askedAt: new Date()
    };
    item.questions.push(qObj);
    item.currentQuestion = qObj;
    await repo.saveExpertInterviewDoc(item);
    io.to(String(item._id)).emit('question-received', qObj);
    io.to(String(item._id)).emit('interview-updated', item);
    res.json({ success: true, expertInterview: item });
  } catch (err) {
    next(err);
  }
});

// --- ROUND 3 WEBRTC & REALTIME SOCKET.IO SIGNALING ---
io.use((socket, next) => {
  const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.replace(/^Bearer\s+/i, '');
  if (!token) {
    return next(new Error('Authentication required for socket connection.'));
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'local-prototype-secret-change-me');
    socket.user = decoded;
    next();
  } catch (err) {
    return next(new Error('Invalid or expired socket authentication token.'));
  }
});

io.on('connection', (socket) => {
  let currentRoom = null;

  socket.on('join-room', async ({ roomId }) => {
    if (!roomId) return;
    try {
      const item = await repo.expertInterviewById(roomId);
      if (!item) {
        socket.emit('error-message', 'Interview session not found.');
        return;
      }
      const isCandidate = String(item.candidateId) === String(socket.user.sub);
      const isAdmin = socket.user.role === 'admin';
      if (!isCandidate && !isAdmin) {
        socket.emit('error-message', 'Unauthorized to join this interview room.');
        return;
      }

      currentRoom = roomId;
      socket.join(roomId);
      const role = isAdmin ? 'expert' : 'candidate';
      socket.emit('room-joined', { roomId, role, userId: socket.user.sub });

      // Check if peer is already in room
      const roomSockets = await io.in(roomId).fetchSockets();
      const peerSocket = roomSockets.find(s => s.id !== socket.id);
      if (peerSocket) {
        // Tell peer we joined
        socket.to(roomId).emit('participant-joined', { role, userId: socket.user.sub });
        // Tell self peer is ready
        socket.emit('peer-ready', { role: peerSocket.user?.role === 'admin' ? 'expert' : 'candidate' });
      }
    } catch (err) {
      console.error('Socket join-room error:', err);
    }
  });

  // WebRTC Signaling
  socket.on('offer', ({ roomId, offer }) => {
    if (roomId) {
      socket.to(roomId).emit('offer', { offer, senderRole: socket.user.role });
    }
  });

  socket.on('answer', ({ roomId, answer }) => {
    if (roomId) {
      socket.to(roomId).emit('answer', { answer, senderRole: socket.user.role });
    }
  });

  socket.on('ice-candidate', ({ roomId, candidate }) => {
    if (roomId) {
      socket.to(roomId).emit('ice-candidate', { candidate, senderRole: socket.user.role });
    }
  });

  // Live Real-Time Question Delivery
  socket.on('send-question', async ({ roomId, question }) => {
    if (!roomId || !question || socket.user.role !== 'admin') return;
    try {
      const item = await repo.expertInterviewById(roomId);
      if (!item || item.status !== 'active') return;
      item.questions = item.questions || [];
      const qObj = {
        question: String(question).trim(),
        answer: '',
        askedAt: new Date()
      };
      item.questions.push(qObj);
      item.currentQuestion = qObj;
      await repo.saveExpertInterviewDoc(item);
      io.to(roomId).emit('question-received', qObj);
      io.to(roomId).emit('interview-updated', item);
    } catch (err) {
      console.error('send-question socket error:', err);
    }
  });

  // Live Real-Time Answer Delivery
  socket.on('submit-answer', async ({ roomId, answer }) => {
    if (!roomId || !answer) return;
    try {
      const item = await repo.expertInterviewById(roomId);
      if (!item || item.status !== 'active') return;
      if (String(item.candidateId) !== String(socket.user.sub)) return;

      item.questions = item.questions || [];
      let lastQ = null;
      if (item.questions.length > 0) {
        lastQ = item.questions[item.questions.length - 1];
        lastQ.answer = String(answer).trim();
        lastQ.answeredAt = new Date();
      }
      item.currentQuestion = null;
      await repo.saveExpertInterviewDoc(item);
      io.to(roomId).emit('answer-received', { answer: String(answer).trim(), question: lastQ });
      io.to(roomId).emit('interview-updated', item);
    } catch (err) {
      console.error('submit-answer socket error:', err);
    }
  });

  // End Interview
  socket.on('end-interview', async ({ roomId }) => {
    if (!roomId || socket.user.role !== 'admin') return;
    try {
      const item = await repo.expertInterviewById(roomId);
      if (!item) return;
      item.status = 'completed';
      item.endTime = new Date();
      await repo.saveExpertInterviewDoc(item);
      io.to(roomId).emit('interview-ended', { interview: item });
      io.to(roomId).emit('interview-updated', item);
    } catch (err) {
      console.error('end-interview socket error:', err);
    }
  });

  // Disconnect / Leave
  const handleLeave = () => {
    if (currentRoom) {
      const role = socket.user?.role === 'admin' ? 'expert' : 'candidate';
      socket.to(currentRoom).emit('participant-left', { role, userId: socket.user?.sub });
    }
  };

  socket.on('leave-room', () => {
    handleLeave();
    if (currentRoom) {
      socket.leave(currentRoom);
      currentRoom = null;
    }
  });

  socket.on('disconnect', () => {
    handleLeave();
  });
});
// --- ADMIN QUESTION BANK ENDPOINTS ---
app.get('/api/admin/question-bank/dashboard', auth, admin, async (req, res, next) => {
  try {
    const questions = await repo.allQuestions();
    const sets = await repo.allQuestionSets();
    const dashboard = getQuestionBankDashboard(questions, sets);
    res.json(dashboard);
  } catch (e) { next(e); }
});
app.get('/api/admin/question-bank/sets', auth, admin, async (req, res, next) => {
  try {
    const sets = await repo.allQuestionSets();
    res.json(sets);
  } catch (e) { next(e); }
});
// Maps a candidate's profile branch to the question-bank subject code. Candidates only ever see their own branch.
const QB_CODE_BY_DISCIPLINE = { 'Computer Science': 'CS', 'AI/ML': 'CS', 'Data Science': 'CS', 'Electronics': 'ECE', 'Electrical': 'EE', 'Mechanical': 'ME', 'Aerospace': 'AE', 'Chemical': 'CH', 'Civil': 'CE', 'Materials & Metallurgical': 'MT', 'Physics': 'PH', 'Mathematics / Operations Research': 'MA' };
async function candidateQbAccess(userId) {
  const user = await repo.userById(userId);
  const profile = user?.profile?.toObject?.() || user?.profile || {};
  const discipline = profile.discipline ? normalizeDiscipline(profile.discipline) : null;
  const code = discipline ? QB_CODE_BY_DISCIPLINE[discipline] : null;
  return code ? { allowed: true, code, discipline } : { allowed: false, code: null, discipline: null };
}
app.get('/api/question-bank/me', auth, candidate, async (req, res, next) => {
  try { res.json(await candidateQbAccess(req.auth.sub)); } catch (e) { next(e); }
});
// Candidates may browse questions but only see the question itself, never model answers or marking notes.
const CANDIDATE_QUESTION_FIELDS = ['_id', 'questionId', 'questionText', 'branch', 'subject', 'domain', 'subDomain', 'topic', 'difficulty', 'questionType', 'setId', 'setName', 'marks', 'timeLimit', 'tags'];
function candidateSafeQuestion(q) {
  const src = q?.toObject?.() || q || {};
  const out = {};
  for (const k of CANDIDATE_QUESTION_FIELDS) if (src[k] !== undefined) out[k] = src[k];
  return out;
}
const qbList = async (req, res, next) => {
  try {
    if (req.auth.role !== 'admin') {
      const access = await candidateQbAccess(req.auth.sub);
      if (!access.allowed) return res.status(403).json({ message: 'Fill in your branch on the Profile page to open the question bank.' });
      // Candidates are locked to their own branch whatever the request says.
      Object.defineProperty(req, 'query', { value: { ...req.query, subject: access.code }, writable: true, configurable: true });
    }
    let questions = await repo.allQuestions();

    if (req.query.subject) {
      const sub = req.query.subject.toLowerCase().trim();
      questions = questions.filter(item => {
        const itemSub = (item.branch || item.subject || '').toLowerCase();
        const prefix = (item.questionId || '').split('-')[0].toLowerCase();
        return prefix === sub || itemSub.includes(sub) ||
          (sub === 'cs' && itemSub.includes('computer')) ||
          (sub === 'ece' && itemSub.includes('electronics')) ||
          (sub === 'ee' && itemSub.includes('electrical')) ||
          (sub === 'me' && itemSub.includes('mechanical')) ||
          (sub === 'ae' && itemSub.includes('aerospace')) ||
          (sub === 'ch' && itemSub.includes('chemical')) ||
          (sub === 'ce' && itemSub.includes('civil')) ||
          (sub === 'mt' && (itemSub.includes('materials') || itemSub.includes('metallurgy'))) ||
          (sub === 'ph' && itemSub.includes('physics')) ||
          (sub === 'ma' && itemSub.includes('math'));
      });
    }

    if (req.query.set || req.query.setId) {
      const setVal = (req.query.set || req.query.setId).toLowerCase().trim();
      questions = questions.filter(item =>
        (item.setId && item.setId.toLowerCase() === setVal) ||
        (item.questionId && item.questionId.toLowerCase().startsWith(setVal))
      );
    }

    if (req.query.domain) {
      const dom = req.query.domain.toLowerCase().trim();
      questions = questions.filter(item => item.domain && item.domain.toLowerCase() === dom);
    }

    if (req.query.subdomain || req.query.subDomain) {
      const subDom = (req.query.subdomain || req.query.subDomain).toLowerCase().trim();
      questions = questions.filter(item =>
        (item.subDomain && item.subDomain.toLowerCase() === subDom) ||
        (item.topic && item.topic.toLowerCase() === subDom)
      );
    }

    if (req.query.difficulty) {
      const diff = req.query.difficulty.toLowerCase().trim();
      questions = questions.filter(item => item.difficulty && item.difficulty.toLowerCase() === diff);
    }

    if (req.query.type || req.query.questionType) {
      const typeVal = (req.query.type || req.query.questionType).toLowerCase().trim();
      questions = questions.filter(item => item.questionType && item.questionType.toLowerCase() === typeVal);
    }

    if (req.query.status) {
      const statusVal = req.query.status.toLowerCase().trim();
      questions = questions.filter(item => item.status && item.status.toLowerCase() === statusVal);
    }

    if (req.query.search) {
      const q = req.query.search.toLowerCase().trim();
      questions = questions.filter(item =>
        (item.questionId && item.questionId.toLowerCase().includes(q)) ||
        (item.questionText && item.questionText.toLowerCase().includes(q)) ||
        (item.domain && item.domain.toLowerCase().includes(q)) ||
        (item.subDomain && item.subDomain.toLowerCase().includes(q)) ||
        (item.topic && item.topic.toLowerCase().includes(q)) ||
        (Array.isArray(item.tags) && item.tags.some(t => String(t).toLowerCase().includes(q))) ||
        (Array.isArray(item.expectedConcepts) && item.expectedConcepts.some(c => String(c).toLowerCase().includes(q))) ||
        (Array.isArray(item.expectedSkills) && item.expectedSkills.some(s => String(s).toLowerCase().includes(q)))
      );
    }

    const availableSets = Array.from(new Set(questions.map(q => q.setId || q.questionId.split('-').slice(0, 2).join('-')).filter(Boolean))).sort();
    const availableDomains = Array.from(new Set(questions.map(q => q.domain).filter(Boolean))).sort();
    const availableSubDomains = Array.from(new Set(questions.map(q => q.subDomain || q.topic).filter(Boolean))).sort();
    const availableDifficulties = Array.from(new Set(questions.map(q => q.difficulty).filter(Boolean))).sort();
    const availableTypes = Array.from(new Set(questions.map(q => q.questionType).filter(Boolean))).sort();

    const page = parseInt(req.query.page || '1', 10);
    const limit = parseInt(req.query.limit || '20', 10);
    const total = questions.length;
    const paginated = questions.slice((page - 1) * limit, page * limit);

    res.json({
      questions: req.auth.role === 'admin' ? paginated : paginated.map(candidateSafeQuestion),
      total,
      page,
      limit,
      pages: Math.ceil(total / limit) || 1,
      filterOptions: {
        sets: availableSets,
        domains: availableDomains,
        subDomains: availableSubDomains,
        difficulties: availableDifficulties,
        types: availableTypes
      }
    });
  } catch (e) { next(e); }
};
app.get('/api/admin/question-bank/questions', auth, admin, qbList);
app.get('/api/question-bank/questions', auth, candidate, qbList);
app.post('/api/admin/question-bank/questions', auth, admin, [
  body('questionText').trim().isLength({ min: 10 }),
  body('subject').trim().notEmpty(),
  body('branch').trim().notEmpty(),
  body('domain').trim().notEmpty(),
  body('topic').trim().notEmpty(),
  body('difficulty').isIn(['Easy', 'Medium', 'Hard']),
  body('sourceType').optional().isIn(['OFFICIAL_RAC_DOCUMENT', 'OFFICIAL_DRDO_DOCUMENT', 'PUBLICLY_REPORTED_INTERVIEW', 'PUBLIC_INTERVIEW_PREPARATION', 'NEXUSPANEL_CURATED', 'ADMIN_CREATED', 'ADMIN_UPLOADED'])
], validate, async (req, res, next) => {
  try {
    const id = `Q-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const questionData = {
      questionId: req.body.questionId || id,
      questionText: req.body.questionText,
      subject: req.body.subject,
      branch: req.body.branch,
      domain: req.body.domain,
      subDomain: req.body.subDomain || '',
      topic: req.body.topic,
      difficulty: req.body.difficulty,
      interviewStage: req.body.interviewStage || 'Core Technical',
      questionType: req.body.questionType || 'technical',
      expectedSkills: Array.isArray(req.body.expectedSkills) ? req.body.expectedSkills : (req.body.expectedSkills || '').split(',').map(s => s.trim()).filter(Boolean),
      expectedConcepts: Array.isArray(req.body.expectedConcepts) ? req.body.expectedConcepts : (req.body.expectedConcepts || '').split(',').map(s => s.trim()).filter(Boolean),
      modelAnswer: req.body.modelAnswer || '',
      timeLimit: Number(req.body.timeLimit) || 240,
      marks: Number(req.body.marks) || 10,
      drdoRelevance: req.body.drdoRelevance || { cluster: 'DRDO Technology Areas', applicationArea: 'Defence Systems' },
      sourceType: req.body.sourceType || 'ADMIN_CREATED',
      sourceTitle: req.body.sourceTitle || 'Admin Created Question',
      sourceUrl: req.body.sourceUrl || '',
      createdBy: req.auth.name || 'Admin',
      createdAt: new Date(),
      status: req.body.status || 'APPROVED',
      usageCount: 0,
      averageScore: 0
    };
    const saved = await repo.saveQuestion(questionData);
    audit('QUESTION_CREATED', req.auth.sub, saved.questionId);
    res.status(201).json(saved);
  } catch (e) { next(e); }
});
app.put('/api/admin/question-bank/questions/:id', auth, admin, async (req, res, next) => {
  try {
    const updated = await repo.updateQuestion(req.params.id, req.body);
    if (!updated) return res.status(404).json({ message: 'Question not found.' });
    audit('QUESTION_UPDATED', req.auth.sub, req.params.id);
    res.json(updated);
  } catch (e) { next(e); }
});
app.delete('/api/admin/question-bank/questions/:id', auth, admin, async (req, res, next) => {
  try {
    const ok = await repo.deleteQuestion(req.params.id);
    if (!ok) return res.status(404).json({ message: 'Question not found.' });
    audit('QUESTION_DELETED', req.auth.sub, req.params.id);
    res.json({ message: 'Question deleted successfully.' });
  } catch (e) { next(e); }
});
app.post('/api/admin/question-bank/questions/:id/status', auth, admin, [
  body('status').isIn(['APPROVED', 'PENDING', 'REJECTED', 'ARCHIVED'])
], validate, async (req, res, next) => {
  try {
    const updated = await repo.updateQuestion(req.params.id, { status: req.body.status });
    if (!updated) return res.status(404).json({ message: 'Question not found.' });
    audit('QUESTION_STATUS_UPDATED', req.auth.sub, req.params.id);
    res.json(updated);
  } catch (e) { next(e); }
});
app.post('/api/admin/question-bank/questions/:id/duplicate', auth, admin, async (req, res, next) => {
  try {
    const original = await repo.questionById(req.params.id);
    if (!original) return res.status(404).json({ message: 'Question not found.' });
    const copy = {
      ...(original.toObject ? original.toObject() : original),
      _id: undefined,
      questionId: `Q-COPY-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      questionText: `${original.questionText} (Copy)`,
      createdBy: req.auth.name || 'Admin',
      createdAt: new Date(),
      usageCount: 0,
      averageScore: 0
    };
    const saved = await repo.saveQuestion(copy);
    audit('QUESTION_DUPLICATED', req.auth.sub, saved.questionId);
    res.status(201).json(saved);
  } catch (e) { next(e); }
});
app.post('/api/admin/question-bank/import', auth, admin, async (req, res, next) => {
  try {
    const { questions: incoming, mode } = req.body;
    if (!Array.isArray(incoming) || incoming.length === 0) return res.status(400).json({ message: 'Provide an array of questions to import.' });
    const existing = await repo.allQuestions();
    const existingTexts = new Set(existing.map(q => q.questionText.toLowerCase().trim()));
    const existingIds = new Set(existing.map(q => q.questionId));
    const validated = [];
    let duplicateCount = 0;
    let invalidCount = 0;
    for (let i = 0; i < incoming.length; i++) {
      const q = incoming[i];
      const text = (q.questionText || q.question || '').trim();
      if (!text || text.length < 5) { invalidCount++; continue; }
      const isDuplicate = existingTexts.has(text.toLowerCase()) || (q.questionId && existingIds.has(q.questionId));
      if (isDuplicate) duplicateCount++;
      validated.push({
        questionId: q.questionId || `Q-IMP-${Date.now()}-${i}`,
        questionText: text,
        subject: q.subject || 'Computer Science',
        branch: q.branch || q.subject || 'Computer Science',
        domain: q.domain || 'Core Technical',
        subDomain: q.subDomain || '',
        topic: q.topic || 'General',
        difficulty: ['Easy', 'Medium', 'Hard'].includes(q.difficulty) ? q.difficulty : 'Medium',
        interviewStage: q.interviewStage || 'Core Technical',
        questionType: q.questionType || 'technical',
        expectedSkills: Array.isArray(q.expectedSkills) ? q.expectedSkills : String(q.expectedSkills || '').split(',').map(s=>s.trim()).filter(Boolean),
        expectedConcepts: Array.isArray(q.expectedConcepts) ? q.expectedConcepts : String(q.expectedConcepts || '').split(',').map(s=>s.trim()).filter(Boolean),
        drdoRelevance: q.drdoRelevance || { cluster: 'DRDO Technology Areas', applicationArea: 'Defence Systems' },
        sourceType: ['OFFICIAL_RAC_DOCUMENT', 'OFFICIAL_DRDO_DOCUMENT', 'PUBLICLY_REPORTED_INTERVIEW', 'PUBLIC_INTERVIEW_PREPARATION', 'NEXUSPANEL_CURATED', 'ADMIN_CREATED', 'ADMIN_UPLOADED'].includes(q.sourceType) ? q.sourceType : 'ADMIN_UPLOADED',
        sourceTitle: q.sourceTitle || 'Bulk Admin Import',
        sourceUrl: q.sourceUrl || '',
        createdBy: req.auth.name || 'Admin',
        createdAt: new Date(),
        status: q.status || 'APPROVED',
        isDuplicate
      });
    }
    if (mode === 'validate') return res.json({ totalSubmitted: incoming.length, validCount: validated.length, duplicateCount, invalidCount, preview: validated.slice(0, 10) });
    const toInsert = validated.filter(q => !q.isDuplicate);
    await repo.bulkSaveQuestions(toInsert);
    audit('QUESTIONS_IMPORTED', req.auth.sub, `${toInsert.length} questions`);
    res.status(200).json({ message: `Successfully imported ${toInsert.length} questions.`, importedCount: toInsert.length, skippedDuplicates: duplicateCount, invalidCount });
  } catch (e) { next(e); }
});
app.get('/api/admin/question-bank/export', auth, admin, async (req, res, next) => {
  try {
    const questions = await repo.allQuestions();
    const format = req.query.format || 'json';
    if (format === 'csv') {
      const headers = ['questionId','questionText','subject','branch','domain','subDomain','topic','difficulty','interviewStage','questionType','sourceType','sourceTitle','status'];
      const rows = questions.map(q => headers.map(h => `"${String(q[h] || '').replace(/"/g, '""')}"`).join(','));
      const csv = [headers.join(','), ...rows].join('\n');
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="nexuspanel-question-bank.csv"');
      return res.send(csv);
    }
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename="nexuspanel-question-bank.json"');
    res.json(questions);
  } catch (e) { next(e); }
});

app.use((err, req, res, next) => {
  console.error(err);
  if (err.name === 'MongooseError' || err.name === 'MongoServerSelectionError' || err.name === 'MongoNetworkError' || err.message?.includes('buffering timed out')) {
    return res.status(503).json({ message: 'Database service is temporarily unavailable. The system has switched to safe backup mode.' });
  }
  const status = Number.isInteger(err.statusCode) ? err.statusCode : 500;
  const message = err.publicMessage || (status < 500 ? err.message : 'The request could not be completed. Please retry.');
  res.status(status).json({ message });
});
async function seed() {
  const existingQuestions = await repo.allQuestions();
  if (!existingQuestions.length) {
    console.log('Seeding 2,000 RAC / DRDO-aligned questions across 5 subjects...');
    const { questions: generatedQs, sets: generatedSets } = buildCompleteQuestionBank();
    await repo.bulkSaveQuestions(generatedQs);
    await repo.bulkSaveQuestionSets(generatedSets);
    console.log(`Successfully seeded ${generatedQs.length} questions and ${generatedSets.length} question sets!`);
  }

  const candidateSeeds = [
    ['candidate@nexuspanel.edu.in','Candidate Applicant','Computer Science',2,['Java','Spring Boot','MongoDB','REST API','Machine Learning']],
    ['student@pswb01.local','Rahul Sharma','Computer Science',2,['Java','Spring Boot','MongoDB','REST API','Machine Learning']],
    ['ananya@pswb01.local','Ananya Iyer','AI/ML',1,['Python','Machine Learning','Data Analysis']],
    ['arjun@pswb01.local','Arjun Mehta','Electronics',3,['Embedded Systems','Signal Processing','C++']],
    ['meera@pswb01.local','Meera Nair','Mechanical',4,['CAD','Thermal Systems','Design Analysis']],
    ['vivaan@pswb01.local','Vivaan Rao','Aerospace',2,['Aerospace','Flight Dynamics','MATLAB']]
  ];
  for (const legacyEmail of ['admin@nexuspanel.gov.in', 'admin@pswb01.local']) {
    const legacyUser = await repo.findUser(legacyEmail);
    if (legacyUser) {
      if (isDb) { await User.deleteOne({ email: legacyEmail }); }
      else { memory.users = memory.users.filter(u => u.email !== legacyEmail); await repo.save(); }
    }
  }
  const adminSeedPassword = process.env.ADMIN_SEED_PASSWORD || crypto.randomBytes(24).toString('base64url');
  if (!await repo.findUser('nexuspanel@gmail.com')) {
    await repo.saveUser({ _id: crypto.randomUUID(), name: 'NexusPanel Administrator', email: 'nexuspanel@gmail.com', passwordHash: await bcrypt.hash(adminSeedPassword, 12), role: 'admin', profile: {} });
    if (!process.env.ADMIN_SEED_PASSWORD) console.log(`Admin seed account created with auto-generated password. Set ADMIN_SEED_PASSWORD env var to control this.`);
  }
  const candidateSeedPassword = process.env.CANDIDATE_SEED_PASSWORD || 'Candidate@Seed2024';
  for (const [email, name, discipline, experienceYears, expertise] of candidateSeeds) if (!await repo.findUser(email)) await repo.saveUser({ _id: crypto.randomUUID(), name, email, passwordHash: await bcrypt.hash(candidateSeedPassword, 12), role: 'candidate', profile: { discipline, experienceYears, expertise } });
  const allInterviews = await repo.allInterviews();
  if (!allInterviews.some(item => item.demoRecord)) {
    const candidate = await repo.findUser('student@pswb01.local');
    const questions = [
      { questionNumber: 1, question: 'Introduce yourself and describe the technical project that best represents your interests.', stage: 'Introduction', difficulty: 'easy', category: 'introduction', topic: 'technical background', expectedSkills: ['Computer Science'], relevanceScore: 7, relevanceReason: 'Establishes the candidate’s stated technical background before technical assessment.', difficultyReason: 'Opening context question with low subject-knowledge weighting.' },
      { questionNumber: 2, question: 'Your resume lists MongoDB. Explain how an index changes query execution and one trade-off it introduces.', stage: 'Intermediate technical', difficulty: 'medium', category: 'technical', topic: 'MongoDB indexing', expectedSkills: ['MongoDB', 'Indexing'], relevanceScore: 10, relevanceReason: 'MongoDB is listed in the candidate’s seeded expertise and this tests an applicable database concept.', difficultyReason: 'Builds from the stated database experience to a practical design trade-off.' },
      { questionNumber: 3, question: 'A Spring Boot API develops latency spikes after traffic increases. How would you isolate and address the cause?', stage: 'Problem solving', difficulty: 'hard', category: 'problem-solving', topic: 'service latency', expectedSkills: ['Spring Boot', 'REST API'], relevanceScore: 9, relevanceReason: 'Connects the candidate’s Spring Boot and REST API expertise to an operational scenario.', difficultyReason: 'Scenario requires measurement, diagnosis and prioritization.' }
    ];
    const answers = [
      'I am a computer science graduate interested in backend systems. My project used Java and Spring Boot to build a small service, and I focused on clear API boundaries and reliable data access.',
      'An index keeps an ordered structure for selected fields so MongoDB can locate matching records without scanning every document. It can reduce read latency, but it consumes storage and adds work to writes. I would review query patterns and explain plans before choosing compound index order.',
      'I would compare latency percentiles and error rates, check whether the change correlates with traffic or a release, and inspect traces across the API and database. I would look at connection pools, slow queries, CPU and queueing, then test a measured fix such as query/index changes or capacity limits. I would verify the result against the same workload and keep rollback available.'
    ];
    const evaluations = [
      { relevanceScore: 8, technicalKnowledgeScore: 7, depthScore: 6, reasoningScore: 6, communicationScore: 8, confidenceScore: 7, overallScore: 7.0, feedback: 'Clear background summary with relevant project context; further implementation detail would strengthen the evidence.', strengths: ['Clear technical introduction'], improvements: ['Add a measurable project outcome'], missingConcepts: [], evaluationEngine: 'fallback' },
      { relevanceScore: 9, technicalKnowledgeScore: 9, depthScore: 8, reasoningScore: 8, communicationScore: 8, confidenceScore: 7, overallScore: 8.4, feedback: 'Correctly relates indexes to read paths, write overhead and query-plan inspection. The trade-off is explicit and relevant.', strengths: ['Explains read/write trade-offs', 'Uses a validation method'], improvements: ['A concrete query example could add precision'], missingConcepts: [], evaluationEngine: 'fallback' },
      { relevanceScore: 9, technicalKnowledgeScore: 8, depthScore: 8, reasoningScore: 9, communicationScore: 8, confidenceScore: 8, overallScore: 8.4, feedback: 'Presents a measured diagnostic sequence, considers the database and application, and includes verification and rollback.', strengths: ['Structured diagnostic approach', 'Considers verification and rollback'], improvements: ['State the first metric you would inspect'], missingConcepts: [], evaluationEngine: 'fallback' }
    ];
    await repo.saveInterview({ candidateId: candidate._id, round: 2, mcqScore: 8.0, role: 'Technical Engineer', discipline: 'Computer Science', level: 'Intermediate', mode: 'Technical', status: 'COMPLETED', demoRecord: true, startedAt: new Date(Date.now() - 86400000), completedAt: new Date(Date.now() - 85800000), questions, responses: evaluations.map((entry,index)=>({ questionId:index+1, answerText:answers[index], answerMode:'text', responseTime:74+index*19, ...entry, createdAt:new Date(Date.now()-86000000+index*120000) })), violations:[{type:'TAB_SWITCH',severity:'low',timestamp:new Date(Date.now()-85900000),duration:2,metadata:{}}], scores:{technicalKnowledge:8.0,relevance:8.7,depth:7.3,problemSolving:7.7,communication:8.0,confidence:7.3,overall:7.8,questionRelevance:8.7}, summary:{technicalSummary:'Demonstrated practical understanding of database indexing and service diagnostics in the recorded sample responses.',communicationSummary:'Responses were organized and generally direct.',strengths:['Explicit technical trade-offs','Structured troubleshooting'],improvementAreas:['Add measurable outcomes and concrete examples'],overallSummary:'Seeded demonstration assessment for UI and traceability review; not a live candidate evaluation.'}, engine:'fallback' });
  }

  // Seed demo MCQ assessment for student@pswb01.local (Qualified: 8.0/10)
  const studentUser = await repo.findUser('student@pswb01.local');
  if (studentUser && !(await repo.latestMcqAssessmentFor(studentUser._id))) {
    const csQuestions = getMcqQuestionsForCandidate('Computer Science', 10);
    const answers = {};
    csQuestions.forEach((q, idx) => {
      answers[q.questionId] = idx < 8 ? q.correctAnswer : (q.correctAnswer === 'A' ? 'B' : 'A');
    });
    const evalRes = evaluateMcqAnswers(csQuestions, answers);
    await repo.saveMcqAssessment({
      candidateId: studentUser._id,
      round: 1,
      type: 'MCQ_SCREENING',
      discipline: 'Computer Science',
      status: 'COMPLETED',
      questions: csQuestions,
      answers,
      score: evalRes.score,
      maxScore: 10,
      qualifyingScore: 5.0,
      isEligible: true,
      eligibilityStatus: 'QUALIFIED',
      correctCount: evalRes.correctCount,
      incorrectCount: evalRes.incorrectCount,
      unansweredCount: evalRes.unansweredCount,
      results: evalRes.breakdown,
      startedAt: new Date(Date.now() - 90000000),
      submittedAt: new Date(Date.now() - 89000000)
    });
  }

  // Seed demo MCQ assessment for meera@pswb01.local (Not Qualified: 4.0/10)
  const meeraUser = await repo.findUser('meera@pswb01.local');
  if (meeraUser && !(await repo.latestMcqAssessmentFor(meeraUser._id))) {
    const meQuestions = getMcqQuestionsForCandidate('Mechanical', 10);
    const answers = {};
    meQuestions.forEach((q, idx) => {
      answers[q.questionId] = idx < 4 ? q.correctAnswer : (q.correctAnswer === 'A' ? 'B' : 'A');
    });
    const evalRes = evaluateMcqAnswers(meQuestions, answers);
    await repo.saveMcqAssessment({
      candidateId: meeraUser._id,
      round: 1,
      type: 'MCQ_SCREENING',
      discipline: 'Mechanical',
      status: 'COMPLETED',
      questions: meQuestions,
      answers,
      score: evalRes.score,
      maxScore: 10,
      qualifyingScore: 5.0,
      isEligible: false,
      eligibilityStatus: 'NOT_QUALIFIED',
      correctCount: evalRes.correctCount,
      incorrectCount: evalRes.incorrectCount,
      unansweredCount: evalRes.unansweredCount,
      results: evalRes.breakdown,
      startedAt: new Date(Date.now() - 70000000),
      submittedAt: new Date(Date.now() - 69000000)
    });
  }
}
if (process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('server/src/index.js')) {
  if (isDb) {
    try { await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 3000 }); }
    catch (error) { console.error('MongoDB unavailable; continuing with the local JSON demo store:', error.message); isDb = false; await mongoose.disconnect().catch(() => {}); }
  }
  await seed();
  httpServer.listen(port, () => console.log(`NexusPanel API & WebRTC Socket.IO listening on ${port} (${isDb ? 'MongoDB' : 'local JSON demo store'})`));
}

export { fallbackEvaluate, evaluate, chooseQuestion, aggregate, generateRecommendation, app, httpServer, io, repo, validateDateOfBirth, getInterviewActionTimestamp };
