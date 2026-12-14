import fs from 'fs';
import path from 'path';

const storePath = path.join(process.cwd(), 'server', '.data', 'nexuspanel-demo-store.json');
if (!fs.existsSync(storePath)) {
  console.log('Store file not found at:', storePath);
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(storePath, 'utf8'));
const questions = data.questions || [];
console.log('Total questions:', questions.length);
const ids = new Set(questions.map(q => String(q.questionId || q._id || q.id)));
console.log('Unique IDs count:', ids.size);
const approved = questions.filter(q => q.status === 'APPROVED');
console.log('Approved count:', approved.length);

if (questions.length === 4000 && ids.size === 4000 && approved.length === 4000) {
  console.log('BANK INTEGRITY VERIFIED: 4,000 questions, 4,000 unique IDs, 4,000 APPROVED.');
} else {
  console.error('BANK INTEGRITY ERROR!');
  process.exit(1);
}

