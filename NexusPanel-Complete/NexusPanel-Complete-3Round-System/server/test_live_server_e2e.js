import assert from 'assert';
import jwt from 'jsonwebtoken';

console.log('====================================================');
console.log('TESTING LIVE SERVERS (PORT 5000 & PORT 5173)');
console.log('====================================================\n');

let pass = 0;
let fail = 0;
async function test(name, fn) {
  try {
    await fn();
    console.log(`[PASS] ${name}`);
    pass++;
  } catch (err) {
    console.error(`[FAIL] ${name}:`, err.message);
    fail++;
  }
}

async function run() {
  const baseUrl = 'http://localhost:5000/api';
  const clientUrl = 'http://localhost:5173';
  const jwtSecret = process.env.JWT_SECRET || 'local-prototype-secret-change-me';

  // Test 1: Vite dev server is serving index.html
  await test('Vite server (port 5173) responds with HTTP 200', async () => {
    const res = await fetch(`${clientUrl}/`);
    assert.strictEqual(res.status, 200, `Expected 200, got ${res.status}`);
    const html = await res.text();
    assert(html.includes('<div id="root"></div>'), 'Index HTML must include root div');
  });

  // Test 2: Vite serves updated App.jsx with all 8 requirements
  await test('Vite server serves updated App.jsx with all 8 requirements', async () => {
    const res = await fetch(`${clientUrl}/src/App.jsx`);
    assert.strictEqual(res.status, 200);
    const code = await res.text();
    // Req 1: DOB max 2026
    assert(code.includes('2026-12-31'), 'App.jsx must include 2026-12-31');
    assert(code.includes('Date of Birth cannot be beyond December 31, 2026.'), 'App.jsx must include DOB validation error');
    // Req 3: About Us
    assert(code.includes('AboutUsPage'), 'App.jsx must include AboutUsPage component');
    assert(code.includes('/student/about'), 'App.jsx must link to /student/about');
    assert(code.includes('PSWB01'), 'App.jsx must include PSWB01 in About Us');
    // Req 4: Remove Google
    assert(!code.includes('Continue with Google'), 'App.jsx must NOT include Continue with Google');
    assert(!code.includes('handleGoogleLogin'), 'App.jsx must NOT include handleGoogleLogin');
    // Req 5: getUserMedia audio and video
    assert(code.includes('audio: true') && code.includes('video: true'), 'Must request audio & video together');
    // Req 6: Guidelines & >2 faces
    assert(code.includes('assessment-guidelines-box'), 'Must display assessment guidelines');
    assert(code.includes('count > 2'), 'Must check count > 2 for multiple faces');
    // Req 7: Sort newest first
    assert(code.includes('getInterviewTimestamp(b) - getInterviewTimestamp(a)'), 'Must sort interviews descending in AdminInterviews');
    // Req 8: IST Time
    assert(code.includes('Asia/Kolkata'), 'Must use Asia/Kolkata timezone in useIstTime');
    assert(code.includes('SYSTEM ACTIVE • IST'), 'Must display IST telemetry');
  });

  // Test 3: Vite serves updated App.css
  await test('Vite server serves updated App.css with label gap & nav font', async () => {
    const res = await fetch(`${clientUrl}/src/App.css`);
    assert.strictEqual(res.status, 200);
    const css = await res.text();
    // Req 2: Label gap
    assert(css.includes('.profile-section-card label'), 'Must style .profile-section-card label');
    assert(css.includes('flex-direction: column') && css.includes('gap: 8px'), 'Must have flex column with gap: 8px');
    assert(css.includes('padding: 9px 12px'), 'Must have padding: 9px 12px for inputs');
    // Req 3: Nav font size & sidebar
    assert(css.includes('font-size: 0.95rem') && css.includes('font-weight: 600'), 'Nav items must have 0.95rem / 600 font');
    assert(css.includes('width: 235px'), 'Sidebar must be 235px wide');
  });

  // Test 4: Candidate Registration & Authentication
  const testCandidateEmail = `cand-${Date.now()}@test.local`;
  let candidateToken = '';
  await test('Candidate registration returns JWT token and candidate profile', async () => {
    const res = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testCandidateEmail,
        password: 'Password123!',
        name: 'Test Candidate',
        role: 'candidate',
        dateOfBirth: '2026-05-15'
      })
    });
    assert.strictEqual(res.status, 201, `Expected 201, got ${res.status}`);
    const data = await res.json();
    assert(data.token, 'Must return token');
    assert.strictEqual(data.user.role, 'candidate');
    candidateToken = data.token;
  });

  // Test 5: Candidate Profile DOB Validation & Expertise Setup (Req 1)
  await test('Req 1 (Live API): DOB in 2026 is accepted', async () => {
    const res = await fetch(`${baseUrl}/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${candidateToken}` },
      body: JSON.stringify({ dateOfBirth: '2026-12-31', discipline: 'Computer Science', expertise: ['Java', 'Algorithms'] })
    });
    assert.strictEqual(res.status, 200, `Expected 200, got ${res.status}`);
    const data = await res.json();
    assert.strictEqual(data.dateOfBirth, '2026-12-31');
  });

  await test('Req 1 (Live API): DOB before 2026 is accepted', async () => {
    const res = await fetch(`${baseUrl}/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${candidateToken}` },
      body: JSON.stringify({ dateOfBirth: '1998-07-22' })
    });
    assert.strictEqual(res.status, 200, `Expected 200, got ${res.status}`);
    const data = await res.json();
    assert.strictEqual(data.dateOfBirth, '1998-07-22');
  });

  await test('Req 1 (Live API): DOB in 2027 is rejected with HTTP 400', async () => {
    const res = await fetch(`${baseUrl}/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${candidateToken}` },
      body: JSON.stringify({ dateOfBirth: '2027-01-01' })
    });
    assert.strictEqual(res.status, 400, `Expected 400, got ${res.status}`);
    const data = await res.json();
    assert.strictEqual(data.message, 'Date of Birth cannot be beyond December 31, 2026.');
  });

  await test('Req 1 (Live API): DOB in 2035 is rejected with HTTP 400', async () => {
    const res = await fetch(`${baseUrl}/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${candidateToken}` },
      body: JSON.stringify({ dateOfBirth: '2035-12-25' })
    });
    assert.strictEqual(res.status, 400, `Expected 400, got ${res.status}`);
  });

  await test('Req 1 (Live API): Register with DOB > 2026 is rejected with HTTP 400', async () => {
    const res = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: `future-${Date.now()}@test.local`,
        password: 'password123',
        name: 'Future Person',
        dateOfBirth: '2028-03-10'
      })
    });
    assert.strictEqual(res.status, 400, `Expected 400, got ${res.status}`);
    const data = await res.json();
    assert.strictEqual(data.message, 'Date of Birth cannot be beyond December 31, 2026.');
  });

  // Test 6: Admin Authentication & Interview Review sorting (Req 7)
  const adminToken = jwt.sign({ sub: 'admin-live-test', role: 'admin', name: 'Admin Live' }, jwtSecret);

  await test('Req 7 (Live API): Admin interviews list is strictly sorted newest first', async () => {
    const res = await fetch(`${baseUrl}/admin/interviews`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.strictEqual(res.status, 200, `Expected 200, got ${res.status}`);
    const interviews = await res.json();
    assert(Array.isArray(interviews), 'Must return array of interviews');
    assert(interviews.length > 0, 'Must have interviews');

    const getTimestamp = (item) => {
      const candidates = [item.updatedAt, item.completedAt, item.submittedAt, item.terminatedAt, item.startedAt, item.createdAt];
      for (const c of candidates) {
        if (c) {
          const t = new Date(c).getTime();
          if (!isNaN(t)) return t;
        }
      }
      return 0;
    };

    for (let i = 0; i < interviews.length - 1; i++) {
      const t1 = getTimestamp(interviews[i]);
      const t2 = getTimestamp(interviews[i + 1]);
      assert(t1 >= t2, `Item at index ${i} (${t1}) must be >= index ${i + 1} (${t2})`);
    }
  });

  // Test 7: Start new interview session via API
  let newInterviewId = '';
  await test('Candidate can start interview session', async () => {
    const res = await fetch(`${baseUrl}/interviews/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${candidateToken}` },
      body: JSON.stringify({ discipline: 'Computer Science', difficulty: 'Adaptive', level: 'Adaptive', role: 'Technical Engineer' })
    });
    assert.strictEqual(res.status, 201, `Expected 201, got ${res.status}`);
    const data = await res.json();
    assert(data._id, 'Interview session must return _id');
    assert.strictEqual(data.status, 'IN_PROGRESS');
    newInterviewId = data._id;
  });

  // Verify that the newly started interview is now at the top of admin interviews
  await test('Req 7 (Live API): Newly started interview appears at the very top of Admin interviews', async () => {
    const res = await fetch(`${baseUrl}/admin/interviews`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const interviews = await res.json();
    assert.strictEqual(interviews[0]._id, newInterviewId, 'Newest interview must be the first element');
    assert.strictEqual(interviews[0].status, 'IN_PROGRESS', 'Newest interview status must be IN_PROGRESS');
  });

  console.log(`\n====================================================`);
  console.log(`LIVE SERVER TEST RESULTS: ${pass} PASSED, ${fail} FAILED`);
  console.log(`====================================================\n`);

  if (fail > 0) process.exit(1);
}

run();
