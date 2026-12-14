import fs from 'fs';
import path from 'path';

const storePath = path.join(process.cwd(), 'server', '.data', 'nexuspanel-demo-store.json');
const data = JSON.parse(fs.readFileSync(storePath, 'utf8'));
const users = data.users || [];
console.log('Total users:', users.length);
for (const u of users) {
  console.log(`- ID: ${u._id}, Name: ${u.name}, Email: ${u.email}, Role: ${u.role}`);
}
