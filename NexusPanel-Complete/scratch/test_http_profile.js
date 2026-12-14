async function testDoubleSave() {
  const testEmail = `candidate_${Date.now()}@example.com`;
  const regRes = await fetch('http://localhost:5000/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: "Initial Name", email: testEmail, password: 'password123' })
  });
  const regData = await regRes.json();
  const token = regData.token;

  // Fetch initial profile
  const get1 = await fetch('http://localhost:5000/api/profile', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  let profile = await get1.json();
  console.log('Initial profile:', profile);

  // Fill profile fields as frontend state would
  profile = {
    ...profile,
    name: "Test User",
    dateOfBirth: "2005-01-01",
    gender: "Male",
    phone: "9999999999",
    addressLine1: "Mumbai, Maharashtra",
    addressLine2: "",
    city: "Mumbai",
    state: "Maharashtra",
    pinCode: "400001",
    aboutMe: "Engineering student interested in software development.",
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

  // FIRST SAVE
  console.log('\n--- FIRST SAVE ---');
  const put1 = await fetch('http://localhost:5000/api/profile', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(profile)
  });
  console.log('First PUT Status:', put1.status);
  const data1 = await put1.json();
  console.log('First PUT Response:', data1);

  if (put1.status === 200) {
    profile = data1; // Frontend does: setProfile(data)

    // SECOND SAVE (User clicks Save Profile again without editing, or edits a text field)
    console.log('\n--- SECOND SAVE (submitting returned data) ---');
    const put2 = await fetch('http://localhost:5000/api/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(profile)
    });
    console.log('Second PUT Status:', put2.status);
    const data2 = await put2.json();
    console.log('Second PUT Response:', data2);
  }
}

testDoubleSave();
