import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({ name: String, email: { type: String, unique: true }, passwordHash: String, role: String, profile: { discipline: String, experienceYears: Number, expertise: [String] } }, { timestamps: true });
const User = mongoose.models.User || mongoose.model('User', userSchema);
const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/pswb01';
await mongoose.connect(uri);
await User.deleteMany({ email: { $in: ['admin@pswb01.local', 'admin@nexuspanel.gov.in'] } });
for (const entry of [
  { email: 'nexuspanel@gmail.com', name: 'NexusPanel Administrator', password: 'Nullpointers10*', role: 'admin', profile: {} },
  { email: 'student@pswb01.local', name: 'Rahul Sharma', password: 'Student@123', role: 'candidate', profile: { discipline: 'Computer Science', experienceYears: 2, expertise: ['Java', 'Spring Boot', 'MongoDB', 'REST API', 'Machine Learning'] } }
]) {
  const exists = await User.findOne({ email: entry.email });
  if (!exists) await User.create({ name: entry.name, email: entry.email, role: entry.role, profile: entry.profile, passwordHash: await bcrypt.hash(entry.password, 12) });
}
await mongoose.disconnect();
console.log('NexusPanel demo accounts seeded.');
