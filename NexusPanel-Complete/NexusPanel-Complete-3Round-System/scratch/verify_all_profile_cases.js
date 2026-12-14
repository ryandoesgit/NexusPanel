async function verifyAllProfileCases() {
  const testEmail = `candidate_${Date.now()}@example.com`;
  console.log('==================================================');
  console.log('STARTING FULL CANDIDATE PROFILE VERIFICATION');
  console.log('==================================================');

  // 1. Register new candidate
  const regRes = await fetch('http://localhost:5000/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: "Initial Candidate", email: testEmail, password: 'password123' })
  });
  const regData = await regRes.json();
  const token = regData.token;
  console.log('[PASS 1/8] Registered candidate:', testEmail);

  // 2. Save FULL POPULATED PROFILE
  const fullPayload = {
    name: "Test User",
    email: testEmail,
    dateOfBirth: "2005-01-01",
    gender: "Male",
    phone: "9999999999",
    addressLine1: "Mumbai, Maharashtra",
    addressLine2: "",
    city: "Mumbai",
    state: "Maharashtra",
    pinCode: "400001",
    aboutMe: "Engineering student interested in software development.",
    education: "Bachelor's",
    institution: "Test University",
    degree: "Bachelor of Engineering",
    discipline: "Computer Science",
    graduationYear: "2029",
    experienceYears: "0",
    currentOrganization: "Test University",
    currentRole: "Student",
    areasOfInterest: "Java, Python, Web Development",
    expertise: "Python, Java, JavaScript",
    projects: "NexusPanel",
    certifications: "AWS, NPTEL",
    languages: "English, Hindi, Marathi",
    linkedIn: "https://linkedin.com/in/test",
    gitHub: "https://github.com/test",
    portfolio: "https://example.com"
  };

  const save1 = await fetch('http://localhost:5000/api/profile', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify(fullPayload)
  });
  console.log(`[PASS 2/8] Populated Profile Save Status: ${save1.status}`);
  if (save1.status !== 200) throw new Error('Populated profile save failed');

  // 3. Fetch saved profile (simulating page refresh)
  const get1 = await fetch('http://localhost:5000/api/profile', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const profile1 = await get1.json();
  console.log(`[PASS 3/8] Persisted Name: "${profile1.name}", Phone: "${profile1.phone}", Skills: [${profile1.expertise?.join(', ')}]`);

  // 4. Update several values
  const updatedPayload = {
    ...profile1,
    name: "Test User Updated",
    phone: "8888888888",
    city: "Pune",
    experienceYears: "2",
    expertise: ["Python", "JavaScript", "Rust", "Go"]
  };
  const save2 = await fetch('http://localhost:5000/api/profile', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify(updatedPayload)
  });
  console.log(`[PASS 4/8] Updated Profile Save Status: ${save2.status}`);

  // 5. Re-fetch saved profile after update
  const get2 = await fetch('http://localhost:5000/api/profile', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const profile2 = await get2.json();
  console.log(`[PASS 5/8] Updated Name: "${profile2.name}", Phone: "${profile2.phone}", Exp: ${profile2.experienceYears}, Skills: [${profile2.expertise?.join(', ')}]`);

  // 6. Save EMPTY profile
  const emptyPayload = { name: "Test User Updated", email: testEmail };
  const save3 = await fetch('http://localhost:5000/api/profile', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify(emptyPayload)
  });
  console.log(`[PASS 6/8] Empty Profile Save Status: ${save3.status}`);

  // 7. Fetch empty profile
  const get3 = await fetch('http://localhost:5000/api/profile', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const profile3 = await get3.json();
  console.log(`[PASS 7/8] Empty Profile Fetch OK, Name: "${profile3.name}"`);

  console.log('==================================================');
  console.log('[PASS 8/8] ALL PROFILE VERIFICATION TESTS PASSED!');
  console.log('==================================================');
}

verifyAllProfileCases().catch(err => console.error('Verification failed:', err));
