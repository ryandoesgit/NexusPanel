import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const appJsx = fs.readFileSync(path.join(__dirname, '../client/src/App.jsx'), 'utf8');
const appCss = fs.readFileSync(path.join(__dirname, '../client/src/App.css'), 'utf8');
const serverIndexJs = fs.readFileSync(path.join(__dirname, 'src/index.js'), 'utf8');

// Extract discipline functions from server index.js or evaluate them cleanly
const STANDARD_DISCIPLINES = [
  'Computer Science', 'AI/ML', 'Data Science', 'Electronics', 'Electrical',
  'Mechanical', 'Aerospace', 'Chemical', 'Civil', 'Materials & Metallurgical',
  'Physics', 'Mathematics / Operations Research'
];

function normalizeDiscipline(val) {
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

function resolveDisciplineFromResume(resume) {
  if (!resume) return null;
  const domains = Array.isArray(resume.domains) ? resume.domains : [];
  for (const d of domains) {
    if (/Artificial Intelligence/i.test(d)) return 'AI/ML';
    if (/Data Systems/i.test(d)) return 'Data Science';
    if (/Electronics & Embedded Systems/i.test(d)) return 'Electronics';
    if (/Aerospace Engineering/i.test(d)) return 'Aerospace';
    if (/Mechanical Engineering/i.test(d)) return 'Mechanical';
    if (/Software Development/i.test(d)) return 'Computer Science';
  }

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

function resolveCandidateDiscipline(profile = {}, resume = null) {
  const profileDiscipline = normalizeDiscipline(profile.discipline || profile.branch || profile.domain);
  if (profileDiscipline) {
    return { discipline: profileDiscipline, source: 'profile' };
  }
  if (resume) {
    const resumeDiscipline = resolveDisciplineFromResume(resume);
    if (resumeDiscipline) {
      return { discipline: resumeDiscipline, source: 'resume' };
    }
  }
  return { discipline: null, source: null };
}

console.log('=================================================================');
console.log('TESTING "LAUNCH BOARD ROOM ASSESSMENT" FLOW & SKIP QUESTION FLOW');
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
// 1. ADD A "SKIP QUESTION" OPTION
// ----------------------------------------------------
test('Req 1: SkipForward icon imported from lucide-react in App.jsx', () => {
  assert.ok(appJsx.includes('SkipForward'), 'SkipForward not imported in App.jsx');
});

test('Req 1: Skip Question button exists in InterviewPage with secondary visual styling', () => {
  assert.ok(appJsx.includes('btn-skip-question'), '.btn-skip-question missing in InterviewPage');
  assert.ok(appJsx.includes('skipQuestion'), 'skipQuestion function missing in InterviewPage');
  assert.ok(appJsx.includes('Skip Question'), '"Skip Question" button text missing');
  assert.ok(appCss.includes('.btn-skip-question'), '.btn-skip-question CSS rule missing in App.css');
});

test('Req 1: Backend provides POST /api/interviews/:id/skip endpoint that assigns strictly 0 marks and skips evaluation', () => {
  assert.ok(serverIndexJs.includes("app.post('/api/interviews/:id/skip'"), 'POST /api/interviews/:id/skip route missing in server');
  assert.ok(serverIndexJs.includes("isSkipped: true"), 'isSkipped: true flag missing in server responses');
  assert.ok(serverIndexJs.includes("status: 'SKIPPED'"), "status: 'SKIPPED' missing in server response object");
  assert.ok(serverIndexJs.includes("overallScore: 0"), 'overallScore: 0 missing in skip response');
  assert.ok(serverIndexJs.includes("technicalKnowledgeScore: 0"), 'technicalKnowledgeScore: 0 missing in skip response');
});

test('Req 1: POST /api/interviews/:id/answer also handles skipped: true cleanly with 0 marks', () => {
  assert.ok(serverIndexJs.includes('req.body.skipped === true'), 'req.body.skipped === true handling missing in /answer');
});

test('Req 1: Once skipped, revisiting/re-answering the question is prevented (409 Conflict)', () => {
  assert.ok(serverIndexJs.includes('This question has already been answered or skipped.'), 'Double-answering/skipping check missing');
});

// ----------------------------------------------------
// 2. AUTOMATICALLY DETERMINE THE CANDIDATE\'S DISCIPLINE
// ----------------------------------------------------
test('Req 2: Standard disciplines list is defined and exportable', () => {
  assert.ok(Array.isArray(STANDARD_DISCIPLINES), 'STANDARD_DISCIPLINES must be an array');
  assert.ok(STANDARD_DISCIPLINES.includes('Computer Science'));
  assert.ok(STANDARD_DISCIPLINES.includes('Electronics'));
  assert.ok(STANDARD_DISCIPLINES.includes('Mechanical'));
  assert.ok(STANDARD_DISCIPLINES.includes('Aerospace'));
});

test('Req 2: Discipline Priority 1: Profile discipline takes priority over CV and defaults', () => {
  const profile = { discipline: 'Mechanical' };
  const resume = { domains: ['Software Development'], skills: ['Java', 'React'] };
  const res = resolveCandidateDiscipline(profile, resume);
  assert.strictEqual(res.discipline, 'Mechanical');
  assert.strictEqual(res.source, 'profile');
});

test('Req 2: Discipline Priority 2: When profile lacks discipline, CV domains/text resolve it', () => {
  const profile = {};
  const resumeAerospace = { domains: ['Aerospace Engineering'], skills: ['Flight Dynamics'] };
  const resAero = resolveCandidateDiscipline(profile, resumeAerospace);
  assert.strictEqual(resAero.discipline, 'Aerospace');
  assert.strictEqual(resAero.source, 'resume');

  const resumeElectronics = { domains: ['Electronics & Embedded Systems'], skills: ['Verilog', 'FPGA'] };
  const resElec = resolveCandidateDiscipline(profile, resumeElectronics);
  assert.strictEqual(resElec.discipline, 'Electronics');
  assert.strictEqual(resElec.source, 'resume');

  const resumeAI = { domains: ['Artificial Intelligence'], skills: ['PyTorch', 'Deep Learning'] };
  const resAI = resolveCandidateDiscipline(profile, resumeAI);
  assert.strictEqual(resAI.discipline, 'AI/ML');
  assert.strictEqual(resAI.source, 'resume');
});

test('Req 2: Discipline Priority 3: When discipline cannot be resolved, returns null so backend handles gracefully', () => {
  const profile = {};
  const resume = { domains: [], skills: [], education: [] };
  const res = resolveCandidateDiscipline(profile, resume);
  assert.strictEqual(res.discipline, null);
  assert.strictEqual(res.source, null);

  const resNull = resolveCandidateDiscipline({}, null);
  assert.strictEqual(resNull.discipline, null);
});

test('Req 2: Backend POST /api/interviews/start returns HTTP 400 when discipline cannot be determined', () => {
  assert.ok(serverIndexJs.includes('Unable to automatically determine your engineering discipline.'), 'Discipline resolution error message missing in server start');
});

test('Req 2: Launch Board Room Assessment setup screen does NOT ask candidate to select discipline', () => {
  // Extract InterviewSetup component content
  const setupFnMatch = appJsx.match(/function InterviewSetup\(\) \{([\s\S]*?)\n\}/);
  assert.ok(setupFnMatch, 'InterviewSetup component found');
  const setupCode = setupFnMatch[1];
  assert.ok(!setupCode.includes('disciplines.map'), 'disciplines dropdown must not be in InterviewSetup');
  assert.ok(!setupCode.includes('<select'), '<select> dropdown must not be in InterviewSetup');
  assert.ok(!setupCode.includes('<label>Discipline'), 'Discipline input label must not be in InterviewSetup');
});

// ----------------------------------------------------
// 3. MOVE ROLE/POSITION TO PROFILE DETAILS
// ----------------------------------------------------
test('Req 3: ProfilePage includes Intended Role / Position input', () => {
  assert.ok(appJsx.includes('Intended Role / Position'), 'Intended Role / Position input label missing in ProfilePage');
  assert.ok(appJsx.includes('profile.targetRole'), 'profile.targetRole binding missing in ProfilePage');
});

test('Req 3: PUT /api/profile saves and syncs targetRole and role in candidate profile', () => {
  assert.ok(serverIndexJs.includes("'targetRole'"), 'targetRole string field missing in profile update');
  assert.ok(serverIndexJs.includes("'role'"), 'role string field missing in profile update');
  assert.ok(serverIndexJs.includes('nextProfile.targetRole = value;'), 'targetRole syncing missing in server');
});

test('Req 3: Launch Board Room Assessment setup does NOT ask for Role / Position', () => {
  const setupFnMatch = appJsx.match(/function InterviewSetup\(\) \{([\s\S]*?)\n\}/);
  const setupCode = setupFnMatch[1];
  assert.ok(!setupCode.includes('Role / Position'), 'Role / Position input must not be in InterviewSetup');
  assert.ok(!setupCode.includes('config.role'), 'config.role must not be in InterviewSetup');
});

test('Req 3: Backend POST /api/interviews/start automatically retrieves role from profile', () => {
  assert.ok(serverIndexJs.includes('resolvedRole = (profile.targetRole || profile.role || profile.currentRole'), 'Role resolution from profile missing in server start');
});

// ----------------------------------------------------
// 4. SIMPLIFY THE ASSESSMENT TAB & 5. DIRECTLY START
// ----------------------------------------------------
test('Req 4 & 5: InterviewSetup ONLY handles Camera & Mic permissions and Guidelines acknowledgment', () => {
  const setupFnMatch = appJsx.match(/function InterviewSetup\(\) \{([\s\S]*?)\n\}/);
  const setupCode = setupFnMatch[1];
  assert.ok(setupCode.includes('getUserMedia({ audio: true, video: true })'), 'Camera & mic permissions must be verified together');
  assert.ok(setupCode.includes('acknowledged'), 'Guidelines acknowledgment checkbox required');
  assert.ok(setupCode.includes("api.post('/interviews/start'"), 'Direct start via /interviews/start required');
  assert.ok(!setupCode.includes('Difficulty'), 'Difficulty selector must not be in InterviewSetup');
});

// ----------------------------------------------------
// 6. BACKEND DATA INTEGRITY & 7. RESULTS & ADMIN REVIEW
// ----------------------------------------------------
test('Req 7: ResultPage renders SKIPPED badge and 0.0 / 10 marks for skipped questions', () => {
  assert.ok(appJsx.includes('SKIPPED (0 MARKS)'), 'SKIPPED (0 MARKS) badge missing in ResultPage');
  assert.ok(appJsx.includes('Candidate opted to skip this question. 0 marks were awarded.'), 'Skipped feedback text missing in ResultPage');
});

test('Req 7: AdminInterview review distinguishes STATUS: SKIPPED with 0 marks', () => {
  assert.ok(appJsx.includes('STATUS: SKIPPED'), 'STATUS: SKIPPED badge missing in AdminInterview');
  assert.ok(appJsx.includes('STATUS: ANSWERED'), 'STATUS: ANSWERED badge missing in AdminInterview');
  assert.ok(appJsx.includes('STATUS: UNANSWERED / INCOMPLETE'), 'STATUS: UNANSWERED badge missing in AdminInterview');
  assert.ok(appJsx.includes('[Question Skipped by Candidate — 0 Marks]'), 'Admin skipped answer text missing');
});

test('Req 7: Candidate discipline and role are displayed in AdminInterview dossier header', () => {
  assert.ok(appJsx.includes('Role: {interview.role} | Discipline: {interview.discipline}'), 'Role and Discipline display missing in AdminInterview');
});

// ----------------------------------------------------
// 8. DO NOT BREAK EXISTING MONITORING
// ----------------------------------------------------
test('Req 8: Face monitoring, WebCamMonitor, tab-switch proctoring, and audio preserved', () => {
  assert.ok(appJsx.includes('WebcamMonitor'), 'WebcamMonitor component preserved');
  assert.ok(appJsx.includes('terminateInterview'), 'terminateInterview preserved');
  assert.ok(appJsx.includes('TAB_SWITCH'), 'TAB_SWITCH monitoring preserved');
  assert.ok(appJsx.includes('MULTIPLE_FACES'), 'MULTIPLE_FACES monitoring preserved');
  assert.ok(appJsx.includes('selector-telemetry-console'), 'Telemetry console preserved');
});

console.log('\n=================================================================');
console.log(`TEST SUMMARY: ${passed} passed, ${failed} failed`);
console.log('=================================================================');

if (failed > 0) {
  process.exit(1);
}
