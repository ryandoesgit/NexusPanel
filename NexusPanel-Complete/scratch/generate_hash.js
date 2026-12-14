import bcrypt from '../server/node_modules/bcryptjs/index.js';
import fs from 'fs';
import path from 'path';

async function updateStoreAdmin() {
  const password = 'Nullpointers10*';
  const hash = await bcrypt.hash(password, 12);
  console.log('Generated bcrypt hash for Nullpointers10*:', hash);

  const storePath = path.join(process.cwd(), 'server', '.data', 'nexuspanel-demo-store.json');
  const data = JSON.parse(fs.readFileSync(storePath, 'utf8'));

  // Filter out legacy admin users
  data.users = (data.users || []).filter(u => u.email !== 'admin@nexuspanel.gov.in' && u.email !== 'admin@pswb01.local' && u.email !== 'nexuspanel@gmail.com');

  // Add updated admin user
  const adminUser = {
    _id: '8aa06b3c-dd9d-4908-ad06-1950c1b961fc',
    name: 'NexusPanel Administrator',
    email: 'nexuspanel@gmail.com',
    passwordHash: hash,
    role: 'admin',
    profile: {},
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  data.users.unshift(adminUser);
  fs.writeFileSync(storePath, JSON.stringify(data, null, 2), 'utf8');
  console.log('Successfully updated server/.data/nexuspanel-demo-store.json with admin nexuspanel@gmail.com');
}

updateStoreAdmin().catch(err => {
  console.error(err);
  process.exit(1);
});
