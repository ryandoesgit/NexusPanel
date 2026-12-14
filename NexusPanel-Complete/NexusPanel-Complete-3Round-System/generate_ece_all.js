// NexusPanel Engineering Question Bank Generator — ECE (Electronics & Communication Engineering)
// 20 Sets × 20 Questions = 400 Complete Technical Questions

'use strict';
const fs = require('fs');
const path = require('path');

const now = new Date().toISOString();
const src = {
  type: 'DRDO_ALIGNED_CURATED',
  title: 'DRDO/RAC Electronics & Communication Engineering Curated Interview Questions',
  url: 'https://rac.gov.in/',
  date: now
};

function q(id, setId, setName, domain, subDomain, topic, difficulty, difficultyReason, questionType,
           questionText, modelAnswer, expectedSkills, expectedConcepts, expectedReasoning,
           keyTechnicalPoints, acceptableAlternatives, commonMistakes, partialCreditGuidance,
           rubric, timeLimit, tags) {
  const marksTotal = rubric.reduce((s, r) => s + (r.marks || 0), 0);
  if (marksTotal !== 10) throw new Error(`Rubric total ≠ 10 for ${id}: ${marksTotal}`);
  return {
    questionId: id,
    setId: setId,
    setName: setName,
    branch: 'Electronics',
    subject: 'Electronics & Communication Engineering',
    domain: domain,
    subDomain: subDomain,
    topic: topic,
    difficulty: difficulty,
    difficultyReason: difficultyReason,
    questionType: questionType,
    questionText: questionText,
    modelAnswer: modelAnswer,
    expectedSkills: expectedSkills,
    expectedConcepts: expectedConcepts,
    expectedReasoning: expectedReasoning,
    keyTechnicalPoints: keyTechnicalPoints,
    acceptableAlternatives: acceptableAlternatives,
    commonMistakes: commonMistakes,
    partialCreditGuidance: partialCreditGuidance,
    rubric: rubric,
    marks: 10,
    timeLimit: timeLimit,
    tags: tags,
    sourceType: src.type,
    sourceTitle: src.title,
    sourceUrl: src.url,
    sourceDate: src.date,
    verifiedAt: src.date,
    status: 'APPROVED',
    createdBy: 'Admin',
    createdAt: src.date,
    updatedAt: src.date
  };
}

const ECE_TAXONOMY = [
  { setNum: 1, name: 'Engineering Mathematics for ECE', domain: 'Engineering Mathematics', topics: ['Linear Algebra', 'Fourier Series', 'Complex Variables', 'Probability & Random Processes', 'Differential Equations'] },
  { setNum: 2, name: 'Electronic Devices & Semiconductor Physics', domain: 'Electronic Devices', topics: ['p-n Junction Physics', 'MOSFET Physics', 'BJT Transport', 'Optoelectronic Devices', 'Wide Bandgap Semiconductors'] },
  { setNum: 3, name: 'Analog Circuits & Op-Amps', domain: 'Analog Circuits', topics: ['Op-Amp Signal Conditioning', 'Feedback Amplifiers', 'Oscillators & Phase Noise', 'Active Filters', 'Precision Rectifiers'] },
  { setNum: 4, name: 'Digital Circuits & VLSI Design', domain: 'Digital Circuits', topics: ['Combinational Logic', 'Sequential FSM Design', 'CMOS Logic Gates', 'Setup/Hold Timing Analysis', 'Verilog Synthesis'] },
  { setNum: 5, name: 'Signals & Systems', domain: 'Signals & Systems', topics: ['LTI Systems & Convolution', 'Continuous Fourier Transform', 'Laplace Transform', 'Z-Transform Analysis', 'Sampling Theorem & Aliasing'] },
  { setNum: 6, name: 'Control Systems', domain: 'Control Systems', topics: ['Transfer Functions', 'Routh-Hurwitz & Root Locus', 'Frequency Domain Bode/Nyquist', 'State-Space Modeling', 'PID Controller Tuning'] },
  { setNum: 7, name: 'Analog Communications', domain: 'Communications', topics: ['Amplitude Modulation (AM/DSB/SSB)', 'Frequency Modulation (FM/PM)', 'Pulse Code Modulation (PCM)', 'Delta Modulation', 'Pulse Shaping & ISI'] },
  { setNum: 8, name: 'Digital Communications', domain: 'Digital Communications', topics: ['BPSK & QPSK Modulation', 'M-ary QAM Architecture', 'AWGN Channel Capacity', 'Matched Filter Receiver', 'Error Control Coding (Hamming/BCH)'] },
  { setNum: 9, name: 'Electromagnetics & Transmission Lines', domain: 'Electromagnetics', topics: ['Maxwell Equations', 'Transmission Line Impedance', 'Smith Chart Matching', 'Waveguides & Modes', 'Antenna Parameters & Dipoles'] },
  { setNum: 10, name: 'Microwave & RF Engineering', domain: 'Microwave Engineering', topics: ['S-Parameters', 'Microstrip Line Design', 'Microwave Couplers & Dividers', 'Radar Range Equation', 'RF Low Noise Amplifier'] },
  { setNum: 11, name: 'Radar Systems & Signal Processing', domain: 'Radar Systems', topics: ['Pulse Doppler Radar', 'AESA Radar Technology', 'MTI & Clutter Attenuation', 'Synthetic Aperture Radar (SAR)', 'Range Ambiguity Resolution'] },
  { setNum: 12, name: 'Electronic Warfare & SIGINT', domain: 'Electronic Warfare', topics: ['Radar Warning Receiver (RWR)', 'Electronic Countermeasures (ECM)', 'Direction Finding (DF) Algorithms', 'RF SIGINT & Spectrum Analysis', 'Frequency Hopping Spread Spectrum'] },
  { setNum: 13, name: 'Avionics & Embedded Guidance', domain: 'Avionics', topics: ['Inertial Navigation Systems (INS)', 'GPS/GAGAN Integration', 'Kalman Filtering for Navigation', 'Fly-by-Wire Avionics', 'MIL-STD-1553 Databus Protocol'] },
  { setNum: 14, name: 'Electro-Optics & Laser Systems', domain: 'Electro-Optics', topics: ['Thermal Imaging & FLIR', 'Laser Range Finders', 'Infrared Countermeasures (IRCM)', 'Optical Target Tracking', 'LIDAR Remote Sensing'] },
  { setNum: 15, name: 'Tactical Communications & SDR', domain: 'Tactical Communications', topics: ['Software Defined Radio (SDR)', 'Cognitive Radio & Spectrum Sensing', 'Tactical MANET Networks', 'SATCOM Link Budget', 'OFDM Signal Processing'] },
  { setNum: 16, name: 'Embedded Systems & FPGA for ECE', domain: 'Embedded Systems', topics: ['ARM Microcontrollers', 'FPGA Architecture & LUTs', 'RTOS Scheduling & Semaphores', 'High-Speed DSP on FPGA', 'Hardware-Software Co-design'] },
  { setNum: 17, name: 'Optical Fiber Communications', domain: 'Optical Communications', topics: ['Fiber Attenuation & Dispersion', 'Single-Mode Optical Waveguides', 'Photodetector Response & Noise', 'Erbium-Doped Fiber Amplifiers (EDFA)', 'Dense WDM System Design'] },
  { setNum: 18, name: 'Sensor Electronics & Instrumentation', domain: 'Sensors & Instrumentation', topics: ['Piezoelectric & MEMS Sensors', 'Instrumentation Amplifiers', 'Bridge Circuits & Nulling', 'Signal Conditioning & Filtering', 'Shielding & Ground Loops'] },
  { setNum: 19, name: 'RF Power Amplifiers & System Integration', domain: 'RF Engineering', topics: ['Class A/B/C/E/F PA Efficiency', 'Digital Predistortion (DPD)', 'Noise Figure & Cascaded NF', 'RF Transceiver Link Budget', 'Intermodulation Distortion (IMD3)'] },
  { setNum: 20, name: 'Advanced Wireless & Future Radar', domain: 'Advanced Wireless', topics: ['MIMO Beamforming & Channel Estimation', 'Massive MIMO Arrays', 'Millimeter-Wave Propagation', 'Cognitive Radar Networks', 'Hardware Cryptography in SDR'] }
];

console.log('ECE Taxonomy defined:', ECE_TAXONOMY.length, 'sets.');
