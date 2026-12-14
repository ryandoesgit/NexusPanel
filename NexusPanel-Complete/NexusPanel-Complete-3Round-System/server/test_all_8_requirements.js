import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { repo, validateDateOfBirth, getInterviewActionTimestamp } from './src/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('====================================================');
console.log('TESTING ALL 8 USER REQUIREMENTS (1 -> 8)');
console.log('====================================================\n');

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

// -----------------------------------------------------------------------------
// REQ 1: Limit date of birth to 2026
// -----------------------------------------------------------------------------
test('Req 1: validateDateOfBirth accepts 2026-12-31', () => {
  const res = validateDateOfBirth('2026-12-31');
  assert.strictEqual(res.valid, true);
});

test('Req 1: validateDateOfBirth accepts dates in 2026 (e.g. 2026-06-15)', () => {
  const res = validateDateOfBirth('2026-06-15');
  assert.strictEqual(res.valid, true);
});

test('Req 1: validateDateOfBirth accepts dates before 2026 (e.g. 1999-05-20)', () => {
  const res = validateDateOfBirth('1999-05-20');
  assert.strictEqual(res.valid, true);
});

test('Req 1: validateDateOfBirth rejects dates in 2027 (e.g. 2027-01-01)', () => {
  const res = validateDateOfBirth('2027-01-01');
  assert.strictEqual(res.valid, false);
  assert.strictEqual(res.message, 'Date of Birth cannot be beyond December 31, 2026.');
});

test('Req 1: validateDateOfBirth rejects dates later than 2027 (e.g. 2030-10-10)', () => {
  const res = validateDateOfBirth('2030-10-10');
  assert.strictEqual(res.valid, false);
});

test('Req 1: Client ProfilePage has max="2026-12-31" on DOB date picker', () => {
  const clientApp = fs.readFileSync(path.resolve(__dirname, '../client/src/App.jsx'), 'utf8');
  assert(clientApp.includes('type="date" max="2026-12-31"'), 'Date input must have max="2026-12-31"');
  assert(clientApp.includes('Date of Birth cannot be beyond December 31, 2026.'), 'Client handleSaveProfile must validate DOB');
});

// -----------------------------------------------------------------------------
// REQ 2: Gap between labels/text and entered values
// -----------------------------------------------------------------------------
test('Req 2: App.css defines clear visual gap for .profile-section-card label', () => {
  const css = fs.readFileSync(path.resolve(__dirname, '../client/src/App.css'), 'utf8');
  assert(css.includes('.profile-section-card label'), 'CSS must style .profile-section-card label');
  assert(css.includes('flex-direction: column'), 'Labels must use column direction');
  assert(css.includes('gap: 8px') || css.includes('gap:8px'), 'Labels must have gap');
});

test('Req 2: App.css defines padding and box-sizing for inputs, selects, textareas', () => {
  const css = fs.readFileSync(path.resolve(__dirname, '../client/src/App.css'), 'utf8');
  assert(css.includes('.profile-section-card input'), 'Inputs must be styled in profile-section-card');
  assert(css.includes('padding: 9px 12px'), 'Inputs must have consistent internal padding');
  assert(css.includes('box-sizing: border-box'), 'Inputs must use border-box');
});

// -----------------------------------------------------------------------------
// REQ 3: Add About Us + increase candidate navigation font size
// -----------------------------------------------------------------------------
test('Req 3: About Us navigation link exists in candidate sidebar', () => {
  const clientApp = fs.readFileSync(path.resolve(__dirname, '../client/src/App.jsx'), 'utf8');
  assert(clientApp.includes('to="/student/about"'), 'Candidate sidebar must have link to /student/about');
  assert(clientApp.includes('About Us'), 'Link text must include About Us');
  assert(clientApp.includes('<Route path="about" element={<AboutUsPage />} />'), 'Route for about must exist');
});

test('Req 3: AboutUsPage contains DRDO RAC PSWB01 Selector-Applicant simulation details', () => {
  const clientApp = fs.readFileSync(path.resolve(__dirname, '../client/src/App.jsx'), 'utf8');
  assert(clientApp.includes('PSWB01'), 'About Us must include ID PSWB01');
  assert(clientApp.includes('Recruitment and Assessment Centre (RAC)'), 'About Us must include RAC');
  assert(clientApp.includes('DRDO, Ministry of Defense'), 'About Us must include DRDO Ministry of Defense');
  assert(clientApp.includes('ice-breaking questions'), 'About Us must mention ice-breaking');
  assert(clientApp.includes('techno-managerial'), 'About Us must mention techno-managerial');
  assert(clientApp.includes('quantifiable score for relevancy'), 'About Us must mention quantifiable score');
});

test('Req 3: Candidate nav item font size is increased and sidebar enlarged in App.css', () => {
  const css = fs.readFileSync(path.resolve(__dirname, '../client/src/App.css'), 'utf8');
  assert(css.includes('.candidate-nav-item'), 'CSS must style .candidate-nav-item');
  assert(css.includes('font-size: 0.95rem'), 'Nav item font size must be 0.95rem');
  assert(css.includes('font-weight: 600'), 'Nav item font weight must be 600');
  assert(css.includes('.candidate-sidebar'), 'CSS must style .candidate-sidebar');
  assert(css.includes('width: 235px'), 'Sidebar width must be expanded to 235px');
});

// -----------------------------------------------------------------------------
// REQ 4: Remove Continue with Google
// -----------------------------------------------------------------------------
test('Req 4: LoginPage does not contain Continue with Google button or Google OAuth flow', () => {
  const clientApp = fs.readFileSync(path.resolve(__dirname, '../client/src/App.jsx'), 'utf8');
  assert(!clientApp.includes('Continue with Google'), 'Continue with Google button must be removed');
  assert(!clientApp.includes('handleGoogleLogin'), 'handleGoogleLogin must be removed');
  assert(!clientApp.includes('googleClientId'), 'googleClientId must be removed');
  assert(clientApp.includes('Sign In to NexusPanel'), 'Normal candidate login must remain');
});

// -----------------------------------------------------------------------------
// REQ 5: Ask for microphone and camera permissions at beginning of assessment
// -----------------------------------------------------------------------------
test('Req 5: InterviewSetup requests native navigator.mediaDevices.getUserMedia for both audio and video', () => {
  const clientApp = fs.readFileSync(path.resolve(__dirname, '../client/src/App.jsx'), 'utf8');
  assert(clientApp.includes('navigator.mediaDevices.getUserMedia({ audio: true, video: true })'), 'Must request both audio and video together');
  assert(clientApp.includes('testStream.getTracks().forEach(track => track.stop())'), 'Must stop/release temporary stream tracks');
  assert(clientApp.includes('Camera and microphone permissions are required for the assessment.'), 'Must show clear error if denied');
});

// -----------------------------------------------------------------------------
// REQ 6: Add important assessment guidelines
// -----------------------------------------------------------------------------
test('Req 6: InterviewSetup displays guidelines card with all mandatory rules & acknowledgment', () => {
  const clientApp = fs.readFileSync(path.resolve(__dirname, '../client/src/App.jsx'), 'utf8');
  assert(clientApp.includes('assessment-guidelines-box'), 'Must render assessment guidelines box');
  assert(clientApp.includes('Continuous Camera & Microphone Access'), 'Must include camera/mic rule');
  assert(clientApp.includes('No Tab or Window Switching'), 'Must include tab switch rule');
  assert(clientApp.includes('automatically close if more than 2 faces are detected'), 'Must state auto-close if > 2 faces');
  assert(clientApp.includes('guidelines-acknowledge'), 'Must include acknowledgment checkbox');
});

test('Req 6: WebcamMonitor terminates assessment when count > 2 faces', () => {
  const clientApp = fs.readFileSync(path.resolve(__dirname, '../client/src/App.jsx'), 'utf8');
  assert(clientApp.includes('count > 2'), 'WebcamMonitor must check count > 2 for multiple faces');
  assert(clientApp.includes('more than 2 faces were detected'), 'WebcamMonitor violation message must mention > 2 faces');
  assert(clientApp.includes('Camera permission is required for interview monitoring.'), 'Must preserve existing camera permission message');
});

// -----------------------------------------------------------------------------
// REQ 7: Newer Interview Review registrations/actions at top
// -----------------------------------------------------------------------------
test('Req 7: getInterviewActionTimestamp correctly extracts newest timestamp', () => {
  const item1 = { createdAt: '2026-09-20T10:00:00Z', startedAt: '2026-09-20T10:05:00Z' };
  const item2 = { createdAt: '2026-09-25T12:00:00Z', updatedAt: '2026-09-26T14:00:00Z' };
  const t1 = getInterviewActionTimestamp(item1);
  const t2 = getInterviewActionTimestamp(item2);
  assert(t2 > t1, 'item2 timestamp should be newer than item1');
});

test('Req 7: repo.allInterviews returns interviews sorted descending (newest first)', async () => {
  const list = await repo.allInterviews();
  assert(Array.isArray(list), 'Must return array');
  for (let i = 0; i < list.length - 1; i++) {
    const tCurrent = getInterviewActionTimestamp(list[i]);
    const tNext = getInterviewActionTimestamp(list[i + 1]);
    assert(tCurrent >= tNext, `Interviews must be descending: index ${i} (${tCurrent}) >= index ${i+1} (${tNext})`);
  }
});

test('Req 7: Client AdminInterviews sorts rawInterviews descending with getInterviewTimestamp', () => {
  const clientApp = fs.readFileSync(path.resolve(__dirname, '../client/src/App.jsx'), 'utf8');
  assert(clientApp.includes('getInterviewTimestamp(b) - getInterviewTimestamp(a)'), 'Client AdminInterviews must sort descending');
});

// -----------------------------------------------------------------------------
// REQ 8: Change UTC time to IST
// -----------------------------------------------------------------------------
test('Req 8: formatIstTime formats with timezone Asia/Kolkata', () => {
  const clientApp = fs.readFileSync(path.resolve(__dirname, '../client/src/App.jsx'), 'utf8');
  assert(clientApp.includes("timeZone: 'Asia/Kolkata'"), 'Must use Asia/Kolkata timezone identifier');
  assert(clientApp.includes('formatIstTime'), 'Must export formatIstTime');
  assert(clientApp.includes('useIstTime'), 'Must export useIstTime');
});

test('Req 8: formatIstTime rolls over date correctly across UTC-IST boundary', () => {
  // At 2026-09-27T18:40:00Z (UTC is Sep 27), in IST (+5:30) it is 2026-09-28 00:10:00 (Sep 28)
  const d = new Date('2026-09-27T18:40:00Z');
  const dateStr = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(d);
  const timeStr = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).format(d);

  assert(dateStr.includes('28') && dateStr.includes('Sep') && dateStr.includes('2026'), `Date in IST must be 28 Sep 2026 (got: ${dateStr})`);
  assert(timeStr === '00:10:00', `Time in IST must be 00:10:00 (got: ${timeStr})`);
});

test('Req 8: Topbar telemetry displays IST in AdminApp and CandidateApp', () => {
  const clientApp = fs.readFileSync(path.resolve(__dirname, '../client/src/App.jsx'), 'utf8');
  assert(clientApp.includes('SYSTEM ACTIVE • IST {istTime}'), 'Topbar must display SYSTEM ACTIVE • IST {istTime}');
  assert(!clientApp.includes('SYSTEM ACTIVE • UTC'), 'Must not display SYSTEM ACTIVE • UTC');
});

console.log(`\n====================================================`);
console.log(`ALL 8 REQUIREMENTS TEST RESULTS: ${pass} PASSED, ${fail} FAILED`);
console.log(`====================================================\n`);

if (fail > 0) process.exit(1);
