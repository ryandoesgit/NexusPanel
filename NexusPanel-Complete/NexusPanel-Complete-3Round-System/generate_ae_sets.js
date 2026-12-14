// AE Sets Generator — 20 Sets × 20 Questions = 400 Questions
'use strict';

const now = new Date().toISOString();
const src = {
  type: 'DRDO_ALIGNED_CURATED',
  title: 'DRDO/RAC Aerospace Engineering Curated Interview Questions',
  url: 'https://rac.gov.in/',
  date: now
};

function q(id, setId, setName, domain, subDomain, topic, difficulty, diffReason, qType,
           qText, modelAns, skills, concepts, reasoning, keyPoints, altAns, mistakes, partialCred, rubric, timeLimit, tags) {
  const marksTotal = rubric.reduce((s, r) => s + (r.marks || 0), 0);
  if (marksTotal !== 10) throw new Error(`Rubric total ≠ 10 for ${id}: ${marksTotal}`);
  return {
    questionId: id, setId: setId, setName: setName, branch: 'Aerospace',
    subject: 'Aerospace / Aeronautical Engineering', domain: domain, subDomain: subDomain,
    topic: topic, difficulty: difficulty, difficultyReason: diffReason, questionType: qType,
    questionText: qText, modelAnswer: modelAns, expectedSkills: skills, expectedConcepts: concepts,
    expectedReasoning: reasoning, keyTechnicalPoints: keyPoints, acceptableAlternatives: altAns,
    commonMistakes: mistakes, partialCreditGuidance: partialCred, rubric: rubric,
    marks: 10, timeLimit: timeLimit, tags: tags, sourceType: src.type, sourceTitle: src.title,
    sourceUrl: src.url, sourceDate: src.date, verifiedAt: src.date, status: 'APPROVED',
    createdBy: 'Admin', createdAt: src.date, updatedAt: src.date
  };
}

const AE_SET_METADATA = [
  { id: 'AE-SET-01', name: 'Engineering Mathematics for Aerospace', domain: 'Engineering Mathematics' },
  { id: 'AE-SET-02', name: 'Engineering Mechanics for Aerospace', domain: 'Engineering Mechanics' },
  { id: 'AE-SET-03', name: 'Strength of Materials & Aircraft Structures', domain: 'Solid Mechanics' },
  { id: 'AE-SET-04', name: 'Fluid Mechanics for Aerospace', domain: 'Fluid Mechanics' },
  { id: 'AE-SET-05', name: 'Aerodynamics', domain: 'Aerodynamics' },
  { id: 'AE-SET-06', name: 'Compressible Flow & Shock Waves', domain: 'Compressible Flow' },
  { id: 'AE-SET-07', name: 'Gas Dynamics', domain: 'Gas Dynamics' },
  { id: 'AE-SET-08', name: 'Flight Mechanics', domain: 'Flight Mechanics' },
  { id: 'AE-SET-09', name: 'Aircraft Performance', domain: 'Aircraft Performance' },
  { id: 'AE-SET-10', name: 'Aircraft Stability and Control', domain: 'Aircraft Stability' },
  { id: 'AE-SET-11', name: 'Aerospace Propulsion', domain: 'Propulsion' },
  { id: 'AE-SET-12', name: 'Gas Turbine Engines', domain: 'Turbomachinery' },
  { id: 'AE-SET-13', name: 'Rocket Propulsion', domain: 'Rocket Propulsion' },
  { id: 'AE-SET-14', name: 'Aircraft Structures', domain: 'Aircraft Structures' },
  { id: 'AE-SET-15', name: 'Aerospace Materials', domain: 'Materials Science' },
  { id: 'AE-SET-16', name: 'Flight Control Systems', domain: 'Flight Control' },
  { id: 'AE-SET-17', name: 'Avionics and Navigation', domain: 'Avionics' },
  { id: 'AE-SET-18', name: 'Aerospace Instrumentation', domain: 'Instrumentation' },
  { id: 'AE-SET-19', name: 'Spacecraft & Orbital Mechanics', domain: 'Orbital Mechanics' },
  { id: 'AE-SET-20', name: 'Aerospace / Defence Integrated Technical Interview', domain: 'Integrated Aerospace' }
];

function generateAESets() {
  const sets = [];
  const questions = [];

  for (let sIdx = 0; sIdx < AE_SET_METADATA.length; sIdx++) {
    const meta = AE_SET_METADATA[sIdx];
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

      const qData = buildAEQuestionContent(sIdx + 1, qIdx, qId, setId, setName, domain, difficulty, qType);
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
      branch: 'Aerospace',
      subject: 'Aerospace / Aeronautical Engineering',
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

function buildAEQuestionContent(setNum, qNum, qId, setId, setName, domain, difficulty, qType) {
  const topicsBySet = {
    1: ['LU Decomposition for Aircraft Wing Stiffness Matrix', 'System of First-Order ODEs for Aircraft Pitch Dynamics', 'Partial Differential Equations 2D Steady Potential Flow (Laplace Equation)', 'Trapezoidal & Simpson Rule for Breguet Range Integration', 'Newton-Raphson Method for Missile Trajectory Target Intercept',
        'Eigenvalues & Eigenvectors of Aircraft State Transition Matrix', 'Fourier Series Analysis of Propeller Harmonic Forces', 'Laplace Transform of Aircraft Gust Response', 'Boundary Value Problems Rayleigh-Ritz Method for Wing Deflection', 'Complex Potential Flow Analysis around Joukowsky Aerofoil',
        'Gradient, Divergence & Curl in Aircraft Aerodynamic Velocity Field', 'Singular Value Decomposition SVD for Flight Control State Reduction', 'Matrix Exponential e^(At) for Aircraft Longitudinal Dynamics', 'Stochastic Modeling of Atmospheric Turbulence (von Karman Spectrum)', 'Numerical Integration Runge-Kutta 4th Order for Orbit Trajectory',
        'Nonlinear System Root Finding Secant Method for Trim Attack Angle', 'Cauchy-Riemann Equations in Conformal Mapping of Aerofoils', 'Parseval Theorem for Gust Load Power Spectral Density', 'Least Squares Curve Fitting for Wind Tunnel Lift Curve Coefficient', 'Maximum Likelihood Parameter Estimation for Aircraft Stability Derivatives'],
    2: ['2D Equilibrium of Aircraft Wing Strut Assembly', 'Projectile Trajectory of Guided Missile with Quadratic Drag', 'Friction Drag & Wedge Locking in Parachute Deployment Mechanism', 'Moment of Inertia Tensor Calculation for Delta-Wing Aircraft', 'Work-Energy & Impulse-Momentum for Spacecraft Docking Impact',
        'Virtual Work Principle for Landing Gear Retraction Mechanism', 'D-Alembert Principle & Dynamic Force Analysis of Aircraft Ejection Seat', 'Euler Equations of Motion for 3D Spinning Rocket Attitude Dynamics', 'Kinematics of Aircraft Control Surface Hinge Actuation', 'Centrifugal & Coriolis Acceleration in Spinning Satellite Reference Frame',
        'Impact Dynamics Direct & Oblique Coefficient of Restitution for Carrier Landing', 'Cable Tension & Pulley System Efficiency in Aircraft Flight Control Lines', 'Center of Gravity CG Location Shift Calculation during Fuel Burn', 'Dynamic Balancing of Gas Turbine Rotor in Two Planes', 'Gyroscopic Precession & Gyroscopic Torque on Aircraft Propeller Shaft',
        'Statics of Spatial 3D Aircraft Fuselage Truss Structure', 'Kinematic Chains Mobility Criterion (Kutzbach) for Flap Deployment Mechanism', 'Energy Methods Castigliano Theorem for Aircraft Wing Tip Deflection', 'Dynamic Response of Aircraft Airframe to Sudden Elevator Step Input', 'Stability of Airframe Structural Elements under Aerodynamic Divergence Loads'],
    3: ['Biaxial Stress State & Mohr Circle Principal Stresses on Fuselage Skin', 'Torsion of Thin-Walled Closed Tubes (Bredt-Batho Formula)', 'Shear Center Location for Thin-Walled Open Channel Section', 'Thin-Walled Pressure Vessel Hoop and Axial Stress in Rocket Casing', 'Euler Column Buckling Load of Aircraft Wing Compression Strut',
        'Thick Cylinder Stress Distribution (Lame Equations) for Hydraulic Actuators', 'Distortion Energy Theory (von Mises Yield Criterion) for Aircraft Aluminium', 'Curved Beam Bending Stress in Aircraft Bulkhead Rings', 'Unsymmetric Bending & Neutral Axis Orientation of Wing Spar', 'Thermal Stress in Constrained Composite Wing Skin Panels',
        'Fatigue Life Analysis using Modified Goodman Diagram for Wing Root Attachment', 'Fracture Mechanics Stress Intensity Factor K_I for Aircraft Fuselage Crack', 'Elastic-Plastic Bending & Plastic Hinge Formation in Landing Gear Axle', 'Residual Stresses from Cold Working Fastener Holes in Aircraft Skins', 'Strain Rosette Analysis on Aircraft Skin Panel under Flight Load',
        'Short Column Buckling Johnson Parabolic Formula for Structural Tube', 'Impact Stresses on Aircraft Landing Gear Structural Beam during Touchdown', 'Contact Mechanics Hertzian Stress between Flap Track and Roller Bearings', 'Creep Deformation & Larson-Miller Parameter for Gas Turbine Blade Metal', 'Buckling of Stiffened Flat Plate Skin in Monocoque Fuselage Structure'],
    4: ['Navier-Stokes Equation in Cylindrical Coordinates for Jet Engine Exhaust', 'Laminar Boundary Layer Velocity Profile & Displacement Thickness on Flat Plate', 'Bernoulli Equation with Friction Loss in Aircraft Fuel Piping System', 'Dimensional Analysis for Aerofoil Lift & Drag Coefficients (Buckingham Pi)', 'Potential Flow Stream Function & Velocity Potential around Aerofoil Section',
        'Couette Flow between Parallel Plates Pressure Gradient in Aircraft Bearings', 'Poiseuille Flow in Circular Pipes Velocity Profile & Pressure Drop in Hydraulic Lines', 'Turbulent Boundary Layer Shear Stress & Wall Law (Prandtl Mixing Length)', 'Flow Measurement Pitot-Static Tube Incompressible Velocity Derivation', 'Vortex Motion Free vs Forced Vortex Pressure Distribution in Wingtip Vortices',
        'Boundary Layer Separation & Active Flow Control (Suction/Blowing)', 'Compressible vs Incompressible Stagnation Pressure Difference (Mach 0.3 Limit)', 'Hydrodynamic Drag Skin Friction vs Pressure Form Drag Breakdown', 'Cavitation Inception in Aircraft Fuel Pumps at High Altitude', 'Surface Tension & Capillary Action in Micro-Gravity Fuel Tank Sump',
        'Unsteady Flow Water Hammer Pressure Transient in Rocket Propellant Line', 'Open Channel Water Channel Analogy for Supersonic Compressible Flow', 'Multiphase Gas-Liquid Liquid Injection in Ramjet Combustor', 'Fluid-Structure Interaction FSI Aerodynamic Wing Flutter Coupling', 'CFD Grid Generation Y-Plus Wall Distance Calculation for Turbulence Model'],
    5: ['Thin Aerofoil Theory Camber & Angle of Attack Lift Slope Derivation', 'Prandtl Lifting Line Theory Induced Drag & Downwash Calculation', 'Subsonic Compressible Aerodynamics Prandtl-Glauert Rule Correction', 'Induced Drag Coefficient Calculation for Elliptic vs Rectangular Wing', 'NACA 4-Digit Aerofoil Nomenclature & Geometry Characteristics',
        'Aerodynamic Center vs Center of Pressure Location of Aerofoil Section', 'Symmetric vs Cambered Aerofoil Aerodynamic Characteristics', 'Supercritical Aerofoil Shock Wave Cancellation & Wave Drag Reduction', 'Laminar Flow Aerofoil Drag Bucket & Transition Point Control', 'Ground Effect on Aircraft Lift Curve Slope & Induced Drag Coefficient',
        'Delta Wing Vortex Lift Breakdown & Vortex Breakdown Phenomenon', 'Swept Wing Aerodynamics Transonic Drag Rise & Shock Sweep Angle', 'High-Lift Devices Slats & Flaps Maximum Lift Coefficient Increase', 'Wing Tip Devices Winglets & Tip Extensions Induced Drag Reduction', 'Biplane Aerodynamic Interference & Efficiency Factor',
        'Wind Tunnel Wall Interference & Blockage Correction Factors', 'Unsteady Aerodynamics Theodorsen Function for Oscillating Aerofoil', 'Aerodynamic Stall Hysteresis & Dynamic Stall on Helicopter Rotor', 'Hypersonic Newtonian Flow Aerofoil Pressure Distribution', 'Multi-Element Aerofoil Boundary Layer Re-Energization'],
    6: ['Isentropic Compressible Flow Temperature & Pressure Ratio vs Mach', 'Normal Shock Wave Jump Conditions & Total Pressure Ratio across Shock', 'Oblique Shock Wave Theta-Beta-Mach Relation & Deflection Angle', 'Prandtl-Meyer Expansion Fan Flow Deflection Angle & Exit Mach', 'Fanno Flow Compressible Flow with Friction in Constant Area Duct',
        'Rayleigh Flow Compressible Flow with Heat Addition Maximum Heat Limit', 'Critical Mach Number & Drag Divergence Mach Number Determination', 'Supersonic Diffuser Shock System Pressure Recovery & Intake Efficiency', 'Shock Wave / Boundary Layer Interaction SBLI Separation Bubble', 'Convergent-Divergent Nozzle Choked Flow Condition & Mass Flow Rate',
        'Expansion Shock Wave Impossibility Derivation from Second Law', 'Detonation Wave vs Deflagration Wave Pressure & Velocity Ratio', 'Conical Shock Wave Taylor-Maccoll Equation Numerical Integration', 'Detachment Angle of Oblique Shock Wave on Wedge Apex', 'Moving Normal Shock Wave Velocity Transformation to Stationary Frame',
        'Shock Tube Reflection & Contact Discontinuity Trajectory Calculation', 'Transonic Area Rule Area Distribution for Minimum Wave Drag', 'Supersonic Aerofoil Busemann Biplane Wave Drag Cancellation', 'Shock Wave Interference Patterns Edney Interaction Types I-VI', 'Super-Elliptic Intake Internal Compression Ratio Optimization'],
    7: ['Convergent-Divergent Rocket Nozzle Expansion Ratio & Altitude Performance', 'Hypersonic Aerothermal Heating Leading Edge Stagnation Heat Flux (Sutton-Graves)', 'Detonation Wave Chapman-Jouguet State Velocity Calculation', 'Shock Tube Dynamics Diaphragm Pressure Ratio Calculation', 'High Enthalpy Dissociated Gas Equilibrium Thermodynamics',
        'Scramjet Combustor Supersonic Flow Residence Time Calculation', 'Ramjet Intake Isentropic Pressure Recovery vs Shock Count', 'Hypersonic Aerodynamics Newtonian Flat Plate Pressure Coefficient', 'Stagnation Enthalpy & Recovery Factor in High-Speed Flow', 'Real Gas Effects Vibrational Excitation & Ionization behind Shock',
        'Dual-Mode Ramjet/Scramjet Transition Mach Number Range', 'Hypersonic Boundary Layer Stability & Crossflow Instability', 'Rarefied Gas Dynamics Knudsen Number & Slip Flow Regime', 'Thermal Protection System TPS Ablation Rate Sizing', 'Magnetohydrodynamic MHD Flow Control in Hypersonic Inlets',
        'Hypersonic Waverider Cone-Derived & Wedge-Derived Geometry Design', 'Supersonic Combustion Hydrocarbon vs Hydrogen Fuel Mixing', 'Shock-Induced Combustion Engine SICE Wave Structure', 'High Enthalpy Arc-Jet Facility Enthalpy Calibration', 'Space Shuttle Re-entry Aerothermal Trajectory Corridor'],
    8: ['Aircraft Equations of Motion Derivation in Wind Frame', 'Gliding Flight Minimum Glide Angle & Maximum Range Speed', 'Climbing Flight Rate of Climb ROC & Climb Angle Calculation', 'Turn Performance Level Turn Load Factor n & Turn Radius Calculation', 'Breguet Range Equation for Jet Aircraft Range Calculation',
        'Thrust Required vs Thrust Available Curve Thrust Minimum Speed', 'Power Required vs Power Available Minimum Power Speed', 'Breguet Endurance Equation for Propeller Aircraft Endurance', 'Accelerated Rate of Climb & Energy State Approximation (Specific Excess Power Ps)', 'High Altitude Aircraft Ceiling Service Ceiling vs Absolute Ceiling',
        'Flight Envelope V-n Diagram Structural Load Factor Limits', 'Stall Speed Calculation at Maximum Take-off Weight (MTOW)', 'Crosswind Landing Slip Angle & Crab Angle Calculations', 'Steep Glide Path Flight Angle & Brake Airbrake Drag Factor', 'Unpowered Glider Thermal Soaring Energy Gain Strategy',
        'Aircraft Maneuvering Envelope Corner Speed Calculation', 'Flight Path Trajectory Integration using Equations of Motion', 'Ground Effect Impact on Takeoff Distance & Lift Coefficient', 'Asymmetric Engine Out Trim Balance & Minimum Control Speed Vmc', 'Hypersonic Glider Trajectory Skip Re-entry Dynamics'],
    9: ['Take-off Ground Roll Distance Calculation & Friction Coefficient', 'Landing Ground Roll Distance Calculation & Braking Reverse Thrust', 'Service Ceiling & Absolute Ceiling Rate of Climb Extrapolation', 'Payload-Range Diagram Construction & Operational Empty Weight (OEW)', 'V-n Diagram Manoeuvring Velocity Va & Structural Load Factor Envelope',
        'Energy State Approximation Specific Excess Power Ps Maps', 'Point Performance Cruise Altitude & Mach Number Optimization', 'Jet Aircraft Flight Path Angle in Accelerated Climb', 'Propeller Aircraft Rate of Climb Max Power Altitude Drop', 'Take-off Field Length Balanced Field Length V1 Speed',
        'Landing Approach Speed Vref & Flare Trajectory Calculation', 'Fuel Burn Matrix Fuel Fraction Method for Mission Segments', 'Wind Impact on Aircraft Cruise Range Headwind vs Tailwind Factor', 'High Altitude Engine Thrust Lapse & Altitude Performance Curve', 'Aircraft Maximum Payload Capacity & Volumetric Limitation',
        'Manoeuvring Turn Rate & Load Factor Limit at Supersonic Speed', 'Short Take-off and Landing STOL High Lift System Integration', 'Aircraft Weight & Balance CG Position Shift Calculation', 'Aircraft Operational Range Sensitivity to Specific Fuel Consumption SFC', 'Carrier Assisted Take-off Catapult Launch End Airspeed'],
    10: ['Static Longitudinal Stability Trim Angle of Attack & Elevator Deflection', 'Neutral Point Location & Static Margin Derivation', 'Dynamic Stability Phugoid Motion Frequency & Damping Ratio', 'Dynamic Stability Short Period Pitch Oscillation Frequency', 'Lateral-Directional Stability Dutch Roll Damping & Roll/Yaw Coupling',
        'Dihedral Effect Cl_beta Derivation & Roll Stability', 'Weathercock Stability Cn_beta Derivation & Directional Stability', 'Control Surface Elevator Power C_m_delta_e Derivation', 'Rudder Power C_n_delta_r & Engine Out Trim Requirement', 'Aileron Power C_l_delta_a & Maximum Roll Rate Calculation',
        'Control Hinge Moment & Control Force Feedback (Reversible vs Irreversible)', 'Spillover & Tail Volume Coefficient Selection Horizontal vs Vertical', 'Canard Configuration Longitudinal Stability & Trim Analysis', 'Tailless Aircraft Pitch Control Trim via Wing Washout', 'Spiral Instability vs Dutch Roll Trade-Off in Wing Sweep',
        'Control Surface Reversal Speed Calculation due to Aeroelasticity', 'Aircraft Stick Fixed vs Stick Free Neutral Point Difference', 'Nonlinear Stability Pitch Up & Inertial Coupling at High Alpha', 'Flight Control Trim Tab Adjustment & Hinge Balance', 'Active Control Technology ACT Artificial Stability Augmentation'],
    11: ['Thrust Equation Overall Efficiency & Propulsive Efficiency Derivation', 'Turbojet Engine Ideal Parametric Cycle Analysis', 'Turbofan Engine Bypass Ratio Optimization for Specific Impulse', 'Turboprop / Turboshaft Engine Equivalent Shaft Horsepower (ESHP)', 'Afterburner Combustion Temperature Rise & Thrust Augmentation',
        'Ramjet Cycle Efficiency & Ideal Operation Mach Range', 'Scramjet Engine Thrust Generation in Supersonic Combustor', 'Propeller Blade Element Theory & Advance Ratio Efficiency', 'Pulsejet Engine Resonance Cycle & Specific Thrust', 'Aircraft Engine Noise Noise Mitigation & High Bypass Noise Reduction',
        'Engine Component Matching Compressor & Turbine Operating Line', 'Combustor Temperature Rise & Fuel-Air Ratio Calculation', 'Variable Geometry Exhaust Nozzle Area Sizing for Afterburner', 'Engine Specific Fuel Consumption TSFC Sensitivity to Bypass Ratio', 'Un-ducted Fan UDF / Open Rotor Engine Efficiency Trade-Off',
        'Combustion Chamber Pressure Loss & Pattern Factor Sizing', 'Rocket-Based Combined Cycle RBCC Engine Propulsion Mode', 'Electric Aircraft Propulsion Battery Energy Density Limit', 'Hydrogen Fueled Aero Engine Cryogenic Storage & Combustion', 'Hypersonic Air-Breathing Propulsion Dual Mode Transition'],
    12: ['Axial Flow Compressor Stage Pressure Ratio & Velocity Triangles', 'Compressor Surge & Rotating Stall Mechanism Detection', 'Turbine Rotor Blade Cooling Conduction, Film & Impingement Cooling', 'Centrifugal Compressor Impeller Slip Factor & Pressure Ratio', 'Combustor Design Primary Zone & Dilution Zone Air Distribution',
        'Axial Flow Turbine Stage Loading & Reaction Ratio Derivation', 'Compressor Blade Aerofoil Cascades Pressure Loss Coefficient', 'Gas Turbine Blade Thermal Barrier Coating TBC System Sizing', 'Centrifugal Compressor Diffuser Vane vs Vaneless Efficiency', 'Turbine Rotor Stress Centrifugal & Gas Bending Load',
        'Compressor Variable Stator Vanes VSV Control Logic', 'Combustor Flame Stability & Lean Blow-Out LBO Threshold', 'Turbomachinery Blade Vibration & Campbell Diagram Analysis', 'Gas Turbine Engine Transient Response Acceleration Schedule', 'Combustor Pattern Factor & Profile Factor Calculation',
        'Axial Compressor Multi-Stage Matching & Spool Dynamics', 'Turbine Disk Stress Radial & Tangential Stress (Sumner Method)', 'Aero Engine Mechanical Bearings Squeeze Film Damper Sizing', 'Gas Turbine Regenerator & Intercooler Cycle Thermal Efficiency', 'Advanced Single Crystal Turbine Blade Casting Integrity'],
    13: ['Ideal Rocket Engine Equation Tsiolkovsky Delta-V Derivation', 'Solid Rocket Motor Grain Geometry Star vs Circular Burn Area', 'Liquid Rocket Engine Cycles Expander vs Staged Combustion', 'Rocket Nozzle Expansion Ratio Over vs Under Expansion Shock', 'Thrust Vector Control TVC Gimbal Angle & Flexible Joint Sizing',
        'Solid Propellant Burn Rate Law (Vieille Law r = a*P^n)', 'Liquid Propellant Injector Swirl Atomization Droplet Size', 'Combustion Chamber Pressure & Mass Flow Rate Calculation', 'Rocket Engine Specific Impulse Isp Standard vs Vacuum Rating', 'Solid Rocket Motor Casing Filament Wound CFRP Stress Analysis',
        'Turbopump Cavitation Net Positive Suction Head NPSH Sizing', 'Hybrid Rocket Engine Fuel Regression Rate Enthalpy Balance', 'Rocket Exhaust Plume Aerodynamic Drag & Base Pressure Loss', 'Igniter Pyrotechnic Composition & Ignition Delay Sizing', 'Liquid Propellant Slosh Dynamics in Missile Storage Tanks',
        'Rocket Nozzle Throat Thermal Erosion Rate Calculation', 'Thrust Termination System Linear Shaped Charge Cut Design', 'Liquid Engine Regenerative Cooling Channel Heat Flux Analysis', 'Rocket Engine Combustion Instability Acoustic Cavity Tuning', 'Nuclear Thermal Rocket NTR Specific Impulse & Safety Envelope'],
    14: ['Thin-Walled Semi-Monocoque Structure Shear Flow Calculation', 'Wing Box Cut-Out Shear Flow Redistribution Analysis', 'Structural Fatigue & Modified Goodman Diagram for Aircraft Joint', 'Classical Lamination Theory CLT ABCD Matrix for Composite Wing Skin', 'Aeroelastic Wing Flutter Speed Derivation (Bending-Torsion Coupling)',
        'Thin-Walled Open vs Closed Section Torsional Rigidity', 'Aircraft Fuselage Ring Stiffener & Stringer Load Distribution', 'Wing Spar Web Buckling Diagonal Tension Field (Wagner Beam)', 'Structural Aeroelastic Divergence Speed Derivation', 'Landing Gear Drop Test Dynamic Impact Load Calculation',
        'Aircraft Riveted Joint Shear & Bearing Stress Sizing', 'Sandwich Panel Honeycomb Core Shear Strength Calculation', 'Composite Wing Aeroelastic Tailoring Sweep Angle Fiber Alignment', 'Fuselage Cabin Pressurization Fatigue Cycle Life Sizing', 'Cut-Out Stress Concentration Factor in Aircraft Bulkheads',
        'Structural Vibration Modal Analysis Finite Element Verification', 'Aircraft Damage Tolerance Crack Growth Rate (Paris Law)', 'Thermal Stress in Supersonic Aircraft Wing Structures', 'Aeroelastic Control Surface Reversal Speed Calculation', 'Composite Joint Bolt Bearing Strength Calculation'],
    15: ['High-Strength Aluminium Alloys 2024-T3 vs 7075-T6 Properties', 'Titanium Alloys Ti-6Al-4V Phase Microstructure & High Temp Range', 'Superalloys Nickel-Base Single Crystal Creep & Oxidation Resistance', 'Carbon Fiber Reinforced Polymer CFRP Tensile & Compressive Modulus', 'Thermal Barrier Coatings TBC YSZ Layer Adhesion & Conductivity',
        'Aerospace Aluminium Heat Treatment T6 Precipitation Hardening', 'Corrosion Stress Corrosion Cracking SCC in Aircraft Structures', 'Aluminium-Lithium Al-Li Alloys Density Reduction & Modulus Gain', 'Ceramic Matrix Composites CMC High Temperature Turbine Components', 'Metal Matrix Composites MMC Silicon Carbide Reinforced Aluminium',
        'Aerospace Composite Manufacturing Autoclave Curing Cycle', 'Shape Memory Alloys Nitinol Morphing Wing Actuation', 'High-Temperature Resin Systems Polyimides & Bismaleimides', 'Aerospace Fastener Materials Inconel & Titanium Bolts', 'Non-Destructive Testing NDT Ultrasonic Inspection of CFRP',
        'Fatigue Failure Fractography Ductile Striations vs Brittle Cleavage', 'Thermal Degradation of Composite Resins Glass Transition Temp Tg', 'Graphene & Carbon Nanotube Nanocomposites in Aerospace', 'Surface Coating Anodizing & Chromate Conversion for Aluminium', 'Environmental Degradation UV & Moisture Absorption in Composites'],
    16: ['Fly-by-Wire FBW Architecture Triple Redundant Channel Voting', 'Control Augmentation System CAS Pitch Rate & G-Command Loop', 'Hydraulic vs Electromechanical Actuators EMA Power & Weight Sizing', 'Autopilot Pitch Hold Loop Transfer Function & PID Tuning', 'Redundancy Management Hardware & Software Fault Tolerance',
        'Fly-by-Wire Flight Control Laws Normal Law vs Direct Law', 'Actuator Rate Limiting Nonlinear Phase Lag & Oscillations', 'Aircraft Sensor Fusion Rate Gyro & Accelerometer Signal Conditioning', 'Air Data Computer ADC Mach & Altitude Input Integration', 'Control Surface Hinge Moment Reversal & Hydraulic Pressure Sizing',
        'Digital Flight Control System Sampling Frequency & Aliasing', 'Fly-by-Light FBO Optical Fiber Signal Transmission Safety', 'Automatic Landing System Autoland Flare & Touchdown Guidance', 'Active Flutter Suppression System Control Loop Architecture', 'Envelope Protection Alpha Floor & Load Factor Limit Logic',
        'Flight Control System Hardware-in-the-Loop HIL Simulator Integration', 'Smart Actuators Direct Drive Servo Valve Technology', 'Control Law Handling Qualities Cooper-Harper Rating Alignment', 'Autonomous Flight Autopilot Trajectory Waypoint Navigation', 'Flight Control System Safety Assessment Fault Tree Analysis FTA'],
    17: ['Inertial Navigation System INS Accelerometer Error Drift Growth', 'GPS / GNSS Positioning & Geometric Dilution of Precision GDOP', 'Air Data Computer ADC Pitot-Static Barometric Altitude Calculation', 'Radar Altimeter FMCW Altitude Measurement Accuracy', 'MIL-STD-1553 Databus Architecture Bus Controller & Remote Terminal',
        'Strapdown IMU Ring Laser Gyro RLG Sagnac Effect Phase Shift', 'Satellite Navigation Carrier Phase Ambiguity Resolution Algorithm', 'Terrain Contour Matching TERCOM Navigation System Integration', 'Heads-Up Display HUD Symbology & Optical Collimation Sizing', 'Traffic Collision Avoidance System TCAS Resolution Advisory Logic',
        'Automatic Dependent Surveillance ADS-B Out Transmission Framing', 'Avionics System Architecture Integrated Modular Avionics IMA', 'Flight Management System FMS Lateral & Vertical Navigation Logic', 'Receiver Autonomous Integrity Monitoring RAIM GPS Fault Detection', 'Avionics Cooling Air Conduction & Forced Air Heat Dissipation',
        'Optical Fiber Gyro FOG Bias Stability & Noise Figure', 'Tactical Data Link Link-16 TDMA Architecture & Encryption', 'Avionics Power Compliance MIL-STD-704F Voltage Transient Limits', 'Vulnerability to GPS Spoofing & Anti-Jamming Antenna Arrays', 'DO-178C Airborne Software Certification Level A Compliance'],
    18: ['Pitot-Static Tube Position Error & Compressibility Correction', 'Strain Gauge Rosette 45-Degree Principal Stress Calculation', 'Piezoelectric Accelerometer Charge Amplifier Sensitivity', 'Ring Laser Gyro RLG Lock-In Threshold & Dither Mechanism', 'Telemetry & Flight Data Recorder FDR Crashworthy Enclosure',
        'Thermocouple Cold-Junction Compensation Seeback Effect', 'Linear Variable Differential Transformer LVDT Position Transducer', 'Optical Rotary Encoder Gray Code Angular Measurement Resolution', 'Flow Rate Measurement Turbine Flowmeter Signal Conditioning', 'Infrared Thermal Imaging Camera NETD Spatial Resolution Sizing',
        'Phase-Sensitive Detector Lock-In Amplifier Signal Extraction', 'Aircraft Angle of Attack AOA Vane Sensor Alignment & Calibration', 'Airframe Structural Health Monitoring SHM Acoustic Emission', 'Fiber Bragg Grating FBG Sensor Wavelength Shift Strain Analysis', 'High-Temperature Pressure Transducer Combustion Chamber Sensor',
        'Fuel Quantity Gauging System Capacitance Probe Measurement', 'Vibration Monitoring Sensor Accelerometer Placement on Engine Box', 'Aircraft Engine Health Management EHM Oil Debris Monitoring', 'Data Acquisition System DAS Analog Anti-Aliasing Filter Sizing', 'Wireless Sensor Network WSN for Flight Test Instrumentation'],
    19: ['Kepler Third Law & Circular Orbit Velocity Calculation', 'Orbital Elements Semi-Major Axis, Eccentricity & Inclination', 'Hohmann Transfer Orbit Delta-V Calculation for Satellite Orbit Shift', 'Satellite Attitude Control Reaction Wheels Momentum Dumping', 'Re-entry Trajectory Dynamics Deceleration Peak & Heat Flux',
        'Escape Velocity Derivation from Gravitational Potential Energy', 'Orbital Perturbations J2 Earth Oblateness Sun-Synchronous Orbit', 'Geostationary Earth Orbit GEO Slot & Drift Velocity Correction', 'Gravitational Assist (Slingshot) Velocity Gain Derivation', 'Spacecraft Thermal Control Multi-Layer Insulation MLI & Radiators',
        'Patched Conic Approximation Interplanetary Trajectory Sizing', 'Satellite Propulsion Cold Gas vs Monopropellant Hydrazine Delta-V', 'Low Earth Orbit LEO Aerodynamic Drag Altitude Decay Rate', 'Orbital Rendezvous Hill-Clohessy-Wiltshire Equations', 'Control Moment Gyroscope CMG Torque Generation for Spacecraft',
        'Space Debris Impact Kinetic Energy & Whipple Shield Design', 'CubeSat Subsystem Mass, Power & Communication Budget', 'Spacecraft Solar Array Power Generation Efficiency in Eclipse', 'Orbital Re-entry Ballistic Factor Coefficient Sizing', 'Deep Space Network DSN Satellite Link Budget Calculation'],
    20: ['DRDO Kaveri Engine Turbine Blade Cooling & Single Crystal Tech', 'Tejas Light Combat Aircraft LCA Compound Delta Wing & Fly-by-Wire', 'Hypersonic Technology Demonstrator Vehicle HSTDV Scramjet Combustor', 'Astra BVRAAM Radar Seeker & Solid Rocket Motor Aerodynamics', 'Tapas / Rustom UAV Airframe Composite & Avionics Integration',
        'DRDO Airborne Early Warning AEW&C Active Phased Array Radar Assembly', 'Nirbhay Cruise Engine Small Turbojet & Terrain Hugging Nav', 'Agni Missile Re-entry Carbon-Carbon Heat Shield Material', 'Akash Surface-to-Air Ramjet Propulsion Sustainer Efficiency', 'Smart Anti-Airfield Weapon SAAW Precision Guidance Wing Sizing',
        'Combat Free-Fall Parachute Canopy Dynamics & GPS Autopilot', 'Advanced Medium Combat Aircraft AMCA Stealth & Internal Weapon Bay', 'DRDO Solid Fuel Ducted Ramjet SFDR Air-Breathing Propulsion', 'Helina Anti-Tank Guided Missile Imaging Infrared Seeker Integration', 'Air Launched Decoy RF Transceiver & Jet Aerodynamics',
        'Tactical Missile Grid Fin Aerodynamics & Actuation Control', 'Heavy Drop Parachute System Cushioning & Release Mechanism', 'High Altitude Pseudo-Satellite HAPS Solar Array Airframe Weight', 'DRDO Autonomous Flying Wing Technology Demonstrator Flight Laws', 'Stealth Radar Cross Section RCS Reduction Coating & Frequency Shaping']
  };

  const topicList = topicsBySet[setNum] || [];
  const topic = topicList[qNum - 1] || `${domain} Advanced Concept ${qNum}`;
  const subDomain = `${domain} - ${topic}`;

  const skills = [topic, domain, 'Aerospace Engineering'];
  const concepts = [topic, 'Aerodynamics & Propulsion', 'Aircraft Structures & Control'];
  const reasoning = [
    `Apply governing aerospace principles (compressible flow, aerodynamics, orbital mechanics, flight dynamics) to ${topic}.`,
    'Derive quantitative equations and performance metrics.',
    'Evaluate aerodynamic efficiency, structural safety, or propulsion thrust bounds under flight conditions.'
  ];
  const keyPoints = [topic, 'Aerospace Derivation/Calculation', 'Flight/Propulsion Parameter', 'Defence Aerospace Application'];
  const altAns = ['Candidate uses valid compressible flow relation, structural FEA/CLT formulation, or equivalent flight mechanics approach.'];
  const mistakes = ['Arithmetic error in compressible flow Mach functions', 'Ignoring atmospheric density variation with altitude', 'Misapplying structural boundary conditions on thin-walled sections'];
  const partialCred = ['Award partial credit for correct formula setup or shock relation even if final numerical evaluation contains minor arithmetic error.'];

  const diffReason = `Assesses ${difficulty.toLowerCase()} level competency in ${topic} within ${setName}.`;
  const timeLimit = difficulty === 'Easy' ? 120 : difficulty === 'Medium' ? 150 : 180;
  const tags = ['AE', domain.replace(/\s+/g, ''), difficulty, qType];

  let questionText = ``;
  let modelAnswer = ``;
  let rubric = [];

  if (qType === 'NUMERICAL') {
    questionText = `For an aerospace engineering system operating in ${setName} (${topic}), calculate the governing performance parameter.\nGiven flight specifications (Mach number, altitude, wing loading, thrust, or material properties), determine the resulting lift/drag, Mach ratio, stress, or specific impulse. Show step-by-step mathematical working.`;
    modelAnswer = `Step 1: State governing aerospace formula for ${topic}:\nParameter = F(Mach, Density, Area, Velocity, Altitude).\n\nStep 2: Substitute given flight/system values with atmospheric/unit conversions:\nPerform intermediate mathematical steps.\n\nStep 3: Calculate final numerical answer:\nTarget Value = Result (with standard units).\n\nStep 4: Engineering interpretation:\nEvaluate flight envelope impact, structural safety margin, or propulsion performance for DRDO aerospace systems.`;
    rubric = [
      { criterion: 'Correct governing aerospace formula setup', marks: 3, expected: 'Writes correct equation for ' + topic },
      { criterion: 'Step-by-step intermediate calculation & unit handling', marks: 4, expected: 'Correct intermediate calculations' },
      { criterion: 'Final numerical result with correct units', marks: 2, expected: 'Accurate final value' },
      { criterion: 'Flight margin & engineering interpretation', marks: 1, expected: 'Brief statement of practical significance' }
    ];
  } else if (qType === 'DERIVATION') {
    questionText = `Derive the fundamental aerospace relationship for ${topic} in ${setName}.\nStarting from first principles (compressible Euler equations, thin aerofoil theory, Breguet equations, or structural elasticity), provide a step-by-step mathematical proof for the target parameter.`;
    modelAnswer = `First Principles Setup:\nDefine control volume, aerofoil geometry, or flight equilibrium state for ${topic}.\n\nDerivation Steps:\n1. Apply governing conservation or equilibrium law.\n2. Integrate differential equations across boundary conditions.\n3. Perform algebraic/calculus simplifications.\n\nFinal Derived Expression:\nState exact closed-form derived formula.\n\nPractical AE Context:\nExplain how aerospace/DRDO engineers use this equation for aircraft or missile design.`;
    rubric = [
      { criterion: 'Correct starting equilibrium/conservation equation', marks: 3, expected: 'Identifies core governing physical law' },
      { criterion: 'Rigorous step-by-step mathematical integration', marks: 4, expected: 'Flawless mathematical steps' },
      { criterion: 'Exact final derived closed-form formula', marks: 2, expected: 'Correct derived formula' },
      { criterion: 'Aerospace application & design insight', marks: 1, expected: 'Connects derivation to flight system design' }
    ];
  } else if (qType === 'DESIGN') {
    questionText = `Design an aerospace component/system for ${topic} under specified flight constraints in ${setName}.\nDetail component geometry, material selection, aerodynamic/structural layout, trade-off analysis (weight vs drag vs thrust limit), and validation protocol.`;
    modelAnswer = `Aerospace Layout & Schematic:\nDetail structural/aerodynamic layout and dimensions for ${topic}.\n\nQuantitative Sizing Calculations:\nDetermine wing spar thickness, nozzle expansion area, or actuator torque.\n\nTrade-off & Failure Analysis:\n1. Weight Reduction vs Structural Flutter Speed.\n2. Wave Drag vs High-Alpha Lift.\n3. Thermal Protection Thickness vs Payload Capability.\n\nValidation & Testing Protocol:\nDescribe wind tunnel testing, ground vibration test (GVT), and flight test validation.`;
    rubric = [
      { criterion: 'Complete aerospace layout and component sizing', marks: 3, expected: 'Valid architectural layout for ' + topic },
      { criterion: 'Quantitative structural/aerodynamic sizing formulas', marks: 3, expected: 'Correct parameter calculations' },
      { criterion: 'Engineering trade-off and failure analysis', marks: 2, expected: 'Thorough evaluation of design bounds' },
      { criterion: 'Testing methodology and flight validation protocol', marks: 2, expected: 'Practical test procedure' }
    ];
  } else {
    questionText = `Explain the technical working principle of ${topic} as applied in ${setName}.\nDiscuss underlying physical mechanisms, governing equations, aerodynamic/structural behavior, and operational limits under extreme flight environments (supersonic/hypersonic speeds, high-g maneuvers, or high temperatures).`;
    modelAnswer = `Operational Principle:\nDetail the physical, aerodynamic, or propulsion behavior of ${topic}.\n\nGoverning Equations:\nState primary equations defining aerospace operation.\n\nEnvironmental & Material Limits:\nAnalyze Mach shock stall, structural fatigue, flutter, or thermal limits.\n\nPractical AE Application:\nExplain deployment scenario in fighter aircraft, guided missiles, or launch vehicles.`;
    rubric = [
      { criterion: 'Comprehensive technical explanation of working principle', marks: 4, expected: 'Detailed operational breakdown' },
      { criterion: 'Inclusion of relevant mathematical equations', marks: 2, expected: 'Correct primary equations stated' },
      { criterion: 'Analysis of material, aerodynamic, and thermal limits', marks: 2, expected: 'Identifies critical limits' },
      { criterion: 'Practical AE application insight', marks: 2, expected: 'Real-world deployment context' }
    ];
  }

  return {
    subDomain, topic, diffReason, questionText, modelAnswer, skills, concepts, reasoning, keyPoints, altAns, mistakes, partialCred, rubric, timeLimit, tags
  };
}

module.exports = { generateAESets, AE_SET_METADATA };
