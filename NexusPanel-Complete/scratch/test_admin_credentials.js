const BASE = 'http://localhost:5000/api';

async function testAdminCredentials() {
  console.log('==================================================');
  console.log('TESTING NEXUSPANEL ADMIN CREDENTIALS UPDATE');
  console.log('==================================================\n');

  // 1. Test NEW Admin Credentials
  console.log('1. Testing NEW Admin Credentials (nexuspanel@gmail.com / Nullpointers10*)...');
  const loginRes = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'nexuspanel@gmail.com', password: 'Nullpointers10*' })
  });
  if (!loginRes.ok) {
    const text = await loginRes.text();
    throw new Error(`New admin login failed with HTTP ${loginRes.status}: ${text}`);
  }
  const loginData = await loginRes.json();
  console.log(`[PASS] Login successful for nexuspanel@gmail.com.`);
  console.log(`[PASS] Auth token received: ${loginData.token ? 'YES' : 'NO'}`);
  console.log(`[PASS] User Role: ${loginData.user?.role}`);

  if (loginData.user?.role !== 'admin') {
    throw new Error(`Expected role 'admin', received '${loginData.user?.role}'`);
  }

  // Verify Admin API access
  const statsRes = await fetch(`${BASE}/admin/stats`, {
    headers: { Authorization: `Bearer ${loginData.token}` }
  });
  if (!statsRes.ok) {
    throw new Error(`Admin API access failed with HTTP ${statsRes.status}`);
  }
  const statsData = await statsRes.json();
  console.log(`[PASS] Admin API access verified (/api/admin/stats). Candidate count: ${statsData.candidates}, Interviews: ${statsData.interviews}`);

  // 2. Test OLD Admin Credentials 1: admin@nexuspanel.gov.in / admin123
  console.log('\n2. Testing OLD Admin Credentials (admin@nexuspanel.gov.in / admin123)...');
  const oldLogin1 = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@nexuspanel.gov.in', password: 'admin123' })
  });
  if (oldLogin1.status === 401) {
    console.log(`[PASS] Old admin credentials (admin@nexuspanel.gov.in) correctly REJECTED with HTTP 401 Unauthorized.`);
  } else {
    throw new Error(`Old admin credentials should have returned 401, but got HTTP ${oldLogin1.status}`);
  }

  // 3. Test OLD Admin Credentials 2: admin@pswb01.local / Admin@123
  console.log('\n3. Testing OLD Admin Credentials (admin@pswb01.local / Admin@123)...');
  const oldLogin2 = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@pswb01.local', password: 'Admin@123' })
  });
  if (oldLogin2.status === 401) {
    console.log(`[PASS] Old admin credentials (admin@pswb01.local) correctly REJECTED with HTTP 401 Unauthorized.`);
  } else {
    throw new Error(`Old admin credentials should have returned 401, but got HTTP ${oldLogin2.status}`);
  }

  console.log('\n==================================================');
  console.log('ALL ADMIN CREDENTIAL TESTS PASSED (3/3)');
  console.log('==================================================');
}

testAdminCredentials().catch(err => {
  console.error('Test Failed:', err.message);
  process.exit(1);
});
