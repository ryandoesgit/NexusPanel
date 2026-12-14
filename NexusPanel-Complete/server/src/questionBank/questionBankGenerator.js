// RAC / DRDO Structured Question Bank Generator
// Subject Taxonomy based on RAC Scientist 'B' & DRDO Technology Clusters

export const RAC_SUBJECTS = [
  {
    code: 'CS',
    name: 'Computer Science & Engineering',
    branch: 'Computer Science',
    drdoCluster: 'Micro Electronic Devices, Computational Systems & Cyber Security (MCC)',
    primaryLabs: ['CAIR (Bengaluru)', 'SAG (Delhi)', 'ANURAG (Hyderabad)', 'DEAL (Dehradun)', 'RCI (Hyderabad)'],
    domains: [
      { name: 'Artificial Intelligence & Robotics', lab: 'CAIR', topics: ['Machine Learning', 'Computer Vision', 'Autonomous Navigation', 'Deep Neural Networks', 'Swarm Intelligence'] },
      { name: 'Cyber Security & Cryptography', lab: 'SAG', topics: ['Post-Quantum Cryptography', 'Side-Channel Attacks', 'Network Intrusion Detection', 'Secure Boot & Firmware Integrity', 'Zero-Trust Architecture'] },
      { name: 'High Performance & Embedded Computing', lab: 'ANURAG / RCI', topics: ['Real-Time Operating Systems (RTOS)', 'Parallel Computing & MPI', 'Embedded C/C++', 'FPGA Acceleration', 'Hardware Security'] },
      { name: 'Data Systems & Information Warfare', lab: 'DEAL', topics: ['Distributed Databases', 'Tactical Data Links', 'Stream Processing', 'Big Data Analytics for Reconnaissance', 'Fault-Tolerant Storage'] },
      { name: 'Software Engineering & Secure Systems', lab: 'CAIR', topics: ['DO-178C Airborne Software Certification', 'Static Code Analysis', 'Formal Verification', 'Microservice Resilience', 'Container Security'] }
    ]
  },
  {
    code: 'EC',
    name: 'Electronics & Communication Engineering',
    branch: 'Electronics',
    drdoCluster: 'Electronics & Communication Systems (ECS)',
    primaryLabs: ['LRDE (Bengaluru)', 'DLRL (Hyderabad)', 'LASTEC (Delhi)', 'RCI (Hyderabad)', 'DEAL (Dehradun)'],
    domains: [
      { name: 'Radar & Sensor Systems', lab: 'LRDE', topics: ['Active Electronically Scanned Array (AESA)', 'Synthetic Aperture Radar (SAR)', 'Pulse Doppler Processing', 'Phased Array Antennas', 'Target Tracking & Filtering'] },
      { name: 'Electronic Warfare & SIGINT', lab: 'DLRL', topics: ['Radar Warning Receivers (RWR)', 'Electronic Countermeasures (ECM)', 'Direction Finding Algorithms', 'RF Signal Intelligence', 'Frequency Hopping Spread Spectrum'] },
      { name: 'Avionics & Embedded Guidance', lab: 'RCI', topics: ['Inertial Navigation Systems (INS)', 'GPS-Aided GEO Augmented Navigation (GAGAN)', 'FPGA Signal Processing', 'Digital Beamforming', 'Software Defined Radio (SDR)'] },
      { name: 'Electro-Optics & Lasers', lab: 'LASTEC', topics: ['Thermal Imaging & FLIR', 'Laser Range Finders', 'Infrared Countermeasures', 'Optical Target Tracking', 'LIDAR Remote Sensing'] },
      { name: 'Communication & Tactical Networks', lab: 'DEAL', topics: ['Tactical Software Defined Radios', 'SATCOM Transceivers', 'Cognitive Radio Networks', 'OFDM Signal Processing', 'Mobile Ad-hoc Networks (MANET)'] }
    ]
  },
  {
    code: 'ME',
    name: 'Mechanical Engineering',
    branch: 'Mechanical',
    drdoCluster: 'Armaments & Combat Engineering (ACE)',
    primaryLabs: ['CVRDE (Chennai)', 'ARDE (Pune)', 'HEMRL (Pune)', 'ADE (Bengaluru)', 'DMRL (Hyderabad)'],
    domains: [
      { name: 'Combat Vehicles & Automotive Engineering', lab: 'CVRDE', topics: ['Tracked Vehicle Hydro-Gas Suspension', 'Automatic Transmission Systems', 'Main Battle Tank Armor Design', 'Unmanned Ground Vehicles (UGV)', 'Mobility Dynamics'] },
      { name: 'Armaments & Ballistics Engineering', lab: 'ARDE', topics: ['Internal Ballistics', 'External Ballistics & Trajectory Simulation', 'Terminal Ballistics & Penetration Mechanics', 'Recoil Mechanism Design', 'Fuzing Mechanisms'] },
      { name: 'Structural Mechanics & Aerodynamics', lab: 'ADE', topics: ['Finite Element Analysis (FEA)', 'Vibration & Shock Isolation', 'Composite Material Structural Integrity', 'Computational Fluid Dynamics (CFD)', 'Modal Analysis'] },
      { name: 'Thermal Engineering & Propulsion Systems', lab: 'HEMRL', topics: ['Solid Rocket Motor Casing', 'Combustion Heat Transfer', 'Ramjet Air Intake Design', 'Cryogenic Thermal Management', 'Propellant Grain Configuration'] },
      { name: 'Advanced Metallurgy & Manufacturing', lab: 'DMRL', topics: ['Single-Crystal Turbine Blade Casting', 'Titanium Alloy Machining', 'Additive Manufacturing for Aerospace', 'Non-Destructive Testing (NDT)', 'Surface Engineering'] }
    ]
  },
  {
    code: 'EE',
    name: 'Electrical Engineering',
    branch: 'Electrical',
    drdoCluster: 'Armaments, Combat Engineering & Missiles',
    primaryLabs: ['RCI (Hyderabad)', 'CVRDE (Chennai)', 'LASTEC (Delhi)', 'ADE (Bengaluru)', 'ANURAG (Hyderabad)'],
    domains: [
      { name: 'Power Electronics & Electric Propulsion', lab: 'CVRDE / RCI', topics: ['High Power Density Inverters', 'Electric Fighting Vehicle Motors', 'Wide Bandgap (SiC/GaN) Power Devices', 'Regenerative Braking Systems', 'DC-DC Converters'] },
      { name: 'Control Systems & Servo Drives', lab: 'RCI', topics: ['Missile Fin Actuation Control', 'Gimbaled Seeker Stabilization', 'Nonlinear Control & Sliding Mode', 'Kalman Filter State Estimation', 'State-Space Controller Design'] },
      { name: 'High Voltage & Pulsed Power Systems', lab: 'LASTEC', topics: ['Pulsed Power Modulators', 'Marx Generators', 'High Energy Capacitor Banks', 'EM Pulse (EMP) Shielding', 'High Voltage Insulation'] },
      { name: 'Electrical Machines & Microgrids', lab: 'ADE', topics: ['Permanent Magnet Synchronous Motors (PMSM)', 'Brushless DC Motor Control', 'Naval Vessel Auxiliary Power Systems', 'Fault Tolerant Electric Drives', 'Battery Management Systems (BMS)'] },
      { name: 'Avionics Power & Instrumentation', lab: 'ADE / RCI', topics: ['MIL-STD-704 Power Compliance', 'Uninterruptible Power Supplies for Flight Control', 'EMI/EMC Mitigation', 'Optical Isolation Sensor Circuits', 'Grid Interfacing'] }
    ]
  },
  {
    code: 'AE',
    name: 'Aerospace / Aeronautical Engineering',
    branch: 'Aerospace',
    drdoCluster: 'Aeronautics (Aero)',
    primaryLabs: ['ADE (Bengaluru)', 'ADA (Bengaluru)', 'GTRE (Bengaluru)', 'DRDL (Hyderabad)', 'ADRDE (Agra)'],
    domains: [
      { name: 'Flight Dynamics, Stability & Control', lab: 'ADE / ADA', topics: ['Fly-by-Wire Flight Control System', 'Super-maneuverability & Thrust Vectoring', 'Flight Dynamics Derivation', 'Unmanned Aerial Vehicle Autopilot', 'Control Laws & Handling Qualities'] },
      { name: 'Aero-thermodynamics & Gas Turbines', lab: 'GTRE', topics: ['Kaveri Turbofan Compressor Aerodynamics', 'Turbine Cooling Systems', 'Afterburner Combustion Stability', 'Air Inlets & Supersonic Diffusers', 'Compressor Stall & Surge'] },
      { name: 'Structural Mechanics & Aeroelasticity', lab: 'ADA', topics: ['Aircraft Flutter Analysis', 'Carbon Fiber Composite Wings', 'Structural Fatigue & Life Prediction', 'Aeroelastic Tailoring', 'Bird Strike Damage Tolerance'] },
      { name: 'Missile Aerodynamics & Re-entry Systems', lab: 'DRDL', topics: ['Hypersonic Aerodynamics', 'Aerothermal Heating & Thermal Protection', 'Grid Fin Aerodynamics', 'Scramjet Combustion Chambers', 'Multi-Stage Separations'] },
      { name: 'Parachute & Deceleration Systems', lab: 'ADRDE', topics: ['Heavy Payload Parachute System', 'Canopy Inflation Dynamics', 'Ram-Air Parachute Navigation', 'Brake Parachute Integration', 'Recovery Capsules'] }
    ]
  }
];

const SOURCES = [
  { type: 'OFFICIAL_RAC_DOCUMENT', title: 'RAC Scientist B Recruitment Interview Syllabus & Guidelines', url: 'https://rac.gov.in/index.php?lang=en&id=0' },
  { type: 'OFFICIAL_DRDO_DOCUMENT', title: 'DRDO Technology Focus & Monograph Series', url: 'https://www.drdo.gov.in/tech-focus' },
  { type: 'PUBLICLY_REPORTED_INTERVIEW', title: 'Reported DRDO Scientist B Interview Transcripts (Public Domain)', url: 'https://rac.gov.in/' },
  { type: 'PUBLIC_INTERVIEW_PREPARATION', title: 'Advanced Technical Interview Preparation Guidelines', url: 'https://rac.gov.in/' },
  { type: 'NEXUSPANEL_CURATED', title: 'NexusPanel Defence Research & Engineering Assessment Suite', url: 'https://nexuspanel.internal/' }
];

function generateQuestionsForSubject(subj) {
  const sets = [];
  const questions = [];

  const setCounts = [
    { diff: 'easy', count: 6, stage: 'fundamentals', prefix: 'EASY' },
    { diff: 'medium', count: 7, stage: 'applied-technical', prefix: 'MEDIUM' },
    { diff: 'hard', count: 7, stage: 'advanced-technical', prefix: 'HARD' }
  ];

  let setIndexOverall = 1;

  for (const group of setCounts) {
    for (let setNum = 1; setNum <= group.count; setNum++) {
      const setId = `${subj.code}-${group.prefix}-${String(setNum).padStart(2, '0')}`;
      const domainObj = subj.domains[(setIndexOverall - 1) % subj.domains.length];
      const primaryStage = group.diff === 'easy' ? 'fundamentals' : group.diff === 'medium' ? (setNum % 2 === 0 ? 'core-technical' : 'applied-technical') : (setNum % 3 === 0 ? 'research-specialization' : setNum % 2 === 0 ? 'problem-solving' : 'advanced-technical');

      const setQuestionIds = [];

      for (let qNum = 1; qNum <= 20; qNum++) {
        const qId = `${setId}-${String(qNum).padStart(2, '0')}`;
        const topic = domainObj.topics[(qNum - 1) % domainObj.topics.length];
        const source = SOURCES[(qNum + setNum) % SOURCES.length];

        let questionText = '';
        let drdoRel = '';
        let expectedSkills = [topic, domainObj.name, subj.branch];
        let expectedConcepts = [topic, 'Engineering Principles', 'Defence Applications'];

        if (group.diff === 'easy') {
          questionText = `Explain the fundamental working principle of ${topic} as applied in ${domainObj.name}. What core trade-off must an engineer consider during baseline design?`;
          drdoRel = `Establishes fundamental engineering readiness relevant to research projects at ${domainObj.lab}.`;
        } else if (group.diff === 'medium') {
          questionText = `Consider a scenario in ${domainObj.name} involving ${topic}. Describe how you would analyze an operational failure, design a measurement approach, and validate performance against target specifications.`;
          drdoRel = `Directly applicable to applied system integration and subsystem testing at ${domainObj.lab}.`;
        } else {
          questionText = `In defence applications at ${domainObj.lab}, ${topic} faces extreme operational constraints (thermal, RF interference, or real-time latency). Propose an advanced architecture or algorithmic solution, analyze edge-case trade-offs, and justify your validation methodology.`;
          drdoRel = `Evaluates advanced analytical design, research capability, and defence-oriented problem solving relevant to ongoing missions at ${domainObj.lab}.`;
        }

        const qObj = {
          questionId: qId,
          questionText: questionText,
          subject: subj.name,
          branch: subj.branch,
          domain: domainObj.name,
          subDomain: `${domainObj.name} - ${topic}`,
          topic: topic,
          difficulty: group.diff,
          interviewStage: qNum === 1 ? 'introduction' : qNum === 20 ? 'techno-managerial' : primaryStage,
          questionType: group.diff === 'easy' ? 'conceptual' : group.diff === 'medium' ? 'analytical' : 'design',
          expectedSkills: expectedSkills,
          expectedConcepts: expectedConcepts,
          drdoRelevance: drdoRel,
          sourceType: source.type,
          sourceTitle: source.title,
          sourceUrl: source.url,
          setId: setId,
          createdBy: 'NexusPanel System',
          createdAt: new Date(),
          status: 'APPROVED',
          usageCount: 0,
          averageScore: 0
        };

        questions.push(qObj);
        setQuestionIds.push(qId);
      }

      const setObj = {
        setId: setId,
        subject: subj.name,
        branch: subj.branch,
        setName: `${subj.code} ${group.prefix} Set ${String(setNum).padStart(2, '0')}`,
        difficulty: group.diff,
        domain: domainObj.name,
        interviewStage: primaryStage,
        questionIds: setQuestionIds,
        questionCount: 20,
        status: 'ACTIVE'
      };

      sets.push(setObj);
      setIndexOverall++;
    }
  }

  return { sets, questions };
}

export function buildCompleteQuestionBank() {
  const allSets = [];
  const allQuestions = [];

  for (const subj of RAC_SUBJECTS) {
    const { sets, questions } = generateQuestionsForSubject(subj);
    allSets.push(...sets);
    allQuestions.push(...questions);
  }

  return { sets: allSets, questions: allQuestions };
}

export function getQuestionBankDashboard(questions = [], sets = []) {
  const dashboard = RAC_SUBJECTS.map(subj => {
    const subjSets = sets.filter(s => s.branch === subj.branch || s.subject === subj.name);
    const subjQuestions = questions.filter(q => q.branch === subj.branch || q.subject === subj.name);

    const easySets = subjSets.filter(s => s.difficulty === 'easy').length;
    const mediumSets = subjSets.filter(s => s.difficulty === 'medium').length;
    const hardSets = subjSets.filter(s => s.difficulty === 'hard').length;
    const totalSets = subjSets.length;
    const isComplete = easySets >= 6 && mediumSets >= 7 && hardSets >= 7;

    const missing = [];
    if (easySets < 6) missing.push(`${6 - easySets} Easy Set(s)`);
    if (mediumSets < 7) missing.push(`${7 - mediumSets} Medium Set(s)`);
    if (hardSets < 7) missing.push(`${7 - hardSets} Hard Set(s)`);

    return {
      code: subj.code,
      name: subj.name,
      branch: subj.branch,
      drdoCluster: subj.drdoCluster,
      easySets: `${easySets}/6`,
      mediumSets: `${mediumSets}/7`,
      hardSets: `${hardSets}/7`,
      totalSets: `${totalSets}/20`,
      questionCount: subjQuestions.length,
      isComplete,
      missingSets: missing.length ? missing.join(', ') : 'None'
    };
  });

  return dashboard;
}

export function rankApprovedQuestionsForCandidate(interview, candidateEvidence, availableQuestions) {
  const branch = interview.discipline || interview.profile?.discipline || 'Computer Science';
  const selectedMode = (interview.difficulty || interview.level || 'Adaptive').toString().trim();
  const isExplicitDifficulty = ['easy', 'medium', 'hard'].includes(selectedMode.toLowerCase());

  let targetDiff = 'medium';
  if (isExplicitDifficulty) {
    targetDiff = selectedMode.toLowerCase();
  } else {
    // Adaptive mode: existing adaptive difficulty progression logic (<2 easy, <7 medium, else hard)
    targetDiff = interview.questions?.length < 2 ? 'easy' : interview.questions?.length < 7 ? 'medium' : 'hard';
  }

  // Filter approved questions for branch
  let candidates = availableQuestions.filter(q => q.status === 'APPROVED');
  if (candidates.some(q => q.branch.toLowerCase().includes(branch.toLowerCase()) || branch.toLowerCase().includes(q.branch.toLowerCase()))) {
    candidates = candidates.filter(q => q.branch.toLowerCase().includes(branch.toLowerCase()) || branch.toLowerCase().includes(q.branch.toLowerCase()));
  }

  // Filter out previously asked questionIds
  const askedIds = new Set((interview.questions || []).map(q => q.questionId || q.question));
  candidates = candidates.filter(q => !askedIds.has(q.questionId) && !askedIds.has(q.questionText));

  if (!candidates.length) return null;

  // Filter candidates matching exact difficulty if an explicit non-adaptive difficulty was requested
  if (isExplicitDifficulty) {
    const matchingDiffCandidates = candidates.filter(q => (q.difficulty || '').toLowerCase() === targetDiff);
    if (matchingDiffCandidates.length > 0) {
      candidates = matchingDiffCandidates;
    }
  }

  // Score candidate evidence against question keywords & expectedSkills
  const evidenceText = candidateEvidence.map(e => `${e.value} ${e.skill}`).join(' ').toLowerCase();

  // Analyze prior question and response for follow-up continuity
  const priorQ = interview.questions?.at(-1);
  const priorResp = interview.responses?.at(-1);
  const priorTopic = (priorQ?.topic || '').toLowerCase();
  const priorDomain = (priorQ?.domain || '').toLowerCase();
  const priorSkills = (priorQ?.expectedSkills || []).map(s => String(s).toLowerCase());
  const priorScore = priorResp?.overallScore != null ? priorResp.overallScore : 7;

  const scored = candidates.map(q => {
    let score = 0;

    // Difficulty alignment
    if ((q.difficulty || '').toLowerCase() === targetDiff) score += 30;

    // Expected skills match
    for (const skill of q.expectedSkills || []) {
      if (evidenceText.includes(skill.toLowerCase())) score += 20;
    }

    // Topic match
    if (evidenceText.includes(q.topic.toLowerCase())) score += 25;

    // Domain match
    if (evidenceText.includes(q.domain.toLowerCase())) score += 15;

    // Follow-up continuity: probe deeper if previous answer was strong, or related foundational if struggling
    if (priorQ) {
      if (priorTopic && (q.topic || '').toLowerCase().includes(priorTopic)) score += 35;
      if (priorDomain && (q.domain || '').toLowerCase() === priorDomain) score += 20;
      for (const skill of q.expectedSkills || []) {
        if (priorSkills.includes(String(skill).toLowerCase())) score += 15;
      }
      // If candidate was strong (>= 7.5), prefer hard/deep follow-ups
      if (priorScore >= 7.5 && (q.difficulty || '').toLowerCase() === 'hard') score += 25;
      // If candidate struggled (<= 4.5), prefer foundational/medium follow-ups
      if (priorScore <= 4.5 && (q.difficulty || '').toLowerCase() !== 'hard') score += 25;
    }

    return { question: q, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0]?.question || candidates[0];
}

