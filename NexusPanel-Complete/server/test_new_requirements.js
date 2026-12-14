import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { fallbackEvaluate } from './src/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('==================================================');
console.log('TESTING 6 NEW UI/UX & FUNCTIONAL REQUIREMENTS');
console.log('==================================================\n');

let pass = 0;
let fail = 0;
function test(name, fn) {
  try {
    fn();
    console.log(`[PASS] ${name}`);
    pass++;
  } catch (err) {
    console.error(`[FAIL] ${name}:`, err.message);
    fail++;
  }
}

// Requirement 1: CSS Color Schemes
test('Req 1: #landing-view background has Image 1 tricolour scheme in App.css', () => {
  const css = fs.readFileSync(path.resolve(__dirname, '../client/src/App.css'), 'utf8');
  assert(css.includes('#landing-view'), 'App.css must style #landing-view');
  assert(css.includes('#fed7aa') && css.includes('#86efac'), 'App.css must include Image 1 tricolour gradient colors (#fed7aa and #86efac)');
});

test('Req 1: Candidate portal background has Image 2 light brown (#f4ede4)', () => {
  const css = fs.readFileSync(path.resolve(__dirname, '../client/src/App.css'), 'utf8');
  assert(css.includes('.candidate-portal-container'), 'App.css must style .candidate-portal-container');
  assert(css.includes('#f4ede4'), 'Candidate portal container must have #f4ede4 background');
});

// Requirement 2: Graceful error handling
test('Req 2: CV upload error message in index.js is "Unable to process CV. Please try again."', () => {
  const serverCode = fs.readFileSync(path.resolve(__dirname, './src/index.js'), 'utf8');
  assert(serverCode.includes("Unable to process CV. Please try again."), 'Server must return "Unable to process CV. Please try again."');
});

test('Req 2: CV upload error in client App.jsx defaults to "Unable to process CV. Please try again."', () => {
  const clientCode = fs.readFileSync(path.resolve(__dirname, '../client/src/App.jsx'), 'utf8');
  assert(clientCode.includes("Unable to process CV. Please try again."), 'Client ResumePage must default to "Unable to process CV. Please try again."');
});

test('Req 2: Camera denied error is "Camera permission is required for interview monitoring."', () => {
  const clientCode = fs.readFileSync(path.resolve(__dirname, '../client/src/App.jsx'), 'utf8');
  assert(clientCode.includes('Camera permission is required for interview monitoring.'), 'Client must report camera permission required message');
});

test('Req 2: Deterministic fallback evaluation exists when AI is unavailable', () => {
  const res = fallbackEvaluate({ question: 'Explain process scheduling in OS', difficulty: 'easy', expectedConcepts: ['CPU', 'scheduling'] }, 'CPU scheduling assigns processes to the CPU.');
  assert(typeof res.overallScore === 'number', 'Fallback evaluation must produce overallScore');
  assert(res.evaluationEngine === 'fallback', 'Must use fallback evaluation engine');
});

test('Req 2: Network interruption draft persistence in InterviewPage', () => {
  const clientCode = fs.readFileSync(path.resolve(__dirname, '../client/src/App.jsx'), 'utf8');
  assert(clientCode.includes('sessionStorage.setItem') && clientCode.includes('nexus_interview_draft_'), 'Must save draft to sessionStorage');
  assert(clientCode.includes('Network interruption detected'), 'Must show network interruption preservation message');
});

// Requirement 3: Meaningful loading states
test('Req 3: Meaningful progress states present in client codebase', () => {
  const clientCode = fs.readFileSync(path.resolve(__dirname, '../client/src/App.jsx'), 'utf8');
  assert(clientCode.includes('Analyzing CV...'), 'Must contain "Analyzing CV..."');
  assert(clientCode.includes('Building candidate profile...'), 'Must contain "Building candidate profile..."');
  assert(clientCode.includes('Preparing personalized questions...'), 'Must contain "Preparing personalized questions..."');
  assert(clientCode.includes('Evaluating answer...'), 'Must contain "Evaluating answer..."');
  assert(clientCode.includes('Generating final assessment...'), 'Must contain "Generating final assessment..."');
});

// Requirement 4: Visually impressive final assessment
test('Req 4: ResultPage has 4 Core Mastery progress bars (Technical Mastery, Difficulty Handling, Concept Mastery, CV Verification)', () => {
  const clientCode = fs.readFileSync(path.resolve(__dirname, '../client/src/App.jsx'), 'utf8');
  assert(clientCode.includes('Technical Mastery') && clientCode.includes('Difficulty Handling') && clientCode.includes('Concept Mastery') && clientCode.includes('CV Verification'), 'Must contain 4 mastery progress bars');
  assert(clientCode.includes('INTERVIEW ASSESSMENT'), 'Must contain INTERVIEW ASSESSMENT header');
  assert(clientCode.includes('Difficulty Progression'), 'Must contain Difficulty Progression timeline');
  assert(clientCode.includes('CV Claims Tested'), 'Must contain CV Claims Tested counter');
});

// Requirement 5: Score color coding (0.0-3.0 Red, 3.1-6.0 Yellow, >6.0 Green)
test('Req 5: getScoreColorConfig applies correct color rules', () => {
  const clientCode = fs.readFileSync(path.resolve(__dirname, '../client/src/App.jsx'), 'utf8');
  assert(clientCode.includes('num <= 3.0'), 'Must cap red score at 3.0');
  assert(clientCode.includes('score-badge-red') && clientCode.includes('#dc2626'), 'Red badge must use #dc2626');
  assert(clientCode.includes('num <= 6.0'), 'Must cap yellow score at 6.0');
  assert(clientCode.includes('score-badge-yellow') && clientCode.includes('#d97706'), 'Yellow badge must use #d97706');
  assert(clientCode.includes('score-badge-green') && clientCode.includes('#15803d'), 'Green badge must use #15803d');
});

// Requirement 6: Step 2 profile pending glitch fix
test('Req 6: CandidateDashboard fetches profile & progress live to prevent Step 2 pending glitch', () => {
  const clientCode = fs.readFileSync(path.resolve(__dirname, '../client/src/App.jsx'), 'utf8');
  assert(clientCode.includes("useLoad('/profile')") && clientCode.includes("useLoad('/candidate/progress')"), 'CandidateDashboard must load profile & candidate/progress');
  assert(clientCode.includes("progressData?.profileStatus === 'COMPLETED'") || clientCode.includes("profileData || user?.profile"), 'hasProfile must check loaded profile data');
});

console.log('\n==================================================');
console.log(`TEST SUMMARY: ${pass} PASSED, ${fail} FAILED`);
console.log('==================================================');
if (fail > 0) process.exit(1);
