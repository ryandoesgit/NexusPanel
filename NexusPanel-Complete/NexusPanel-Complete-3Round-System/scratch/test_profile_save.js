import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import crypto from 'crypto';

const demoStorePath = fileURLToPath(new URL('../server/.data/nexuspanel-demo-store.json', import.meta.url));
const memory = JSON.parse(readFileSync(demoStorePath, 'utf8'));

const candidate = memory.users.find(u => u.role === 'candidate');
console.log('Testing with candidate:', candidate?.email);

const payload = {
  name: "Test User",
  dateOfBirth: "2005-01-01",
  gender: "Male",
  phone: "9999999999",
  email: "test@example.com",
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

// Replicate backend validation and transformation logic from app.put('/api/profile')
try {
  const user = candidate;
  const input = payload;

  const name = input.name === undefined ? user.name : String(input.name).trim();
  if (!name || name.length > 100) throw new Error('Full name must contain between 1 and 100 characters.');

  const email = input.email === undefined ? user.email : String(input.email).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid email address.');

  const currentProfile = user.profile?.toObject?.() || user.profile || {};
  const nextProfile = { ...currentProfile };

  const stringFields = [
    'phone', 'institution', 'degree', 'discipline', 'dateOfBirth', 'gender',
    'addressLine1', 'addressLine2', 'city', 'state', 'pinCode', 'aboutMe',
    'currentOrganization', 'currentRole', 'linkedIn', 'gitHub', 'portfolio'
  ];
  for (const field of stringFields) {
    if (input[field] === undefined) continue;
    const value = String(input[field] ?? '').trim();
    if (value.length > 1000) throw new Error(`${field} is too long.`);
    if (value) nextProfile[field] = value;
    else delete nextProfile[field];
  }

  for (const [field, minimum, maximum, label] of [
    ['graduationYear', 1950, new Date().getFullYear() + 10, 'Graduation year'],
    ['experienceYears', 0, 80, 'Years of experience'],
  ]) {
    if (input[field] === undefined) continue;
    if (input[field] === '' || input[field] === null) { delete nextProfile[field]; continue; }
    const value = typeof input[field] === 'number' ? input[field] : Number(String(input[field]).trim());
    if (!Number.isInteger(value) || value < minimum || value > maximum) throw new Error(`${label} must be a whole number from ${minimum} to ${maximum}.`);
    nextProfile[field] = value;
  }

  const arrayFields = ['expertise', 'areasOfInterest', 'projects', 'certifications', 'languages'];
  for (const field of arrayFields) {
    if (input[field] !== undefined) {
      const values = Array.isArray(input[field]) ? input[field] : String(input[field] ?? '').split(',');
      const cleaned = values.map(value => String(value).trim()).filter(Boolean);
      nextProfile[field] = [...new Set(cleaned)];
    }
  }

  console.log('SUCCESS! Next profile object:', nextProfile);
} catch (err) {
  console.error('FAILED with error:', err.message);
}
