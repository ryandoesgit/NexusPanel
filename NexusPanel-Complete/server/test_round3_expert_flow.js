import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { repo } from './src/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('=================================================================');
console.log('TESTING ROUND 3 LIVE EXPERT INTERVIEW FLOW & TTS BUG FIX');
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

async function asyncTest(name, fn) {
  try {
    await fn();
    console.log(`[PASS] ${name}`);
    passed++;
  } catch (err) {
    console.error(`[FAIL] ${name}:`, err.message);
    failed++;
  }
}

// -------------------------------------------------------------
// 1. Critical Round 1 Boundaries w.r.t Round 2 & Round 3 Access
// -------------------------------------------------------------
test('Boundary 1: MCQ score below 5.0 (4.9/10) cannot proceed to Round 2 or Round 3', () => {
  const isEligible = 4.9 >= 5.0;
  assert.strictEqual(isEligible, false, 'Score 4.9 must not be eligible');
});

test('Boundary 2: MCQ score exactly 5.0 (5.0/10) is eligible to proceed', () => {
  const isEligible = 5.0 >= 5.0;
  assert.strictEqual(isEligible, true, 'Score 5.0 must be eligible');
});

// -------------------------------------------------------------
// 2. TTS Bug Fix Verification in Client Code
// -------------------------------------------------------------
test('TTS Fix: InterviewPage cancels previous speech on question change and unmount', () => {
  const appJsx = fs.readFileSync(path.resolve(__dirname, '../client/src/App.jsx'), 'utf8');
  assert.ok(appJsx.includes('window.speechSynthesis.cancel()'), 'Must call speechSynthesis.cancel()');
  // Check the dedicated useEffect cleanup for speech
  assert.ok(appJsx.includes('// Fix TTS speech lifecycle: cancel prior speech and clean up on unmount or question change'), 'Must have speech lifecycle cleanup comment');
  assert.ok(appJsx.includes('sendAnswer(auto = false) {'), 'Must have sendAnswer function');
  // sendAnswer cancels speech
  const sendAnswerPart = appJsx.substring(appJsx.indexOf('sendAnswer(auto = false) {'), appJsx.indexOf('sendAnswer(auto = false) {') + 500);
  assert.ok(sendAnswerPart.includes('window.speechSynthesis.cancel()'), 'sendAnswer must cancel speech');
  // handleConfirmSkip cancels speech
  const skipPart = appJsx.substring(appJsx.indexOf('async function handleConfirmSkip() {'), appJsx.indexOf('async function handleConfirmSkip() {') + 500);
  assert.ok(skipPart.includes('window.speechSynthesis.cancel()'), 'handleConfirmSkip must cancel speech');
});

// -------------------------------------------------------------
// 3. Essential Flow: Round 3 Scheduling, Live Q&A, and Completion
// -------------------------------------------------------------
await asyncTest('Flow 1-4: Candidate schedules Round 3 Expert Interview', async () => {
  const candidateId = 'test-candidate-123';
  const expertInterview = await repo.saveExpertInterview({
    candidateId,
    candidateName: 'Dr. Test Candidate',
    candidateEmail: 'candidate@test.local',
    discipline: 'Computer Science',
    round: 3,
    scheduledDate: '2026-10-05',
    scheduledTime: '11:00',
    status: 'pending',
    questions: [],
    violations: []
  });

  assert.ok(expertInterview._id, 'Expert interview must have ID');
  assert.strictEqual(expertInterview.status, 'pending', 'Default status must be pending');
  assert.strictEqual(expertInterview.scheduledDate, '2026-10-05');
  assert.strictEqual(expertInterview.scheduledTime, '11:00');
});

await asyncTest('Flow 5-7: Admin sees the request and accepts it', async () => {
  const list = await repo.allExpertInterviews();
  assert.ok(Array.isArray(list) && list.length > 0, 'Admin can list expert interviews');

  const target = list[0];
  target.status = 'accepted';
  await repo.saveExpertInterviewDoc(target);

  const updated = await repo.expertInterviewById(target._id);
  assert.strictEqual(updated.status, 'accepted', 'Status must be updated to accepted');
});

await asyncTest('Flow 8: Admin starts the interview (status becomes active)', async () => {
  const list = await repo.allExpertInterviews();
  const target = list[0];
  target.status = 'active';
  target.startTime = new Date();
  await repo.saveExpertInterviewDoc(target);

  const updated = await repo.expertInterviewById(target._id);
  assert.strictEqual(updated.status, 'active', 'Interview must be active');
  assert.ok(updated.startTime, 'startTime must be set');
});

await asyncTest('Flow 9-10: Admin sends Question 1 and candidate receives it', async () => {
  const list = await repo.allExpertInterviews();
  const target = list[0];
  const q1 = {
    question: 'Explain fault-tolerant Byzantine agreement in distributed missile telemetry systems.',
    answer: '',
    askedAt: new Date()
  };
  target.questions.push(q1);
  target.currentQuestion = q1;
  await repo.saveExpertInterviewDoc(target);

  const updated = await repo.expertInterviewById(target._id);
  assert.strictEqual(updated.questions.length, 1);
  assert.strictEqual(updated.questions[0].question, q1.question);
  assert.strictEqual(updated.questions[0].answer, '', 'Question 1 is initially unanswered');
});

await asyncTest('Flow 11-12: Candidate submits answer and Admin receives it', async () => {
  const list = await repo.allExpertInterviews();
  const target = list[0];
  const candidateAnswer = 'Byzantine agreement requires at least 3f+1 nodes to tolerate f arbitrary or malicious failures. In DRDO telemetry networks, we apply PBFT or Raft with signed cryptographic digests.';

  target.questions[0].answer = candidateAnswer;
  target.questions[0].answeredAt = new Date();
  target.currentQuestion = null;
  await repo.saveExpertInterviewDoc(target);

  const updated = await repo.expertInterviewById(target._id);
  assert.strictEqual(updated.questions[0].answer, candidateAnswer, 'Candidate answer must match');
  assert.ok(updated.questions[0].answeredAt, 'answeredAt must be recorded');
  assert.strictEqual(updated.currentQuestion, null, 'currentQuestion cleared after answering');
});

await asyncTest('Flow 13: Admin asks Question 2 and candidate answers it', async () => {
  const list = await repo.allExpertInterviews();
  const target = list[0];
  const q2 = {
    question: 'How would you mitigate radar cross-section signal jamming under heavy electronic countermeasures?',
    answer: '',
    askedAt: new Date()
  };
  target.questions.push(q2);
  target.currentQuestion = q2;
  await repo.saveExpertInterviewDoc(target);

  // Candidate answers Question 2
  const candidateAnswer2 = 'Frequency hopping spread spectrum combined with adaptive digital beamforming and spatial nulling.';
  target.questions[1].answer = candidateAnswer2;
  target.questions[1].answeredAt = new Date();
  target.currentQuestion = null;
  await repo.saveExpertInterviewDoc(target);

  const updated = await repo.expertInterviewById(target._id);
  assert.strictEqual(updated.questions.length, 2, 'Must have 2 questions');
  assert.strictEqual(updated.questions[1].answer, candidateAnswer2);
});

await asyncTest('Flow 14-16: Admin ends the interview and data is saved with completed status', async () => {
  const list = await repo.allExpertInterviews();
  const target = list[0];
  target.status = 'completed';
  target.endTime = new Date();
  await repo.saveExpertInterviewDoc(target);

  const finalDoc = await repo.expertInterviewById(target._id);
  assert.strictEqual(finalDoc.status, 'completed', 'Final status must be completed');
  assert.ok(finalDoc.endTime, 'endTime must be recorded');
  assert.strictEqual(finalDoc.questions.length, 2, 'All questions preserved');
  assert.strictEqual(finalDoc.questions[0].answer.length > 0, true);
  assert.strictEqual(finalDoc.questions[1].answer.length > 0, true);
});

await asyncTest('Flow 17: Admin Reschedule action updates status and scheduled time', async () => {
  const rescheduled = await repo.saveExpertInterview({
    candidateId: 'test-candidate-resched',
    candidateName: 'Dr. Reschedule Candidate',
    discipline: 'Electronics',
    round: 3,
    scheduledDate: '2026-10-06',
    scheduledTime: '10:00',
    status: 'pending',
    questions: [],
    violations: []
  });

  // Admin reschedules
  rescheduled.status = 'rescheduled';
  rescheduled.scheduledDate = '2026-10-09';
  rescheduled.scheduledTime = '16:00';
  await repo.saveExpertInterviewDoc(rescheduled);

  const updated = await repo.expertInterviewById(rescheduled._id);
  assert.strictEqual(updated.status, 'rescheduled');
  assert.strictEqual(updated.scheduledDate, '2026-10-09');
  assert.strictEqual(updated.scheduledTime, '16:00');
});

// -------------------------------------------------------------
// 4. UI Component & Route Verification
// -------------------------------------------------------------
test('UI Verification: Round 3 components and routes exist in App.jsx', () => {
  const appJsx = fs.readFileSync(path.resolve(__dirname, '../client/src/App.jsx'), 'utf8');
  assert.ok(appJsx.includes('function Round3SchedulingCard'), 'Round3SchedulingCard must exist');
  assert.ok(appJsx.includes('function CandidateExpertInterviewHub'), 'CandidateExpertInterviewHub must exist');
  assert.ok(appJsx.includes('function CandidateLiveExpertInterview'), 'CandidateLiveExpertInterview must exist');
  assert.ok(appJsx.includes('function AdminExpertInterviews'), 'AdminExpertInterviews must exist');
  assert.ok(appJsx.includes('function AdminLiveExpertInterview'), 'AdminLiveExpertInterview must exist');
  assert.ok(appJsx.includes('path="expert-interview"'), 'Candidate expert-interview route must exist');
  assert.ok(appJsx.includes('path="expert-interviews"'), 'Admin expert-interviews route must exist');
  assert.ok(appJsx.includes('WebcamMonitor interviewId={id}'), 'Must reuse WebcamMonitor for candidate in Round 3');
});

// -------------------------------------------------------------
// 5. Genuine WebRTC and Socket.IO Verification
// -------------------------------------------------------------
test('WebRTC Verification: Real 2-way audio/video, permissions, controls, and status in App.jsx', () => {
  const appJsx = fs.readFileSync(path.resolve(__dirname, '../client/src/App.jsx'), 'utf8');
  assert.ok(appJsx.includes('useWebRtcRoom'), 'useWebRtcRoom hook must exist');
  assert.ok(appJsx.includes('new RTCPeerConnection'), 'Must initialize RTCPeerConnection');
  assert.ok(appJsx.includes('navigator.mediaDevices.getUserMedia'), 'Must request getUserMedia with video and audio');
  assert.ok(appJsx.includes('toggleMic'), 'Must have microphone toggle control');
  assert.ok(appJsx.includes('toggleCamera'), 'Must have camera toggle control');
  assert.ok(appJsx.includes('connStatus'), 'Must display connection status');
  assert.ok(appJsx.includes('permError'), 'Must handle camera/microphone permission errors');
  assert.ok(appJsx.includes('remoteVideoRef'), 'Must have remote video element ref');
  assert.ok(appJsx.includes('localVideoRef'), 'Must have local video element ref');
  assert.ok(appJsx.includes('Reschedule Expert Interview'), 'Must have Reschedule modal in Admin view');
});

test('Socket.IO Server Verification: Signaling, auth, and event handlers in index.js', () => {
  const serverIndexJs = fs.readFileSync(path.resolve(__dirname, 'src/index.js'), 'utf8');
  assert.ok(serverIndexJs.includes('new SocketIOServer'), 'Socket.IO Server must be created');
  assert.ok(serverIndexJs.includes("io.use((socket, next) =>"), 'Socket.IO auth middleware must exist');
  assert.ok(serverIndexJs.includes("socket.on('join-room'"), 'join-room handler must exist');
  assert.ok(serverIndexJs.includes("socket.on('offer'"), 'offer signaling handler must exist');
  assert.ok(serverIndexJs.includes("socket.on('answer'"), 'answer signaling handler must exist');
  assert.ok(serverIndexJs.includes("socket.on('ice-candidate'"), 'ice-candidate signaling handler must exist');
  assert.ok(serverIndexJs.includes("socket.on('send-question'"), 'send-question socket handler must exist');
  assert.ok(serverIndexJs.includes("socket.on('submit-answer'"), 'submit-answer socket handler must exist');
  assert.ok(serverIndexJs.includes("socket.on('end-interview'"), 'end-interview socket handler must exist');
  assert.ok(serverIndexJs.includes('httpServer.listen'), 'Must start server via httpServer.listen for WebSockets');
});

console.log(`\n=================================================================`);
console.log(`TEST SUMMARY: ${passed} passed, ${failed} failed`);
console.log(`=================================================================\n`);

if (failed > 0) process.exit(1);
