import { fallbackEvaluate, evaluate } from './src/index.js';

// Mock question with full schema
const sampleQuestion = {
  questionId: 'TEST_ECE_001',
  question: 'Explain the working principle of a Phase-Locked Loop (PLL) and how it achieves frequency synthesis.',
  category: 'technical',
  difficulty: 'medium',
  expectedSkills: ['PLL', 'Phase Detector', 'VCO', 'Loop Filter'],
  expectedConcepts: ['Phase Detector', 'Voltage Controlled Oscillator', 'Loop Filter', 'Feedback Loop'],
  expectedReasoning: [
    'Compare input phase with VCO feedback phase',
    'Generate error voltage through loop filter',
    'Adjust VCO frequency to minimize phase error and achieve lock'
  ],
  keyTechnicalPoints: ['Phase detector compares input and VCO output', 'Loop filter removes high frequency components', 'VCO frequency adjusts until phase error is constant'],
  acceptableAlternatives: ['Equivalent representation using complex envelope or state-space model', 'Digital PLL implementation using NCO and digital filter'],
  commonMistakes: ['Confusing PLL with open-loop oscillator', 'Claiming loop filter increases phase noise'],
  partialCreditGuidance: [
    'Award 50% credit if core blocks (PD, LF, VCO) are listed but locking mechanism is incomplete',
    'Award 70% credit if valid digital/NCO alternative approach is described'
  ],
  rubric: [
    { criterion: 'Core Block Identification & Functions', maxMarks: 3, description: 'Correctly identifies Phase Detector, Loop Filter, and VCO.' },
    { criterion: 'Feedback & Phase Locking Mechanism', maxMarks: 3, description: 'Explains error voltage generation and phase error minimization.' },
    { criterion: 'Frequency Synthesis Calculation/Application', maxMarks: 2, description: 'Explains how frequency division in feedback enables synthesis.' },
    { criterion: 'Technical Accuracy & Clarity', maxMarks: 2, description: 'No contradictions, accurate terminology, clear reasoning.' }
  ],
  modelAnswer: 'A Phase-Locked Loop (PLL) consists of a Phase Detector, Loop Filter, and Voltage-Controlled Oscillator (VCO). The phase detector compares input reference signal phase with VCO output phase, producing an error voltage. The loop filter smooths this voltage, which controls VCO frequency to eliminate phase error. By placing a divide-by-N counter in the feedback path, output frequency becomes N times input frequency.'
};

async function runTests() {
  console.log('==================================================');
  console.log('RUNNING RUBRIC EVALUATION TEST SUITE');
  console.log('==================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`[PASS] ${message}`);
      passed++;
    } else {
      console.error(`[FAIL] ${message}`);
      failed++;
    }
  }

  // CASE 1: Correct answer with correct reasoning -> high rubric score
  console.log('--- CASE 1: Correct answer with correct reasoning ---');
  const ans1 = 'A Phase-Locked Loop (PLL) uses a Phase Detector, Loop Filter, and Voltage Controlled Oscillator (VCO) in a Feedback Loop. The Phase Detector compares input phase with VCO feedback phase, generating an error voltage through loop filter. This adjusts VCO frequency to minimize phase error and achieve lock. Frequency division in feedback gives frequency synthesis.';
  const res1 = fallbackEvaluate(sampleQuestion, ans1);
  assert(res1.rubricScore >= 8, `Rubric score is high: ${res1.rubricScore}/${res1.rubricMaxScore}`);
  assert(res1.technicalKnowledgeScore >= 8, `Technical score mapped to rubric: ${res1.technicalKnowledgeScore}/10`);
  assert(res1.rubricAssessment.length === 4, `4 rubric criteria assessed`);
  assert(res1.missingConcepts.length === 0, `No missing concepts`);

  // CASE 2: Partially correct answer -> partial credit
  console.log('\n--- CASE 2: Partially correct answer ---');
  const ans2 = 'A PLL has a Phase Detector and Voltage Controlled Oscillator. It uses a Feedback Loop to adjust oscillator output.';
  const res2 = fallbackEvaluate(sampleQuestion, ans2);
  assert(res2.rubricScore > 0 && res2.rubricScore < res2.rubricMaxScore, `Rubric score is partial: ${res2.rubricScore}/${res2.rubricMaxScore}`);
  assert(res2.partialCreditApplied === true, `Partial credit applied: ${res2.partialCreditApplied}`);
  assert(res2.technicalKnowledgeScore < 8, `Technical score is partial: ${res2.technicalKnowledgeScore}/10`);

  // CASE 3: Correct final answer but incorrect reasoning (contains common mistake / contradiction)
  console.log('\n--- CASE 3: Answer with common mistake / contradiction ---');
  const ans3 = 'The output frequency is locked to N times input frequency. However, the PLL is an open-loop oscillator where loop filter increases phase noise.';
  const res3 = fallbackEvaluate(sampleQuestion, ans3);
  assert(res3.incorrectConcepts.includes('Confusing PLL with open-loop oscillator') || res3.incorrectConcepts.includes('Claiming loop filter increases phase noise'), `Identified common mistakes: ${res3.incorrectConcepts.join(', ')}`);
  assert(res3.rubricScore < res3.rubricMaxScore, `Not awarded full marks due to mistakes: ${res3.rubricScore}/${res3.rubricMaxScore}`);

  // CASE 4: Valid alternative solution permitted by rubric
  console.log('\n--- CASE 4: Valid alternative solution permitted by rubric ---');
  const ans4 = 'We can implement a Digital PLL implementation using NCO and digital filter. The Phase Detector compares input and feedback, and loop filter controls NCO.';
  const res4 = fallbackEvaluate(sampleQuestion, ans4);
  assert(res4.partialCreditReason.includes('alternative approach') || res4.rubricScore >= 7, `Recognized alternative approach: ${res4.partialCreditReason}`);

  // CASE 5: Keyword-only answer without demonstrated understanding
  console.log('\n--- CASE 5: Keyword-only answer without demonstrated understanding ---');
  const ans5 = 'Phase Detector Voltage Controlled Oscillator Loop Filter Feedback Loop.';
  const res5 = fallbackEvaluate(sampleQuestion, ans5);
  assert(res5.technicalKnowledgeScore <= 5, `Keyword-only answer penalized/capped: ${res5.technicalKnowledgeScore}/10`);

  // CASE 6: Empty/minimal answer -> very low rubric score
  console.log('\n--- CASE 6: Empty/minimal answer ---');
  const ans6 = 'I don\'t know.';
  const res6 = fallbackEvaluate(sampleQuestion, ans6);
  assert(res6.rubricScore === 0, `Rubric score is 0: ${res6.rubricScore}/${res6.rubricMaxScore}`);
  assert(res6.technicalKnowledgeScore === 0, `Technical score is 0: ${res6.technicalKnowledgeScore}/10`);

  // CASE 7: Deterministic fallback produces rubricAssessment
  console.log('\n--- CASE 7: Fallback evaluator produces complete structure ---');
  assert(Array.isArray(res6.rubricAssessment) && res6.rubricAssessment.length > 0, `rubricAssessment is array with criteria`);
  assert(typeof res6.rubricScore === 'number', `rubricScore is numeric`);
  assert(typeof res6.rubricMaxScore === 'number', `rubricMaxScore is numeric`);
  assert(typeof res6.finalTechnicalJustification === 'string', `finalTechnicalJustification present`);

  // CASE 8: Check structure preservation
  console.log('\n--- CASE 8: Score structure preservation ---');
  const fields = ['technicalKnowledgeScore', 'relevanceScore', 'depthScore', 'reasoningScore', 'communicationScore', 'confidenceScore', 'overallScore'];
  for (const f of fields) {
    assert(typeof res1[f] === 'number', `Field ${f} is present and numeric: ${res1[f]}`);
  }

  console.log('\n==================================================');
  console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('==================================================');

  if (failed > 0) process.exit(1);
}

runTests().catch(err => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
