import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';

const demoStorePath = fileURLToPath(new URL('../server/.data/nexuspanel-demo-store.json', import.meta.url));
const store = JSON.parse(readFileSync(demoStorePath, 'utf8'));

function rankApprovedQuestionsForCandidate(interview, candidateEvidence, availableQuestions) {
  const branch = interview.discipline || interview.profile?.discipline || 'Computer Science';
  const mode = (interview.difficulty || interview.level || 'Adaptive').toLowerCase();

  let targetDiff;
  if (mode === 'easy') {
    targetDiff = 'Easy';
  } else if (mode === 'medium') {
    targetDiff = 'Medium';
  } else if (mode === 'hard') {
    targetDiff = 'Hard';
  } else {
    const prior = interview.responses?.at(-1);
    if (prior && prior.overallScore >= 8) {
      targetDiff = 'Hard';
    } else if (prior && prior.overallScore <= 4) {
      targetDiff = 'Easy';
    } else {
      targetDiff = interview.questions?.length < 2 ? 'Easy' : interview.questions?.length < 7 ? 'Medium' : 'Hard';
    }
  }

  let candidates = availableQuestions.filter(q => q.status === 'APPROVED');
  if (candidates.some(q => q.branch.toLowerCase().includes(branch.toLowerCase()) || branch.toLowerCase().includes(q.branch.toLowerCase()))) {
    candidates = candidates.filter(q => q.branch.toLowerCase().includes(branch.toLowerCase()) || branch.toLowerCase().includes(q.branch.toLowerCase()));
  }

  const askedIds = new Set((interview.questions || []).map(q => q.questionId || q.question));
  candidates = candidates.filter(q => !askedIds.has(q.questionId) && !askedIds.has(q.questionText));

  if (!candidates.length) return null;

  const matchingDiffCandidates = candidates.filter(q => q.difficulty.toLowerCase() === targetDiff.toLowerCase());
  if (matchingDiffCandidates.length > 0) {
    candidates = matchingDiffCandidates;
  }

  const evidenceText = candidateEvidence.map(e => `${e.value} ${e.skill}`).join(' ').toLowerCase();

  const scored = candidates.map(q => {
    let score = 0;
    if (q.difficulty.toLowerCase() === targetDiff.toLowerCase()) score += 30;
    for (const skill of q.expectedSkills || []) {
      if (evidenceText.includes(skill.toLowerCase())) score += 20;
    }
    if (evidenceText.includes(q.topic.toLowerCase())) score += 25;
    if (evidenceText.includes(q.domain.toLowerCase())) score += 15;
    return { question: q, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0]?.question || candidates[0];
}

const evidence = [{ type: 'skill', value: 'Python', skill: 'Python' }];

['Adaptive', 'Easy', 'Medium', 'Hard'].forEach(diff => {
  const interview = {
    discipline: 'Computer Science',
    difficulty: diff,
    questions: [],
    responses: []
  };
  const q = rankApprovedQuestionsForCandidate(interview, evidence, store.questions);
  console.log(`Mode: ${diff.padEnd(8)} -> Selected Q: ${q.questionId}, Difficulty: ${q.difficulty}, Branch: ${q.branch}`);
});
