import { app, generateRecommendation } from './src/index.js';
import crypto from 'node:crypto';

console.log('==================================================');
console.log('RUNNING FULL END-TO-END REQUIREMENTS TEST SUITE');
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

async function run() {
  const server = app.listen(0);
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}/api`;

  try {
    // -------------------------------------------------------------
    // TEST REQUIREMENT 1 & 5: AUTHENTICATION AND ADMIN REGISTRATION
    // -------------------------------------------------------------
    console.log('\n--- 1. Testing Registration and Admin Registration Prevention ---');

    // Attempt to register as admin must be blocked with 403
    const adminRegRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Hacker Admin',
        email: `hacker-${Date.now()}@test.local`,
        password: 'Password123!',
        role: 'admin'
      })
    });
    assert(adminRegRes.status === 403, `Public admin registration returns HTTP 403 Forbidden (got ${adminRegRes.status})`);
    const adminRegJson = await adminRegRes.json();
    assert(adminRegJson.message.includes('Admin accounts cannot be registered publicly'), 'Admin registration blocked with security message');

    // Empty credentials validation
    const emptyLoginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: '', password: '' })
    });
    assert(emptyLoginRes.status === 400, `Empty login returns HTTP 400 Bad Request (got ${emptyLoginRes.status})`);

    // -------------------------------------------------------------
    // TEST REQUIREMENT 3: NEW CANDIDATE JOURNEY STARTS AT STEP 1
    // -------------------------------------------------------------
    console.log('\n--- 2. Testing New Candidate Journey (Step 1 Initialization) ---');

    const testEmail = `new-candidate-${Date.now()}@test.local`;
    const regRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Alex Johnson',
        email: testEmail,
        password: 'Password123!',
        role: 'candidate'
      })
    });
    assert(regRes.status === 201, `Candidate registration succeeded with HTTP 201 (got ${regRes.status})`);
    const regData = await regRes.json();
    assert(regData.user.role === 'candidate', 'Registered user has candidate role');
    assert(regData.user.onboardingStep === 1, `New candidate starts at Step 1 (got ${regData.user.onboardingStep})`);
    assert(regData.user.dossierStatus === 'PENDING', `New candidate dossierStatus is PENDING (got ${regData.user.dossierStatus})`);
    assert(regData.user.assessmentStatus === 'NOT_STARTED', `New candidate assessmentStatus is NOT_STARTED (got ${regData.user.assessmentStatus})`);

    const candidateToken = regData.token;

    // Login again and verify progress preserved at Step 1
    const loginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, password: 'Password123!' })
    });
    assert(loginRes.status === 200, 'Candidate can log back in');
    const loginData = await loginRes.json();
    assert(loginData.user.onboardingStep === 1, `Candidate progress preserved at Step 1 on login (got ${loginData.user.onboardingStep})`);
    assert(loginData.user.dossierStatus === 'PENDING', 'Dossier status remains PENDING on login');

    // Candidate progress endpoint check
    const progressRes = await fetch(`${baseUrl}/candidate/progress`, {
      headers: { Authorization: `Bearer ${candidateToken}` }
    });
    assert(progressRes.status === 200, 'Candidate progress endpoint reachable');
    const progressData = await progressRes.json();
    assert(progressData.onboardingStep === 1, `Candidate progress endpoint reports Step 1 (got ${progressData.onboardingStep})`);
    assert(progressData.dossierStatus === 'PENDING', 'Candidate progress reports dossierStatus PENDING');
    assert(progressData.assessmentStatus === 'NOT_STARTED', 'Candidate progress reports assessmentStatus NOT_STARTED');

    // -------------------------------------------------------------
    // TEST REQUIREMENT 4: ADMIN CANDIDATE LIST SORTED NEWEST FIRST
    // -------------------------------------------------------------
    console.log('\n--- 3. Testing Admin Candidate List Sorted Newest First ---');

    // Generate admin token
    const adminToken = regData.token; // We need admin role token
    const jwt = (await import('jsonwebtoken')).default;
    const testAdminToken = jwt.sign({ sub: 'admin-test-id', role: 'admin', name: 'Admin Test' }, process.env.JWT_SECRET || 'local-prototype-secret-change-me');

    const adminCandidatesRes = await fetch(`${baseUrl}/admin/candidates`, {
      headers: { Authorization: `Bearer ${testAdminToken}` }
    });
    assert(adminCandidatesRes.status === 200, `Admin candidates endpoint reachable (got ${adminCandidatesRes.status})`);
    const candidates = await adminCandidatesRes.json();
    assert(Array.isArray(candidates) && candidates.length > 0, `Admin candidates returned array of length ${candidates.length}`);

    // Verify candidate at index 0 is the newest candidate
    const topCandidate = candidates[0];
    assert(topCandidate.email === testEmail, `Newly registered candidate (${testEmail}) appears at the TOP of the admin list (got ${topCandidate.email})`);

    // Verify all candidates are strictly sorted descending by createdAt
    let strictlyOrdered = true;
    for (let i = 0; i < candidates.length - 1; i++) {
      const dateA = new Date(candidates[i].createdAt || 0).getTime();
      const dateB = new Date(candidates[i + 1].createdAt || 0).getTime();
      if (dateA < dateB) {
        strictlyOrdered = false;
        break;
      }
    }
    assert(strictlyOrdered, 'Candidates are strictly sorted by createdAt DESC (newest first)');

    // -------------------------------------------------------------
    // TEST REQUIREMENT 6: ASSESSMENT RECOMMENDATION AND 6/10 THRESHOLD
    // -------------------------------------------------------------
    console.log('\n--- 4. Testing Recommendation Engine Scores & Thresholds ---');

    const requiredScores = [
      { score: 1.1, shouldRecommend: false },
      { score: 4.5, shouldRecommend: false },
      { score: 5.9, shouldRecommend: false },
      { score: 6.0, shouldRecommend: true },
      { score: 7.0, shouldRecommend: true },
      { score: 8.5, shouldRecommend: true },
      { score: 10.0, shouldRecommend: true }
    ];

    for (const { score, shouldRecommend } of requiredScores) {
      const interview = {
        discipline: 'Computer Science',
        role: 'Software Engineer',
        responses: []
      };
      const rec = generateRecommendation(
        { overall: score, technicalKnowledge: score, problemSolving: score, communication: score },
        interview
      );

      if (!shouldRecommend) {
        assert(rec.recommended === false, `Score ${score}/10: recommended is false`);
        assert(rec.role === null, `Score ${score}/10: role is null`);
        assert(rec.title.includes('No role recommendation'), `Score ${score}/10: title states no role recommendation`);
        assert(rec.reason.includes('below the minimum 6.0/10 threshold'), `Score ${score}/10: reason states < 6.0 threshold`);
      } else {
        assert(rec.recommended === true, `Score ${score}/10: recommended is true`);
        assert(typeof rec.role === 'string' && rec.role.length > 0, `Score ${score}/10: recommended role is ${rec.role}`);
        assert(rec.thresholdMet === true, `Score ${score}/10: thresholdMet is true`);
      }
    }

    // Role matching verification: low candidate cannot get technical role
    const lowCS = generateRecommendation(
      { overall: 1.1, technicalKnowledge: 1.1, problemSolving: 1.0, communication: 2.0 },
      { discipline: 'Computer Science', role: 'Technical Engineer' }
    );
    assert(lowCS.recommended === false && lowCS.role === null, 'Low scoring candidate (1.1/10) cannot receive Software Engineer');

    // High CS candidate receives Software Development Engineer
    const highCS = generateRecommendation(
      { overall: 8.5, technicalKnowledge: 8.5, problemSolving: 8.0, communication: 7.5 },
      { discipline: 'Computer Science', role: 'Technical Engineer' }
    );
    assert(highCS.recommended === true && highCS.role === 'Software Development Engineer', `High CS candidate receives Software Development Engineer (got ${highCS.role})`);

  } finally {
    server.close();
  }

  console.log('\n==================================================');
  console.log(`E2E TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('==================================================');

  if (failed > 0) process.exit(1);
}

run().catch(err => {
  console.error('Test run failed with error:', err);
  process.exit(1);
});
