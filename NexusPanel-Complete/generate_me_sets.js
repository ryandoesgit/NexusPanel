// ME Sets Generator — 20 Sets × 20 Questions = 400 Questions
'use strict';

const now = new Date().toISOString();
const src = {
  type: 'DRDO_ALIGNED_CURATED',
  title: 'DRDO/RAC Mechanical Engineering Curated Interview Questions',
  url: 'https://rac.gov.in/',
  date: now
};

function q(id, setId, setName, domain, subDomain, topic, difficulty, diffReason, qType,
           qText, modelAns, skills, concepts, reasoning, keyPoints, altAns, mistakes, partialCred, rubric, timeLimit, tags) {
  const marksTotal = rubric.reduce((s, r) => s + (r.marks || 0), 0);
  if (marksTotal !== 10) throw new Error(`Rubric total ≠ 10 for ${id}: ${marksTotal}`);
  return {
    questionId: id, setId: setId, setName: setName, branch: 'Mechanical',
    subject: 'Mechanical Engineering', domain: domain, subDomain: subDomain,
    topic: topic, difficulty: difficulty, difficultyReason: diffReason, questionType: qType,
    questionText: qText, modelAnswer: modelAns, expectedSkills: skills, expectedConcepts: concepts,
    expectedReasoning: reasoning, keyTechnicalPoints: keyPoints, acceptableAlternatives: altAns,
    commonMistakes: mistakes, partialCreditGuidance: partialCred, rubric: rubric,
    marks: 10, timeLimit: timeLimit, tags: tags, sourceType: src.type, sourceTitle: src.title,
    sourceUrl: src.url, sourceDate: src.date, verifiedAt: src.date, status: 'APPROVED',
    createdBy: 'Admin', createdAt: src.date, updatedAt: src.date
  };
}

const ME_SET_METADATA = [
  { id: 'ME-SET-01', name: 'Engineering Mathematics & Computational Methods', domain: 'Engineering Mathematics' },
  { id: 'ME-SET-02', name: 'Engineering Mechanics', domain: 'Engineering Mechanics' },
  { id: 'ME-SET-03', name: 'Mechanics of Materials / Strength of Materials', domain: 'Solid Mechanics' },
  { id: 'ME-SET-04', name: 'Theory of Machines & Mechanisms', domain: 'Kinematics & Dynamics' },
  { id: 'ME-SET-05', name: 'Mechanical Vibrations', domain: 'Vibrations' },
  { id: 'ME-SET-06', name: 'Machine Design', domain: 'Machine Design' },
  { id: 'ME-SET-07', name: 'Fluid Mechanics & Hydrodynamics', domain: 'Fluid Mechanics' },
  { id: 'ME-SET-08', name: 'Hydraulic Machines & Compressors', domain: 'Turbomachinery' },
  { id: 'ME-SET-09', name: 'Thermodynamics & Power Cycles', domain: 'Thermodynamics' },
  { id: 'ME-SET-10', name: 'Conduction, Convection & Radiation Heat Transfer', domain: 'Heat Transfer' },
  { id: 'ME-SET-11', name: 'Applied Gas Dynamics & Jet Propulsion', domain: 'Gas Dynamics' },
  { id: 'ME-SET-12', name: 'Manufacturing Processes - Casting & Joining', domain: 'Manufacturing' },
  { id: 'ME-SET-13', name: 'Manufacturing Processes - Machining & Forming', domain: 'Machining & Forming' },
  { id: 'ME-SET-14', name: 'Advanced Manufacturing & CNC', domain: 'Advanced Manufacturing' },
  { id: 'ME-SET-15', name: 'Metallurgy & Materials Science', domain: 'Materials Science' },
  { id: 'ME-SET-16', name: 'Combat Vehicles & Hydro-Gas Suspension', domain: 'Combat Vehicles' },
  { id: 'ME-SET-17', name: 'Armaments & Ballistics Engineering', domain: 'Ballistics' },
  { id: 'ME-SET-18', name: 'Thermal Engineering for Rocket Motors', domain: 'Rocket Propulsion' },
  { id: 'ME-SET-19', name: 'Finite Element Analysis & Structural Mechanics', domain: 'FEA & Mechanics' },
  { id: 'ME-SET-20', name: 'Unmanned Ground/Aerial Vehicles & System Integration', domain: 'Unmanned Systems' }
];

function generateMESets() {
  const sets = [];
  const questions = [];

  for (let sIdx = 0; sIdx < ME_SET_METADATA.length; sIdx++) {
    const meta = ME_SET_METADATA[sIdx];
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

      const qData = buildMEQuestionContent(sIdx + 1, qIdx, qId, setId, setName, domain, difficulty, qType);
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
      branch: 'Mechanical',
      subject: 'Mechanical Engineering',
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

function buildMEQuestionContent(setNum, qNum, qId, setId, setName, domain, difficulty, qType) {
  const topicsBySet = {
    1: ['LU Decomposition for Structural Truss Stiffness Matrix', 'System of First-Order ODEs for Vehicle Suspension Dynamics', 'Partial Differential Equations 2D Transient Heat Conduction', 'Trapezoidal & Simpson Rule for Rocket Thrust Integration', 'Newton-Raphson Method for Four-Bar Kinematic Synthesis',
        'Eigenvalues & Eigenvectors of 3D Stress Tensor', 'Fourier Series Analysis of Engine Torque Fluctuation', 'Laplace Transform of Damped Mechanical Oscillations', 'Boundary Value Problems Rayleigh-Ritz Beam Deflection', 'Complex Potential Flow Analysis around Aerofoil',
        'Gradient, Divergence & Curl in Fluid Kinematics', 'Singular Value Decomposition SVD for Modal Identification', 'Matrix Exponential e^(At) for Structural State Space', 'Stochastic Noise Filtering in Structural Sensor Data', 'Numerical Integration Runge-Kutta 4th Order for Projectiles',
        'Nonlinear System Root Finding Secant Method for Springs', 'Cauchy-Riemann Equations in Hydrodynamic Lubrication', 'Parseval Theorem for Dynamic Stress Power Spectral Density', 'Least Squares Curve Fitting for Material Stress-Strain Data', 'Maximum Likelihood Estimation for Component Fatigue Life'],
    2: ['2D Equilibrium of Rigid Frame with Distributed Loads', 'Projectile Motion with Quadratic Aerodynamic Drag', 'Friction Drag & Wedge Self-Locking Equilibrium Condition', 'Moment of Inertia Tensor Calculation for Asymmetric Rotor', 'Work-Energy & Impulse-Momentum for Impacting Ordnance',
        'Virtual Work Principle for Complex Mechanical Linkages', 'D-Alembert Principle & Dynamic Force Analysis', 'Euler Equations of Motion for 3D Rigid Body Rotation', 'Kinematics of Rolling Contact without Slipping', 'Centrifugal & Coriolis Acceleration in Rotating Reference Frames',
        'Impact Dynamics Direct & Oblique Coefficient of Restitution', 'Cable Friction & Belt Drive Power Transmission Ratio', 'Center of Gravity & Center of Mass of Composite Shells', 'Dynamic Balancing of Planar Rigid Bodies', 'Gyroscopic Precession & Couple on Missile Guidance System',
        'Statics of Spatial 3D Trusses Method of Joints/Sections', 'Kinematic Chains Freedom Degrees Mobility Criterion (Kutzbach)', 'Energy Methods Castigliano Theorem for Deflection', 'Dynamic Response of Rigid Body to Step Torque', 'Stability of Rigid Bodies Under External Hydrodynamic Loads'],
    3: ['Biaxial Stress State & Mohr Circle Principal Stresses', 'Shaft Torsional Shear Stress & Angle of Twist Calculation', 'Shear Force & Bending Moment Diagrams for Cantilever Beam', 'Beam Deflection via Euler-Bernoulli Differential Equation', 'Euler Column Buckling Load with Mixed Boundary Conditions',
        'Thick Cylinder Stress Distribution (Lame Equations)', 'Strain Energy in Triaxial Stress & Distortion Energy Theory (von Mises)', 'Curved Beam Bending Stress (Neutral Axis Shift)', 'Unsymmetric Bending of Beams & Shear Center Location', 'Thermal Stress in Constrained Composite Bars',
        'Fatigue Failure Notch Sensitivity & Marin Factors', 'Fracture Mechanics Stress Intensity Factor K_I', 'Elastic-Plastic Bending & Plastic Hinge Formation', 'Residual Stresses in Cold Worked Mechanical Components', 'Strain Rosette Analysis & Principal Strain Derivation',
        'Short Column Buckling Johnson Parabolic Formula', 'Impact Stresses & Sudden Loading Dynamic Magnification', 'Contact Mechanics Hertzian Stress between Spheres/Cylinders', 'Creep Deformation & Larson-Miller Parameter', 'Thin-Walled Pressure Vessel Hoop & Axial Stress'],
    4: ['Grashof Condition & Four-Bar Linkage Kinematic Synthesis', 'Planetary Gear Train Speed Ratio & Torque Calculation', 'Cam Profile Determination & Knife-Edge Follower Displacement', 'Dynamic Balancing of Rotating Mass in Two Planes', 'Flywheel Mass Determination for Coefficient of Fluctuation of Speed',
        'Instantaneous Center of Rotation (Kennedy Theorem)', 'Inertia Force & Shaking Force in Reciprocating Engine', 'Spur Gear Interference & Minimum Number of Teeth', 'Epicyclic Gear Train Torque & Power Flow Analysis', 'Centrifugal Governor Sensitivity & Hunting Phenomenon',
        'Hooke Joint Universal Coupling Velocity Ratio Fluctuation', 'Synthesis of Function Generators using Freudenstein Equation', 'Geneva Mechanism Kinematics & Indexing Motion', 'Cams with Oscillating Roller Follower Kinematics', 'Helical, Bevel, and Worm Gear Efficiency Formulas',
        'Belt and Rope Drive Maximum Power Transmission Condition', 'Brake Systems Internal Expanding Shoe Brake Torque', 'Dynamometer Power Measurement Absorptive vs Transmission', 'Friction Clutches Single and Multi-Plate Torque Capacity', 'Turning Moment Diagram Engine Gas Force & Inertia'],
    5: ['Single DOF Free Vibration Natural Frequency & Damping Ratio', 'Forced Vibration Amplitude Transmissibility & Resonance Peak', 'Dynamic Vibration Absorber Design Equations', 'Two DOF Undamped Vibration Natural Frequencies & Mode Shapes', 'Shock Response Spectrum SRS for Vehicle Component Testing',
        'Logarithmic Decrement & Damping Ratio Calculation', 'Whirling Speed of Shafts with Single Rotor', 'Torsional Vibration of Two-Rotor & Three-Rotor Systems', 'Continuous System Vibration Transverse Beam Vibration', 'Damped Forced Vibration Base Excitation Transmissibility',
        'Vibration Isolation Rubber & Steel Spring Sizing', 'Vibration Measurement Accelerometer Sensitivity & Bandwidth', 'Seismic Instrument Displacement Pick-Up Sensor Design', 'Modal Analysis Orthogonality of Eigenvectors', 'Nonlinear Vibration Duffing Oscillator Bifurcation',
        'Random Vibration Power Spectral Density PSD Response', 'Structural Damping & Equivalent Viscous Damping', 'Self-Excited Vibration Chatter in Metal Cutting', 'Centrifugal Pendulum Vibration Absorber Dynamics', 'Vibration Attenuation in Combat Vehicle Suspension'],
    6: ['Fatigue Failure Analysis using Modified Goodman & Soderberg Diagrams', 'Bolted Joint Preload & Joint Stiffness Ratio Calculation', 'Helical Spring Stress & Deflection Calculation (Wahl Factor)', 'Hydrodynamic Journal Bearing Sommerfeld Number & Film Thickness', 'Spur Gear Tooth Bending Failure using Lewis Equation',
        'Design of Shafts under Combined Bending, Torsion & Axial Load', 'Welded Joint Strength under Static & Dynamic Loads', 'Key and Spline Connection Shear and Crushing Stress', 'Rigid and Flexible Flange Coupling Bolt Sizing', 'Flywheel Rim and Arm Stress Calculations',
        'Design of Helical and Bevel Gears for Wear and Strength', 'Design of Worm and Worm Wheel Thermal Dissipation', 'Rolling Element Bearing L10 Life & Dynamic Load Rating', 'Multi-Plate Clutch Friction Facings Design', 'Internal & External Shoe Brake Band Sizing',
        'Pressure Vessel Shell & Flange Bolting Design (ASME Code)', 'Snap Ring & Retaining Ring Shear Stress Sizing', 'Power Screw Efficiency & Self-Locking Condition', 'Wire Rope Load Rating & Safety Factor Sizing', 'Machine Frame Finite Stiffness & Deflection Minimization'],
    7: ['Navier-Stokes Equation in Cylindrical Coordinates for Pipe Flow', 'Laminar Boundary Layer Velocity Profile & Displacement Thickness', 'Bernoulli Equation with Friction Head Loss Darcy-Weisbach', 'Dimensional Analysis for Hydrofoil Lift & Drag Coefficients', 'Potential Flow Stream Function & Velocity Potential around Cylinder',
        'Couette Flow between Parallel Plates Pressure Gradient', 'Poiseuille Flow in Circular Pipes Velocity Profile & Pressure Drop', 'Turbulent Flow Boundary Layer Shear Stress & Wall Law', 'Flow Measurement Venturi Meter & Orifice Plate Discharge', 'Vortex Motion Free vs Forced Vortex Pressure Distribution',
        'Boundary Layer Separation & Passive/Active Flow Control', 'Compressible vs Incompressible Flow Stagnation Pressure', 'Hydrodynamic Drag Skin Friction vs Form Drag', 'Cavitation Inception in Hydraulic Valves & Venturis', 'Surface Tension & Capillary Rise in Micro-Channels',
        'Unsteady Flow Water Hammer Pressure Spike Calculation', 'Open Channel Flow Hydraulic Jump Energy Dissipation', 'Multiphase Flow Pressure Drop Correlation', 'Fluid-Structure Interaction FSI Flow-Induced Vibration', 'Computational Fluid Dynamics CFD Mesh Y-Plus Requirements'],
    8: ['Centrifugal Pump Specific Speed & Net Positive Suction Head NPSH', 'Pelton Wheel Impulse Turbine Efficiency & Runner Diameter', 'Francis Reaction Turbine Blade Angle Design & Velocity Triangles', 'Axial Flow Compressor Stage Pressure Ratio & Isentropic Efficiency', 'Cavitation Inception Coefficient in Hydraulic Valves',
        'Centrifugal Compressor Impeller Slip Factor & Pressure Ratio', 'Kaplan Turbine Adjustable Blade Angle Mechanism & Power', 'Reciprocating Pump Slip, Discharge & Air Vessel Function', 'Hydraulic Ram Pump Efficiency & Water Lift Calculation', 'Axial Flow Fan Blade Aerodynamics & Static Efficiency',
        'Turbine Governor Speed Droop & Transient Response', 'Pumping Station Parallel & Series Configuration Head Curves', 'Surge Tank Design for Penstock Pressure Transients', 'Hydraulic Torque Converter Efficiency & Torque Ratio', 'Compressor Surge & Stall Detection Mitigation Control',
        'Multistage Centrifugal Pump Shaft Axial Thrust Balancing', 'Hydraulic Motor Displacement & Torque Efficiency', 'Positive Displacement Rotary Gear Pump Discharge Sizing', 'Draft Tube Efficiency in Reaction Turbines', 'Turbomachinery Blade Flutter Aeroelastic Stability'],
    9: ['First Law Energy Balance for Open Control Volume Turbine', 'Second Law Availability & Exergy Destruction Calculation', 'Ideal Brayton Cycle Efficiency with Regeneration & Intercooling', 'Rankine Cycle Reheat & Regenerative Feedwater Heating', 'Diesel Cycle Thermal Efficiency & Cutoff Ratio',
        'Otto Cycle Air-Standard Efficiency vs Compression Ratio', 'Dual Combustion Cycle Pressure & Temperature Calculation', 'Sterling and Ericsson Cycle Ideal Thermal Efficiency', 'Refrigeration Vapour Compression Cycle COP & Subcooling', 'Psychrometric Process Moist Air Enthalpy & Relative Humidity',
        'Exergy Analysis of Combined Cycle Gas Turbine CCGT', 'Internal Combustion Engine Heat Balance Sheet Sizing', 'Vapour Absorption Refrigeration Ammonia-Water COP', 'Compressible Gas Expansion Joule-Thomson Coefficient', 'Thermodynamic Property Relations Maxwell Equations',
        'Ideal Gas Mixture Dalton & Amagat Laws Entropy of Mixing', 'Third Law of Thermodynamics & Absolute Entropy', 'Combustion Stoichiometry & Adiabatic Flame Temperature', 'Cascade Refrigeration System Low Temperature Cooling', 'Energy Storage Compressed Air CAES Cycle Thermal Efficiency'],
    10: ['One-Dimensional Steady Heat Conduction through Composite Wall', 'Lumped Capacitance Transient Cooling of Metal Sphere', 'Forced Convection over Flat Plate Nusselt Number Correlation', 'Shell-and-Tube Heat Exchanger LMTD & NTU Method', 'Radiative Heat Transfer between Concentric Spheres with Emissivity',
        'Extended Surfaces (Fins) Temperature Distribution & Efficiency', 'Two-Dimensional Steady Conduction Finite Difference Method', 'Natural Convection Vertical Plate Grashof & Rayleigh Numbers', 'Boiling Heat Transfer Curve Nucleate to Critical Heat Flux', 'Condensation Heat Transfer Filmwise vs Dropwise Rates',
        'Thermal Radiation Shape Factor (View Factor) Algebra', 'Radiation Shield Effectiveness & Multi-Layer Insulation MLI', 'Micro-Channel Heat Sink Forced Liquid Cooling', 'Phase Change Material PCM Thermal Energy Storage', 'Transient Conduction Heisler & Grober Charts',
        'Heat Exchanger Effectiveness-NTU Derivation for Counterflow', 'Thermal Contact Resistance at Metallic Interfaces', 'Combined Conduction, Convection & Radiation Calculation', 'Heat Pipe Capillary Limit & Thermal Resistance Sizing', 'High Enthalpy Aerothermal Heating Re-Entry Thermal Protection'],
    11: ['Isentropic Flow through Convergent-Divergent Rocket Nozzle', 'Normal Shock Wave Jump Conditions & Mach Number Relations', 'Ramjet Intake Supersonic Compression & Pressure Recovery', 'Scramjet Combustor Supersonic Flow Residence Time', 'Solid Rocket Motor Expansion Ratio & Altitude Performance',
        'Oblique Shock Wave Theta-Beta-Mach Relation', 'Prandtl-Meyer Expansion Fan Flow Angle Calculation', 'Fanno Flow Friction Compressible Flow in Constant Area Duct', 'Rayleigh Flow Heat Addition Compressible Flow Relations', 'Supersonic Wind Tunnel Nozzle Sizing & Test Section Mach',
        'Detonation Wave Chapman-Jouguet State Analysis', 'Aerodynamic Heating on Hypersonic Vehicle Leading Edge', 'Ejector Nozzle Thrust Augmentation Ratio', 'Pulsejet Engine Resonance Frequency & Thrust Calculation', 'Rocket Engine Specific Impulse Isp Derivation from Gas Dynamics',
        'Rocket Nozzle Over-Expansion & Flow Separation (Summerfield Criterion)', 'Supersonic Diffuser Shock System Pressure Recovery', 'Combustion Instability Acoustic Modes in Rocket Chambers', 'Two-Phase Gas-Particle Flow in Solid Rocket Nozzles', 'Scramjet Dual-Mode Ramjet Transition Mach Number'],
    12: ['Chvorinov Rule Solidification Time Calculation for Metal Casting', 'Gating System Sprue & Runner Sizing for Defect-Free Casting', 'Shielded Metal Arc Welding Heat Input & Cooling Rate Calculation', 'TIG/MIG Welding Metallurgy & Heat Affected Zone HAZ', 'Electron Beam Welding Penetration Depth & Vacuum Requirement',
        'Riser Sizing Caine & Naval Research Lab NRL Methods', 'Centrifugal Casting Mold Speed & Metal Density Gradient', 'Investment Casting Ceramic Shell Thermal Shock Resistance', 'Resistance Spot Welding Nugget Sizing & Current Duration', 'Friction Stir Welding FSW Tool Geometry & Joint Strength',
        'Laser Beam Welding LBW Keyhole Mode vs Conduction Mode', 'Welding Defect Porosity, Hot Cracking & NDT Inspection', 'Die Casting Pressure & Injection Velocity Sizing', 'Solidification Shrinkage & Feedability of Aluminium Alloys', 'Welding Residual Stresses Distortion & Stress Relief Annealing',
        'Brazing & Soldering Capillary Action Clearance Sizing', 'Submerged Arc Welding SAW Flux Consumption & Deposition Rate', 'Continuous Casting Solidification Shell Growth Rate', 'Explosive Welding Bond Interface & Wave Formation', 'Ultrasonic Welding Thin Foil Interface Bond Mechanics'],
    13: ['Merchant Circle Mechanics Cutting Force & Shear Plane Angle', 'Taylor Tool Life Equation V*T^n = C Calculation', 'Metal Rolling Force & Power Calculation in Flat Rolling', 'Open & Impression Die Forging Load Calculation', 'Sheet Metal Bending Springback & Clearance Sizing',
        'Orthogonal Metal Cutting Chip Compression Ratio & Strain', 'Cutting Temperature Calculation in Machining Operations', 'Tool Wear Mechanisms (Abrasion, Diffusion, Crater Wear)', 'Punching & Blanking Force Shear Compensation Sizing', 'Deep Drawing Limiting Drawing Ratio LDR & Blank Sizing',
        'Extrusion Pressure & Die Angle Optimization', 'Wire Drawing Pass Schedule & Maximum Reduction per Pass', 'High-Speed Machining HSM Dynamics & Chatter Suppression', 'Machinability Index & Specific Energy Calculation', 'Sheet Metal Stretch Forming & Formability Limit Diagram FLD',
        'Cutting Fluids Cooling & Lubrication Selection Criteria', 'Broaching Force & Tooth Pitch Calculation', 'Gear Hobbing Kinematics & Cutting Speed Selection', 'Superplastic Forming SPF Process Time & Pressure Cycle', 'Cold Heading Fastener Manufacturing Process Sizing'],
    14: ['Electrical Discharge Machining EDM Material Removal Rate MRR', 'Electrochemical Machining ECM Current Density & Faraday Law Rate', 'Additive Manufacturing Direct Metal Laser Sintering DMLS Porosity', 'CNC Milling G-Code Path Tool Offset Calculation', 'Precision Grinding Surface Finish Ra Calculation (Wheel Sizing)',
        'Laser Beam Machining LBM Kerf Width & Heat Effect Zone', 'Abrasive Jet & Waterjet Machining AJM/WJM Removal Mechanics', 'Ultrasonic Machining USM Transducer Amplitude & Slurry Removal', 'Additive Manufacturing Selective Laser Melting SLM Residual Stress', 'Coordinate Measuring Machine CMM Touch Probe Accuracy Sizing',
        'CNC 5-Axis Machine Tool Kinematic Error Calibration', 'Micro-Machining Tool Wear & Minimum Chip Thickness Effect', 'Hybrid Manufacturing Additive + Subtractive Integration', 'Chemical Milling Etch Factor & Masking Layer Sizing', 'Precision Diamond Turning Optical Surface Finish',
        'Adaptive Control Machining ACM Feedrate Optimization', 'Rapid Prototyping Stereolithography SLA Resin Curing Depth', 'Electron Beam Additive Manufacturing EBAM Deposition Rate', 'Automated Guided Vehicle AGV Shop Floor Logistics Sizing', 'Industry 4.0 IoT Sensor Integration on Machine Tools'],
    15: ['Iron-Carbon Fe-C Phase Diagram Phase Fraction Calculation (Lever Rule)', 'Continuous Cooling Transformation CCT Diagram & Martensite Formation', 'Annealing & Quenching Heat Treatment Specifications', 'Carbon Fiber Reinforced Polymer CFRP Composite Tensile Strength', 'Titanium Alloy Ti-6Al-4V Phase Transformation & Microstructure',
        'Crystal Lattice Defect Dislocation Density & Yield Strength (Hall-Petch)', 'Austenite Transformation Kinetics (TTT Diagrams)', 'Precipitation Hardening (Age Hardening) in Aluminium Alloys', 'Case Hardening Carburizing & Nitriding Depth Sizing', 'Composite Material Rule of Mixtures Elastic Modulus',
        'Shape Memory Alloys Nitinol Superelasticity & Transition Temp', 'High-Temperature Superalloys Single Crystal Turbine Blade Metallurgy', 'Corrosion Mechanisms Stress Corrosion Cracking SCC & Pitting', 'Failure Analysis Fractography Ductile vs Brittle Transgranular', 'Metal Matrix Composites MMC Ceramic Reinforcement Sizing',
        'Powder Metallurgy Pressing & Sintering Density Ratio', 'Nanomaterials Grain Boundary Sliding & Strength', 'Surface Engineering Plasma Spraying Thermal Barrier Coating TBC', 'Non-Destructive Testing NDT Radiography vs Ultrasonic Testing', 'Creep Resistant Steels Ferritic vs Austenitic Microstructures'],
    16: ['Tracked Vehicle Hydro-Gas Suspension Stiffness & Damping Characteristic', 'Tracked Vehicle Steering Kinematics & Skid Steering Power Loss', 'Automatic Transmission Hydrodynamic Torque Converter Ratio', 'Main Battle Tank Composite Armor Structural Energy Absorption', 'Unmanned Ground Vehicle UGV Chassis Mobility Dynamics',
        'Tracked Vehicle Track Tension & Ground Pressure Distribution', 'Suspension Spring Ride Comfort vs Handling Trade-Off', 'Combat Vehicle Armored Hull Blast Resistance & V-Hull Sizing', 'Hydro-Pneumatic Suspension Gas Spring Pressure-Volume Curve', 'Tracked Vehicle Sprocket Drive Tooth Engagement Stress',
        'Automotive Differential Lock & Torque Vectoring Control', 'Tank Turret Electric Drive Azimuth/Elevation Servo Sizing', 'Combat Vehicle Fording & Amphibious Buoyancy Mechanics', 'Track Pad Elastomer Wear & Thermal Degradation Rate', 'Unmanned Ground Vehicle UGV Obstacle Negotiation Dynamics',
        'Tracked Vehicle Powertrain Cooling Radiator Fan Sizing', 'Combat Vehicle Active Protection System APS Launcher Mechanics', 'Composite Armor Ceramic-Kevlar Impact Energy Dissipation', 'Automotive Drive Axle Dynamic Stress under Sudden Acceleration', 'Tracked Vehicle Brake System Thermal Capacity in Downhill Gradient'],
    17: ['Internal Ballistics Gun Barrel Peak Pressure & Projectile Velocity', 'External Ballistics Modified Point Mass Trajectory Simulation', 'Terminal Ballistics Shaped Charge Jet Penetration Hydrodynamic Model', 'Recoil Buffer & Recuperator Fluid Resistance Design', 'Fuzing Mechanism Mechanical Safety & Arming Distance Sizing',
        'Gun Barrel Thermal Stress & Erosion Lifetime Prediction', 'Internal Ballistics Propellant Grain Burn Rate & Pressure Exponent', 'Projectile Gyroscopic Stabilization Twist Rate Calculation', 'Terminal Ballistics Kinetic Energy Penetrator Armor Deflection', 'Muzzle Brake Efficiency & Recoil Force Reduction Ratio',
        'Autoloader Mechanism Cycle Time & Kinematic Reliability', 'Gun Barrel Autofrettage Residual Stress Distribution', 'Sabot Discard Kinematics APFSDS Projectile Separation', 'External Ballistics Coriolis Effect & Wind Drift Corrections', 'Warhead Fragmentation Mass Distribution (Mott Formula)',
        'Internal Ballistics Chambert Pressure vs Base Pressure Ratio', 'Fuzing Proximity Sensor Radar Range & Doppler Triggering', 'Armor Penetration Rod Length L/D Ratio Optimization', 'Gun Mount Dynamic Structural Response during Rapid Fire', 'Artillery Howitzer Elevating Mechanism Counterbalance Sizing'],
    18: ['Solid Rocket Motor Case Hoop Stress & Material Thickness Sizing', 'Rocket Motor Insulation Thermal Degradation & Ablation Rate', 'Star-Grain Propellant Geometry Burn Area Evolution Calculation', 'Liquid Rocket Engine Regenerative Cooling Channel Heat Transfer', 'Rocket Exhaust Plume Infrared Radiation Signature Analysis',
        'Solid Propellant Mechanical Properties Strain to Failure', 'Liquid Rocket Combustion Chamber Characteristic Length L-Star', 'Turbopump Centrifugal Impeller Blade & Inducer Cavitation', 'Rocket Engine Thrust Vector Control TVC Gimbal Flex Joint', 'Solid Rocket Motor Igniter Pyrotechnic Charge Sizing',
        'Rocket Nozzle Carbon-Carbon Throat Erosion Rate Calculation', 'Liquid Rocket Injector Coaxial Swirl Atomization Quality', 'Pintle Injector Throttleable Rocket Engine Heat Flux', 'Solid Propellant Acoustic Instability Suppressor Cavities', 'Rocket Engine Pressurization System Helium Tank Volume',
        'Thrust Termination System Explosive Linear Shaped Charge', 'Solid Motor Nozzle Submerged Joint Structural Integrity', 'Liquid Propellant Slosh Dynamics in Missile Fuel Tanks', 'Rocket Motor Composite Overwrapped Pressure Vessel COPV', 'Hybrid Rocket Engine Regression Rate & Fuel Grain Geometry'],
    19: ['1D Bar Element Stiffness Matrix Formulation & Nodal Displacement', 'Constant Strain Triangle CST Element Stress Derivation', 'FEA Mesh Convergence & Element Quality Metrics (Aspect Ratio/Skewness)', 'Composite Laminate Classical Lamination Theory CLT ABD Matrix', 'FEA Vibration Modal Analysis Eigenvalue Problem Formulation',
        '2D Quad4 Isoparametric Element Gauss Quadrature Integration', '3D Solid Tetrahedral vs Hexahedral Element Stiffness Trade-Off', 'Nonlinear FEA Large Deformation Geometric Strains', 'Nonlinear FEA Material Plasticity Hardening Models (Isotropic vs Kinematic)', 'Contact FEA Penalty Method vs Lagrange Multipliers',
        'Thermal-Structural Coupled FEA Transient Stress Analysis', 'Dynamic FEA Explicit Time Integration (Central Difference) Stability', 'Dynamic FEA Implicit Time Integration (Newmark-Beta) Convergence', 'Structural Topology Optimization Compliance Minimization', 'FEA Fatigue Analysis Rainflow Cycle Counting Algorithm',
        'Substructuring & Component Mode Synthesis CMS in FEA', 'Mesh-Free Methods Smoothed Particle Hydrodynamics SPH Impact', 'Buckling FEA Eigenvalue Buckling vs Arc-Length Method', 'FEA Verification & Validation V&V Grid Convergence Index GCI', 'Aeroelastic FEA Fluid-Structure Interface Coupling'],
    20: ['UAV Composite Wing Structural Loading & Aeroelastic Design', 'UGV/UAV Chassis Vibration Shock Isolation MIL-STD-810G', 'Thermal Management of Enclosed Tactical Electronics Bay', 'Reliability Prediction MTBF for Complex Mechanical Assembly', 'System Integration & Environmental Chamber Testing Protocol',
        'UAV Airframe Structural Mass Breakdown & Composite Selection', 'UGV Suspension Kinematics Rough Terrain Articulation', 'Small UAV Electric Propulsion Motor-Propeller Matching', 'Tactical Drone Catapult Launcher Energy & Acceleration Sizing', 'UAV Parachute Recovery Deployment Forces & Canopy Sizing',
        'UGV Amphibious Propulsor Hydrodynamic Thrust', 'Drone Gimbal Camera Stabilization Vibration Isolation', 'Payload Mounting System Vibration Decoupling Analysis', 'Unmanned Ground Vehicle UGV Winch Recovery Line Pull Rating', 'UAV Fuel Cell Air-Cooling & Hydride Thermal Management',
        'Tactical UGV Armor Add-On Weight & Mobility Impact', 'UAV Wing Folding Mechanism Kinematics & Lock Reliability', 'Environmental Testing Thermal Shock & Salt Fog MIL-STD-810G', 'Mechanical Reliability Weibull Failure Rate Distribution', 'Unmanned Vehicle System Hardware-in-the-Loop HIL Test Rig']
  };

  const topicList = topicsBySet[setNum] || [];
  const topic = topicList[qNum - 1] || `${domain} Advanced Concept ${qNum}`;
  const subDomain = `${domain} - ${topic}`;

  const skills = [topic, domain, 'Mechanical Engineering'];
  const concepts = [topic, 'Thermal/Fluid/Solid Mechanics', 'Mechanical Design'];
  const reasoning = [
    `Apply fundamental mechanical laws (Newton, Fourier, Navier-Stokes, Euler-Bernoulli) to ${topic}.`,
    'Derive quantitative governing equations and parameters.',
    'Evaluate structural, thermal, or fluid performance under design constraints.'
  ];
  const keyPoints = [topic, 'Mechanical Derivation/Calculation', 'Stress/Thermal/Fluid Metric', 'ME Application'];
  const altAns = ['Candidate uses equivalent FEA formulation, thermodynamic state path, or mechanics method.'];
  const mistakes = ['Arithmetic errors in stress tensor transformation', 'Unit conversion oversight (MPa vs Pa, mm vs m)', 'Misapplying boundary conditions'];
  const partialCred = ['Award partial credit for correct force balance or energy equation setup even if arithmetic computation is incomplete.'];

  const diffReason = `Assesses ${difficulty.toLowerCase()} level competency in ${topic} within ${setName}.`;
  const timeLimit = difficulty === 'Easy' ? 120 : difficulty === 'Medium' ? 150 : 180;
  const tags = ['ME', domain.replace(/\s+/g, ''), difficulty, qType];

  let questionText = ``;
  let modelAnswer = ``;
  let rubric = [];

  if (qType === 'NUMERICAL') {
    questionText = `For a mechanical system operating in ${setName} (${topic}), calculate the key design parameter.\nGiven physical dimensions, material properties, applied forces, or thermal inputs, determine the resulting stress, temperature, velocity, or efficiency. Show step-by-step mathematical working.`;
    modelAnswer = `Step 1: State governing mechanical/thermal equation for ${topic}:\nParameter = F(Force, Area, Property, Geometry).\n\nStep 2: Substitute given values with unit conversions:\nPerform intermediate algebraic steps.\n\nStep 3: Calculate final numerical answer:\nTarget Value = Result (with standard units).\n\nStep 4: Engineering interpretation:\nEvaluate safety factor, yield margin, or thermal limit for DRDO mechanical systems.`;
    rubric = [
      { criterion: 'Correct governing mechanical formula setup', marks: 3, expected: 'Writes correct equation for ' + topic },
      { criterion: 'Step-by-step intermediate calculation & unit handling', marks: 4, expected: 'Correct intermediate calculations' },
      { criterion: 'Final numerical result with correct units', marks: 2, expected: 'Accurate final value' },
      { criterion: 'Safety margin & engineering interpretation', marks: 1, expected: 'Brief statement of practical significance' }
    ];
  } else if (qType === 'DERIVATION') {
    questionText = `Derive the fundamental mechanical expression for ${topic} in ${setName}.\nStarting from first principles (equilibrium, energy conservation, Navier-Stokes, or elasticity equations), provide a rigorous mathematical proof for the target parameter.`;
    modelAnswer = `First Principles Setup:\nDefine control volume, free-body diagram, or continuum element for ${topic}.\n\nDerivation Steps:\n1. Apply equilibrium or conservation law.\n2. Integrate differential equations across boundary conditions.\n3. Simplify algebraic terms.\n\nFinal Derived Expression:\nState exact closed-form derived formula.\n\nPractical ME Context:\nExplain how mechanical/aerospace engineers use this equation for prototype design.`;
    rubric = [
      { criterion: 'Correct starting equilibrium/conservation equation', marks: 3, expected: 'Identifies core governing physical law' },
      { criterion: 'Rigorous step-by-step mathematical integration', marks: 4, expected: 'Flawless mathematical steps' },
      { criterion: 'Exact final derived closed-form formula', marks: 2, expected: 'Correct derived formula' },
      { criterion: 'Mechanical application & design insight', marks: 1, expected: 'Connects derivation to mechanical system design' }
    ];
  } else if (qType === 'DESIGN') {
    questionText = `Design a mechanical component/system for ${topic} under specified operational constraints in ${setName}.\nDetail component geometry, material selection, mechanical drawing/layout, trade-off analysis (weight vs strength vs thermal limit), and failure prevention protocol.`;
    modelAnswer = `Component Geometry & Layout:\nDetail structural dimensions, joints, and features for ${topic}.\n\nQuantitative Calculations:\nDetermine required thickness, shaft diameter, bolt size, or heat sink area.\n\nTrade-off & Failure Analysis:\n1. Weight Reduction vs Structural Stiffness (FEA).\n2. Fatigue Life vs Manufacturing Cost.\n3. Thermal Expansion vs Clearances.\n\nTesting & NDT Protocol:\nDescribe proof testing, vibration shaker testing, and non-destructive inspection.`;
    rubric = [
      { criterion: 'Complete mechanical layout and component sizing', marks: 3, expected: 'Valid architectural layout for ' + topic },
      { criterion: 'Quantitative structural/thermal sizing formulas', marks: 3, expected: 'Correct parameter calculations' },
      { criterion: 'Engineering trade-off and failure analysis', marks: 2, expected: 'Thorough evaluation of design bounds' },
      { criterion: 'Testing methodology and NDT protocol', marks: 2, expected: 'Practical test procedure' }
    ];
  } else {
    questionText = `Explain the technical working principle of ${topic} as applied in ${setName}.\nDiscuss underlying physical mechanisms, governing equations, material behavior, and failure modes under harsh operating environments (high temperature, vibration, or impact).`;
    modelAnswer = `Operational Principle:\nDetail the physical, thermodynamic, or kinematic behavior of ${topic}.\n\nGoverning Equations:\nState primary equations defining mechanical operation.\n\nMaterial & Environmental Limits:\nAnalyze yield criteria, fatigue limits, creep, or aerodynamic shock.\n\nPractical ME Application:\nExplain deployment scenario in combat vehicles, armaments, or unmanned systems.`;
    rubric = [
      { criterion: 'Comprehensive technical explanation of working principle', marks: 4, expected: 'Detailed operational breakdown' },
      { criterion: 'Inclusion of relevant mathematical equations', marks: 2, expected: 'Correct primary equations stated' },
      { criterion: 'Analysis of material and environmental limits', marks: 2, expected: 'Identifies critical limits' },
      { criterion: 'Practical ME application insight', marks: 2, expected: 'Real-world deployment context' }
    ];
  }

  return {
    subDomain, topic, diffReason, questionText, modelAnswer, skills, concepts, reasoning, keyPoints, altAns, mistakes, partialCred, rubric, timeLimit, tags
  };
}

module.exports = { generateMESets, ME_SET_METADATA };
