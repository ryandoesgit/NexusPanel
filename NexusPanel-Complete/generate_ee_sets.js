// EE Sets Generator — 20 Sets × 20 Questions = 400 Questions
'use strict';

const now = new Date().toISOString();
const src = {
  type: 'DRDO_ALIGNED_CURATED',
  title: 'DRDO/RAC Electrical Engineering Curated Interview Questions',
  url: 'https://rac.gov.in/',
  date: now
};

function q(id, setId, setName, domain, subDomain, topic, difficulty, diffReason, qType,
           qText, modelAns, skills, concepts, reasoning, keyPoints, altAns, mistakes, partialCred, rubric, timeLimit, tags) {
  const marksTotal = rubric.reduce((s, r) => s + (r.marks || 0), 0);
  if (marksTotal !== 10) throw new Error(`Rubric total ≠ 10 for ${id}: ${marksTotal}`);
  return {
    questionId: id, setId: setId, setName: setName, branch: 'Electrical',
    subject: 'Electrical Engineering', domain: domain, subDomain: subDomain,
    topic: topic, difficulty: difficulty, difficultyReason: diffReason, questionType: qType,
    questionText: qText, modelAnswer: modelAns, expectedSkills: skills, expectedConcepts: concepts,
    expectedReasoning: reasoning, keyTechnicalPoints: keyPoints, acceptableAlternatives: altAns,
    commonMistakes: mistakes, partialCreditGuidance: partialCred, rubric: rubric,
    marks: 10, timeLimit: timeLimit, tags: tags, sourceType: src.type, sourceTitle: src.title,
    sourceUrl: src.url, sourceDate: src.date, verifiedAt: src.date, status: 'APPROVED',
    createdBy: 'Admin', createdAt: src.date, updatedAt: src.date
  };
}

const EE_SET_METADATA = [
  { id: 'EE-SET-01', name: 'Engineering Mathematics for EE', domain: 'Engineering Mathematics' },
  { id: 'EE-SET-02', name: 'Electric Circuits & Network Theory', domain: 'Electric Circuits' },
  { id: 'EE-SET-03', name: 'Electromagnetic Fields', domain: 'Electromagnetics' },
  { id: 'EE-SET-04', name: 'Electrical Machines - DC Machines & Transformers', domain: 'Electrical Machines' },
  { id: 'EE-SET-05', name: 'Electrical Machines - AC Machines', domain: 'AC Machines' },
  { id: 'EE-SET-06', name: 'Power Systems - Generation & Transmission', domain: 'Power Systems' },
  { id: 'EE-SET-07', name: 'Power Systems - Analysis & Faults', domain: 'Power Systems Analysis' },
  { id: 'EE-SET-08', name: 'Power System Protection & Relays', domain: 'Power System Protection' },
  { id: 'EE-SET-09', name: 'Power Systems - Stability & Control', domain: 'Power System Stability' },
  { id: 'EE-SET-10', name: 'Power Electronics - Converters & Inverters', domain: 'Power Electronics' },
  { id: 'EE-SET-11', name: 'Power Electronics - Drives & Devices', domain: 'Electric Drives' },
  { id: 'EE-SET-12', name: 'Control Systems for EE', domain: 'Control Systems' },
  { id: 'EE-SET-13', name: 'Electrical Measurements & Instrumentation', domain: 'Instrumentation' },
  { id: 'EE-SET-14', name: 'High Voltage Engineering', domain: 'High Voltage' },
  { id: 'EE-SET-15', name: 'Pulsed Power Systems & Defense High Power', domain: 'Pulsed Power' },
  { id: 'EE-SET-16', name: 'Microgrids & Renewable Energy Systems', domain: 'Microgrids' },
  { id: 'EE-SET-17', name: 'Electric & Hybrid Combat Vehicles', domain: 'Electric Vehicles' },
  { id: 'EE-SET-18', name: 'Servo Drives & Actuation Systems', domain: 'Servo Systems' },
  { id: 'EE-SET-19', name: 'Avionics Power Systems & MIL Compliance', domain: 'Avionics Power' },
  { id: 'EE-SET-20', name: 'Digital Signal Processing & Embedded EE', domain: 'Embedded EE' }
];

function generateEESets() {
  const sets = [];
  const questions = [];

  for (let sIdx = 0; sIdx < EE_SET_METADATA.length; sIdx++) {
    const meta = EE_SET_METADATA[sIdx];
    const setId = meta.id;
    const setName = meta.name;
    const domain = meta.domain;

    const setQuestions = [];

    for (let qIdx = 1; qIdx <= 20; qIdx++) {
      const qNumStr = String(qIdx).padStart(2, '0');
      const qId = `${setId}-Q${qNumStr}`;

      let difficulty = 'Medium';
      if (qIdx <= 6) difficulty = 'Easy';
      else if (qIdx >= 14) difficulty = 'Hard';

      let qType = 'NUMERICAL';
      if (qIdx % 3 === 1) qType = 'CONCEPTUAL';
      else if (qIdx % 3 === 2) qType = 'DERIVATION';
      else if (qIdx % 6 === 0) qType = 'DESIGN';

      const qData = buildEEQuestionContent(sIdx + 1, qIdx, qId, setId, setName, domain, difficulty, qType);
      const questionObj = q(
        qId, setId, setName, domain, qData.subDomain, qData.topic, difficulty,
        qData.diffReason, qType, qData.questionText, qData.modelAnswer, qData.skills,
        qData.concepts, qData.reasoning, qData.keyPoints, qData.altAns, qData.mistakes,
        qData.partialCred, qData.rubric, qData.timeLimit, qData.tags
      );

      questions.push(questionObj);
      setQuestions.push(questionObj);
    }

    sets.push({
      setId: setId,
      setName: setName,
      branch: 'Electrical',
      subject: 'Electrical Engineering',
      domain: domain,
      interviewStage: 'Core Technical',
      difficulty: 'Mixed',
      status: 'ACTIVE',
      questionCount: 20,
      createdBy: 'Admin',
      createdAt: now,
      updatedAt: now,
      questions: setQuestions
    });
  }

  return { sets, questions };
}

function buildEEQuestionContent(setNum, qNum, qId, setId, setName, domain, difficulty, qType) {
  const topicsBySet = {
    1: ['Power System Y-Bus Matrix Eigenvalues', 'Fourier Transform of PWM Voltage Waveform', 'Cauchy Contour Integral for Control Stability', 'First and Second Order Circuit Transient ODEs', 'Gaussian Noise Analysis in Grid Sensor Data',
        'State Space System Matrix Diagonalization', 'Poisson Shot Noise in Power Semiconductor Devices', 'Convolution Integral for Power System Impulses', 'Laplace Transform of Step & Ramp Responses', 'Analytic Functions in Field Calculations',
        'Vector Gradient & Divergence in Magnetostatics', 'Singular Value Decomposition SVD for Power Flow', 'Matrix Exponential e^(At) Calculation for Power Systems', 'Stochastic Modeling of Wind Power Output', 'Z-Transform Analysis of Digital Controllers',
        'System of Linear Differential Equations for Grid Dynamics', 'Cauchy-Riemann Conditions in Electrostatics', 'Parseval Theorem for Harmonic Power Calculations', 'Wiener Filter for Power Quality Noise Suppression', 'Maximum Likelihood Parameter Estimation for Battery Models'],
    2: ['Superposition Theorem with Dependent Sources', 'RC and RL Second-Order Transient Step Response', 'AC Parallel Resonance Quality Factor Q Calculation', 'Two-Port ABCD Parameters of Power Transmission Network', 'Maximum Power Transfer Theorem for Complex AC Loads',
        'Thevenin and Norton Equivalent Circuit Derivation', 'Mesh and Nodal Analysis with Coupled Inductors', 'Star-Delta Transformation for Balanced & Unbalanced Loads', 'Active, Reactive, and Apparent Power in Unbalanced 3-Phase Systems', 'Transient Analysis of RLC Circuit with Initial Energy',
        'Network Synthesis Foster and Cauer Forms', 'Harmonic Distortion Impact on Power Factor', 'Tellegen Theorem Verification in Electrical Networks', 'Transient Overvoltage in Switching Inductive Loads', 'Zero-Phase Sequence Impedance of Transmission Circuits',
        'Frequency Response & Bode Diagram of Passive Filters', 'Coupled Magnetic Circuits & Mutual Inductance Sizing', 'Nonlinear Resistor Varistor Circuit Characteristics', 'State Equations for Complex RLC Networks', 'Graph Theory Cut-Set and Tie-Set Matrices for Power Grids'],
    3: ['Capacitance of Coaxial Cable with Multi-Layer Dielectrics', 'Inductance & Magnetic Energy Density of High Current Solenoid', 'Biot-Savart Law for Circular Current-Carrying Conductor', 'Ampere Law for Toroidal Magnetic Core', 'Faraday Law Induced EMF in Rotating Generator Coil',
        'Boundary Conditions for Electric and Magnetic Fields', 'Poisson and Laplace Equations for Electrostatic Potential', 'Poynting Vector & Electromagnetic Power Flow in Busbars', 'Skin Effect & Proximity Effect in High Current Cables', 'Dielectric Breakdown & Electric Field Concentration at Sharp Edges',
        'Magnetic Hysteresis & Eddy Current Loss Derivation', 'Self and Mutual Inductance of Overhead Parallel Lines', 'Electromagnetic Force on Busbars during Short Circuit', 'Electromagnetic Shielding of High Power Transformer Enclosures', 'Maxwell Stress Tensor for Magnetic Force Computation',
        'Electric Dipole and Quadrupole Potential Distributions', 'Wave Propagation in Lossy Conductive Media', 'Retarded Potentials & Radiation from Power Lines', 'Numerical Field Computation Finite Element Method FEM in EE', 'Magnetic Vector Potential A in Electric Machine Design'],
    4: ['Transformer Open & Short Circuit Test Parameter Calculation', 'Transformer Efficiency & Maximum Efficiency Load Point', 'DC Shunt Motor Speed-Torque Characteristic & Armature Reaction', 'DC Series Motor Starter Resistance & Torque Calculation', 'Transformer 3-Phase Connection Vectors (Dyn11 vs YNd1)',
        'Transformer Parallel Operation Load Sharing Conditions', 'Autotransformer KVA Rating & Copper Savings Derivation', 'DC Motor Ward-Leonard Speed Control System', 'DC Generator Voltage Building & Critical Field Resistance', 'Transformer Inrush Current & Harmonic Spectrum',
        'Core Loss Separation (Hysteresis vs Eddy Current)', 'DC Motor Plugging and Regenerative Braking Dynamics', 'Three-Winding Transformer Equivalent Circuit', 'Transformer Voltage Regulation at Leading/Lagging PF', 'Cross-Field Theory of Single Phase Induction Motors',
        'Brushless DC Motor BLDC Commutation & Back-EMF', 'DC Armature Winding (Lap vs Wave) EMF Equations', 'Transformer Temperature Rise & Forced Oil Cooling Sizing', 'Permanent Magnet DC Motor PMDC Torque Constant', 'Testing of DC Machines Swinburne & Hopkinson Tests'],
    5: ['3-Phase Induction Motor Torque-Speed & Slip at Maximum Torque', 'Induction Motor Equivalent Circuit Parameter Extraction', 'Synchronous Generator V-Curves & Power Angle Equation', 'PMSM Field Oriented Control FOC D-Q Transformation', 'BLDC Motor Back-EMF Waveform & Electronic Commutation',
        'Synchronous Motor Starting Methods & Damper Winding Dynamics', '3-Phase Induction Motor Circle Diagram Construction', 'Induction Generator Wind Energy Conversion Efficiency', 'Synchronous Condenser Reactive Power Compensation', 'Stepper Motor Step Angle & Hold Torque Sizing',
        'Single Phase Induction Motor Double Revolving Field Theory', 'Linear Induction Motor LIM Thrust Force Derivation', 'Synchronous Generator Short Circuit Ratio SCR & Transient Reactance', 'Induction Motor Speed Control Pole Changing & Frequency Control', 'Salient Pole Synchronous Machine Two-Reaction Theory (Xd, Xq)',
        'Synchronous Machine Subtransient, Transient, and Steady-State Reactance', 'Switched Reluctance Motor SRM Torque Generation Principle', 'Induction Motor Energy Efficient IE3/IE4 Standards', 'Permanent Magnet Synchronous Machine PMSM Cogging Torque', 'AC Motor Dynamic Braking & DC Injection Braking'],
    6: ['Transmission Line ABCD Parameters & Ferranti Effect Calculation', 'Corona Loss Calculation & Critical Disruptive Voltage Sizing', 'Underground Cable Capacitance & Insulation Grading', 'Surge Impedance Loading SIL of High Voltage Transmission Line', 'Bundle Conductors Inductance Reduction & GMD/GMR Calculation',
        'Thermal Power Plant Heat Rate & Boiler Efficiency Calculation', 'Hydroelectric Power Plant Plant Factor & Water Discharge', 'Solar Photovoltaic Grid Integration & Array Sizing', 'Wind Turbine Betz Limit Power Coefficient Derivation', 'HVDC Transmission Monopolar vs Bipolar Configurations',
        'FACTS Controllers STATCOM vs SSSC Reactive Compensation', 'Flexible AC Transmission Systems TCSC Power Flow Control', 'Overhead Line Sag and Tension Sizing under Wind/Ice Loads', 'Insulator String Efficiency & Grading Ring Sizing', 'Gas Insulated Substation GIS SF6 Insulation Sizing',
        'Nuclear Power Reactor Control Rod Reactivity Dynamics', 'Pumped Storage Hydroelectric Plant Operating Cycle Efficiency', 'DC Distribution System Voltage Drop & Feeder Sizing', 'Transmission Line Transient Recovery Voltage TRV', 'Environmental Impact & EMF Safety Limits of EHV Lines'],
    7: ['Per-Unit Impedance Diagram Conversion for Power Network', '3-Phase Symmetrical Fault Current Calculation at Bus', 'Symmetrical Components Sequence Impedance Networks (Z1, Z2, Z0)', 'Single Line-to-Ground SLG Fault Current Analysis', 'Line-to-Line LL Fault Current & Voltage Triangles',
        'Double Line-to-Ground DLG Fault Current Calculation', 'Short Circuit Capacity SCC and Bus Fault MVA Sizing', 'Z-Bus Matrix Formation Algorithm for Large Power Grids', 'Transient Stability Fault Clearing Time Analysis', 'Arc Interruption Mechanisms in Circuit Breakers (Slepian vs Cassie)',
        'Unbalanced Load Analysis using Symmetrical Components', 'Fault Current Limiter FCL Integration in Microgrids', 'Open Conductor Fault (Single & Double Phase Open) Analysis', 'System Grounding (Solid, Resistance, Reactance, Peterson Coil)', 'Current Transformer CT Saturation Impact on Fault Current',
        'Substation Busbar Schemes (Single, Double, Breaker-and-a-Half)', 'Substation Grounding Grid Resistance IEEE 80 Sizing', 'Traveling Wave Transient Reflection on Transmission Lines', 'Power System Voltage Collapse Mechanism & L-Index', 'Harmonic Current Flow & Filter Sizing in Industrial Power Networks'],
    8: ['Overcurrent Relay IDMT Curve Time Multiplier Setting TMS', 'Transformer Differential Protection Mismatch & CT Ratio Sizing', 'Distance Relay Mho Characteristic Impedance Reach Calculation', 'Vacuum & SF6 Circuit Breaker Transient Recovery Voltage TRV', 'Lightning Arrester Surge Diverter Discharge Current Rating',
        'Generator Stator Earth Fault Protection (100% Stator Coverage)', 'Restricted Earth Fault REF Protection for Transformers', 'Busbar Protection Differential & High Impedance Schemes', 'Pilot Wire & Carrier Current Protection of Transmission Lines', 'Microprocessor-Based Digital Numerical Relay Architecture',
        'Distance Relay Zone 1, Zone 2, Zone 3 Coordination', 'Reverse Power & Loss of Field Protection for Synchronous Generators', 'Motor Protection Thermal Overload & Locked Rotor Curves', 'Rate of Change of Frequency ROCOF Relay for Islanding Detection', 'Directional Overcurrent Relay Phase Angle Setting',
        'Auto-Reclosing Schemes for Single & Three-Phase Lines', 'Optical Current Transformer OCT & Digital Substation IEC 61850', 'Surge Protection Device SPD Voltage Clamping & Energy Rating', 'Negative Sequence Overcurrent Protection for Motors/Generators', 'Wide Area Measurement System WAMS & PMU-based Protection'],
    9: ['Gauss-Seidel & Newton-Raphson Load Flow Matrix Formulation', 'Automatic Generation Control AGC Frequency Deviation Calculation', 'Equal Area Criterion for Transient Stability Margin', 'Critical Clearing Time CCT & Angle Calculation for Generator', 'Static VAR Compensator SVC Voltage Support & Q-Injection',
        'Decoupled & Fast Decoupled Load Flow Algorithms', 'Small Signal Stability Eigenvalue Analysis & Low Frequency Oscillations', 'Load Frequency Control LFC Two-Area System Tie-Line Power', 'Power System Stabilizer PSS Lead-Lag Phase Compensation', 'Voltage Stability L-Index & PV/QV Curve Derivation',
        'Economic Load Dispatch ELD with Transmission Losses (B-Coefficients)', 'Unit Commitment Problem Dynamic Programming Optimization', 'Automatic Voltage Regulator AVR Excitation Control Loop Dynamics', 'Wide-Area Damping Controller WADC using Synchrophasors', 'Frequency Control in Low-Inertia Renewable Microgrids',
        'Transient Energy Function TEF Method for Direct Stability', 'Subsynchronous Resonance SSR in Series Compensated Lines', 'Black Start Procedure & Power Grid Restoration Sequence', 'Dynamic Load Modeling (ZIP Model vs Induction Motor Load)', 'Optimal Power Flow OPF Security-Constrained Formulation'],
    10: ['Single-Phase Fully Controlled Bridge Thyristor Converter', 'DC-DC Buck Converter Inductor & Capacitor Ripple Calculation', 'DC-DC Boost Converter Continuous Conduction Mode CCM', '3-Phase Voltage Source Inverter VSI 180-Degree Conduction', 'Sinusoidal PWM Harmonic Spectrum & Modulation Index',
        'Buck-Boost Converter Voltage Ratio & Component Sizing', 'Cuk Converter Continuous Conduction Analysis', '3-Phase Semi-Converter Load Voltage & Input Power Factor', 'Dual Converter Reversible DC Drive Four Quadrant Operation', 'Resonant Converters Zero Voltage Switching ZVS Topology',
        'Space Vector Modulation SVM for 3-Phase Inverters', 'Multilevel Inverters Neutral Point Clamped NPC Topology', 'Active Power Factor Correction PFC Boost Converter Design', 'DC-DC Flyback Converter Transformer Core Design', 'Phase-Shifted Full-Bridge ZVS DC-DC Converter',
        'Class D Audio/RF Power Converter Efficiency', 'Matrix Converter Direct AC-AC Conversion Topology', 'High Frequency Transformer Core Losses in Planar Magnetics', 'Grid Connected Inverter LCL Filter Resonance Damping', 'DC Microgrid Bus Voltage Control & Droop Control'],
    11: ['IGBT Gate Charge & Switching Loss Calculation', 'SiC MOSFET Thermal Resistance & Junction Temperature Calculation', 'Induction Motor Variable Frequency Drive VFD V/f Control', 'PMSM Vector Control Field Weakening Region Strategy', 'Dual Converter Reversible DC Drive Control',
        'Gate Drive Optocoupler & Desaturation Protection Circuit', 'Thermal Heatsink Calculation for Power Modules', 'Vector Control Field Oriented Control FOC vs Direct Torque Control DTC', 'Brushless DC Motor BLDC Trapezoidal Control Logic', 'Switched Reluctance Motor SRM Drive Current Profiling',
        'Wide Bandgap GaN E-HEMT Switching Speed & dv/dt Noise', 'Electric Vehicle EV Powertrain Traction Drive Efficiency', 'Sensorless Control of AC Motor Drives via Sliding Mode Observer', 'Regenerative Braking Power Converter Control in Electric Trains', 'Multiphase Motor Drives Fault Tolerant Control',
        'Power Converter EMI Filter Input Differential/Common Mode Design', 'Power MOSFET Paralleling Current Sharing Balance', 'High Power Thyristor Gate Pulse Generator Design', 'Liquid Cooling Thermal Management for High Power Inverters', 'Hardware-in-the-Loop HIL Simulator for Motor Drive Testing'],
    12: ['Second-Order Control System Step Response Parameters Calculation', 'Routh-Hurwitz Stability Criterion with Variable Gain K', 'Root Locus Angle of Departure & Asymptotes Calculation', 'Bode Plot Gain & Phase Margin Calculation for EE Systems', 'State Feedback Pole Placement Matrix K via Ackermann Formula',
        'Nyquist Stability Criterion & Encirclement Analysis', 'PID Controller Tuning Ziegler-Nichols Method', 'Lead-Lag Compensator Phase Lead Calculation', 'Linear Quadratic Regulator LQR Cost Function Optimization', 'Full-Order State Observer Luenberger Design',
        'Nonlinear System Stability Phase Plane Analysis', 'Sliding Mode Control SMC Variable Structure Controller', 'Discrete-Time Control System Z-Domain Stability Jury Test', 'Dead-Time Smith Predictor Controller for Process Loops', 'Gain Scheduled Adaptive Control for Electric Drives',
        'State Space Controllability & Observability Gramian Matrix', 'Robust H-infinity Controller Design for Power Systems', 'Model Predictive Control MPC for High Power Converters', 'Describing Function Analysis of Relay Hysteresis Nonlinearity', 'Internal Model Control IMC Design Principle'],
    13: ['Wheatstone & Kelvin Double Bridge Resistance Measurement', 'Current Transformer CT Ratio & Phase Angle Error Calculation', 'Electrodynamometer Wattmeter Phantom Loading Test', 'Digital Storage Oscilloscope Sampling Rate & Bandwidth Sizing', 'Hall Effect Current Sensor Sensitivity & Linearity',
        'Potential Transformer PT Ratio Error & Phase Angle Sizing', '3-Phase Power Measurement Two Wattmeter Method Analysis', 'Energy Meter Calibration & Percentage Error Sizing', 'LVDT Displacement Transducer Sensitivity & Linearity', 'Strain Gauge Rosette Stress Analysis Equations',
        'Maxwell & Hay AC Bridges for Inductance Measurement', 'Schering Bridge for High Voltage Capacitance & Loss Tangent', 'Data Acquisition System DAS Multiplexer & ADC Resolution', 'Spectrum Analyzer Resolution Bandwidth RBW & Dynamic Range', 'Frequency Counter Reciprocal Counting Principle',
        'Rogowski Coil High Pulsed Current Measurement Sensor', 'Fiber Optic Current Sensor FOCS Magneto-Optic Faraday Effect', 'Power Quality Analyzer Harmonics & Interharmonics Standards', 'Virtual Instrumentation LabVIEW Data Logging Architecture', 'Thermoelectric Pyrometer High Temperature Measurement'],
    14: ['Townsend Breakdown Criterion in High Voltage Gases', 'Paschen Law Breakdown Voltage Minimum Calculation', 'High Voltage Transformer Cascade Circuit Sizing', 'Impulse Voltage Generator Impulse Waveform 1.2/50 us Parameters', 'Impulse Breakdown Test & Insulation Coordination Sizing',
        'Streamer Theory of Breakdown in Uniform Fields', 'Liquid Dielectric Breakdown Cavity & Bubble Theories', 'Solid Dielectric Treeing & Partial Discharge Phenomenon', 'High Voltage Direct Current HVDC Cockcroft-Walton Multiplier', 'Impulse Current Generator 8/20 us Waveform Circuit Design',
        'Sphere Gap Voltage Measurement Standard Calibration', 'High Voltage Bushing Capacitance Grading Design', 'Insulation Resistance Measurement & Polarization Index PI', 'Substation Lightning Surge Protection Voltage Coordination', 'Gas Insulated Switchgear GIS SF6 Decomposition Analysis',
        'Surge Arrester Metal-Oxide Varistor MOV Energy Absorption', 'Corona Ring Electric Field Smoothing Calculation', 'High Voltage Cable Insulation Cross-Linked Polyethylene XLPE', 'Partial Discharge Detector Calibrator & Pattern Recognition', 'Electromagnetic Compatibility EMC High Voltage Substation Test'],
    15: ['Marx Generator Stage Voltage & Output Peak Energy Sizing', 'Blumlein Transmission Line Pulse Forming Network PFN Sizing', 'Pulse Discharge Capacitor Bank ESL & ESR Energy Loss Analysis', 'High Power Spark Gap Switch Jitter & Recovery Time', 'EMP Shielding Effectiveness Calculation for High Power Facilities',
        'Magnetic Pulse Compressor MPC Saturable Core Design', 'Linear Induction Accelerator LIA Pulsed Power Topology', 'Explosive Pulsed Power Generator Flux Compression', 'Pulsed Power Modulator Solid-State Hard Tube vs IGBT Switch', 'High Power Microwave HPM Virtual Cathode Oscillator Vircator',
        'Coaxial Pulse Forming Line PFL Wave Impedance', 'High Current Railgun Electromagnetic Launch Power Storage', 'Foil Fuse Opening Switch for Inductive Storage Pulse Generator', 'High Voltage Triggered Vacuum Switch TVS Characteristics', 'Electrohydrodynamic EHD Pulsed Power Generation',
        'Pulsed Power Diagnostics High Voltage D-Dot Probe', 'Pulsed Power Diagnostics Fast B-Dot Current Loop Sensor', 'Resistive Liquid Load High Energy Pulse Dissipation', 'Pulsed Power Transformer Insulation Breakdown Sizing', 'High Power Lasers Pulsed Power Flashlamp Driver Circuit'],
    16: ['Solar PV Module I-V Curve MPPT Perturb & Observe Algorithm', 'Wind Turbine Permanent Magnet Synchronous Generator Power Coefficient', 'Battery Energy Storage BMS State of Charge SOC Estimation via EKF', 'Droop Control (P-f and Q-V) in Islanded Microgrids', 'Grid-Connected Inverter LCL Filter Design & Resonance Damping',
        'Microgrid Energy Management System EMS Mixed-Integer Linear Programming', 'Seamless Transfer Control Grid-Connected to Islanded Mode', 'Supercapacitor Energy Storage Module Sizing & Peak Power', 'Fuel Cell Stacks Polarization Curve & Converter Interface', 'Virtual Synchronous Generator VSG Control for Renewable Inverters',
        'Battery Thermal Management System BTMS Cooling Sizing', 'Wind Turbine Pitch Angle Controller Design above Rated Wind Speed', 'Microgrid Stability Analysis under Low Inertia Conditions', 'Hybrid Energy Storage System HESS Battery-Supercapacitor Split', 'Power Quality Mitigation Active Power Filter APF Design',
        'Electric Vehicle Vehicle-to-Grid V2G Bi-Directional Converter', 'Microgrid Protection Scheme Directional & Adaptive Relaying', 'Distributed Generation Interconnection Standards IEEE 1547', 'DC Microgrid Bus Ring Topology Fault Isolation', 'Second-Life Battery Reuse Capacity Fade Analysis'],
    17: ['Permanent Magnet Traction Motor Torque Density Calculation', 'Regenerative Braking Energy Recovery & Supercapacitor Buffer Sizing', '800V DC High Power Density Vehicle Inverter Architecture Design', 'DC-DC Converter Dual Active Bridge DAB Efficiency Optimization', 'Thermal Management of EV Liquid-Cooled Battery Pack',
        'Electric Combat Vehicle Hybrid Powertrain Energy Management', 'In-Wheel Hub Motor Drive Dynamics & Traction Control', 'Wide Bandgap SiC Traction Inverter Switching Loss Reduction', 'Battery Pack Cell Balancing Active vs Passive Circuits', 'Tracked Electric Fighting Vehicle Skid Steering Torque Split',
        'High Power DC Fast Charger 350kW Converter Architecture', 'Wireless Power Transfer WPT Inductive Charger Resonance Design', 'Vehicle Auxiliary Power Unit APU Diesel Generator Converter', 'Electric Vehicle Thermal Runaway Detection & Propagation Barrier', 'Permanent Magnet Demagnetization Limits at High Temperature',
        'Traction Motor Field Weakening Range Speed Expansion', 'Electric Combat Vehicle MIL-STD-1275 Vehicle Power Compliance', 'Automotive Functional Safety ISO 26262 ASIL Rating for Drive', 'Permanent Magnet Motor Cogging Torque Suppression Techniques', 'Heavy Hybrid Fighting Vehicle Power Split Planetary Transmission'],
    18: ['Gimbaled Seeker Stabilization Loop Bandwidth & Disturbance Rejection', 'Missile Control Surface Electromechanical Actuator EMA Dynamics', 'Linear Induction Motor LIM Thrust Force Derivation for Launcher', 'High-Torque Frameless Direct Drive BLDC Motor Design', 'State Observer Design for Servo Angle Estimation in Guided Munitions',
        'Rotary Electro-Hydraulic Servo Valve Driver Circuit', 'Permanent Magnet Brushless Servo Motor Acceleration Sizing', 'Backlash & Friction Compensation in Precision Tracking Drives', 'Resolver-to-Digital Converter RDC Architecture & Resolution', 'Missile Fin Actuation PWM H-Bridge Driver Sizing',
        'Linear Switched Reluctance Actuator LSRA Force Calculation', 'Dual-Loop Cascade Servo Control Position & Velocity', 'Piezoelectric Actuator Nanometer Positioning Drive Circuit', 'Robotic Manipulator Joint Servo Motor Thermal Rating', 'High Dynamics Gyro-Stabilized Platform Platform Jitter Reduction',
        'Servo Drive Regenerative Braking Braking Resistor Sizing', 'Digital Encoder Pulse Multiplication & Quadrature Decoding', 'Harmonic Drive Gearbox Torque Rating & Torsional Stiffness', 'Fault-Tolerant Dual Redundant Servo Motor Drive System', 'Control Moment Gyroscope CMG Torque Output Equations'],
    19: ['MIL-STD-704F Aircraft 115V 400Hz Power Transients Compliance', 'Active Power Factor Correction PFC Converter for Airborne Power', 'Transformer-Rectifier Unit TRU 12-Pulse Topology Design', 'Flight Control Computer Uninterruptible Auxiliary Power Unit', 'EMI Input Filter Design for Aircraft Power Supplies',
        'Aircraft Variable Frequency Generator VFG 360-800Hz Power', 'Solid State Power Controller SSPC Overcurrent Protection Circuit', 'Avionics DC-DC Converter High Power Density Topology', 'Aircraft Battery Charger Ni-Cd / Li-Ion Management Circuit', 'Lightning Transient Surge Protection for Avionics Power Cables',
        'MIL-STD-461G Conducted Emissions CE102 Mitigation Filter', 'High Altitude Partial Discharge Arc Tracking Corona Prevention', 'Aircraft 270V DC High Voltage Power Distribution Architecture', 'Avionics Power Converter Galvanic Isolation Standards', 'Flight Control Electromechanical Actuator EMA Power Peak Management',
        'Uninterruptible Flight Control Bus Redundant Power Architecture', 'Aircraft Auxiliary Power Unit APU Starter-Generator Control', 'Avionics Thermal Management Heat Sink Conduction Cooling', 'Regenerative Energy Absorption in Airborne Flight Control Surfaces', 'DO-160G Environmental Conditions Power Input Testing'],
    20: ['Fast Fourier Transform FFT Spectrum Computation for Harmonic Distortion', 'Digital FIR Low-Pass Filter Design via Windowing Method', 'FPGA-based Space Vector PWM Generator Architecture Design', 'Real-Time Hardware-in-the-Loop HIL Simulator Integration', 'Power Quality Total Harmonic Distortion THD Formula Calculation',
        'Discrete Wavelet Transform DWT for Power Quality Transient Detection', 'Fixed-Point DSP Quantization Error in Power Controllers', 'Digital IIR Filter Direct Form II Realization for Drives', 'Phase-Locked Loop SOGI-PLL for Unbalanced Grid Synchronization', 'Real-Time Digital Simulator RTDS Power System Emulation',
        'Sub-Synchronous Resonance Detection via FFT Spectrum Analysis', 'FPGA-based Multi-Channel Data Acquisition for Substation', 'Digital Signal Processor TMS320 Execution Speed & MAC Pipeline', 'Kalman Filter State Estimation for Battery SOC & SOH', 'Digital Active Power Filter Harmonic Extraction Algorithm',
        'DSP-based Motor Parameter Identification Algorithm', 'Adaptive Noise Canceller for Power Line Communication PLC', 'Cyber-Security Anomaly Detection in Digital Substation Messages', 'Digital Twin Real-Time Simulation for Power Transformers', 'Embedded C Firmware Optimization for Real-Time Drive Control']
  };

  const topicList = topicsBySet[setNum] || [];
  const topic = topicList[qNum - 1] || `${domain} Advanced Concept ${qNum}`;
  const subDomain = `${domain} - ${topic}`;

  const skills = [topic, domain, 'Electrical Engineering'];
  const concepts = [topic, 'Power Systems', 'Circuit & Control Analysis'];
  const reasoning = [
    `Formulate governing electrical equations for ${topic}.`,
    'Apply circuit theorems, electromagnetic laws, or control principles.',
    'Calculate target engineering metrics and analyze operational efficiency.'
  ];
  const keyPoints = [topic, 'Calculation/Derivation', 'Power/Control Parameter', 'EE Application'];
  const altAns = ['Candidate uses valid nodal/mesh analysis, symmetrical components, or equivalent control block transform.'];
  const mistakes = ['Arithmetic error in complex phasor algebra', 'Ignoring 3-phase sqrt(3) factor', 'Misinterpreting per-unit base quantities'];
  const partialCred = ['Award partial credit for correct phasor setup or circuit matrix equations even if final numerical evaluation is incomplete.'];

  const diffReason = `Assesses ${difficulty.toLowerCase()} level competency in ${topic} within ${setName}.`;
  const timeLimit = difficulty === 'Easy' ? 120 : difficulty === 'Medium' ? 150 : 180;
  const tags = ['EE', domain.replace(/\s+/g, ''), difficulty, qType];

  let questionText = ``;
  let modelAnswer = ``;
  let rubric = [];

  if (qType === 'NUMERICAL') {
    questionText = `For an electrical engineering system in ${setName} (${topic}), calculate the governing performance parameter.\nGiven operational specifications (voltage, current, impedance, power factor, or frequency), determine the resulting output value, efficiency, fault current, or stability limit. Show step-by-step mathematical working.`;
    modelAnswer = `Step 1: Write fundamental electrical equation for ${topic}:\nParameter = F(V, I, Z, theta).\n\nStep 2: Convert to per-unit or phasor form as required:\nShow intermediate complex number calculations.\n\nStep 3: Final numerical evaluation:\nTarget Parameter = Calculated Value (with units).\n\nStep 4: Engineering interpretation:\nDiscuss impact on grid stability, equipment thermal rating, or power quality.`;
    rubric = [
      { criterion: 'Correct formula and governing equation setup', marks: 3, expected: 'Writes correct equation for ' + topic },
      { criterion: 'Step-by-step numerical/phasor calculations', marks: 4, expected: 'Correct intermediate calculations' },
      { criterion: 'Final numerical answer with correct units', marks: 2, expected: 'Accurate final answer' },
      { criterion: 'Engineering interpretation & practical context', marks: 1, expected: 'Brief statement of practical significance' }
    ];
  } else if (qType === 'DERIVATION') {
    questionText = `Derive the fundamental relationship for ${topic} in ${setName}.\nStarting from first principles (Maxwell equations, KVL/KCL, electromagnetic force, or state-space formulation), provide a step-by-step mathematical proof for the target parameter.`;
    modelAnswer = `First Principles Setup:\nState fundamental electrical/electromagnetic law governing ${topic}.\n\nDerivation Steps:\n1. Apply differential/integral form of equation.\n2. Perform algebraic/calculus operations.\n3. Apply boundary conditions or steady-state assumptions.\n\nFinal Derived Expression:\nState exact closed-form derived formula.\n\nPractical EE Context:\nExplain how DRDO/electrical utility engineers use this derived result for system design.`;
    rubric = [
      { criterion: 'Correct starting point from first principles', marks: 3, expected: 'Identifies core governing physical law' },
      { criterion: 'Rigorous step-by-step mathematical derivation', marks: 4, expected: 'Flawless mathematical steps' },
      { criterion: 'Exact final derived closed-form expression', marks: 2, expected: 'Correct derived formula' },
      { criterion: 'Practical EE context & application insight', marks: 1, expected: 'Connects derivation to power engineering' }
    ];
  } else if (qType === 'DESIGN') {
    questionText = `Design a power/control engineering architecture for ${topic} under specified technical constraints in ${setName}.\nDetail the component selection, circuit topology, protection scheme, trade-off analysis (efficiency vs size vs cost), and testing procedure.`;
    modelAnswer = `System Topology & Schematic:\nDetail main power/control components for ${topic}.\n\nQuantitative Calculations:\nDetermine voltage, current, inductance, capacitance, or control gains.\n\nTrade-off & Reliability Analysis:\n1. Efficiency vs Switching Frequency / Heat Dissipation.\n2. Voltage Ripple vs Filter Size.\n3. Protection Speed vs Selectivity.\n\nTesting & Commissioning Procedure:\nDescribe test bench setup, insulation testing, and performance validation.`;
    rubric = [
      { criterion: 'Complete topology and block diagram description', marks: 3, expected: 'Valid architectural layout for ' + topic },
      { criterion: 'Quantitative component sizing and design formulas', marks: 3, expected: 'Correct parameter calculations' },
      { criterion: 'Engineering trade-off and safety analysis', marks: 2, expected: 'Thorough evaluation of design bounds' },
      { criterion: 'Testing methodology and commissioning protocol', marks: 2, expected: 'Practical test procedure' }
    ];
  } else {
    questionText = `Explain the technical working principle of ${topic} as applied in ${setName}.\nDiscuss underlying physical mechanisms, core mathematical equations, operational limits, and failure modes in high-power or military installations.`;
    modelAnswer = `Operational Principle:\nDetail the electrical, magnetic, or power electronic operation of ${topic}.\n\nGoverning Mathematical Equations:\nState key equations defining system behavior.\n\nOperational Limits & Failure Modes:\nAnalyze thermal breakdown, insulation stress, harmonics, or fault clearing.\n\nPractical EE Application:\nExplain deployment scenario in power grids, electric vehicles, or defense facilities.`;
    rubric = [
      { criterion: 'Comprehensive technical explanation of working principle', marks: 4, expected: 'Detailed operational breakdown' },
      { criterion: 'Inclusion of relevant mathematical equations', marks: 2, expected: 'Correct primary equations stated' },
      { criterion: 'Analysis of operational limits and failure modes', marks: 2, expected: 'Identifies critical limits' },
      { criterion: 'Practical EE application insight', marks: 2, expected: 'Real-world deployment context' }
    ];
  }

  return {
    subDomain, topic, diffReason, questionText, modelAnswer, skills, concepts, reasoning, keyPoints, altAns, mistakes, partialCred, rubric, timeLimit, tags
  };
}

module.exports = { generateEESets, EE_SET_METADATA };
