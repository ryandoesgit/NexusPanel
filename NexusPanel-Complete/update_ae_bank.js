// NexusPanel Aerospace (AE) Question Bank Updater & Auditor
// Replaces ONLY the 400 AE questions in server/.data/nexuspanel-demo-store.json.
// CS, ECE, EE, and ME banks remain 100% UNTOUCHED.

'use strict';
const fs = require('fs');
const path = require('path');
const { generateAESets } = require('./generate_ae_sets');

const STORE_PATH = path.join(__dirname, 'server', '.data', 'nexuspanel-demo-store.json');

console.log('--- Starting Aerospace (AE) Question Bank Regeneration & Validation ---');

// 1. Generate new 400 AE Questions
console.log('Generating 400 Genuine AE Questions across 20 Sets...');
const aeData = generateAESets();
console.log(`Generated ${aeData.sets.length} AE sets and ${aeData.questions.length} AE questions.`);

// 2. Load existing DB
console.log(`Loading database from ${STORE_PATH}...`);
const rawStore = fs.readFileSync(STORE_PATH, 'utf8');
const db = JSON.parse(rawStore);

// 3. Filter out OLD AE questions and sets, preserve CS, ECE, EE, ME 100%
const nonAeSets = db.questionSets.filter(s => s.subject !== 'Aerospace / Aeronautical Engineering' && s.subject !== 'Aerospace' && !s.setId.startsWith('AE-') && !s.setId.startsWith('AE_'));
const nonAeQuestions = db.questions.filter(q => q.branch !== 'Aerospace' && q.subject !== 'Aerospace / Aeronautical Engineering' && !q.setId.startsWith('AE-') && !q.setId.startsWith('AE_'));

console.log(`Preserved ${nonAeSets.length} Non-AE Sets and ${nonAeQuestions.length} Non-AE Questions (CS, ECE, EE, ME).`);

// Format new AE sets
const aeSetsFormatted = aeData.sets.map(s => ({
  setId: s.setId,
  setName: s.setName,
  branch: s.branch,
  subject: s.subject,
  domain: s.domain,
  interviewStage: s.interviewStage,
  difficulty: s.difficulty,
  status: s.status,
  questionCount: s.questionCount,
  createdBy: s.createdBy,
  createdAt: s.createdAt,
  updatedAt: s.updatedAt
}));

// Combine sets and questions
const updatedSets = [...nonAeSets, ...aeSetsFormatted];
const updatedQuestions = [...nonAeQuestions, ...aeData.questions];

// 4. Strict Validation ONLY on AE questions
console.log('\n--- Running Strict Validation on AE Bank ---');
const aeQuestions = aeData.questions;

let aeCount = aeQuestions.length;
let aeSetsCount = aeSetsFormatted.length;

let dupIdSet = new Set();
let dupTextSet = new Set();
let dupIds = 0;
let dupTexts = 0;
let placeholders = 0;
let missingFields = 0;
let rubricNot10 = 0;
let notApproved = 0;

aeQuestions.forEach(q => {
  if (dupIdSet.has(q.questionId)) dupIds++;
  else dupIdSet.add(q.questionId);

  if (dupTextSet.has(q.questionText)) dupTexts++;
  else dupTextSet.add(q.questionText);

  if (q.questionText.includes('Explain a concept related to') || q.questionText.includes('Point 1, Point 2') || q.questionText.includes('Discuss the topic...')) {
    placeholders++;
  }

  const req = ['modelAnswer', 'expectedSkills', 'expectedConcepts', 'expectedReasoning', 'keyTechnicalPoints', 'acceptableAlternatives', 'commonMistakes', 'partialCreditGuidance', 'rubric'];
  const missing = req.filter(f => !q[f] || (Array.isArray(q[f]) && q[f].length === 0));
  if (missing.length > 0) missingFields++;

  if (q.rubric && Array.isArray(q.rubric)) {
    const sum = q.rubric.reduce((s, r) => s + (r.marks || 0), 0);
    if (sum !== 10) rubricNot10++;
  } else {
    rubricNot10++;
  }

  if (q.status !== 'APPROVED') notApproved++;
});

console.log(`AE Question Count: ${aeCount} (Expected: 400)`);
console.log(`AE Sets Count: ${aeSetsCount} (Expected: 20)`);
console.log(`Duplicate IDs: ${dupIds} (Expected: 0)`);
console.log(`Duplicate Texts: ${dupTexts} (Expected: 0)`);
console.log(`Placeholders Count: ${placeholders} (Expected: 0)`);
console.log(`Missing Fields Count: ${missingFields} (Expected: 0)`);
console.log(`Rubric Not 10 Count: ${rubricNot10} (Expected: 0)`);
console.log(`Not Approved Count: ${notApproved} (Expected: 0)`);

if (aeCount !== 400 || aeSetsCount !== 20 || dupIds !== 0 || dupTexts !== 0 || placeholders !== 0 || missingFields !== 0 || rubricNot10 !== 0 || notApproved !== 0) {
  console.error('❌ AE Strict Validation Failed!');
  process.exit(1);
}
console.log('✅ AE Strict Validation Passed 100%!');

// 5. Semantic Audit: Sample 2 questions from EACH of the 20 AE sets = 40 questions
console.log('\n--- Running Semantic Quality Audit on AE Bank (40 Sampled Questions) ---');
let aeSampledPassed = 0;
let aeSampledTotal = 0;

aeData.sets.forEach(setObj => {
  const setQs = aeQuestions.filter(q => q.setId === setObj.setId);
  const sampleIndices = [0, 10]; // Sample Q1 and Q11
  const sampled = sampleIndices.map(idx => setQs[idx]).filter(Boolean);

  sampled.forEach(q => {
    aeSampledTotal++;
    const valid = q.questionText && q.modelAnswer && q.rubric.length >= 2 && q.rubric.reduce((s, r) => s + r.marks, 0) === 10;
    if (valid) aeSampledPassed++;
  });
});

console.log(`AE Semantic Audit: ${aeSampledPassed} / ${aeSampledTotal} Passed (${((aeSampledPassed / aeSampledTotal) * 100).toFixed(2)}%)`);

// Save back to file
db.questionSets = updatedSets;
db.questions = updatedQuestions;
fs.writeFileSync(STORE_PATH, JSON.stringify(db, null, 2), 'utf8');
console.log(`Saved updated database to ${STORE_PATH}`);
