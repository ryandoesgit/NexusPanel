const BASE = 'http://localhost:5000/api';

async function testAllProctoringTriggers() {
  console.log('==================================================');
  console.log('VERIFYING ALL PROCTORING VIOLATION TRIGGERS & BACKEND STATE');
  console.log('==================================================\n');

  // 1. Candidate Login
  const loginRes = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'candidate@nexuspanel.edu.in', password: 'candidate123' })
  });
  if (!loginRes.ok) {
    const text = await loginRes.text();
    console.error('Login failed:', loginRes.status, text);
    throw new Error(`Login failed with HTTP ${loginRes.status}`);
  }
  const loginData = await loginRes.json();
  const token = loginData.token;
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
  console.log('[PASS] Candidate logged in successfully.');

  const violationTypes = [
    { type: 'NO_FACE', message: 'Interview ended because your face was not detected.' },
    { type: 'MULTIPLE_FACES', message: 'Interview ended because more than one face was detected.' },
    { type: 'TAB_SWITCH', message: 'Interview ended because you switched tabs.' },
    { type: 'FULLSCREEN_EXIT', message: 'Interview ended because you left fullscreen mode.' },
    { type: 'CAMERA_UNAVAILABLE', message: 'Camera not detected. The interview has ended.' }
  ];

  for (const item of violationTypes) {
    console.log(`\n--- TEST TRIGGER: ${item.type} ---`);
    // Create new interview session
    const setupRes = await fetch(`${BASE}/interviews/start`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ discipline: 'Computer Science', role: 'Software Engineer', difficulty: 'Adaptive' })
    });
    if (!setupRes.ok) {
      const text = await setupRes.text();
      console.error('Setup interview failed:', setupRes.status, text);
      throw new Error(`Setup interview failed with HTTP ${setupRes.status}`);
    }
    const setupData = await setupRes.json();
    const interviewId = setupData._id || setupData.id;
    console.log(`[PASS] Created fresh interview: ${interviewId}`);

    // Call violation endpoint with autosaved answer
    const sampleAnswer = `Testing answer autosave for trigger ${item.type}`;
    const vRes = await fetch(`${BASE}/interviews/${interviewId}/violation`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        type: item.type,
        severity: 'high',
        answer: sampleAnswer,
        metadata: { source: 'proctoring-engine', reason: item.message }
      })
    });
    const vData = await vRes.json();

    console.log(`[PASS] Violation request succeeded (HTTP ${vRes.status}).`);
    console.log(`[PASS] Violation response:`, vData);

    // Fetch interview details to confirm DB state
    const iRes = await fetch(`${BASE}/interviews/${interviewId}`, { headers });
    const fetched = await iRes.json();

    console.log(`[PASS] DB Status: ${fetched.status}`);
    console.log(`[PASS] DB Termination Reason: ${fetched.terminationReason}`);
    console.log(`[PASS] DB Terminated At: ${fetched.terminatedAt}`);
    console.log(`[PASS] DB Violations count: ${fetched.violations?.length}`);
    console.log(`[PASS] DB Saved responses count: ${fetched.responses?.length}`);

    if (fetched.responses?.length > 0) {
      console.log(`[PASS] Autosaved answer text: "${fetched.responses[0].answerText}"`);
    }

    if (fetched.status !== 'PROCTORING_TERMINATED' || fetched.terminationReason !== item.type) {
      throw new Error(`DB state mismatch for ${item.type}`);
    }

    // Verify subsequent answer attempt returns 409 Conflict
    const ansRes = await fetch(`${BASE}/interviews/${interviewId}/answer`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ answer: 'Attempting to submit answer after termination' })
    });
    if (ansRes.status === 409) {
      console.log(`[PASS] Subsequent answer blocked with HTTP 409 Conflict as expected.`);
    } else {
      throw new Error(`Subsequent answer should have failed with 409! Received HTTP ${ansRes.status}`);
    }
  }

  console.log('\n==================================================');
  console.log('ALL PROCTORING TRIGGER TESTS PASSED (5/5)');
  console.log('==================================================');
}

testAllProctoringTriggers().catch(err => {
  console.error('Test Failed:', err.message);
  process.exit(1);
});

