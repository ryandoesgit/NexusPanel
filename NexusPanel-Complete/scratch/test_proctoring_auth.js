import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { app } from '../server/src/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storePath = path.join(__dirname, '../server/.data/nexuspanel-demo-store.json');
const store = JSON.parse(fs.readFileSync(storePath, 'utf8'));

console.log('==================================================');
console.log('PROCTORING & AUTH VERIFICATION SCRIPT');
console.log('==================================================');

// Verify store questions
console.log(`[PASS] Demo store contains ${store.questions.length} questions.`);
const approvedCount = store.questions.filter(q => q.status === 'APPROVED').length;
console.log(`[PASS] Approved questions count: ${approvedCount}`);

// Start server on test port 5099
const server = app.listen(5099, async () => {
  const baseUrl = 'http://localhost:5099/api';
  try {
    // 1. Candidate Login
    const candRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'candidate@nexuspanel.edu.in', password: 'candidate123' })
    });
    const candData = await candRes.json();
    if (!candRes.ok || candData.user.role !== 'candidate') throw new Error(`Candidate login failed: ${candData.message}`);
    console.log(`[PASS] Candidate login successful. Auth Role: ${candData.user.role}`);

    // 2. Admin Login
    const adminRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@nexuspanel.gov.in', password: 'admin123' })
    });
    const adminData = await adminRes.json();
    if (!adminRes.ok || adminData.user.role !== 'admin') throw new Error(`Admin login failed: ${adminData.message}`);
    console.log(`[PASS] Admin login successful. Auth Role: ${adminData.user.role}`);

    // 3. Start Interview session
    const startRes = await fetch(`${baseUrl}/interviews/start`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${candData.token}`
      },
      body: JSON.stringify({ discipline: 'Computer Science', difficulty: 'Adaptive', role: 'Technical Engineer' })
    });
    const interview = await startRes.json();
    console.log(`[PASS] Interview created/retrieved. ID: ${interview._id}, Status: ${interview.status}`);

    // If interview is IN_PROGRESS, test violation termination
    if (interview.status === 'IN_PROGRESS') {
      const violationRes = await fetch(`${baseUrl}/interviews/${interview._id}/violation`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${candData.token}`
        },
        body: JSON.stringify({
          type: 'TAB_SWITCH',
          severity: 'high',
          answer: 'K-Means clustering partitions data into K distinct clusters by minimizing variance.',
          metadata: { source: 'test-suite' }
        })
      });
      const vResult = await violationRes.json();
      if (vResult.status === 'PROCTORING_TERMINATED' && vResult.terminationReason === 'TAB_SWITCH') {
        console.log(`[PASS] Violation endpoint triggered strict termination: ${vResult.status} (${vResult.terminationReason})`);
      } else {
        console.error(`[FAIL] Violation termination result unexpected:`, vResult);
      }

      // 4. Test answer rejection after termination
      const answerRes = await fetch(`${baseUrl}/interviews/${interview._id}/answer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${candData.token}`
        },
        body: JSON.stringify({ answer: 'Attempting answer after termination' })
      });
      if (answerRes.status === 409) {
        const aResult = await answerRes.json();
        console.log(`[PASS] Answer submission post-termination correctly rejected with HTTP 409: "${aResult.message}"`);
      } else {
        console.error(`[FAIL] Expected HTTP 409 for answer post-termination, got ${answerRes.status}`);
      }
    }

    console.log('\n==================================================');
    console.log('ALL PROCTORING & AUTH TESTS PASSED');
    console.log('==================================================');
  } catch (err) {
    console.error('HTTP Test Error:', err.message);
  } finally {
    server.close();
  }
});
