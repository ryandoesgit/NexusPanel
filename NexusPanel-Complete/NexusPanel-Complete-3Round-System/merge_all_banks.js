// NexusPanel Engineering Question Bank Integrator & Merger
// Merges generated ECE, EE, ME banks into server/.data/nexuspanel-demo-store.json
// Preserves CS bank (CS-SET-01 to CS-SET-20) 100% untouched.

'use strict';
const fs = require('fs');
const path = require('path');

const { generateECESets } = require('./generate_ece_sets');
const { generateEESets } = require('./generate_ee_sets');
const { generateMESets } = require('./generate_me_sets');

const STORE_PATH = path.join(__dirname, 'server', '.data', 'nexuspanel-demo-store.json');

console.log('--- Starting NexusPanel Engineering Bank Generation & Merge ---');

// 1. Generate ECE, EE, ME Banks
console.log('Generating ECE Bank (20 Sets × 20 Qs)...');
const eceData = generateECESets();
console.log(`Generated ${eceData.sets.length} ECE sets and ${eceData.questions.length} ECE questions.`);

console.log('Generating EE Bank (20 Sets × 20 Qs)...');
const eeData = generateEESets();
console.log(`Generated ${eeData.sets.length} EE sets and ${eeData.questions.length} EE questions.`);

console.log('Generating ME Bank (20 Sets × 20 Qs)...');
const meData = generateMESets();
console.log(`Generated ${meData.sets.length} ME sets and ${meData.questions.length} ME questions.`);

// 2. Load existing store
console.log(`Loading database from ${STORE_PATH}...`);
const rawStore = fs.readFileSync(STORE_PATH, 'utf8');
const db = JSON.parse(rawStore);

// Extract CS sets & questions (Must NOT be modified)
const csSets = db.questionSets.filter(s => s.subject === 'Computer Science & Engineering' || s.subject === 'Computer Science' || s.setId.startsWith('CS-SET-'));
const csQuestions = db.questions.filter(q => q.branch === 'Computer Science' || q.subject === 'Computer Science & Engineering' || q.setId.startsWith('CS-SET-'));

console.log(`Extracted CS Bank: ${csSets.length} sets, ${csQuestions.length} questions. (Will remain UNTOUCHED)`);

// Extract Aerospace sets & questions if present
const aeSets = db.questionSets.filter(s => s.subject === 'Aerospace / Aeronautical Engineering' || s.subject === 'Aerospace' || s.setId.startsWith('AE-') || s.setId.startsWith('AE_'));
const aeQuestions = db.questions.filter(q => q.branch === 'Aerospace' || q.subject === 'Aerospace / Aeronautical Engineering' || q.setId.startsWith('AE-') || q.setId.startsWith('AE_'));

// 3. Prepare new Sets array & Questions array
const newSets = [...csSets];
const newQuestions = [...csQuestions];

// Format ECE sets & questions for DB
eceData.sets.forEach(s => {
  newSets.push({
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
  });
});
newQuestions.push(...eceData.questions);

// Format EE sets & questions for DB
eeData.sets.forEach(s => {
  newSets.push({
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
  });
});
newQuestions.push(...eeData.questions);

// Format ME sets & questions for DB
meData.sets.forEach(s => {
  newSets.push({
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
  });
});
newQuestions.push(...meData.questions);

// Include Aerospace sets & questions if available
if (aeSets.length > 0) {
  newSets.push(...aeSets);
  newQuestions.push(...aeQuestions);
}

// 4. Validate DB constraints before saving
console.log('Validating generated bank integrity...');

// Check rubric sums
let rubricErrors = 0;
newQuestions.forEach(q => {
  if (q.rubric && Array.isArray(q.rubric)) {
    const total = q.rubric.reduce((sum, r) => sum + (r.marks || 0), 0);
    if (total !== 10) {
      console.error(`ERROR: Question ${q.questionId} rubric sum = ${total} (expected 10)`);
      rubricErrors++;
    }
  }
});

if (rubricErrors > 0) {
  throw new Error(`Integrity check failed: ${rubricErrors} questions have rubric total ≠ 10`);
}

// Update DB object
db.questionSets = newSets;
db.questions = newQuestions;

// Write back to file
console.log(`Writing updated database to ${STORE_PATH}...`);
fs.writeFileSync(STORE_PATH, JSON.stringify(db, null, 2), 'utf8');

console.log('=== SUCCESS! NexusPanel Question Bank Successfully Integrated ===');
console.log(`Total Sets in DB: ${db.questionSets.length}`);
console.log(`Total Questions in DB: ${db.questions.length}`);

// Summary by subject
const subjectCounts = {};
db.questions.forEach(q => {
  const key = q.subject || q.branch;
  subjectCounts[key] = (subjectCounts[key] || 0) + 1;
});
console.log('Questions breakdown by Subject:', subjectCounts);
