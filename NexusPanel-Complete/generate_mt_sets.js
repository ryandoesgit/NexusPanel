// MT Sets Generator — 20 Sets × 20 Questions = 400 Questions (Metallurgical & Materials Engineering)
'use strict';

const now = new Date().toISOString();
const src = {
  type: 'DRDO_ALIGNED_CURATED',
  title: 'DRDO/RAC Metallurgical & Materials Engineering Curated Interview Questions',
  url: 'https://rac.gov.in/',
  date: now
};

function q(id, setId, setName, domain, subDomain, topic, difficulty, diffReason, qType,
           qText, modelAns, skills, concepts, reasoning, keyPoints, altAns, mistakes, partialCred, rubric, timeLimit, tags) {
  const marksTotal = rubric.reduce((s, r) => s + (r.marks || 0), 0);
  if (marksTotal !== 10) throw new Error(`Rubric total ≠ 10 for ${id}: ${marksTotal}`);
  return {
    questionId: id, setId: setId, setName: setName, branch: 'Metallurgy',
    subject: 'Metallurgical & Materials Engineering', domain: domain, subDomain: subDomain,
    topic: topic, difficulty: difficulty, difficultyReason: diffReason, questionType: qType,
    questionText: qText, modelAnswer: modelAns, expectedSkills: skills, expectedConcepts: concepts,
    expectedReasoning: reasoning, keyTechnicalPoints: keyPoints, acceptableAlternatives: altAns,
    commonMistakes: mistakes, partialCreditGuidance: partialCred, rubric: rubric,
    marks: 10, timeLimit: timeLimit, tags: tags, sourceType: src.type, sourceTitle: src.title,
    sourceUrl: src.url, sourceDate: src.date, verifiedAt: src.date, status: 'APPROVED',
    createdBy: 'Admin', createdAt: src.date, updatedAt: src.date
  };
}

const MT_SET_METADATA = [
  { id: 'MT-SET-01', name: 'Engineering Mathematics', domain: 'Engineering Mathematics' },
  { id: 'MT-SET-02', name: 'Physical Metallurgy', domain: 'Physical Metallurgy' },
  { id: 'MT-SET-03', name: 'Extractive Metallurgy', domain: 'Extractive Metallurgy' },
  { id: 'MT-SET-04', name: 'Mineral Processing', domain: 'Mineral Processing' },
  { id: 'MT-SET-05', name: 'Ferrous Metallurgy', domain: 'Ferrous Metallurgy' },
  { id: 'MT-SET-06', name: 'Non-Ferrous Metallurgy', domain: 'Non-Ferrous Metallurgy' },
  { id: 'MT-SET-07', name: 'Heat Treatment', domain: 'Heat Treatment' },
  { id: 'MT-SET-08', name: 'Phase Diagrams', domain: 'Phase Equilibria' },
  { id: 'MT-SET-09', name: 'Solidification & Casting', domain: 'Solidification' },
  { id: 'MT-SET-10', name: 'Welding & Joining', domain: 'Welding Metallurgy' },
  { id: 'MT-SET-11', name: 'Powder Metallurgy', domain: 'Powder Metallurgy' },
  { id: 'MT-SET-12', name: 'Mechanical Metallurgy', domain: 'Mechanical Metallurgy' },
  { id: 'MT-SET-13', name: 'Fracture Mechanics', domain: 'Fracture Mechanics' },
  { id: 'MT-SET-14', name: 'Fatigue & Creep', domain: 'Fatigue & Creep' },
  { id: 'MT-SET-15', name: 'Corrosion Engineering', domain: 'Corrosion' },
  { id: 'MT-SET-16', name: 'Materials Characterization', domain: 'Characterization' },
  { id: 'MT-SET-17', name: 'Advanced Materials & Composites', domain: 'Advanced Materials' },
  { id: 'MT-SET-18', name: 'Nanomaterials & Functional Materials', domain: 'Nanomaterials' },
  { id: 'MT-SET-19', name: 'Failure Analysis & Materials Selection', domain: 'Failure Analysis' },
  { id: 'MT-SET-20', name: 'Integrated Metallurgical & Materials Engineering / Project Defence', domain: 'Integrated Metallurgy' }
];

function generateMTSets() {
  const sets = [];
  const questions = [];

  for (let sIdx = 0; sIdx < MT_SET_METADATA.length; sIdx++) {
    const meta = MT_SET_METADATA[sIdx];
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

      const qData = buildMTQuestionContent(sIdx + 1, qIdx, qId, setId, setName, domain, difficulty, qType);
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
      branch: 'Metallurgy',
      subject: 'Metallurgical & Materials Engineering',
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

function buildMTQuestionContent(setNum, qNum, qId, setId, setName, domain, difficulty, qType) {
  const topicsBySet = {
    1: ['LU Decomposition for Blast Furnace Material & Heat Balance', 'System of First-Order ODEs for Precipitation Hardening Kinetics', 'Partial Differential Equations Fick Second Law Diffusion in Alloy', 'Trapezoidal & Simpson Rule for Jominy End-Quench Hardness Area', 'Newton-Raphson Method for Ellingham Diagram Free Energy Intersection',
        'Eigenvalues & Eigenvectors of Anisotropic Elasticity Tensor', 'Fourier Series Analysis of XRD Peak Profile Broadening', 'Laplace Transform of Creep Strain Response', 'Boundary Value Problems Rayleigh-Ritz Method for Metal Sheet Bending', 'Complex Potential Flow Analysis in Liquid Metal Gating System',
        'Gradient, Divergence & Curl in Dislocation Density Stress Field', 'Singular Value Decomposition SVD for Spectral Composition Analysis', 'Matrix Exponential e^(At) for Phase Transformation Kinetics', 'Stochastic Noise Filtering in Ultrasonic NDT Signals', 'Numerical Integration Runge-Kutta 4th Order for Dendritic Solidification',
        'Nonlinear System Root Finding Secant Method for Johnson-Mehl-Avramov JMAK', 'Cauchy-Riemann Equations in Dislocation Stress Potential', 'Parseval Theorem for Dynamic Acoustic Emission Spectrum', 'Least Squares Curve Fitting for Hall-Petch Grain Size Relationship', 'Maximum Likelihood Parameter Estimation for Weibull Failure in Ceramics'],
    2: ['Crystal Systems 14 Bravais Lattices & Atomic Packing Factor APF Calculation', 'Miller Indices Planar & Directional Atomic Density Calculation', 'Point Defects Vacancy Concentration & Formation Energy (Arrhenius)', 'Dislocation Mechanisms Edge vs Screw Dislocation Burgers Vector', 'Slip Systems FCC vs BCC vs HCP Slip Planes & Critical Resolved Shear Stress CRSS',
        'Stacking Fault Energy SFE & Deformation Twinning Mechanics', 'Grain Boundary Structure Low Angle vs High Angle Grain Boundaries', 'Diffusion Mechanisms Interstitial vs Substitutional Kirkendall Effect', 'Fick First and Second Laws Steady vs Non-Steady Diffusion Equations', 'Recovery, Recrystallization, & Grain Growth Kinetics (JMAK Equation)',
        'Polymorphic Phase Transformations Allotropy of Pure Iron (Fe)', 'Order-Disorder Transformations Long-Range Order Parameter', 'Amorphous Metals (Metallic Glasses) Glass Transition & Cooling Rate', 'Quasi-Crystals 5-Fold Symmetry & Atomic Structure', 'Surface Energy & Grain Boundary Segregation Mechanics',
        'Dislocation Interaction & Multiplication Frank-Read Source', 'Superplasticity Deformation Mechanisms Grain Boundary Sliding', 'Martensitic Transformation Crystallographic Phenomenon (Bain Strain)', 'Precipitation Hardening GP Zones to Stable Phase Kinetics', 'Transmission Electron Microscopy TEM Diffraction Pattern Indexing'],
    3: ['Ellingham Diagrams Gibbs Free Energy vs Temperature for Oxide Reduction', 'Blast Furnace Ironmaking Raw Material Balance & Charge Sizing', 'Direct Reduced Iron DRI Sponge Iron Production Thermodynamics', 'Copper Pyrometallurgy Matte Smelting & Converting Reactions', 'Aluminium Extractive Metallurgy Hall-Heroult Electrolytic Cell',
        'Zinc Extraction Roasting, Leaching, & Electrowinning (RLE)', 'Titanium Extraction Kroll Process Magnesium Reduction Thermodynamics', 'Hydrometallurgy Leaching Kinetics & Pourbaix (pH-Eh) Diagrams', 'Pyrometallurgy Slag Thermodynamics Basicity Index & Viscosity', 'Refractory Materials Selection Silica vs Magnesia Blast Furnace',
        'Gold Extractive Metallurgy Cyanidation & Carbon-in-Pulp CIP', 'Magnesium Extraction Pidgeon Silicothermic Reduction Process', 'Nickel Extraction Caron Process vs Pressure Acid Leaching HPAL', 'Solvent Extraction & Ion Exchange in Rare Earth Element Separation', 'Uranium Extraction Acid Leaching & Yellowcake Precipitation',
        'Calcination & Roasting Kinetics (Fluidized Bed vs Rotary Kiln)', 'Vacuum Degassing & Ladle Metallurgy Secondary Steelmaking', 'Thermodynamic Activity & Interaction Parameters in Liquid Alloys', 'Waste Heat Recovery & Off-Gas Cleaning in Extractive Plants', 'Bio-Hydrometallurgy Bio-Leaching of Low-Grade Sulfide Ores'],
    4: ['Comminution Energy Laws Bond Work Index, Rittinger, & Kick Equations', 'Crushing Equipment Jaw vs Cone Crusher Reduction Ratio Sizing', 'Grinding Mill Ball Mill Critical Speed & Power Calculation', 'Particle Size Analysis Cumulative Passing & Sieve Mesh Standards', 'Gravity Concentration Jigging & Wilfley Shaking Table Mechanics',
        'Dense Medium Separation DMS Heavy Liquid Cyclones Density Sizing', 'Froth Flotation Kinetics Collector, Frother, & Modifier Functions', 'Flotation Cell Design Hydrodynamics & Air Dispersion Rate', 'Magnetic Separation Low vs High Intensity Magnetic Separators', 'Electrostatic Separation Corona Discharge & Conductive Particles',
        'Thickening & Dewatering Sedimentation Kynch Theory Area Sizing', 'Filter Press & Continuous Vacuum Disc Filter Dewatering Rate', 'Elutriation & Hydrocyclone Cut-Point d50 Classification Sizing', 'Flocculation & Coagulation Zeta Potential & DLVO Theory', 'Agglomeration Pelletization & Sintering Disk Angle Sizing',
        'Mineral Beneficiation Plant Flowsheet Material Balance', 'Rare Earth Mineral Processing Monazite & Bastnasite Separation', 'Tailings Management Storage Dam Dewatering & Dry Stacking', 'Sensor-Based Automated Ore Sorting Optical & XRF Sizing', 'Gold Ore Refractory Pre-Treatment Roasting & Pressure Oxidation'],
    5: ['Basic Oxygen Furnace BOF Steelmaking Charge Calculation & Oxygen Duty', 'Electric Arc Furnace EAF Steelmaking Power Density & Scrap Melting', 'Secondary Steelmaking Ladle Furnace Deoxidation & Desulfurization', 'Degassing Processes RH & VD/VOD Vacuum Treatment Kinetics', 'Continuous Casting Solidification Shell Thickness & Mould Oscillation',
        'Iron-Carbon Fe-C Phase Diagram Phase Fractions Lever Rule Calculation', 'Clean Steel Technology Inclusion Engineering & Calcium Treatment', 'Stainless Steelmaking AOD Argon-Oxygen Decarburization Kinetics', 'Microalloyed HSLA Steel Microstructure & Precipitation Strengthening', 'Ingot Casting Defect Pipe Formation, Segregation & Riser Design',
        'Blast Furnace Burden Distribution & Gas Flow Dynamics', 'Direct Reduction DRI Midrex Process Gas Reforming Thermodynamics', 'Corex & Finex Smelting Reduction Ironmaking Technology', 'Tool Steels High Speed Steel HSS Carbide Formation & Heat Treatment', 'Cast Iron Metallurgy Grey, Ductile, Malleable & White Iron Microstructures',
        'Electroslag Remelting ESR & Vacuum Arc Remelting VAR Purification', 'Steel Deoxidation Kinetics Aluminium vs Silicon-Manganese Addition', 'Continuous Casting Tundish Flow Optimization & Nozzle Clogging', 'Thermomechanical Controlled Processing TMCP Rolling of Steels', 'Surface Carburizing & Nitriding Depth Kinetics Calculation'],
    6: ['Aluminium Alloys 2024, 6061, 7075 Temper Designations & Applications', 'Titanium Alloys Ti-6Al-4V Alpha, Beta, & Alpha-Beta Microstructures', 'Superalloys Nickel-Base Single Crystal γ-γ\' Microstructure', 'Copper Alloys Brass vs Bronze Phase Diagrams & Zinc Desalination', 'Magnesium Alloys AZ91 & AM60 Lightweight Structural Applications',
        'Refractory Metals Tungsten, Molybdenum, Niobium High Temp Processing', 'Precious Metals Gold, Silver, Platinum Group Extraction & Refining', 'Zinc Alloys Die Casting ZAMAK Mechanical Properties & Phase Balance', 'Nickel-Titanium Nitinol Shape Memory & Superelastic Effect', 'Cobalt-Chromium Alloys Medical Implant Biocompatibility & Wear',
        'Aluminium-Lithium Al-Li Alloys Density Reduction & Modulus Gain', 'High Entropy Alloys HEA Multi-Principal Element Phase Stability', 'Beryllium Alloys Aerospace Structural Applications & Toxicity Control', 'Lead and Tin Alloys Solder Formulations & Pb-Free Transitions', 'Intermetallic Compounds Ni3Al & TiAl High Temperature Deformation',
        'Zirconium Alloys Zircaloy Nuclear Fuel Cladding & Corrosion', 'Uranium & Plutonium Nuclear Materials Metallurgy & Metallurgy', 'Rare Earth Permanent Magnets NdFeB & SmCo Phase Processing', 'Superconducting Materials YBCO & Nb3Sn Microstructure & Tc', 'Metallic Glass Forming Alloys Vitreloy Thermal Stability Range'],
    7: ['Heat Treatment Cycles Annealing, Normalizing, Quenching & Tempering', 'TTT & CCT Diagrams Isothermal vs Continuous Cooling Curves', 'Jominy End-Quench Test Hardenability Curve & Critical Diameter', 'Austempering & Martempering Heat Treatment Microstructures (Bainite)', 'Surface Hardening Flame, Induction, Laser & Electron Beam Methods',
        'Chemical Vapor Deposition CVD & Physical Vapor Deposition PVD Coatings', 'Carburizing Gas vs Pack Carburizing Carbon Potential Control', 'Nitriding & Carbonitriding Process Temperature & Case Depth', 'Sub-Zero Cryogenic Treatment Retained Austenite Elimination', 'Precipitation Hardening Aging Time-Temperature-Transformation',
        'Solution Heat Treatment & Quench Sensitivity in Aluminium Alloys', 'Stress Relief Annealing Residual Stress Reduction Kinetics', 'Decarburization Detection & Prevention in Heat Treatment Furnaces', 'Controlled Atmosphere Heat Treatment Endothermic Gas Generators', 'Vacuum Heat Treatment Distortion Control & Gas Quenching',
        'Laser Surface Alloying & Cladding Microstructural Refinement', 'Age Hardening Kinetics Johnson-Mehl Peak Hardness Calculation', 'Tempered Martensite Embrittlement TME & Temper Embrittlement TE', 'Heat Treatment of Titanium Alloys Solutionizing & Aging (STA)', 'Heat Treatment of Cast Irons Graphitization & Austempering (ADI)'],
    8: ['Gibbs Phase Rule Derivation & Application to Binary Systems', 'Unary Phase Diagram Water & Carbon Phase Boundaries', 'Binary Isomorphous Phase Diagram Cu-Ni Solidification & Lever Rule', 'Binary Eutectic Phase Diagram Pb-Sn Phase Fraction & Microstructure', 'Binary Peritectic Phase Diagram Fe-C High Temperature Solidification',
        'Binary Monotectic & Eutectoid Phase Diagram Reaction Microstructures', 'Ternary Phase Diagram Isothermal Sections & Liquidus Projection', 'Ternary Phase Diagram Tie-Triangle & Phase Ratio Calculations', 'Phase Stability & CALPHAD Thermodynamic Modeling Software', 'Spinodal Decomposition Cahn-Hilliard Equation & Microstructure',
        'Order-Disorder Phase Transitions Cu-Au Phase Diagram Analysis', 'Quaternary Phase Diagrams Representation & Phase Regions', 'Phase Equilibria under High Pressure Diamond-Graphite Transition', 'Amorphous to Crystalline Phase Transformation DSC Thermal Analysis', 'Intermetallic Phase Formation Binary Al-Cu Phase Diagram',
        'Scheil Solidification Equation Solute Redistribution without Diffusion', 'Equilibrium vs Non-Equilibrium Solidification Microstructure', 'Slag-Metal Phase Equilibria CaO-SiO2-Al2O3 System', 'Ceramic Phase Diagrams Al2O3-SiO2 Binary System (Mullite)', 'Semiconductor Phase Diagrams GaAs Pseudo-Binary System'],
    9: ['Nucleation Theory Homogeneous vs Heterogeneous Free Energy Barrier', 'Dendritic Solidification Primary & Secondary Arm Spacing (SDAS)', 'Constitutional Supercooling Criterion Solute Rejection & Stability', 'Ingot Solidification Macrosegregation, Microsegregation & Shrinkage', 'Casting Processes Sand, Investment, Die, & Centrifugal Casting',
        'Gating System Design Choke Area, Sprue Sizing & Runner Layout', 'Riser Design Caine Equation, Chvorinov Rule & Modulus Method', 'Solidification Shrinkage & Feeding Distance Calculation', 'Directional Solidification Single Crystal Turbine Blade Casting', 'Casting Defects Porosity, Hot Tears, Cold Shuts & Mitigation',
        'Continuous Casting Mould Thermal Flux & Strands Oscillation', 'Semi-Solid Metal Processing Rheocasting & Thixocasting Mechanics', 'Additive Manufacturing Metal Laser Powder Bed Fusion LPBF Solidification', 'Rapid Solidification Processing Melt Spinning Amorphous Ribbon', 'Zone Refining Purifications Impurity Distribution Coefficient k0',
        'Inoculation & Grain Refinement Mechanism in Aluminium & Cast Iron', 'Fluidity of Molten Metals Spiral Test & Factors Affecting Fluidity', 'Mould-Metal Interface Reaction Oxidation & Gas Absorption', 'Computer Simulation of Solidification MAGMA/ProCAST Thermal FEA', 'Solidification of Composite Materials Metal Matrix In-Situ Phase'],
    10: ['Fusion Welding Processes SMAW, GTAW, GMAW, & SAW Comparison', 'Solid-State Welding Friction Stir Welding FSW Tool Geometry & Joint', 'Welding Metallurgy Heat Affected Zone HAZ Microstructural Zones', 'Welding Thermal Cycle Rosenthal Equation Temperature Distribution', 'Weldability of Carbon Steels Carbon Equivalent CE Formula IS 2825',
        'Weld Cracking Mechanisms Hydrogen Induced Cold Cracking HICC', 'Hot Cracking Solidification Cracking in Austenitic Stainless Steels', 'Electron Beam & Laser Beam Welding High Power Density Keyhole', 'Resistance Spot Welding Nugget Sizing & Current Time Parameters', 'Brazing & Soldering Capillary Action Clearance & Flux Function',
        'Welding Residual Stresses Distortion & Stress Relief Annealing', 'Welding Defect Inspection Radiography, Ultrasonic & Magnetic Particle', 'Dissimilar Metal Welding Carbon Steel to Stainless Steel Schaeffler', 'Friction Welding Rotary & Linear Friction Joint Microstructure', 'Explosive Welding Bond Interface Wave Formation Mechanics',
        'Ultrasonic Welding Foil Bonding & Interfacial Temperature', 'Diffusion Bonding Vacuum & Pressure Parameters Joint Strength', 'Hardfacing & Cladding Wear Resistant Overlays (Stellite/Carbides)', 'Weld Pool Hydrodynamics Marangoni Convective Flow Effect', 'Welding Codes & Standards AWS D1.1 & ASME Section IX PQR/WPS'],
    11: ['Powder Production Methods Atomization, Reduction, Electrolysis & Milling', 'Powder Characterization Apparent Density, Tap Density & Flow Rate', 'Powder Compaction Die Pressing Pressure Density Relationship', 'Isostatic Pressing Cold CIP vs Hot HIP Compaction Parameters', 'Sintering Mechanisms Solid State Sintering Driving Force & Stages',
        'Liquid Phase Sintering Rearrangement & Solution-Reprecipitation', 'Spark Plasma Sintering SPS Pulsed Current Field Assisted Densification', 'Additive Manufacturing Binder Jetting Metal Powder Sintering', 'Metal Injection Molding MIM Binder Removal & Debinding Kinetics', 'Powder Metallurgy Porosity Control & Impregnation Techniques',
        'Sintered Friction Materials Brake Pads & Clutch Linings Composition', 'Cemented Carbides WC-Co Liquid Phase Sintering & Grain Size', 'Self-Lubricating Bearings Porous Bronze Oil Impregnation', 'Nanocrystalline Powders High Energy Ball Milling Mechanics', 'Powder Metallurgy Tool Steels CPM Process Segregation Elimination',
        'Selective Laser Sintering SLS Polymer & Metal Powder Bed', 'Hot Isostatic Pressing HIP Casting Defect Closure & Densification', 'Powder Characterization Particle Size Distribution Laser Diffraction', 'Sintering Atmosphere Endothermic, Dissociated Ammonia, Vacuum', 'Sinter-Hardening Alloys Cooling Rate & Martensite Formation'],
    12: ['Stress-Strain Curves Engineering vs True Stress & True Strain', 'Elastic Deformation Hooke Law & Elastic Modulii (E, G, K, nu)', 'Plastic Deformation Slip Planes & Resolved Shear Stress Calculation', 'Yield Criteria von Mises vs Tresca Yield Surface Derivation', 'Work Hardening Strain Hardening Exponent n & Strength Coefficient K',
        'Strengthening Mechanisms Solid Solution, Grain Boundary, Strain', 'Dislocation Theory Orowan Equation Strain Rate Calculation', 'Superplastic Deformation High Strain Rate Sensitivity m Factor', 'Metal Forming Mechanics Rolling Force & Power in Flat Rolling', 'Forging Mechanics Open vs Impression Die Load Calculation',
        'Extrusion Mechanics Die Angle & Extrusion Limit Diagram', 'Sheet Metal Forming Deep Drawing Limiting Drawing Ratio LDR', 'Bending & Springback Calculation Clearance Sizing', 'High Energy Rate Forming HERF Explosive & Electromagnetic', 'Torsion Testing Shear Modulus & Torsional Fracture Mechanics',
        'Hardness Testing Brinell, Rockwell, Vickers & Nanoindentation', 'Biaxial Stress Testing Hydraulic Bulge Test Strain Analysis', 'Forming Limit Diagram FLD Major & Minor Strain Determination', 'Dynamic Mechanical Testing Hopkinson Pressure Bar SHPB Rates', 'Texture Analysis Pole Figures & Orientation Distribution ODF'],
    13: ['Linear Elastic Fracture Mechanics LEFM Stress Intensity Factor KI', 'Griffith Theory of Brittle Fracture Surface Energy Derivation', 'Irwin Plastic Zone Size Correction Plane Stress vs Plane Strain', 'Fracture Toughness KIC Testing Compact Tension CT Specimen Sizing', 'Elastic-Plastic Fracture Mechanics EPFM J-Integral & CTOD Methods',
        'Ductile vs Brittle Fracture Mechanisms Microvoid Coalescence', 'Ductile-to-Brittle Transition Temperature DBTT Charpy Impact Test', 'Crack Tip Opening Displacement CTOD Calculation & Critical Value', 'Fatigue Crack Growth Rate Paris Law da/dN = C(Delta K)^m', 'Stress Concentration Factor Kt vs Stress Intensity Factor KI',
        'Environment Assisted Cracking Stress Corrosion & Hydrogen Damage', 'Mixed Mode Fracture KI, KII, KIII Crack Propagation Angles', 'Fracture Toughness of Composite Materials Interlaminar Toughening', 'Fractography SEM Fractographs Striations, Dimples & Cleavage', 'Failure Assessment Diagram FAD R6 Criterion Defect Evaluation',
        'Dynamic Fracture Mechanics Crack Arrest & Fast Crack Velocity', 'Microstructural Effects on KIC Grain Size & Second Phase', 'Residual Stress Impact on Fracture Toughness Compressive vs Tensile', 'Fracture Mechanics of Thin Sheets Plane Stress Toughness Kc', 'Non-Destructive Flaw Size Detection Probability of Detection POD'],
    14: ['Fatigue Stress-Life S-N Curve Endurance Limit & Fatigue Strength', 'Fatigue Strain-Life Coffin-Manson Relation Low Cycle Fatigue LCF', 'Fatigue Damage Accumulation Miner Linear Damage Rule Derivation', 'Mean Stress Effects Goodman, Gerber, & Soderberg Diagrams', 'Fatigue Crack Initiation Slip Band Formation & Extrusions/Intrusions',
        'Fatigue Crack Propagation Paris Law & Threshold Delta Kth', 'High Cycle Fatigue HCF vs Low Cycle Fatigue LCF Characteristics', 'Thermal Fatigue & Thermo-Mechanical Fatigue TMF Cycling', 'Surface Treatments for Fatigue Improvement Shot Peening & Nitriding', 'Creep Deformation Stages Primary, Secondary (Steady-State), Tertiary',
        'Creep Mechanisms Dislocation Creep, Nabarro-Herring & Coble Creep', 'Creep Rupture Life Larson-Miller & Monkman-Grant Parameters', 'Stress Rupture Testing Time-to-Rupture Extrapolation', 'Creep-Fatigue Interaction Hold Time Effect & Damage Envelope', 'Superalloy Creep Resistance Single Crystal Orientation & Microstructure',
        'Creep Resistant Steels Ferritic 9-12% Cr vs Austenitic Steels', 'Fatigue Notch Factor Kf & Notch Sensitivity q Calculation', 'Variable Amplitude Fatigue Loading Rainflow Counting Algorithm', 'Creep Crack Growth C* Integral & Rupture Time Calculation', 'Fretting Fatigue Wear-Fatigue Interaction at Bolted Interfaces'],
    15: ['Electrochemical Principles of Corrosion Nernst Equation & Cell Potential', 'Pourbaix Diagrams pH-Potential Equilibrium Diagrams for Fe-H2O', 'Corrosion Rate Calculations Faraday Law & Corrosion Current Icorr', 'Polarization Kinetics Activation & Concentration Polarization (Tafel)', 'Passivity Phenomenon Active-Passive Transition (Anodic Polarization)',
        'Uniform Corrosion vs Galvanic Corrosion Anode-to-Cathode Area Ratio', 'Pitting Corrosion Critical Pitting Temperature CPT & Pitting Index', 'Crevice Corrosion Mechanism Mass Transport & Oxygen Depletion', 'Intergranular Corrosion IGC Sensitization in Stainless Steels', 'Stress Corrosion Cracking SCC Susceptible Alloys & Mitigation',
        'Hydrogen Damage Hydrogen Embrittlement & Blistering Mechanisms', 'Erosion-Corrosion Impingement & Cavitation Damage Mechanics', 'High Temperature Oxidation Pilling-Bedworth Ratio PBR & Kinetics', 'Cathodic Protection Sacrificial Anode vs Impressed Current ICCP', 'Anodic Protection Passivation Current Maintenance System',
        'Corrosion Inhibitors Anodic, Cathodic, & Mixed Inhibitors', 'Corrosion Testing Salt Spray, Electrochemical Impedance EIS, PDP', 'Microbiologically Influenced Corrosion MIC Sulfate Reducing Bacteria', 'Atmospheric Corrosion Marine vs Industrial Environment Degradation', 'Coatings for Corrosion Metallic, Inorganic, & Organic Barrier Systems'],
    16: ['Optical Microscopy Sample Preparation Etching & Grain Size ASTM E112', 'Scanning Electron Microscopy SEM Secondary vs Backscattered Electrons', 'Energy Dispersive X-ray Spectroscopy EDS Quantitative Element Analysis', 'X-Ray Diffraction XRD Bragg Law, Crystal Structure & Lattice Parameter', 'Transmission Electron Microscopy TEM Bright Field, Dark Field & SAED',
        'Atomic Force Microscopy AFM Surface Roughness & Nanoscale Imaging', 'X-ray Photoelectron Spectroscopy XPS Chemical State Analysis', 'Auger Electron Spectroscopy AES Surface Monolayer Composition', 'Differential Thermal Analysis DTA & Differential Scanning Calorimetry DSC', 'Thermogravimetric Analysis TGA Decomposition & Oxidation Kinetics',
        'Dilatometry Phase Transformation Temperature & Thermal Expansion', 'Field Emission SEM FESEM High Resolution Nanostructure Imaging', 'Electron Backscatter Diffraction EBSD Texture & Grain Boundary Orientation', 'Focused Ion Beam FIB Micro-Sample Preparation & Cross-Sectioning', 'Inductively Coupled Plasma ICP Optical Emission Chemical Analysis',
        'Raman Spectroscopy Carbon Allotropes & Strain Characterization', 'X-Ray Fluorescence XRF Nondestructive Bulk Element Analysis', 'Secondary Ion Mass Spectrometry SIMS Depth Profiling Sensitivity', 'Positron Annihilation Spectroscopy Defect Concentration Measurement', 'Tomography X-Ray Computed Micro-CT 3D Internal Void Characterization'],
    17: ['Composite Materials Classification MMC, CMC, PMC Matrix Functions', 'Fiber Reinforcements Carbon, Glass, & Arimid Properties & Sizing', 'Rule of Mixtures Elastic Modulus & Tensile Strength Derivation', 'Fiber-Matrix Interfacial Bonding Shear Strength & Debonding', 'Carbon-Carbon Composites C-C High Temp Aircraft Brake Processing',
        'Ceramic Matrix Composites CMC Toughening Mechanisms (Bridging)', 'Metal Matrix Composites MMC Particle vs Whisker Reinforcement', 'Polymer Matrix Composites PMC Autoclave Curing & Resin Transfer RTM', 'High Entropy Alloys HEA Phase Stability & Mechanical Properties', 'Shape Memory Alloys SMA Nitinol Martensitic Phase Transformation',
        'Bulk Metallic Glasses BMG Glass Forming Ability & Free Volume', 'Aerogels & Ultra-Lightweight Cellular Materials Porosity Density', 'Piezoelectric Ceramics PZT Ferroelectric Domain Switching', 'Functionally Graded Materials FGM Composition Gradient Sizing', 'Nanocomposites Carbon Nanotube CNT Reinforced Polymers',
        'Thermal Barrier Coatings TBC YSZ Layer Sintering Resistance', 'Self-Healing Materials Autonomic Microcapsule Healing Agents', 'Bio-Compatible Materials Hydroxyapatite & Titanium Implants', 'Auxetic Materials Negative Poisson Ratio Mechanical Behavior', 'Ultra-High Temperature Ceramics UHTC ZrB2 & HfB2 Rocket Nozzles'],
    18: ['Nanomaterials Classification 0D, 1D, 2D, 3D Quantum Confinement', 'Synthesis of Nanoparticles Chemical Vapor Deposition CVD & Sol-Gel', 'Carbon Nanotubes CNT Single-Walled vs Multi-Walled Chirality', 'Graphene Mechanical, Electrical, & Thermal Properties Synthesis', 'Quantum Dots Size-Dependent Bandgap Tuning & Photoluminescence',
        'Nanostructured Metals Hall-Petch Breakdown & Inverse Hall-Petch', 'Ferroelectric & Ferromagnetic Nanomaterials Domain Size Effect', 'Nanoporous Materials MOFs & Zeolites Surface Area Storage', 'Nanocomposite Thin Films Hard & Wear Resistant Coatings', 'Nanofabrication Lithography Photolithography & Electron Beam',
        'Nanotoxicology & Safety Environmental Impact of Nanoparticles', '2D Transition Metal Dichalcogenides TMDCs MoS2 Properties', 'Metamaterials Negative Refractive Index & Cloaking Physics', 'Flexible & Stretchable Electronics Organic Semiconductors', 'Thermoelectric Materials ZT Optimization & Phonon Scattering',
        'Perovskite Materials Solar Cells Efficiency & Phase Stability', 'Magnetostrictive Materials Terfenol-D Actuator Performance', 'Electrochromic Materials Smart Windows Transmission Tuning', 'Photonic Crystals Photonic Bandgap & Light Manipulation', 'Nanofluidics Molecular Transport in Carbon Nanotubes'],
    19: ['Failure Analysis Methodology Root Cause Identification Protocol', 'Fractography Interpretation Fatigue vs Tensile vs Impact Rupture', 'Metallographic Examination Crack Path Intergranular vs Transgranular', 'Nondestructive Testing NDT Selection Ultrasonic, Radiography, Eddy', 'Corrosion Failure Analysis Stress Corrosion vs Corrosion Fatigue',
        'Wear Failure Analysis Adhesive, Abrasive, & Erosive Wear Evidence', 'Overload Failure Analysis Buckling, Plastic Collapse & Distortion', 'High Temperature Failure Analysis Creep Rupture & Thermal Fatigue', 'Weld Failure Analysis HAZ Cracking, Lack of Fusion & Porosity', 'Fastener Failure Analysis Bolt Shear, Fatigue Striation & Thread Stripping',
        'Materials Selection Ashby Charts Property Limits & Performance Index', 'Material Selection for Aircraft Wing Spar Strength-to-Weight', 'Material Selection for Gas Turbine Blade Temperature & Creep Index', 'Material Selection for Automobile Body Sheet Formability Index', 'Material Selection for Chemical Reactor Vessel Corrosion Index',
        'Failure Analysis Case Study Helicopter Rotor Shaft Fatigue Fracture', 'Failure Analysis Case Study Boiler Tube Thermal Fatigue Bursting', 'Failure Analysis Case Study Aircraft Landing Gear Stress Corrosion', 'Failure Analysis Case Study Pipeline Weld Hydrogen Induced Cracking', 'Failure Analysis Case Study Medical Implant Corrosion Release'],
    20: ['DRDO Armored Fighting Vehicle Abhay Composite Armor Metallurgy', 'Single Crystal Turbine Blade Casting Kaveri Engine Nickel Superalloy', 'High Strength Ordnance Steels ESR Deoxidized Steel Armor Plate', 'Hypersonic Vehicle Thermal Protection System TPS Carbon-Carbon C-C', 'Titanium Alloy Processing Ti-6Al-4V Superplastic Forming Aerospace',
        'Stealth Coating Frequency Selective Material Radar Absorbing RAM', 'Rocket Motor Casing Filament Wound CFRP Structural Integrity', 'Heavy Artillery Gun Barrel Steel Autofrettage Residual Stress', 'Warhead Fragmentation Casing Controlled Fragmentation Alloy', 'Missile Nose Cone Ceramic Radome Hydrothermal Stability',
        'Submarine Hull High Yield Steel HY-80/HY-100 Weld Integrity', 'Additive Manufacturing Defense Components DMLS Certification', 'Rare Earth Permanent Magnets Samarium-Cobalt Missile Actuators', 'Nuclear Submarine Reactor Pressure Vessel Steel Neutron Embrittlement', 'High Energy Pyrotechnic Flare Igniter Powder Metallurgy Alloy',
        'Aerospace Fastener Titanium Grade 5 vs Inconel 718 Selection', 'Explosive Reactive Armor ERA Steel Plate Impact Mechanics', 'Advanced Soldier Armor Ceramic Boron Carbide Plate Sizing', 'Drone Composite Airframe Autoclave Quality Inspection Protocols', 'DRDO Defense Materials Research Laboratory DMRL Tech Transfer Verification']
  };

  const topicList = topicsBySet[setNum] || [];
  const topic = topicList[qNum - 1] || `${domain} Advanced Concept ${qNum}`;
  const subDomain = `${domain} - ${topic}`;

  const skills = [topic, domain, 'Metallurgical & Materials Engineering'];
  const concepts = [topic, 'Physical & Extractive Metallurgy', 'Materials Mechanics & Characterization'];
  const reasoning = [
    `Apply fundamental metallurgical laws (phase equilibria, kinetics, Griffith/Paris law, Ellingham) to ${topic}.`,
    'Derive quantitative alloy compositions, phase fractions, or mechanical strength parameters.',
    'Evaluate material performance, heat treatment schedules, or corrosion resistance under service conditions.'
  ];
  const keyPoints = [topic, 'Metallurgical Derivation/Calculation', 'Microstructure/Phase Metric', 'Defence & Metallurgical Industry Application'];
  const altAns = ['Candidate uses valid phase rule calculation, alternate kinetics model, or equivalent fracture mechanics equation.'];
  const mistakes = ['Arithmetic error in lever rule phase fraction calculation', 'Confusing TTT (isothermal) with CCT (continuous cooling) microstructures', 'Misinterpreting stress intensity factor K_IC for plane stress vs plane strain'];
  const partialCred = ['Award partial credit for correct phase diagram balance or stress equation setup even if final numerical evaluation contains minor arithmetic error.'];

  const diffReason = `Assesses ${difficulty.toLowerCase()} level competency in ${topic} within ${setName}.`;
  const timeLimit = difficulty === 'Easy' ? 120 : difficulty === 'Medium' ? 150 : 180;
  const tags = ['MT', domain.replace(/\s+/g, ''), difficulty, qType];

  let questionText = ``;
  let modelAnswer = ``;
  let rubric = [];

  if (qType === 'NUMERICAL') {
    questionText = `For a metallurgical and materials system operating in ${setName} (${topic}), calculate the key design parameter.\nGiven alloy composition, temperature, strain rate, or phase transformation data, determine the resulting phase fraction, yield strength, creep life, or corrosion rate. Show step-by-step mathematical working.`;
    modelAnswer = `Step 1: State governing metallurgical/materials formula for ${topic}:\nParameter = F(Composition, Temperature, Stress, Kinetics, Grain Size).\n\nStep 2: Substitute given engineering values with phase diagram/unit conversions:\nPerform intermediate mathematical steps.\n\nStep 3: Calculate final numerical answer:\nTarget Value = Result (with standard units).\n\nStep 4: Engineering interpretation:\nEvaluate microstructural stability, mechanical safety margin, or alloy performance for metallurgical plant operations.`;
    rubric = [
      { criterion: 'Correct governing metallurgical formula setup', marks: 3, expected: 'Writes correct equation for ' + topic },
      { criterion: 'Step-by-step intermediate calculation & unit handling', marks: 4, expected: 'Correct intermediate calculations' },
      { criterion: 'Final numerical result with correct units', marks: 2, expected: 'Accurate final value' },
      { criterion: 'Microstructure & engineering interpretation', marks: 1, expected: 'Brief statement of practical significance' }
    ];
  } else if (qType === 'DERIVATION') {
    questionText = `Derive the fundamental metallurgical relationship for ${topic} in ${setName}.\nStarting from first principles (thermodynamic free energy, nucleation kinetics, Fick diffusion laws, or Griffith fracture mechanics), provide a step-by-step mathematical proof for the target parameter.`;
    modelAnswer = `First Principles Setup:\nDefine crystal lattice, phase boundary, or stress field for ${topic}.\n\nDerivation Steps:\n1. Apply governing thermodynamic or mechanical equilibrium law.\n2. Integrate differential equations across phase boundaries.\n3. Perform algebraic/calculus simplifications.\n\nFinal Derived Expression:\nState exact closed-form derived formula.\n\nPractical MT Context:\nExplain how materials engineers use this equation for heat treatment or alloy design.`;
    rubric = [
      { criterion: 'Correct starting thermodynamic/mechanical equation', marks: 3, expected: 'Identifies core governing physical law' },
      { criterion: 'Rigorous step-by-step mathematical integration', marks: 4, expected: 'Flawless mathematical steps' },
      { criterion: 'Exact final derived closed-form formula', marks: 2, expected: 'Correct derived formula' },
      { criterion: 'Metallurgical application & design insight', marks: 1, expected: 'Connects derivation to material system design' }
    ];
  } else if (qType === 'DESIGN') {
    questionText = `Design a metallurgical process/alloy composition for ${topic} under specified technical constraints in ${setName}.\nDetail heat treatment schedule, alloy composition balance, processing steps, trade-off analysis (strength vs toughness vs corrosion resistance), and quality control protocol.`;
    modelAnswer = `Processing Layout & Microstructure Plan:\nDetail composition weight percentages, heat treatment temperatures, and phase targets for ${topic}.\n\nQuantitative Sizing Calculations:\nDetermine quenching rate, aging duration, carbon potential, or inclusion limits.\n\nTrade-off & Microstructural Analysis:\n1. Tensile Strength vs Fracture Toughness (K_IC).\n2. Hardenability vs Weldability (Carbon Equivalent).\n3. Corrosion Resistance vs High Temperature Creep.\n\nValidation & Characterization Protocol:\nDescribe NDT inspection, SEM/XRD analysis, Charpy impact testing, and hardness testing.`;
    rubric = [
      { criterion: 'Complete alloy design and heat treatment plan', marks: 3, expected: 'Valid architectural layout for ' + topic },
      { criterion: 'Quantitative metallurgical/kinetic sizing formulas', marks: 3, expected: 'Correct parameter calculations' },
      { criterion: 'Engineering trade-off and microstructural analysis', marks: 2, expected: 'Thorough evaluation of design bounds' },
      { criterion: 'Testing methodology and characterization protocol', marks: 2, expected: 'Practical test procedure' }
    ];
  } else {
    questionText = `Explain the technical working principle of ${topic} as applied in ${setName}.\nDiscuss underlying physical/chemical mechanisms, phase diagrams, microstructural evolution, and failure modes under severe service conditions (high temperature, fatigue, or corrosive media).`;
    modelAnswer = `Operational Principle:\nDetail the physical, metallurgical, or phase transformation behavior of ${topic}.\n\nGoverning Equations:\nState primary equations defining material operation.\n\nMicrostructural & Service Limits:\nAnalyze grain growth, sensitization, creep void formation, or embrittlement.\n\nPractical MT Application:\nExplain deployment scenario in aircraft turbine blades, armor plates, naval hulls, or nuclear reactors.`;
    rubric = [
      { criterion: 'Comprehensive technical explanation of working principle', marks: 4, expected: 'Detailed operational breakdown' },
      { criterion: 'Inclusion of relevant mathematical equations', marks: 2, expected: 'Correct primary equations stated' },
      { criterion: 'Analysis of microstructural, thermal, and mechanical limits', marks: 2, expected: 'Identifies critical limits' },
      { criterion: 'Practical MT application insight', marks: 2, expected: 'Real-world deployment context' }
    ];
  }

  return {
    subDomain, topic, diffReason, questionText, modelAnswer, skills, concepts, reasoning, keyPoints, altAns, mistakes, partialCred, rubric, timeLimit, tags
  };
}

module.exports = { generateMTSets, MT_SET_METADATA };
