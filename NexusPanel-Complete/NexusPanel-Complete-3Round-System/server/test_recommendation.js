import { generateRecommendation } from './src/index.js';

console.log('==================================================');
console.log('RUNNING RECOMMENDATION ENGINE TEST SUITE');
console.log('==================================================');

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`[PASS] ${message}`);
    passed++;
  } else {
    console.error(`[FAIL] ${message}`);
    failed++;
  }
}

// Requirement scores to test: 1.1, 4.5, 5.9, 6.0, 7.0, 8.5, 10/10
const testCases = [
  { score: 1.1, shouldRecommend: false },
  { score: 4.5, shouldRecommend: false },
  { score: 5.9, shouldRecommend: false },
  { score: 6.0, shouldRecommend: true },
  { score: 7.0, shouldRecommend: true },
  { score: 8.5, shouldRecommend: true },
  { score: 10.0, shouldRecommend: true }
];

console.log('\n--- Minimum 6.0/10 Threshold Verification ---');
for (const tc of testCases) {
  const interview = {
    discipline: 'Computer Science',
    role: 'Software Engineer',
    responses: []
  };
  const scores = {
    overall: tc.score,
    technicalKnowledge: tc.score,
    problemSolving: tc.score,
    communication: tc.score
  };
  const rec = generateRecommendation(scores, interview);

  if (!tc.shouldRecommend) {
    assert(rec.recommended === false, `Score ${tc.score}/10: recommended is false`);
    assert(rec.role === null, `Score ${tc.score}/10: role is null (no technical role assigned)`);
    assert(rec.thresholdMet === false, `Score ${tc.score}/10: thresholdMet is false`);
    assert(rec.title.includes('No role recommendation'), `Score ${tc.score}/10: title indicates no role recommendation`);
    assert(rec.reason.includes('below the minimum 6.0/10 threshold'), `Score ${tc.score}/10: reason explains < 6.0 threshold`);
  } else {
    assert(rec.recommended === true, `Score ${tc.score}/10: recommended is true`);
    assert(typeof rec.role === 'string' && rec.role.length > 0, `Score ${tc.score}/10: has assigned role: ${rec.role}`);
    assert(rec.thresholdMet === true, `Score ${tc.score}/10: thresholdMet is true`);
    assert(rec.title.includes('Recommended Role:'), `Score ${tc.score}/10: title shows Recommended Role`);
  }
}

console.log('\n--- Role Matching By Discipline & Demonstrated Performance ---');
// Low technical score below 6 cannot get Software Engineer
const lowCandidate = generateRecommendation(
  { overall: 1.1, technicalKnowledge: 1.0, problemSolving: 1.0, communication: 2.0 },
  { discipline: 'Computer Science', role: 'Technical Engineer' }
);
assert(lowCandidate.recommended === false, 'Candidate with 1.1/10 is NOT recommended for Software Engineer');
assert(lowCandidate.role === null, 'Role is null for 1.1/10');

// CS candidate with high technical score >= 7.5 gets SDE
const csHigh = generateRecommendation(
  { overall: 8.5, technicalKnowledge: 8.5, problemSolving: 8.0, communication: 7.5 },
  { discipline: 'Computer Science', role: 'Technical Engineer' }
);
assert(csHigh.recommended === true, 'High CS candidate is recommended');
assert(csHigh.role === 'Software Development Engineer', `Role matched to Software Development Engineer: ${csHigh.role}`);

// AI/ML candidate with overall >= 6.0 gets ML role
const aimlHigh = generateRecommendation(
  { overall: 8.0, technicalKnowledge: 8.0, problemSolving: 7.5, communication: 7.0 },
  { discipline: 'AI/ML', role: 'Technical Engineer' }
);
assert(aimlHigh.recommended === true, 'AI/ML candidate is recommended');
assert(aimlHigh.role === 'Machine Learning Engineer', `Role matched to Machine Learning Engineer: ${aimlHigh.role}`);

// Electronics candidate with overall >= 6.0 gets Hardware/Embedded role
const eceHigh = generateRecommendation(
  { overall: 7.2, technicalKnowledge: 7.5, problemSolving: 7.0, communication: 7.0 },
  { discipline: 'Electronics', role: 'Technical Engineer' }
);
assert(eceHigh.recommended === true, 'Electronics candidate is recommended');
assert(eceHigh.role === 'Hardware & Embedded Systems Engineer', `Role matched to Hardware & Embedded: ${eceHigh.role}`);

console.log('\n==================================================');
console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
console.log('==================================================');

if (failed > 0) process.exit(1);
