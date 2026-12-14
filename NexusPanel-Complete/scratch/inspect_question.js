import fs from 'fs';
import path from 'path';

const storePath = path.join(process.cwd(), 'server', '.data', 'nexuspanel-demo-store.json');
const data = JSON.parse(fs.readFileSync(storePath, 'utf8'));
const questions = data.questions || [];
console.log('Sample question keys:', Object.keys(questions[0]));
console.log('Sample question ID field:', questions[0].questionId || questions[0].id || questions[0]._id || questions[0].code);
console.log('Sample question:', questions[0]);
