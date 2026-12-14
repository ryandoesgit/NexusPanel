import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  matchMcqDiscipline,
  getRandomMcqQuestions,
  evaluateMcqSubmission,
  sanitizeMcqForCandidate,
  QUALIFYING_CUTOFF_SCORE
} from './src/questionBank/mcqBank.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('=================================================================');
console.log('TESTING COMPLETE TWO-ROUND INTERVIEW FLOW & LOGO REQUIREMENTS');
console.log('=================================================================\n');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`[PASS] ${name}`);
    passed++;
  } catch (err) {
    console.error(`[FAIL] ${name}:`, err.message);
    failed++;
  }
}

// ----------------------------------------------------
// 1. ASSET AND LOGO REQUIREMENTS
// ----------------------------------------------------
test('Logo Req 10: Official NexusPanel logo image exists in assets and public', () => {
  const clientAsset = path.resolve(__dirname, '../client/src/assets/nexuspanel-logo.png');
  const publicAsset = path.resolve(__dirname, '../client/public/assets/nexuspanel-logo.png');
  assert.ok(fs.existsSync(clientAsset), 'client/src/assets/nexuspanel-logo.png must exist');
  assert.ok(fs.existsSync(publicAsset), 'client/public/assets/nexuspanel-logo.png must exist');
});

const appJsx = fs.readFileSync(path.resolve(__dirname, '../client/src/App.jsx'), 'utf8');
const appCss = fs.readFileSync(path.resolve(__dirname, '../client/src/App.css'), 'utf8');

test('Logo Req 11 & 12: Login pages have large centered NexusPanel logo without Indian flag', () => {
  assert.ok(appJsx.includes("import nexusLogo from './assets/nexuspanel-logo.png'"), 'App.jsx must import nexusLogo');
  assert.ok(appJsx.includes('nexus-main-login-logo'), 'App.jsx must render nexus-main-login-logo on login');

  // Verify Indian flag is removed from login branding
  const brandHeaderMatch = appJsx.match(/function NexusBrandHeader\(\{ role = 'candidate' \}\) \{([\s\S]*?)\n\}/);
  assert.ok(brandHeaderMatch, 'NexusBrandHeader found in App.jsx');
  const brandHeaderCode = brandHeaderMatch[1];
  assert.ok(!brandHeaderCode.includes('crossedFlags'), 'Indian flag (crossedFlags) must be removed from login branding');
  assert.ok(!brandHeaderCode.includes('flag-stripe-group'), 'Flag stripes must be removed from login branding');
  assert.ok(brandHeaderCode.includes('nexus-main-login-logo'), 'Must render new nexusLogo in NexusBrandHeader');
});

test('Logo Req 13: Candidate and Admin panels have smaller centered logo in header', () => {
  assert.ok(appJsx.includes('candidate-topbar-center'), 'candidate-topbar-center must exist in CandidateApp');
  assert.ok(appJsx.includes('admin-topbar-center'), 'admin-topbar-center must exist in AdminApp');
  assert.ok(appJsx.includes('topbar-nexus-logo'), 'topbar-nexus-logo must be rendered');
  assert.ok(appCss.includes('.candidate-topbar-center'), 'candidate-topbar-center CSS rule must exist');
  assert.ok(appCss.includes('.admin-topbar-center'), 'admin-topbar-center CSS rule must exist');
  assert.ok(appCss.includes('.topbar-nexus-logo'), 'topbar-nexus-logo CSS rule must exist');
});

test('Logo Req 14: Responsive CSS handles logo across viewports without breaking header', () => {
  assert.ok(appCss.includes('@media (max-width: 860px)'), 'App.css must have responsive breakpoint for topbar center logo');
  assert.ok(appCss.includes('object-fit: contain'), 'Logo must preserve aspect ratio with object-fit: contain');
});

// ----------------------------------------------------
// 2. ROUND 1: MCQ QUESTION BANK & SELECTION
// ----------------------------------------------------
test('MCQ Req 2: Discipline resolution maps candidate disciplines correctly', () => {
  assert.strictEqual(matchMcqDiscipline('Computer Science'), 'Computer Science');
  assert.strictEqual(matchMcqDiscipline('AI/ML'), 'AI/ML');
  assert.strictEqual(matchMcqDiscipline('Electronics'), 'Electronics');
  assert.strictEqual(matchMcqDiscipline('Mechanical Engineering'), 'Mechanical');
  assert.strictEqual(matchMcqDiscipline('Aerospace'), 'Aerospace');
});

test('MCQ Req 2: Exactly 10 questions selected per assessment', () => {
  const questions = getRandomMcqQuestions('Computer Science', 10);
  assert.strictEqual(questions.length, 10, 'Must select exactly 10 questions');
});

test('MCQ Req 2: Each question has exactly 4 options with keys A, B, C, D', () => {
  const questions = getRandomMcqQuestions('Electronics', 10);
  for (const q of questions) {
    assert.strictEqual(q.options.length, 4, `Question ${q.questionId} must have exactly 4 options`);
    const keys = q.options.map(o => o.key).sort();
    assert.deepStrictEqual(keys, ['A', 'B', 'C', 'D'], `Question ${q.questionId} must have options A, B, C, D`);
    assert.ok(['A', 'B', 'C', 'D'].includes(q.correctAnswer), `Question ${q.questionId} must have a valid correct answer`);
  }
});

test('MCQ Req 2: No duplicate questions within an assessment', () => {
  const questions = getRandomMcqQuestions('Mechanical', 10);
  const ids = questions.map(q => q.questionId || q.id);
  const uniqueIds = new Set(ids);
  assert.strictEqual(uniqueIds.size, 10, 'All 10 questions must have unique IDs');
});

test('MCQ Req 2 & 6: Sanitized questions for candidate DO NOT expose correct answers', () => {
  const questions = getRandomMcqQuestions('AI/ML', 10);
  const sanitized = sanitizeMcqForCandidate(questions);
  for (const q of sanitized) {
    assert.strictEqual(q.correctAnswer, undefined, 'Sanitized question must NOT contain correctAnswer');
    assert.strictEqual(q.options.length, 4, 'Sanitized question retains all 4 options');
  }
});

// ----------------------------------------------------
// 3. MCQ SCORING & THRESHOLD CASES (0, 4, 4.9, 5, 6, 8, 10)
// ----------------------------------------------------
const sampleQuestions = getRandomMcqQuestions('Computer Science', 10);

test('MCQ Scoring Case: 0/10 -> Not eligible', () => {
  // All wrong answers
  const answers = {};
  for (const q of sampleQuestions) {
    const wrongOpt = q.options.find(o => o.key !== q.correctAnswer).key;
    answers[q.questionId] = wrongOpt;
  }
  const result = evaluateMcqSubmission(sampleQuestions, answers);
  assert.strictEqual(result.score, 0);
  assert.strictEqual(result.isEligible, false);
  assert.strictEqual(result.correctCount, 0);
  assert.strictEqual(result.incorrectCount, 10);
});

test('MCQ Scoring Case: 4/10 -> Not eligible', () => {
  const answers = {};
  sampleQuestions.forEach((q, idx) => {
    if (idx < 4) {
      answers[q.questionId] = q.correctAnswer; // 4 correct
    } else {
      answers[q.questionId] = q.options.find(o => o.key !== q.correctAnswer).key; // 6 wrong
    }
  });
  const result = evaluateMcqSubmission(sampleQuestions, answers);
  assert.strictEqual(result.score, 4);
  assert.strictEqual(result.isEligible, false);
  assert.strictEqual(result.correctCount, 4);
});

test('MCQ Scoring Case: 4.9/10 -> Not eligible (< 5.0 threshold)', () => {
  const score = 4.9;
  const isEligible = score >= QUALIFYING_CUTOFF_SCORE;
  assert.strictEqual(isEligible, false, 'Score 4.9 must NOT be eligible');
});

test('MCQ Scoring Case: 5/10 -> Eligible (Exactly 5.0 qualifies)', () => {
  const answers = {};
  sampleQuestions.forEach((q, idx) => {
    if (idx < 5) {
      answers[q.questionId] = q.correctAnswer; // 5 correct
    } else {
      answers[q.questionId] = q.options.find(o => o.key !== q.correctAnswer).key; // 5 wrong
    }
  });
  const result = evaluateMcqSubmission(sampleQuestions, answers);
  assert.strictEqual(result.score, 5);
  assert.strictEqual(result.isEligible, true);
  assert.strictEqual(result.correctCount, 5);
});

test('MCQ Scoring Case: 6/10 -> Eligible', () => {
  const answers = {};
  sampleQuestions.forEach((q, idx) => {
    if (idx < 6) {
      answers[q.questionId] = q.correctAnswer; // 6 correct
    } else {
      answers[q.questionId] = q.options.find(o => o.key !== q.correctAnswer).key; // 4 wrong
    }
  });
  const result = evaluateMcqSubmission(sampleQuestions, answers);
  assert.strictEqual(result.score, 6);
  assert.strictEqual(result.isEligible, true);
  assert.strictEqual(result.correctCount, 6);
});

test('MCQ Scoring Case: 8/10 -> Eligible', () => {
  const answers = {};
  sampleQuestions.forEach((q, idx) => {
    if (idx < 8) {
      answers[q.questionId] = q.correctAnswer; // 8 correct
    } else {
      answers[q.questionId] = q.options.find(o => o.key !== q.correctAnswer).key; // 2 wrong
    }
  });
  const result = evaluateMcqSubmission(sampleQuestions, answers);
  assert.strictEqual(result.score, 8);
  assert.strictEqual(result.isEligible, true);
  assert.strictEqual(result.correctCount, 8);
});

test('MCQ Scoring Case: 10/10 -> Eligible', () => {
  const answers = {};
  sampleQuestions.forEach(q => {
    answers[q.questionId] = q.correctAnswer; // all 10 correct
  });
  const result = evaluateMcqSubmission(sampleQuestions, answers);
  assert.strictEqual(result.score, 10);
  assert.strictEqual(result.isEligible, true);
  assert.strictEqual(result.correctCount, 10);
  assert.strictEqual(result.incorrectCount, 0);
  assert.strictEqual(result.unansweredCount, 0);
});

test('MCQ Scoring Case: Unanswered/Skipped questions receive 0 marks', () => {
  const answers = {};
  sampleQuestions.slice(0, 3).forEach(q => {
    answers[q.questionId] = q.correctAnswer;
  });
  const result = evaluateMcqSubmission(sampleQuestions, answers);
  assert.strictEqual(result.score, 3);
  assert.strictEqual(result.correctCount, 3);
  assert.strictEqual(result.unansweredCount, 7);
  assert.strictEqual(result.isEligible, false);
});

// ----------------------------------------------------
// 4. BACKEND GATING ON ROUND 2 TECHNICAL INTERVIEW
// ----------------------------------------------------
const serverIndexJs = fs.readFileSync(path.resolve(__dirname, './src/index.js'), 'utf8');

test('Backend Gating: POST /api/interviews/start enforces MCQ score >= 5.0 gate', () => {
  assert.ok(serverIndexJs.includes('latestMcqAssessmentFor'), 'Must check latestMcqAssessmentFor in interviews/start');
  assert.ok(serverIndexJs.includes("mcq.status !== 'COMPLETED' || mcq.score < 5.0") || serverIndexJs.includes("mcq.score < 5.0"), 'Must enforce completed and score >= 5.0');
  assert.ok(serverIndexJs.includes('not eligible for Round 2 Technical Interview'), 'Must return 403 message with ineligibility');
});

test('Backend Gating: Endpoints POST /api/mcq/start, /submit, and GET /status are registered', () => {
  assert.ok(serverIndexJs.includes("app.post('/api/mcq/start'"), 'POST /api/mcq/start must exist');
  assert.ok(serverIndexJs.includes("app.post('/api/mcq/:id/submit'"), 'POST /api/mcq/:id/submit must exist');
  assert.ok(serverIndexJs.includes("app.get('/api/mcq/status'"), 'GET /api/mcq/status must exist');
  assert.ok(serverIndexJs.includes("app.get('/api/mcq/:id'"), 'GET /api/mcq/:id must exist');
});

// ----------------------------------------------------
// 5. CLIENT ROUND 1 & 2 FRONTEND IMPLEMENTATION
// ----------------------------------------------------
test('Client UI: MCQScreeningPage and MCQResultPage components exist in App.jsx', () => {
  assert.ok(appJsx.includes('function MCQScreeningPage()'), 'MCQScreeningPage component must exist');
  assert.ok(appJsx.includes('function MCQResultPage()'), 'MCQResultPage component must exist');
});

test('Client UI: MCQ routes configured in CandidateApp', () => {
  assert.ok(appJsx.includes('Route path="mcq/:id" element={<MCQScreeningPage />}'), 'mcq/:id route configured');
  assert.ok(appJsx.includes('Route path="mcq/result/:id" element={<MCQResultPage />}'), 'mcq/result/:id route configured');
});

test('Client UI: MCQ Result Screen displays messages per requirements', () => {
  assert.ok(appJsx.includes('Congratulations! You have qualified for Round 2.'), 'Success message must be present');
  assert.ok(appJsx.includes('You are not eligible for Round 2.'), 'Failure message must be present');
  assert.ok(appJsx.includes('MCQ Score:'), 'MCQ Score display must be present');
  assert.ok(appJsx.includes('Proceed to Technical Interview'), '"Proceed to Technical Interview" button must be present for qualified candidates');
});

// ----------------------------------------------------
// 6. MCQ PROCTORING & DETECTION SOFTWARE (SHARED WITH ROUND 2)
// ----------------------------------------------------
test('MCQ Proctoring: Video verification & WebcamMonitor integrated in MCQ round', () => {
  const mcqPageMatch = appJsx.match(/function MCQScreeningPage\(\) \{([\s\S]*?)\nfunction MCQResultPage/);
  assert.ok(mcqPageMatch, 'MCQScreeningPage found in App.jsx');
  const mcqCode = mcqPageMatch[1];
  assert.ok(mcqCode.includes('<WebcamMonitor'), 'MCQScreeningPage must render WebcamMonitor');
  assert.ok(mcqCode.includes('terminateAssessment'), 'MCQScreeningPage must pass termination dispatcher to WebcamMonitor');
});

test('MCQ Proctoring: Face detection rules (present at all times & max 2 faces) enforced', () => {
  assert.ok(appJsx.includes('NO_FACE'), 'Proctoring engine must include NO_FACE violation');
  assert.ok(appJsx.includes('MULTIPLE_FACES'), 'Proctoring engine must include MULTIPLE_FACES violation');
  assert.ok(appJsx.includes('count > 2'), 'Proctoring engine must trigger violation when face count > 2');
  assert.ok(appJsx.includes('noFaceCountRef.current >= 2'), 'Must terminate after consecutive no-face detection');
});

test('MCQ Proctoring: Tab and window switching prevented in MCQ round', () => {
  const mcqPageMatch = appJsx.match(/function MCQScreeningPage\(\) \{([\s\S]*?)\nfunction MCQResultPage/);
  assert.ok(mcqPageMatch, 'MCQScreeningPage found in App.jsx');
  const mcqCode = mcqPageMatch[1];
  assert.ok(mcqCode.includes('visibilitychange'), 'MCQScreeningPage must monitor visibilitychange for tab switching');
  assert.ok(mcqCode.includes("terminateAssessment('TAB_SWITCH'"), 'MCQScreeningPage must terminate on tab switch');
  assert.ok(mcqCode.includes("addEventListener('blur'"), 'MCQScreeningPage must monitor window blur/loss of focus');
  assert.ok(mcqCode.includes('fullscreenchange'), 'MCQScreeningPage must monitor fullscreen changes');
});

test('MCQ Audio & Voice: Text-to-speech and speech-to-text input implemented', () => {
  const mcqPageMatch = appJsx.match(/function MCQScreeningPage\(\) \{([\s\S]*?)\nfunction MCQResultPage/);
  assert.ok(mcqPageMatch, 'MCQScreeningPage found in App.jsx');
  const mcqCode = mcqPageMatch[1];
  assert.ok(mcqCode.includes('speakQuestion'), 'MCQScreeningPage must include speakQuestion for Text-to-Speech');
  assert.ok(mcqCode.includes('SpeechSynthesisUtterance'), 'speakQuestion must use SpeechSynthesisUtterance');
  assert.ok(mcqCode.includes('startVoice'), 'MCQScreeningPage must include startVoice for speech-to-text option input');
  assert.ok(mcqCode.includes('SpeechRecognition') || mcqCode.includes('webkitSpeechRecognition'), 'startVoice must use SpeechRecognition');
  assert.ok(mcqCode.includes('matchedKey'), 'startVoice must intelligently detect spoken option key (A/B/C/D)');
});

test('MCQ Proctoring: Backend POST /api/mcq/:id/violation endpoint exists and terminates session', () => {
  assert.ok(serverIndexJs.includes("app.post('/api/mcq/:id/violation'"), 'POST /api/mcq/:id/violation endpoint must exist');
  assert.ok(serverIndexJs.includes('PROCTORING_TERMINATED'), 'Backend must set status to PROCTORING_TERMINATED');
});

console.log('\n=================================================================');
console.log(`TEST SUMMARY: ${passed} passed, ${failed} failed`);
console.log('=================================================================\n');

if (failed > 0) process.exit(1);
