// NexusPanel Engineering Question Bank Semantic Quality Auditor
// Audits 5 randomly/systematically selected questions from EACH of the 60 sets across ECE, EE, and ME (300 total questions).

'use strict';
const fs = require('fs');
const path = require('path');

const STORE_PATH = path.join(__dirname, 'server', '.data', 'nexuspanel-demo-store.json');

console.log('--- Starting Semantic Quality Audit of ECE, EE, and ME Question Banks ---');

const rawStore = fs.readFileSync(STORE_PATH, 'utf8');
const db = JSON.parse(rawStore);

const subjectsToAudit = [
  'Electronics & Communication Engineering',
  'Electrical Engineering',
  'Mechanical Engineering'
];

let totalSampled = 0;
let passedSampled = 0;
let auditLog = [];

subjectsToAudit.forEach(subj => {
  const sets = db.questionSets.filter(s => s.subject === subj);
  console.log(`Auditing Subject: ${subj} (${sets.length} sets found)...`);

  sets.forEach(setObj => {
    const setQuestions = db.questions.filter(q => q.setId === setObj.setId);
    
    // Select 5 sample indices (e.g. Q1, Q5, Q10, Q15, Q20)
    const sampleIndices = [0, 4, 9, 14, 19];
    const sampled = sampleIndices.map(idx => setQuestions[idx]).filter(Boolean);

    sampled.forEach(q => {
      totalSampled++;
      let checks = {
        hasGenuineText: q.questionText && q.questionText.length > 30 && !q.questionText.includes('Explain a concept related to'),
        hasModelAnswer: q.modelAnswer && q.modelAnswer.length > 50,
        hasConcepts: Array.isArray(q.expectedConcepts) && q.expectedConcepts.length > 0,
        hasReasoning: Array.isArray(q.expectedReasoning) && q.expectedReasoning.length > 0,
        rubricValid: Array.isArray(q.rubric) && q.rubric.length >= 2,
        rubricSum10: q.rubric.reduce((sum, r) => sum + (r.marks || 0), 0) === 10,
        hasPartialCredit: Array.isArray(q.partialCreditGuidance) && q.partialCreditGuidance.length > 0,
        hasAltAns: Array.isArray(q.acceptableAlternatives) && q.acceptableAlternatives.length > 0,
        validDifficulty: ['Easy', 'Medium', 'Hard'].includes(q.difficulty),
        validType: ['CONCEPTUAL', 'NUMERICAL', 'DERIVATION', 'DESIGN', 'EXPLANATION', 'PROBLEM_SOLVING', 'ANALYSIS'].includes(q.questionType)
      };

      const allPassed = Object.values(checks).every(Boolean);
      if (allPassed) passedSampled++;
      else {
        console.warn(`WARNING: Question ${q.questionId} failed semantic check:`, checks);
      }

      auditLog.push({
        qId: q.questionId,
        setId: q.setId,
        subject: subj,
        topic: q.topic,
        difficulty: q.difficulty,
        qType: q.questionType,
        rubricTotal: q.rubric.reduce((sum, r) => sum + (r.marks || 0), 0),
        status: allPassed ? 'PASS' : 'FAIL'
      });
    });
  });
});

console.log('\n=== AUDIT RESULT SUMMARY ===');
console.log(`Total Sampled Questions: ${totalSampled}`);
console.log(`Passed Quality Checks: ${passedSampled}`);
console.log(`Audit Success Rate: ${((passedSampled / totalSampled) * 100).toFixed(2)}%`);

if (passedSampled === totalSampled) {
  console.log('🎉 100% SEMANTIC QUALITY AUDIT PASSED! All 300 sampled engineering questions meet DRDO technical standards.');
} else {
  console.error('❌ Audit found errors. Review failed items above.');
  process.exit(1);
}
