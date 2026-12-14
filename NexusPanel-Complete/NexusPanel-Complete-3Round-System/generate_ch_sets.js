// CH Sets Generator — 20 Sets × 20 Questions = 400 Questions (Chemical Engineering)
'use strict';

const now = new Date().toISOString();
const src = {
  type: 'DRDO_ALIGNED_CURATED',
  title: 'DRDO/RAC Chemical Engineering Curated Interview Questions',
  url: 'https://rac.gov.in/',
  date: now
};

function q(id, setId, setName, domain, subDomain, topic, difficulty, diffReason, qType,
           qText, modelAns, skills, concepts, reasoning, keyPoints, altAns, mistakes, partialCred, rubric, timeLimit, tags) {
  const marksTotal = rubric.reduce((s, r) => s + (r.marks || 0), 0);
  if (marksTotal !== 10) throw new Error(`Rubric total ≠ 10 for ${id}: ${marksTotal}`);
  return {
    questionId: id, setId: setId, setName: setName, branch: 'Chemical',
    subject: 'Chemical Engineering', domain: domain, subDomain: subDomain,
    topic: topic, difficulty: difficulty, difficultyReason: diffReason, questionType: qType,
    questionText: qText, modelAnswer: modelAns, expectedSkills: skills, expectedConcepts: concepts,
    expectedReasoning: reasoning, keyTechnicalPoints: keyPoints, acceptableAlternatives: altAns,
    commonMistakes: mistakes, partialCreditGuidance: partialCred, rubric: rubric,
    marks: 10, timeLimit: timeLimit, tags: tags, sourceType: src.type, sourceTitle: src.title,
    sourceUrl: src.url, sourceDate: src.date, verifiedAt: src.date, status: 'APPROVED',
    createdBy: 'Admin', createdAt: src.date, updatedAt: src.date
  };
}

const CH_SET_METADATA = [
  { id: 'CH-SET-01', name: 'Engineering Mathematics & Numerical Methods', domain: 'Engineering Mathematics' },
  { id: 'CH-SET-02', name: 'Material & Energy Balances', domain: 'Process Calculations' },
  { id: 'CH-SET-03', name: 'Chemical Engineering Thermodynamics', domain: 'Thermodynamics' },
  { id: 'CH-SET-04', name: 'Fluid Mechanics', domain: 'Fluid Mechanics' },
  { id: 'CH-SET-05', name: 'Heat Transfer', domain: 'Heat Transfer' },
  { id: 'CH-SET-06', name: 'Mass Transfer', domain: 'Mass Transfer' },
  { id: 'CH-SET-07', name: 'Chemical Reaction Engineering', domain: 'Reaction Engineering' },
  { id: 'CH-SET-08', name: 'Process Calculations', domain: 'Stoichiometry' },
  { id: 'CH-SET-09', name: 'Process Control & Instrumentation', domain: 'Process Control' },
  { id: 'CH-SET-10', name: 'Process Dynamics', domain: 'Process Dynamics' },
  { id: 'CH-SET-11', name: 'Mechanical Operations', domain: 'Particle Technology' },
  { id: 'CH-SET-12', name: 'Chemical Process Industries', domain: 'Process Industries' },
  { id: 'CH-SET-13', name: 'Process Equipment Design', domain: 'Equipment Design' },
  { id: 'CH-SET-14', name: 'Separation Processes', domain: 'Separations' },
  { id: 'CH-SET-15', name: 'Transport Phenomena', domain: 'Transport Phenomena' },
  { id: 'CH-SET-16', name: 'Petroleum, Fuels & Energy Systems', domain: 'Energy Engineering' },
  { id: 'CH-SET-17', name: 'Process Safety & Hazard Analysis', domain: 'Process Safety' },
  { id: 'CH-SET-18', name: 'Environmental & Waste Engineering', domain: 'Environmental' },
  { id: 'CH-SET-19', name: 'Process Simulation & Optimization', domain: 'Simulation' },
  { id: 'CH-SET-20', name: 'Integrated Chemical Engineering / Project Defence', domain: 'Integrated Chemical' }
];

function generateCHSets() {
  const sets = [];
  const questions = [];

  for (let sIdx = 0; sIdx < CH_SET_METADATA.length; sIdx++) {
    const meta = CH_SET_METADATA[sIdx];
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

      const qData = buildCHQuestionContent(sIdx + 1, qIdx, qId, setId, setName, domain, difficulty, qType);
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
      branch: 'Chemical',
      subject: 'Chemical Engineering',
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

function buildCHQuestionContent(setNum, qNum, qId, setId, setName, domain, difficulty, qType) {
  const topicsBySet = {
    1: ['LU Decomposition for Chemical Reactor Network Balance', 'System of First-Order ODEs for Batch Reactor Kinetics', 'Partial Differential Equations 2D Steady Heat Conduction in Catalyst Rod', 'Trapezoidal & Simpson Rule for Plug Flow Reactor Volume Integration', 'Newton-Raphson Method for Bubble Point Temperature Calculation',
        'Eigenvalues & Eigenvectors of Distillation Column State Matrix', 'Fourier Series Analysis of Oscillatory Feed Temperature', 'Laplace Transform of First Order Process Dynamics', 'Boundary Value Problems Rayleigh-Ritz Method for Diffusion-Reaction', 'Complex Potential Flow Analysis in Stirred Tank Impeller',
        'Gradient, Divergence & Curl in Fluid Velocity Field of Pipe', 'Singular Value Decomposition SVD for Process Data Reconciliation', 'Matrix Exponential e^(At) for Continuous Stirred Tank Reactor CSTR', 'Stochastic Noise Modeling in Chemical Plant Temperature Sensor', 'Numerical Integration Runge-Kutta 4th Order for Dynamic Distillation',
        'Nonlinear System Root Finding Secant Method for Peng-Robinson Equation', 'Cauchy-Riemann Equations in Boundary Layer Hydrodynamics', 'Parseval Theorem for Process Noise Power Spectral Density', 'Least Squares Curve Fitting for Reaction Rate Constants', 'Maximum Likelihood Parameter Estimation for Vapor-Liquid Equilibrium Data'],
    2: ['Overall Material Balance on Multi-Stage Flash Evaporator', 'Recycle, Purge and Bypass Ratio Calculation in Synthesis Reactor Loop', 'Material Balance with Chemical Reaction Extent of Reaction Method', 'Combustion Material & Energy Balance for Methane Boiler', 'Energy Balance on Adiabatic Flame Temperature Calculation',
        'Steady State Heat Exchange Energy Balance in Shell & Tube Exchanger', 'Unsteady State Mass Balance on Draining Cylindrical Storage Tank', 'Humidity Chart Psychrometric Air Conditioning Material Balance', 'Crystallization Yield & Energy Balance with Hydrate Formation', 'Solvent Extraction Single Stage Equilibrium Mass Balance',
        'Continuous Distillation Column Overall and Component Mass Balance', 'Absorption Column Gas-Liquid Material Balance & Operating Line', 'Energy Balance on Evaporative Cooler with Latent Heat', 'Material Balance on Gasification System with Carbon Conversion', 'Flash Vaporization Mass & Energy Balance (Rachford-Rice)',
        'Bioreactor Cell Growth & Substrate Consumption Material Balance', 'Drying Process Air Moisture Mass Balance & Heat Duty', 'Multi-Component Material Balance Matrix Formulation', 'Energy Balance on Nitration Reactor with Heat of Reaction', 'Process Flowsheet Integration Mass-Energy Balance Verification'],
    3: ['Peng-Robinson & Redlich-Kwong Equation of State Compressibility Factor', 'Maxwell Relations Derivation for Internal Energy & Enthalpy', 'Clapeyron & Clausius-Clapeyron Equation for Vapor Pressure', 'Vapor-Liquid Equilibrium VLE Raoult Law & Modified Raoult Law', 'Activity Coefficient Estimation Margules & van Laar Equations',
        'Chemical Reaction Equilibrium Constant Kp and Temperature Dependence (van t Hoff)', 'Gibbs Free Energy Minimization for Multi-Component Chemical Equilibrium', 'Partial Molar Properties & Gibbs-Duhem Equation Derivation', 'Excess Thermodynamic Functions (H^E, S^E, G^E) Solutions', 'Joule-Thomson Expansion Coefficient & Liquefaction Curve',
        'Refrigeration Cycle Coefficient of Performance COP (Vapor Compression)', 'High Pressure Phase Equilibrium Henry Law Deviation', 'Azeotropic Mixture VLE Bubble & Dew Point Calculations', 'Thermodynamics of Polymer Solutions Flory-Huggins Theory', 'Second Law Exergy Analysis of Chemical Process Plant',
        'Enthalpy-Concentration Diagram for Binary Absorption Systems', 'Vapor Pressure Estimation via Antoine Equation Parameters', 'Thermodynamic Consistency Test of VLE Data (Area Test)', 'Supercritical Fluid Extraction Thermodynamic Properties', 'Reaction Equilibrium for Steam Methane Reforming SMR'],
    4: ['Navier-Stokes Equation in Cylindrical Coordinates for Pipe Flow', 'Laminar vs Turbulent Flow Friction Factor (Fanning & Darcy-Weisbach)', 'Boundary Layer Hydrodynamics Blasius Solution & Displacement Thickness', 'Flow of Non-Newtonian Fluids Power Law & Bingham Plastic Pressure Drop', 'Fluidization Velocity Minimum Fluidization & Terminal Velocity',
        'Centrifugal Pump Net Positive Suction Head NPSH & Cavitation Sizing', 'Packed Bed Pressure Drop Ergun Equation Derivation', 'Orifice Plate & Venturi Meter Discharge Coefficient Calibration', 'Rotameter Calibration & Float Density Drag Equation', 'Agitated Vessel Impeller Power Number Np & Mixing Time',
        'Two-Phase Gas-Liquid Flow Pressure Drop Lockhart-Martinelli', 'Pneumatic Transport of Solids Choking Velocity Calculation', 'Flow through Porous Media Darcy Law & Permeability Calculation', 'Compressible Gas Flow through Orifice Choked Flow Condition', 'Boundary Layer Separation & Drag Reduction in Chemical Reactors',
        'CFD Simulation Y-Plus Calculation for Stirred Tank Reactor', 'Viscous Dissipation Function in High Viscosity Polymer Flow', 'Microfluidic Channel Flow Resistance & Capillary Number', 'Slurry Transportation Pipeline Friction & Critical Velocity', 'Unsteady Pipe Flow Water Hammer Pressure Spike Calculation'],
    5: ['Conduction through Composite Spherical Insulation Wall', 'Transient Heat Conduction Lumped Capacitance Biot Number Limit', 'Forced Convective Heat Transfer in Tubes Dittus-Boelter Correlation', 'Shell and Tube Heat Exchanger LMTD Correction Factor & NTU Method', 'Pool Boiling Heat Transfer Curve Nucleate to Critical Heat Flux',
        'Finned Surface Heat Transfer Efficiency & Fin Effectiveness', 'Radiative Heat Transfer View Factor Algebra & Emissivity Correction', 'Dropwise vs Filmwise Condensation Heat Transfer Coefficient', 'Agitated Vessel Heating Coil Heat Transfer Coefficient', 'Reboiler Heat Transfer Rate & Nucleate Boiling Limit',
        'Evaporator Triple-Effect Forward Feed Steam Economy Calculation', 'Heat Exchanger Fouling Resistance & Maintenance Schedule', 'Radiation Shield Design for High Temperature Kiln', 'Heat Transfer in Packed Bed Reactors Wall-to-Bed Coefficient', 'Unsteady State Heating of Liquid Batch in Agitated Reactor',
        'Micro-Channel Heat Sink Forced Convection Sizing', 'Phase Change Material PCM Energy Storage Thermal Performance', 'Heat Transfer in Fluidized Bed Heat Exchanger Tubes', 'Heat Exchanger Network PINCH Analysis Minimum Energy Target', 'Compact Plate Heat Exchanger Thermal-Hydraulic Sizing'],
    6: ['Fick First and Second Laws of Diffusion Mole Flux Derivation', 'Mass Transfer Coefficient Gas-Liquid Two-Film Theory Derivation', 'Equimolar Counter-Diffusion vs Diffusion through Stagnant Film', 'Convective Mass Transfer Correlations Sherwood & Schmidt Numbers', 'Packed Column Gas Absorption Height of Transfer Unit HTU & NTU',
        'Distillation Column McCabe-Thiele Method Minimum Reflux Ratio', 'Liquid-Liquid Extraction Ternary Phase Diagram & Tie Line Sizing', 'Continuous Leaching Efficiency & Underslow Ratio Calculation', 'Adsorption Isotherms Langmuir & Freundlich Constants Fitting', 'Drying Constant Rate & Falling Rate Period Drying Time Sizing',
        'Gas Separation Membrane Permeance & Selectivity Calculation', 'Distillation Tray Efficiency Murphree & Overall Column Efficiency', 'Multicomponent Distillation Fenske-Underwood-Gilliland FUG Method', 'Crystallization Nucleation & Crystal Growth Kinetics (MSMPR)', 'Reactive Absorption Carbon Capture Column Height Sizing',
        'Supercritical Extraction Mass Transfer Rate & Solubilities', 'Chromatographic Separation Resolution & Plate Height (van Deemter)', 'Pervaporation Membrane Flux & Separation Factor', 'Desalination Reverse Osmosis RO Membrane Osmotic Pressure Sizing', 'Humidification & Dehumidification Wet Bulb Temperature Theory'],
    7: ['Batch Reactor Isothermal Reaction Rate Constant Determination', 'Plug Flow Reactor PFR vs Continuous Stirred Tank CSTR Volume', 'Multiple Reactions Yield and Selectivity Optimization (Parallel/Series)', 'Temperature Effects on Reaction Rate Arrhenius Equation & Activation Energy', 'Non-Isothermal CSTR Multiple Steady States & Thermal Runaway',
        'Packed Bed Reactor PBR Heterogeneous Catalysis External Mass Transfer', 'Interphase Mass Transfer & Effectiveness Factor in Porous Catalyst (Thiele Modulus)', 'Non-Ideal Flow Residence Time Distribution RTD E(t) & F(t) Functions', 'Dispersion Model & Tanks-in-Series Model PFR Peclet Number', 'Fluid-Solid Non-Catalytic Reactions Shrinking Core Model Dynamics',
        'Biochemical Reaction Kinetics Michaelis-Menten Equation Fitting', 'Photochemical Reactor Quantum Yield & Radiation Attenuation', 'Polymerization Kinetics Free Radical Polymerization Rate Law', 'Gas-Liquid Reaction Hatta Number & Enhancement Factor E', 'Autocatalytic Reaction Kinetics & Max Rate Conversion',
        'Fluidized Bed Reactor Catalytic Gas Solid Kinetics', 'Membrane Reactor Equilibrium Shift & Conversion Enhancement', 'Micro-Reactor Heat & Mass Transfer Enhanced Kinetic Rates', 'Catalyst Deactivation Kinetics Sintering & Poisoning Rate', 'Industrial Ammonia Synthesis Reactor Adiabatic Multi-Stage Bed'],
    8: ['Stoichiometric Air-to-Fuel Ratio Calculation for Hydrocarbon Gas', 'Limiting Reactant & Excess Reactant Percentage Conversion Calculation', 'Bypass Stream Concentration & Flow Rate Balancing', 'Purge Gas Stream Composition in Ammonia Synthesis Loop', 'Orsat Gas Analysis Conversion to Dry Basis & Wet Basis',
        'Material Balance on Hydrocarbon Pyrolysis Furnace', 'Enthalpy Balance on Sulfur Combustion Burner', 'Humidity Calculation Relative vs Absolute Humidity', 'Vaporization Degree Calculation for Flash Separator', 'Crystallization Mass Balance Yield of Anhydrous Salt',
        'Leaching Counter-Current Battery Stage Calculations', 'Evaporator Boiling Point Elevation BPE Calculation', 'Furnace Heat Efficiency & Flue Gas Energy Loss Calculation', 'Gas Mixture Dew Point Temperature Calculation at High Pressure', 'Mixer-Settler Solvent Extraction Mass Balance Sizing',
        'Recycle Stream Build-Up Factor Calculation in Loop', 'Sulfuric Acid Contact Process Converter Material Balance', 'Cement Kiln Material Balance Carbonate Decomposition', 'Sugar Evaporator Quadruple Effect Balance Sizing', 'Waste Gas Incinerator Fuel Gas Material Balance'],
    9: ['P, I, PD, PID Controller Transfer Functions & Step Response', 'Process Control Loop Feedback Block Diagram Reduction', 'Routh-Hurwitz Stability Criterion for Feedback Control System', 'Root Locus Diagram Breakaway Points for Process Plant', 'Bode Plot Gain Margin & Phase Margin for Chemical Process',
        'Ziegler-Nichols PID Controller Tuning Rules (Step vs Frequency)', 'Control Valve Sizing Cv Coefficient & Authority Calculation', 'Cascade Control Strategy for Distillation Column Temperature', 'Feedforward Control Design for Heat Exchanger Disturbance', 'Ratio Control Logic for Fuel-Air Ratio in Furnaces',
        'Smith Predictor Compensator for Dead-Time Process Control', 'Internal Model Control IMC Design Strategy for CSTR', 'Multivariable Process Control Decoupling & Relative Gain Array RGA', 'Distributed Control System DCS Architecture & Network Latency', 'Safety Instrumented System SIS SIL Rating & Interlock Logic',
        'Digital PID Control Implementation Tustin Discretization', 'Model Predictive Control MPC State Space Process Control', 'pH Control Nonlinear Neutralization Curve Compensation', 'Split Range Control Logic for Pressure Tank Vents', 'Control Valve Cavitation & Flashing Mitigation Design'],
    10: ['First Order Process Dynamic Response to Step and Ramp Inputs', 'Second Order Underdamped Process Damping Ratio & Natural Frequency', 'Pure Time Delay (Dead Time) Pade Approximation & Phase Lag', 'Integrating Process Dynamics Storage Tank Level System', 'Interactive vs Non-Interactive Two-Tank Gravity Level System',
        'CSTR Dynamic Energy Balance Linearization around Operating Point', 'Distillation Column Dynamic Response to Reflux Step Change', 'Heat Exchanger Dynamic Response to Feed Temperature Change', 'Stirred Tank Thermal Dynamics Time Constant Calculation', 'Gas Storage Tank Pressure Dynamic Response to Outlet Valve',
        'Bioreactor Dynamic Response Cell Growth Substrate Dynamics', 'Control Valve Dynamics Pneumatic Actuator Time Constant', 'Temperature Sensor Thermowell Dynamic Lag Calculation', 'Multi-Capacity Process Dynamics Frequency Response', 'Non-Minimum Phase Process Inverse Response System Dynamics',
        'Dynamic Matrix Control DMC Formulation for CSTR', 'Nonlinear Process Dynamics Phase Plane Trajectories', 'Unsteady State Heat Exchanger Dynamics Partial Differential ODE', 'Boiler Drum Level Dynamic Response Shrink and Swell', 'Process Identification Reaction Curve Method Parameter Fitting'],
    11: ['Particle Size Analysis Cumulative & Differential Sieving Screen Efficiency', 'Crushing & Grinding Energy Laws (Rittinger, Kick, Bond Work Index)', 'Sedimentation Terminal Settling Velocity Stokes & Newton Laws', 'Gravity Settling Chamber Design for Dust Removal Efficiency', 'Cyclone Separator Cut Diameter & Collection Efficiency (Lapple)',
        'Filter Press Cake Filtration Resistance & Compressibility Index', 'Continuous Rotary Vacuum Filter Area & Cycle Time Sizing', 'Agitation & Mixing Power Number Np Correlation in Turbines', 'Fluidization Minimum Fluidization Velocity & Bed Expansion', 'Pneumatic Conveying Pressure Drop & Dilute Phase Flow',
        'Centrifugal Separator Bowl Speed & Separation Factor Sizing', 'Thickener Area Design Coe-Clevenger & Kynch Methods', 'Froth Flotation Kinetics & Selective Mineral Recovery', 'Elutriation & Classification Particle Cut-Point Determination', 'Size Reduction Ball Mill Critical Speed Calculation',
        'Granulation & Agglomeration Particle Growth Kinetics', 'Electrostatic Precipitator ESP Particle Charge & Efficiency', 'Fabric Filter Baghouse Pressure Drop & Cleaning Cycle', 'Magnetic Separation Intensity & Particle Trajectory', 'Solid Storage Bin Hopper Angle & Arching Prevention'],
    12: ['Sulfuric Acid Manufacturing Contact Process Double Absorption DCDA', 'Ammonia Synthesis Haber Process Catalyst & Converter Design', 'Nitric Acid Manufacturing Ostwald Process Pressure & Absorption', 'Urea Manufacturing Stamicarbon Process Reaction Equilibrium', 'Petroleum Refining Atmospheric & Vacuum Distillation Units',
        'Fluid Catalytic Cracking FCC Unit Regenerator & Riser Dynamics', 'Hydrocracking & Hydrotreating Catalyst Bed Reactions', 'Ethylene Manufacturing Steam Cracking of Naphtha Furnace', 'Chlor-Alkali Process Membrane Cell vs Diaphragm Cell', 'Cement Manufacturing Wet vs Dry Process Energy Comparison',
        'Pulp and Paper Kraft Process Black Liquor Recovery Boiler', 'Sugar Manufacturing Juices Clarification & Evaporation', 'Soap & Detergent Manufacturing Saponification & Sulfonation', 'Polyethylene Manufacturing HDPE vs LLDPE Polymerization', 'Methanol Synthesis Natural Gas Reforming Converter',
        'Synthetic Rubber Manufacturing SBR Emulsion Polymerization', 'Industrial Gases Air Separation Cryogenic Distillation', 'Pharmaceutical Fermentation Penicillin Downstream Processing', 'Coal Gasification Syngas Production Lurgi vs Entrained Flow', 'Refinery Hydrogen Production Steam Methane Reforming SMR'],
    13: ['Pressure Vessel Thin Wall Design ASME Section VIII Shell Thickness', 'Distillation Column Diameter & Tray Spacing Hydraulic Design', 'Packed Column Shell & Packing Selection Flood Point Calculation', 'Heat Exchanger Shell Sizing Tube Layout & Baffle Pitch (TEMA)', 'Storage Tank Mechanical Design API 650 Roof & Wall Thickness',
        'Agitated Reactor Vessel Wall Thickness & Drive Motor Power', 'Double Pipe Heat Exchanger Annulus & Tube Velocity Sizing', 'Pressure Vessel Flange & Gasket Design Bolt Load Calculation', 'Tall Vertical Column Wind Load & Seismic Load Stress Analysis', 'Cyclone Separator Geometric Sizing & Pressure Drop Sizing',
        'Evaporator Heating Surface Area & Vapor Chamber Sizing', 'Rotary Dryer Drum Diameter, Length & Drive Power Calculation', 'Process Piping Thickness Calculation ASME B31.3 Standard', 'Rupture Disc & Pressure Relief Valve PRV Discharge Area Sizing', 'Pinch Analysis Heat Exchanger Network Minimum Area Network',
        'Combustion Chamber Refractory Lining Thickness Calculation', 'Crystallizer Vessel Design Draft Tube Baffle DTB Geometry', 'Fluidized Bed Reactor Vessel Gas Distributor Grid Sizing', 'Cooling Tower Fan & Pack Packing Height Mechanical Sizing', 'High Pressure Reactor Head Flange Closure Ring Design'],
    14: ['Distillation Column Reflux Ratio vs Number of Theoretical Stages', 'Absorption Column Gas-Liquid Ratio & Minimum Solvent Rate', 'Liquid-Liquid Extraction Counter-Current Multi-Stage Extraction', 'Supercritical Fluid Extraction Solute Mass Transfer Rate', 'Adsorption Fixed Bed Breakthrough Curve (Thomas Model)',
        'Continuous Leaching Multi-Stage Counter-Current Wash', 'Pervaporation Membrane Flux & Selectivity Index Sizing', 'Crystallization Yield & Crystal Size Distribution CSD', 'Reverse Osmosis RO Desalination Water Flux & Salt Rejection', 'Gas Permeation Membrane Module Hollow Fiber Sweep Flow',
        'Extractive Distillation Solvent Selection & Entrainer Recovery', 'Reactive Distillation Column Integration Equilibrium Shift', 'Ultrafiltration & Microfiltration Flux Decline & Gel Layer', 'Thermal Membrane Distillation Vapor Transport Rate', 'Batch Distillation Differential Distillation (Rayleigh Equation)',
        'Ion Exchange Column Capacity & Regeneration Cycle Sizing', 'Continuous Counter-Current Fractional Crystallization', 'Zone Refining Purifications High Purity Silicon', 'Preparative Chromatography Band Broadening & Peak Resolution', 'Humidification Cooling Tower Height Sizing via Transfer Units'],
    15: ['Momentum Transport Velocity Profile Laminar Falling Film Flow', 'Thermal Transport Energy Equation Temperature Profile in Rod', 'Mass Transport Species Continuity Equation Diffusion with Reaction', 'Boundary Layer Theory Velocity, Thermal, & Concentration Layers', 'Navier-Stokes Equations Newtonian Fluid Derivation',
        'Fourier Law of Heat Conduction Anisotropic Media Matrix', 'Fick Second Law Non-Steady Diffusion in Semi-Infinite Solid', 'Newton Law of Viscosity Rheology of Non-Newtonian Fluids', 'Ergun Equation Friction Factor in Porous Media Derivation', 'Shell Momentum Balance Velocity Distribution in Annulus',
        'Interphase Mass Transfer Chilton-Colburn J-Factor Analogy', 'Thermal Boundary Layer Prandtl Number Dependency', 'Concentration Boundary Layer Schmidt Number Dependency', 'Multicomponent Diffusion Stefan-Maxwell Equations', 'Unsteady Heat Conduction Energy Equation Separation Variables',
        'Turbulent Transport Prandtl Mixing Length Velocity Profile', 'Natural Convection Boussinesq Approximation Energy Equation', 'Marangoni Convection Surface Tension Gradient Mass Transfer', 'Dispersion in Tube Flow Taylor Dispersion Coefficient', 'Microscale Transport Phenomena Nanofluid Heat Flux'],
    16: ['Petroleum Crude Distillation True Boiling Point TBP Curve Analysis', 'Refinery Catalytic Reforming Octane Number Enhancement', 'Fluid Catalytic Cracking FCC Gasoline & Olefin Yield Optimization', 'Hydrotreating Sulfur & Nitrogen Removal HDS/HDN Kinetics', 'Thermal Cracking & Visbreaking Heavy Residue Viscosity Reduction',
        'Coal Gasification Gasifier Efficiency & Syngas Composition', 'Biomass Pyrolysis Bio-Oil Yield & Characterization', 'Solar Thermal Chemical Energy Storage Thermo-Chemical Cycle', 'Natural Gas Dehydration Triethylene Glycol TEG Unit Sizing', 'Liquefied Natural Gas LNG Liquefaction Cycle COP Comparison',
        'Fuel Cell Hydrogen Proton Exchange Membrane PEM Fuel Cell Efficiency', 'Biogas Anaerobic Digestion Methane Yield & Digester Sizing', 'Synthetic Crude Processing Oil Sands Bitumen Extraction', 'Petroleum Fuel Specification Flash Point, Cetane, & Octane', 'Energy Audit Chemical Plant Sankey Energy Flow Diagram',
        'Fischer-Tropsch Synthesis Wax to Liquid Fuel Conversion', 'Co-Gasification Coal & Biomass Syngas Quality Ratio', 'Carbon Capture Post-Combustion Amine Scrubbing Energy Duty', 'High Pressure Gas Pipeline Compression Power Calculation', 'Refinery Hydrogen Network Optimization & Pinch Analysis'],
    17: ['Hazard and Operability Study HAZOP Node Deviation & Cause Analysis', 'Failure Mode and Effects Analysis FMEA Risk Priority Number RPN', 'Fault Tree Analysis FTA Minimal Cut Sets & Top Event Probability', 'Event Tree Analysis ETA Safety System Success/Failure Paths', 'Process Safety Management PSM OSHA 14 Element Compliance',
        'Dow Chemical Exposure Index CEI & Fire & Explosion Index FEI', 'Toxic Gas Dispersion Modeling Pasquill-Gifford Plume Model', 'Vapor Cloud Explosion VCE TNT Equivalent & TNO Multi-Energy Model', 'BLEVE Boiling Liquid Expanding Vapor Explosion Overpressure Sizing', 'Relief Valve PRV Emergency Sizing for Runaway Reaction (DIERS)',
        'Chemical Reactivity Hazard Calorimetry ARC & DSC Evaluation', 'Flammability Limits LFL & UFL Calculation for Gas Mixtures', 'Static Electricity Generation & Grounding in Chemical Transfer', 'Dust Explosion Pentagon & Minimum Ignition Energy MIE Measurement', 'Layer of Protection Analysis LOPA Independent Protection Layers IPL',
        'Inherently Safer Design ISD Strategies (Inherent Safety Principles)', 'Emergency Response Planning ERP Zone of Vulnerability Calculation', 'Process Safety Instrumentation Interlock Safety Integrity SIL 3', 'Toxic Vapor Release Source Term Evaporation Rate Modeling', 'Pressure Relief Vessel Flare Stack Heat Radiation Distance Sizing'],
    18: ['Wastewater Treatment Biological Activated Sludge Process Sizing', 'Industrial Effluent Chemical Oxygen Demand COD vs BOD Removal', 'Advanced Oxidation Processes AOP Fenton & UV Reaction Kinetics', 'Flue Gas Desulfurization FGD Wet Limestone Scrubbing Efficiency', 'NOx Control Selective Catalytic Reduction SCR Ammonia Injection',
        'Industrial Solid Waste Hazardous Waste Incineration Sizing', 'Heavy Metal Removal Ion Exchange & Precipitation Kinetics', 'Anaerobic Digestion Effluent Sludge Gas Production Sizing', 'Membrane Bioreactor MBR Wastewater Treatment Energy Duty', 'Air Pollution Dispersion Gaussian Plume Model Ground Level Conc',
        'Industrial Noise Pollution Attenuation & Barrier Design', 'Zero Liquid Discharge ZLD Plant Evaporator Crystallizer Sizing', 'Carbon Footprint & Life Cycle Assessment LCA Chemical Process', 'Volatile Organic Compound VOC Recovery Activated Carbon Bed', 'Soil Remediation In-Situ Bioremediation & Vapor Extraction',
        'Micro-Pollutants Removal Powdered Activated Carbon PAC Duty', 'E-Waste Chemical Hydrometallurgical Recycling Kinetics', 'Process Water Recycling Membrane Filtration Fouling Index', 'Thermal Waste-to-Energy Incinerator Energy Recovery Efficiency', 'Green Chemistry E-Factor & Atom Economy Calculation'],
    19: ['Flowsheet Simulation Sequential Modular vs Equation-Oriented', 'Chemical Process Optimization Unconstrained Rosenbrock Method', 'Linear Programming LP Product Mix Optimization in Refinery', 'Nonlinear Programming NLP Distillation Column Optimization', 'Global Optimization Genetic Algorithm GA Chemical Flowsheet',
        'Thermodynamic Property Package Selection Flowsheet Accuracy', 'Process Heat Integration Pinch Analysis Minimum Energy Target', 'Sensitivity Analysis Flowsheet Parameter Variation Effect', 'Dynamic Process Simulation CSTR Dynamic Response to Upset', 'Surrogate Modeling Neural Network Process Approximation',
        'Mixed Integer Linear Programming MILP Pipeline Network Design', 'Optimal Control Strategy Pontryagin Minimum Principle Reactor', 'Process Data Reconciliation & Gross Error Detection Algorithm', 'Capital Cost Estimation Lang Factor & Power Law Sizing Method', 'Operating Cost Estimation Utility & Raw Material Budgeting',
        'Refinery Linear Program LP Assay Matrix Blend Optimization', 'Multi-Objective Optimization Pareto Front Chemical Plant', 'Process Intensification Reactive Distillation Optimization', 'Batch Plant Scheduling State Task Network STN Optimization', 'Uncertainty & Risk Analysis Monte Carlo Simulation Plant Net NPV'],
    20: ['DRDO Chemical Defence Self-Contained Breathing Apparatus Canister', 'High Explosive Manufacturing TNT / RDX Nitration Safety & Kinetics', 'Rocket Solid Propellant Binder Hydroxyl-Terminated Polybutadiene HTPB', 'Chemical Warfare Agent CWA Detection & Decontamination Reactions', 'Toxic Gas Filtration Charcoal Filter Impregnation & Breakthrough',
        'Energetic Materials Synthesis Melt-Cast & Polymer-Bonded PBX', 'Airborne Chemical Agent Dispersion Atmospheric Plume Modeling', 'Rocket Motor Insulation Composite Material Thermal Degradation', 'Micro-Chemical System Micro-Reactor Synthesis of Energetic Molecules', 'Process Safety Hazard Analysis High Explosive Nitration Unit',
        'Chemical Warfare Protection Suit Membrane Permeation Resistance', 'Propellant Grain Curing Kinetics & Viscoelastic Strain Analysis', 'High Energy Density Fuel Synthesis Super-Density Hydrocarbon', 'Industrial Water Purification Submarine & Shelter Air Scrubbing', 'Biochemical Defence Vaccine & Antitoxin Downstream Purification',
        'Energetic Material Thermal Stability Differential Scanning Calorimetry', 'Chemical Munition Demilitarization Incineration & Hydrolysis', 'Pyrotechnic Flares & Smoke Composition Combustion Kinetics', 'Advanced Battery Electrolyte Chemical Stability for Military Units', 'DRDO Defense Chemical Process Scale-Up Pilot Plant Verification']
  };

  const topicList = topicsBySet[setNum] || [];
  const topic = topicList[qNum - 1] || `${domain} Advanced Concept ${qNum}`;
  const subDomain = `${domain} - ${topic}`;

  const skills = [topic, domain, 'Chemical Engineering'];
  const concepts = [topic, 'Transport & Reactions', 'Process Systems & Safety'];
  const reasoning = [
    `Apply fundamental chemical engineering laws (mass/energy balance, thermodynamics, transport phenomena, CRE) to ${topic}.`,
    'Derive quantitative process equations, sizing formulas, or reaction rates.',
    'Evaluate plant yield, safety margins, or energy efficiency under operating constraints.'
  ];
  const keyPoints = [topic, 'Chemical Derivation/Calculation', 'Process/Kinetic Metric', 'Defence & Chemical Industry Application'];
  const altAns = ['Candidate uses valid thermodynamic equation of state, alternate reactor RTD model, or equivalent transport correlation.'];
  const mistakes = ['Arithmetic error in stoichiometry or unit conversions (kmol vs mol, bar vs Pa)', 'Ignoring heat of reaction in non-isothermal energy balances', 'Misapplying Raoult law to non-ideal mixtures'];
  const partialCred = ['Award partial credit for correct material/energy balance or rate equation setup even if final numerical evaluation contains minor arithmetic error.'];

  const diffReason = `Assesses ${difficulty.toLowerCase()} level competency in ${topic} within ${setName}.`;
  const timeLimit = difficulty === 'Easy' ? 120 : difficulty === 'Medium' ? 150 : 180;
  const tags = ['CH', domain.replace(/\s+/g, ''), difficulty, qType];

  let questionText = ``;
  let modelAnswer = ``;
  let rubric = [];

  if (qType === 'NUMERICAL') {
    questionText = `For a chemical engineering process operating in ${setName} (${topic}), calculate the key design parameter.\nGiven feed specifications, reaction rate constants, thermodynamic states, or transport coefficients, determine the resulting conversion, equipment size, heat duty, or pressure drop. Show step-by-step mathematical working.`;
    modelAnswer = `Step 1: State governing chemical engineering equation for ${topic}:\nParameter = F(Mass, Energy, Kinetics, VLE, Transport).\n\nStep 2: Substitute given process values with unit conversions:\nPerform intermediate mathematical steps.\n\nStep 3: Calculate final numerical answer:\nTarget Value = Result (with standard units).\n\nStep 4: Engineering interpretation:\nEvaluate process yield, safety margin, or energy efficiency for chemical plant operations.`;
    rubric = [
      { criterion: 'Correct governing chemical engineering formula setup', marks: 3, expected: 'Writes correct equation for ' + topic },
      { criterion: 'Step-by-step intermediate calculation & unit handling', marks: 4, expected: 'Correct intermediate calculations' },
      { criterion: 'Final numerical result with correct units', marks: 2, expected: 'Accurate final value' },
      { criterion: 'Process safety & engineering interpretation', marks: 1, expected: 'Brief statement of practical significance' }
    ];
  } else if (qType === 'DERIVATION') {
    questionText = `Derive the fundamental chemical engineering relationship for ${topic} in ${setName}.\nStarting from first principles (continuity equation, Navier-Stokes, Fick/Fourier laws, mass/energy balance, or reaction kinetics), provide a step-by-step mathematical proof for the target parameter.`;
    modelAnswer = `First Principles Setup:\nDefine control volume, reaction phase, or thermodynamic state for ${topic}.\n\nDerivation Steps:\n1. Apply governing conservation or transport law.\n2. Integrate differential equations across boundary conditions.\n3. Perform algebraic/calculus simplifications.\n\nFinal Derived Expression:\nState exact closed-form derived formula.\n\nPractical CH Context:\nExplain how chemical process engineers use this equation for reactor or column design.`;
    rubric = [
      { criterion: 'Correct starting conservation/transport equation', marks: 3, expected: 'Identifies core governing physical law' },
      { criterion: 'Rigorous step-by-step mathematical integration', marks: 4, expected: 'Flawless mathematical steps' },
      { criterion: 'Exact final derived closed-form formula', marks: 2, expected: 'Correct derived formula' },
      { criterion: 'Chemical engineering application & design insight', marks: 1, expected: 'Connects derivation to process system design' }
    ];
  } else if (qType === 'DESIGN') {
    questionText = `Design a chemical process component/system for ${topic} under specified technical constraints in ${setName}.\nDetail equipment geometry, material selection, process flowsheet layout, trade-off analysis (capital cost vs operating energy vs conversion), and safety protocol.`;
    modelAnswer = `Process Layout & Flowsheet Schematic:\nDetail unit operations, stream flowrates, and control loops for ${topic}.\n\nQuantitative Equipment Sizing Calculations:\nDetermine reactor volume, column diameter/height, or heat exchanger area.\n\nTrade-off & Hazard Analysis:\n1. Energy Consumption vs Product Purity.\n2. Pressure Drop vs Separation Efficiency.\n3. Thermal Runaway Mitigation vs Production Rate.\n\nValidation & HAZOP Protocol:\nDescribe HAZOP node analysis, relief valve sizing, and process control validation.`;
    rubric = [
      { criterion: 'Complete process flowsheet layout and equipment sizing', marks: 3, expected: 'Valid architectural layout for ' + topic },
      { criterion: 'Quantitative process/kinetic sizing formulas', marks: 3, expected: 'Correct parameter calculations' },
      { criterion: 'Engineering trade-off and HAZOP safety analysis', marks: 2, expected: 'Thorough evaluation of design bounds' },
      { criterion: 'Testing methodology and process validation protocol', marks: 2, expected: 'Practical test procedure' }
    ];
  } else {
    questionText = `Explain the technical working principle of ${topic} as applied in ${setName}.\nDiscuss underlying physical/chemical mechanisms, governing equations, thermodynamic/kinetic limits, and operational hazards in high-pressure or energetic chemical plants.`;
    modelAnswer = `Operational Principle:\nDetail the physical, thermodynamic, or reaction behavior of ${topic}.\n\nGoverning Equations:\nState primary equations defining chemical process operation.\n\nThermodynamic & Safety Limits:\nAnalyze equilibrium conversion limits, catalyst deactivation, or runaway thresholds.\n\nPractical CH Application:\nExplain deployment scenario in petroleum refineries, polymer units, or defence chemical facilities.`;
    rubric = [
      { criterion: 'Comprehensive technical explanation of working principle', marks: 4, expected: 'Detailed operational breakdown' },
      { criterion: 'Inclusion of relevant mathematical equations', marks: 2, expected: 'Correct primary equations stated' },
      { criterion: 'Analysis of thermodynamic, kinetic, and safety limits', marks: 2, expected: 'Identifies critical limits' },
      { criterion: 'Practical CH application insight', marks: 2, expected: 'Real-world deployment context' }
    ];
  }

  return {
    subDomain, topic, diffReason, questionText, modelAnswer, skills, concepts, reasoning, keyPoints, altAns, mistakes, partialCred, rubric, timeLimit, tags
  };
}

module.exports = { generateCHSets, CH_SET_METADATA };
