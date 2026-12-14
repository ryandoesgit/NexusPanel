async function testPromptPayload() {
  const testEmail = `candidate_${Date.now()}@example.com`;
  const regRes = await fetch('http://localhost:5000/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: "Test User", email: testEmail, password: 'password123' })
  });
  const regData = await regRes.json();
  const token = regData.token;

  const testPayload = {
    name: "Test User",
    dateOfBirth: "2005-01-01",
    gender: "Male",
    phone: "9999999999",
    email: testEmail,
    addressLine1: "Mumbai, Maharashtra",
    addressLine2: "",
    city: "Mumbai",
    state: "Maharashtra",
    pinCode: "400001",
    aboutMe: "Engineering student interested in software development.",
    education: "Bachelor's",
    institution: "Test University",
    degree: "Bachelor of Engineering",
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

  console.log('Sending full user prompt payload to PUT /api/profile...');
  const res = await fetch('http://localhost:5000/api/profile', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(testPayload)
  });

  console.log('HTTP Status:', res.status);
  const responseBody = await res.json();
  console.log('Response Body:', responseBody);
}

testPromptPayload();
