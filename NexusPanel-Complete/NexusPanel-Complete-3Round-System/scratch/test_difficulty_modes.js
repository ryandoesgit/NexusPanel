import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { rankApprovedQuestionsForCandidate } from '../server/src/questionBank/questionBankGenerator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load demo store questions
const storePath = path.join(__dirname, '../server/.data/nexuspanel-demo-store.json');
const raw = fs.readFileSync(storePath, 'utf8');
const store = JSON.parse(raw);

console.log(`Loaded ${store.questions.length} questions from demo store.`);

const candidateEvidence = [
  { type: 'skill', value: 'Data Structures', skill: 'Data Structures', source: 'Resume' },
  { type: 'skill', value: 'Algorithms', skill: 'Algorithms', source: 'Resume' }
];

const modes = ['Adaptive', 'Easy', 'Medium', 'Hard'];

for (const mode of modes) {
  const interview = {
    discipline: 'Computer Science',
    difficulty: mode,
    level: mode,
    questions: []
  };

  const question = rankApprovedQuestionsForCandidate(interview, candidateEvidence, store.questions);
  console.log(`\n--- Mode: ${mode} ---`);
  if (!question) {
    console.error(`FAILED: No question returned for mode ${mode}`);
  } else {
    console.log(`Selected Question ID: ${question.questionId}`);
    console.log(`Question Difficulty: ${question.difficulty}`);
    console.log(`Subject / Branch: ${question.subject} / ${question.branch}`);
    console.log(`Text snippet: ${question.questionText.slice(0, 80)}...`);

    if (mode !== 'Adaptive') {
      if (question.difficulty.toLowerCase() === mode.toLowerCase()) {
        console.log(`SUCCESS: Selected question difficulty matches requested mode (${mode})!`);
      } else {
        console.error(`FAILURE: Selected question difficulty (${question.difficulty}) does not match requested mode (${mode})!`);
      }
    } else {
      console.log(`SUCCESS: Adaptive engine returned initial question (${question.difficulty})!`);
    }
  }
}
