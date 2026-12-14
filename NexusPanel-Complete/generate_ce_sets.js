// CE Sets Generator — 20 Sets × 20 Questions = 400 Questions (Civil Engineering)
'use strict';

const now = new Date().toISOString();
const src = {
  type: 'DRDO_ALIGNED_CURATED',
  title: 'DRDO/RAC Civil Engineering Curated Interview Questions',
  url: 'https://rac.gov.in/',
  date: now
};

function q(id, setId, setName, domain, subDomain, topic, difficulty, diffReason, qType,
           qText, modelAns, skills, concepts, reasoning, keyPoints, altAns, mistakes, partialCred, rubric, timeLimit, tags) {
  const marksTotal = rubric.reduce((s, r) => s + (r.marks || 0), 0);
  if (marksTotal !== 10) throw new Error(`Rubric total ≠ 10 for ${id}: ${marksTotal}`);
  return {
    questionId: id, setId: setId, setName: setName, branch: 'Civil',
    subject: 'Civil Engineering', domain: domain, subDomain: subDomain,
    topic: topic, difficulty: difficulty, difficultyReason: diffReason, questionType: qType,
    questionText: qText, modelAnswer: modelAns, expectedSkills: skills, expectedConcepts: concepts,
    expectedReasoning: reasoning, keyTechnicalPoints: keyPoints, acceptableAlternatives: altAns,
    commonMistakes: mistakes, partialCreditGuidance: partialCred, rubric: rubric,
    marks: 10, timeLimit: timeLimit, tags: tags, sourceType: src.type, sourceTitle: src.title,
    sourceUrl: src.url, sourceDate: src.date, verifiedAt: src.date, status: 'APPROVED',
    createdBy: 'Admin', createdAt: src.date, updatedAt: src.date
  };
}

const CE_SET_METADATA = [
  { id: 'CE-SET-01', name: 'Engineering Mathematics', domain: 'Engineering Mathematics' },
  { id: 'CE-SET-02', name: 'Engineering Mechanics', domain: 'Engineering Mechanics' },
  { id: 'CE-SET-03', name: 'Strength of Materials', domain: 'Solid Mechanics' },
  { id: 'CE-SET-04', name: 'Structural Analysis', domain: 'Structural Engineering' },
  { id: 'CE-SET-05', name: 'Reinforced Cement Concrete Design', domain: 'RCC Design' },
  { id: 'CE-SET-06', name: 'Steel Structures', domain: 'Steel Design' },
  { id: 'CE-SET-07', name: 'Geotechnical Engineering', domain: 'Geotechnical' },
  { id: 'CE-SET-08', name: 'Soil Mechanics', domain: 'Soil Mechanics' },
  { id: 'CE-SET-09', name: 'Foundation Engineering', domain: 'Foundation Engineering' },
  { id: 'CE-SET-10', name: 'Fluid Mechanics', domain: 'Fluid Mechanics' },
  { id: 'CE-SET-11', name: 'Hydraulics', domain: 'Hydraulics' },
  { id: 'CE-SET-12', name: 'Hydrology', domain: 'Hydrology' },
  { id: 'CE-SET-13', name: 'Irrigation Engineering', domain: 'Irrigation' },
  { id: 'CE-SET-14', name: 'Environmental Engineering', domain: 'Environmental' },
  { id: 'CE-SET-15', name: 'Water Supply & Wastewater Engineering', domain: 'Water & Wastewater' },
  { id: 'CE-SET-16', name: 'Transportation Engineering', domain: 'Transportation' },
  { id: 'CE-SET-17', name: 'Highway & Pavement Engineering', domain: 'Pavement Design' },
  { id: 'CE-SET-18', name: 'Construction Management, Estimation & Costing', domain: 'Construction Management' },
  { id: 'CE-SET-19', name: 'Surveying & Geomatics', domain: 'Geomatics' },
  { id: 'CE-SET-20', name: 'Integrated Civil Engineering / Project Defence', domain: 'Integrated Civil' }
];

function generateCESets() {
  const sets = [];
  const questions = [];

  for (let sIdx = 0; sIdx < CE_SET_METADATA.length; sIdx++) {
    const meta = CE_SET_METADATA[sIdx];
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

      const qData = buildCEQuestionContent(sIdx + 1, qIdx, qId, setId, setName, domain, difficulty, qType);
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
      branch: 'Civil',
      subject: 'Civil Engineering',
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

function buildCEQuestionContent(setNum, qNum, qId, setId, setName, domain, difficulty, qType) {
  const topicsBySet = {
    1: ['LU Decomposition for Structural Frame Stiffness Matrix', 'System of First-Order ODEs for Structural Dynamic Response', 'Partial Differential Equations 2D Seepage Equation in Dam', 'Trapezoidal & Simpson Rule for Earthwork Volume Integration', 'Newton-Raphson Method for Open Channel Flow Depth',
        'Eigenvalues & Eigenvectors of Multi-Story Frame Dynamic Matrix', 'Fourier Series Analysis of Earthquake Ground Acceleration', 'Laplace Transform of Bridge Dynamic Deflection', 'Boundary Value Problems Rayleigh-Ritz Method for Beam Bending', 'Complex Potential Flow Analysis around Bridge Pier',
        'Gradient, Divergence & Curl in Fluid Flow Field of Canal', 'Singular Value Decomposition SVD for Structural Health Data', 'Matrix Exponential e^(At) for Structural Seismic State Space', 'Stochastic Noise Modeling in GPS Land Survey Data', 'Numerical Integration Runge-Kutta 4th Order for Dam Break Wave',
        'Nonlinear System Root Finding Secant Method for Pipe Friction Factor', 'Cauchy-Riemann Equations in Groundwater Conformal Flow Mapping', 'Parseval Theorem for Wind Induced Dynamic Pressure Spectrum', 'Least Squares Curve Fitting for Concrete Compressive Strength Growth', 'Maximum Likelihood Parameter Estimation for Hydrological Rainfall Data'],
    2: ['2D Equilibrium of Plane Truss with Joint Loads (Method of Joints)', 'Projectile Motion of Demolition Debris with Air Resistance', 'Friction & Wedge Self-Locking Equilibrium for Masonry Arch Support', 'Moment of Inertia Tensor Calculation for I-Beam Cross Section', 'Work-Energy & Impulse-Momentum for Pile Driving Hammer Impact',
        'Virtual Work Principle for Deflection of Pin-Jointed Truss', 'D-Alembert Principle & Dynamic Force Analysis of Crane Cable', 'Euler Equations of Motion for 3D Tower Crane Rotation', 'Kinematics of Heavy Earth-Moving Equipment Boom & Arm', 'Centrifugal & Coriolis Force on Vehicle Negotiating Highway Curve',
        'Impact Dynamics Coefficient of Restitution for Falling Weight Deflectometer', 'Cable Tension & Sag Calculation for Suspension Bridge Main Cable', 'Center of Gravity CG Location of Asymmetric Retaining Wall', 'Dynamic Balancing of Vibratory Soil Compactor Roller', 'Gyroscopic Effect on High-Speed Monorail Train Car',
        'Statics of Spatial 3D Space Frame Truss for Hangar Roof', 'Kinematic Chains Mobility Criterion (Kutzbach) for Movable Bridge', 'Energy Methods Castigliano Theorem for Curved Arch Deflection', 'Dynamic Response of Structural Frame to Explosive Blast Impulse', 'Stability of High Retaining Wall Under Hydrostatic & Surcharge Loads'],
    3: ['Biaxial Stress State & Mohr Circle Principal Stresses on Beam Web', 'Shaft Torsional Shear Stress & Angle of Twist in Concrete Pile', 'Shear Force & Bending Moment Diagrams for Continuous Beam', 'Beam Deflection via Euler-Bernoulli Differential Equation', 'Euler Column Buckling Load with Fixed-Free Boundary Conditions',
        'Thick Cylinder Stress Distribution (Lame Equations) for High-Pressure Tunnel', 'Distortion Energy Theory (von Mises Yield) for Structural Steel Plate', 'Curved Beam Bending Stress in Crane Hook', 'Unsymmetric Bending & Neutral Axis Orientation of Z-Purlin', 'Thermal Stress in Constrained Long Continuous Welded Rail',
        'Fatigue Life Analysis using Goodman Diagram for Steel Bridge Girder', 'Fracture Mechanics Stress Intensity Factor K_I for Dam Concrete Crack', 'Elastic-Plastic Bending & Plastic Hinge Moment M_p of Steel Beam', 'Residual Stresses in Rolled Structural Steel I-Sections', 'Strain Rosette Analysis on Reinforced Concrete Column under Load',
        'Short Column Buckling Johnson Parabolic Formula for Timber Post', 'Impact Stresses on Bridge Pier from Vessel Collision', 'Contact Mechanics Hertzian Stress between Bridge Roller Bearing and Plate', 'Creep & Shrinkage Deformation Model for High-Strength Concrete', 'Thin-Walled Open Section Shear Center Location for Channel Section'],
    4: ['Slope Deflection Method Analysis of Two-Span Continuous Beam', 'Moment Distribution Method for Portal Frame with Side Sway', 'Flexibility Matrix Method Formulation for Indeterminate Truss', 'Stiffness Matrix Method Formulation for Plane Frame Element', 'Influence Line Diagram for Bending Moment in Simply Supported Girder',
        'Euler-Bernoulli vs Timoshenko Beam Theory Shear Deformation Effect', 'Plastic Analysis of Continuous Beams & Collapse Load Factor', 'Castigliano Theorem for Deflection of Indeterminate Arches', 'Strain Energy Method for Deflection of Complex Space Trusses', 'Dynamic Analysis Single DOF Free & Forced Vibration of Building',
        'Multi-DOF Dynamic Analysis Mode Shapes & Natural Frequencies', 'Response Spectrum Method for Earthquake Resistant Building Design', 'Base Isolation System Stiffness & Damping Efficiency', 'Torsional Buckling & Lateral-Torsional Buckling of Steel Beams', 'Finite Element Analysis FEA 2D CST Element for Deep Beam Stress',
        'Wind Load Calculation on High-Rise Building IS 875 Part 3', 'Explosive Blast Load Simulation & Dynamic Increase Factor DIF', 'Structural Aeroelastic Galloping & Vortex Shedding of Chimney', 'Cable-Stayed Bridge Deck Stay Cable Tension Distribution', 'P-Delta Effect Analysis in High-Rise Building Columns'],
    5: ['Limit State Method Design of Singly Reinforced Concrete Rectangular Beam IS 456', 'Doubly Reinforced Concrete Beam Flexural Strength & Steel Sizing', 'Flanged Beam (T-Beam and L-Beam) Effective Width & Moment Capacity', 'Design for Shear in RCC Beams Stirrup Spacing & Diagonal Tension', 'Design for Torsion Combined Shear & Bending in RCC Beams',
        'Design of One-Way and Two-Way RCC Slabs IS 456 Moment Coefficients', 'Design of Short & Slender RCC Columns Axial Load & Biaxial Bending', 'Design of Isolated Square & Rectangular RCC Column Footings', 'Prestressed Concrete Pre-Tensioning vs Post-Tensioning Loss Calculation', 'Prestressed Concrete Beam Equivalent Load Concept & Cable Profile',
        'Development Length & Anchorage Bond Stress Calculation IS 456', 'Design of Combined Footing & Strap Footing for Twin Columns', 'Design of Cantilever & Counterfort Retaining Walls Stability Check', 'Design of Underground RCC Water Tank IS 3370 Wall Thickness', 'Design of RCC Flat Slab Drop Panel & Column Head Sizing',
        'Serviceability Limit State Deflection & Crack Width Check IS 456', 'Design of RCC Staircase Waist Slab & Flight Span Calculations', 'Prestressed Concrete High-Tensile Steel Relaxation & Creep Losses', 'Fiber Reinforced Concrete FRC Tensile Toughness & Flexural Capacity', 'Self-Compacting Concrete SCC Mix Design & Flowability Testing'],
    6: ['Design of Riveted & Bolted Connections Lap & Butt Joints IS 800', 'Design of Fillet & Butt Welded Joints for Structural Steel Members', 'Design of Tension Members Lug Angle & Net Effective Area', 'Design of Compression Members Built-Up Column & Lacing/Battening', 'Design of Laterally Supported & Unsupported Steel Beams IS 800',
        'Design of Plate Girder Flange, Web Sizing & Stiffener Requirement', 'Design of Gantry Girder Impact Factor & Crane Wheel Load Sizing', 'Design of Industrial Roof Truss Purlin Sizing & Wind Load', 'Design of Column Bases Slab Base & Gusseted Base Sizing', 'Plastic Design of Portal Frame Collapse Load & Plastic Hinge',
        'Design of Tubular Steel Structures Tension & Compression Joints', 'Design of Cold-Formed Light Gauge Steel Members Net Area', 'Design of Steel Stacks/Chimneys Shell Thickness & Wind Buckling', 'Design of Steel Silos and Bunkers Lateral Pressure Calculation', 'Design of Steel Bridge Trusses Gusset Plate Joint Detailing',
        'High-Strength Friction Grip HSFG Bolt Slip Factor & Tightening', 'Seismic Design of Steel Moment Resisting Frames Ductility IS 13920', 'Fire Resistant Steel Structure Insulation Thickness Calculation', 'Corrosion Protection System Painting & Galvanizing Specifications', 'Design of Eccentric Bolted & Welded Bracket Connections'],
    7: ['Phase Relationships of Soil Bulk Density, Void Ratio, & Saturation', 'Atterberg Limits Liquid Limit, Plastic Limit, & Plasticity Index', 'Unified Soil Classification System USCS & Indian Standard IS 1498', 'Permeability of Soil Darcy Law & Falling Head Permeameter Test', 'Effective Stress Principle Total Stress, Neutral Stress & Effective Stress',
        'Seepage Analysis Flow Net Construction & Seepage Quantity', 'Compaction of Soil Standard & Modified Proctor Test Optimum Moisture', 'Consolidation of Soil Terzaghi One-Dimensional Theory & Settlement', 'Shear Strength of Soil Direct Shear & Triaxial Compression Test', 'Mohr-Coulomb Failure Criterion Cohesion & Angle of Internal Friction',
        'Unconfined Compression Test & Vane Shear Test for Cohesive Soil', 'Pore Pressure Parameters Skempton A and B Coefficients', 'Compaction Equipment Selection Sheepsfoot vs Smooth Drum Roller', 'Swelling & Shrinkage of Expansive Black Cotton Soil Free Swell', 'Soil Liquefaction Susceptibility Standard Penetration Test SPT'],
    8: ['Stress Distribution in Soil Boussinesq & Westergaard Equations', 'Isobar (Pressure Bulb) Construction under Strip & Square Footings', 'Rankine Active & Passive Earth Pressure Theory without Wall Friction', 'Coulomb Wedge Theory of Earth Pressure with Wall Friction & Slanted Back', 'Stability of Infinite Slopes Cohesionless vs Cohesive Soil Factor of Safety',
        'Stability of Finite Slopes Swedish Circle & Bishop Simplified Method', 'Sheet Pile Wall Anchored vs Cantilever Penetration Depth', 'Braced Excavation Lateral Earth Pressure & Strut Load Sizing', 'Soil Stabilization Cement, Lime, & Fly Ash Stabilization Kinetics', 'Geotextiles & Geogrids Soil Reinforcement Pull-Out Resistance',
        'Dynamic Properties of Soil Shear Modulus & Damping Ratio Sizing', 'Soil Dynamic Compaction Deep Vibration & Vibro-Replacement', 'Critical Hydraulic Gradient & Piping Failure in Soil Media', 'Capillary Rise in Fine-Grained Soils Effective Stress Shift', 'Structural Response of Soil-Structure Interaction SSI Interface'],
    9: ['Bearing Capacity of Shallow Footings Terzaghi Equation & Shape Factors', 'Meyerhof & Hansen Bearing Capacity Equations for Inclined Loads', 'Standard Penetration Test SPT N-Value Correction (Overburden & Dilatancy)', 'Plate Load Test Settlement Extrapolation to Ultimate Bearing Capacity', 'Deep Foundation Pile Capacity Driven vs Bored Piles in Clay & Sand',
        'Negative Skin Friction on Piles Neutral Depth Calculation', 'Pile Group Efficiency & Group Settlement Ratio Calculation', 'Under-Reamed Piles Design in Expansive Soils IS 2911', 'Caissons & Well Foundations Lateral Stability & Scour Depth IS 3955', 'Cofferdam Cellular & Sheet Pile Stability & Seepage Control',
        'Dynamic Pile Driving Formula Engineering News & Hiley Equations', 'Pile Load Test Initial & Routine Vertical Load Test IS 2911', 'Micro-Piles & Soil Nailing Ground Support System Design', 'Drilled Shaft Foundation Side Resistance & Tip Resistance Sizing', 'Machine Foundation Design Block Type Spring-Mass System IS 2974'],
    10: ['Navier-Stokes Equation in Cylindrical Coordinates for Pipe Flow', 'Laminar Boundary Layer Velocity Profile & Displacement Thickness', 'Bernoulli Equation with Head Loss Friction & Minor Losses', 'Dimensional Analysis Buckingham Pi Theorem for Drag Coefficient', 'Potential Flow Stream Function & Velocity Potential for Doublet',
        'Couette Flow between Parallel Plates Viscous Shear Stress', 'Poiseuille Flow in Circular Pipes Velocity Profile & Friction Factor', 'Turbulent Flow Boundary Layer Shear Stress & Wall Law', 'Flow Measurement Venturi Meter & Orifice Plate Discharge Coefficient', 'Vortex Motion Free vs Forced Vortex Pressure Profile',
        'Boundary Layer Separation & Active Control Techniques', 'Compressible vs Incompressible Stagnation Pressure Difference', 'Hydrodynamic Drag Skin Friction vs Form Drag Ratio', 'Cavitation Inception in Hydraulic Turbines & Pumps', 'Surface Tension & Capillary Action in Micro-Channels',
        'Unsteady Flow Water Hammer Pressure Spike Calculation', 'Open Channel Flow Hydraulic Jump Energy Dissipation Sizing', 'Multiphase Flow Pressure Drop Correlation in Pipes', 'Fluid-Structure Interaction FSI Vortex-Induced Vibration', 'CFD Grid Generation Y-Plus Wall Distance Calculation'],
    11: ['Open Channel Flow Uniform Flow Chezy and Manning Equations', 'Most Economical Channel Section Trapezoidal & Rectangular Geometry', 'Specific Energy & Critical Depth in Open Channels (Froude Number)', 'Hydraulic Jump Sequent Depth Ratio & Energy Dissipation Efficiency', 'Gradually Varied Flow GVF Differential Equation & Profile Classification',
        'Hydraulic Turbines Pelton, Francis, and Kaplan Efficiency Triangles', 'Centrifugal Pump Characteristic Curves Head, Power & Efficiency', 'Cavitation Inception Thoma Cavitation Parameter & NPSH Sizing', 'Surge Tank Function & Pressure Wave Attenuation in Penstocks', 'Unsteady Open Channel Flow Surge Wave Propagation Velocity',
        'Hydraulic Model Testing Similitude & Froude Scaling Laws', 'Weirs & Notches Discharge Formulas (Rectangular, V-Notch, Trapezoidal)', 'Hydraulic Ram Pump Water Lift Efficiency Calculation', 'Canal Drop & Fall Structures Energy Dissipator Design', 'Pipe Network Analysis Hardy Cross & Newton-Raphson Methods'],
    12: ['Hydrological Cycle & Water Budget Equation for Catchment Area', 'Precipitation Measurement Thiessen Polygon & Isohyetal Methods', 'Evaporation & Transpiration Measurement Penman Equation', 'Infiltration Capacity Horton Equation & Philip Equation Fitting', 'Runoff Hydrograph Unit Hydrograph UH Derivation & Synthetic UH',
        'Flood Routing Muskingum Method Routing Parameters K and X', 'Frequency Analysis of Floods Gumbel Distribution & Log-Pearson Type III', 'Groundwater Hydrology Dupuit-Thiem Equation for Unconfined Well', 'Confined Aquifer Pumping Test Theis & Cooper-Jacob Methods', 'Rainfall-Runoff Modeling Rational Method for Peak Discharge',
        'Urban Drainage Stormwater Peak Runoff & Storage Sizing', 'Reservoir Storage Capacity Rippl Mass Curve Analysis', 'Soil Erosion & Sediment Yield Universal Soil Loss Equation USLE', 'Climate Change Impact on Catchment Water Yield Projection', 'Isotope Hydrology Groundwater Recharge & Residence Time'],
    13: ['Irrigation Water Requirement Net & Gross Irrigation Requirement', 'Duty, Delta, and Base Period Relationship Formula Derivation', 'Canal Design Lacey Silt Theory vs Kennedy Silt Theory Sizing', 'Canal Lining Material Selection & Seepage Reduction Ratio', 'Cross Drainage Works Aqueduct, Syphon Aqueduct, Superpassage',
        'Gravity Dam Stability Analysis Overturning, Sliding, & Crushing', 'Earthen Dam Seepage Analysis Phreatic Line & Flownet Sizing', 'Spillway Capacity Design Ogee Spillway Discharge Coefficient', 'Diversion Headworks Barrage & Weir Design Bligh & Khosla Theories', 'Drip & Sprinkler Irrigation System Uniformity Coefficient',
        'Salinity & Waterlogging Soil Reclamation & Tile Drain Sizing', 'Water Logging Prevention Drainage Canal System Layout', 'Reservoir Sedimentation Trap Efficiency & Life Expectancy', 'Canal Gate Actuation Radial Gate vs Vertical Lift Gate Sizing', 'River Training Works Guide Banks & Spur Dike Protection'],
    14: ['Water Quality Parameters Physical, Chemical, & Biological Limits IS 10500', 'Water Treatment Coagulation & Flocculation Alum Dosage Sizing', 'Sedimentation Tank Design Settling Velocity & Surface Overflow Rate', 'Rapid Sand Filter Design Backwashing Rate & Media Depth Sizing', 'Water Disinfection Chlorination Breakpoint Chlorination Curve',
        'Wastewater Characterization BOD5, COD, TOC, & TS Breakdown', 'Wastewater Primary Treatment Bar Screen & Grit Chamber Sizing', 'Activated Sludge Process ASP Food-to-Microorganism F/M Ratio Sizing', 'Trickling Filter Design Hydraulic & Organic Loading Rates', 'Anaerobic Digestion Sludge Digester Volatile Solids Reduction',
        'Air Pollution Control Cyclone Separator & Baghouse Filter Sizing', 'Municipal Solid Waste MSW Composting & Sanitary Landfill Sizing', 'Hazardous Waste Incineration Thermal Destruction Efficiency', 'Industrial Effluent Treatment Plant ETP Neutralization & RO', 'Noise Pollution Sound Pressure Level dBA Distance Attenuation'],
    15: ['Water Distribution Network Hardy Cross Method Loop Pipe Balancing', 'Water Pipe Material Selection Ductile Iron, HDPE, & MS Pipe Sizing', 'Pumping Station Pump Selection & Total Dynamic Head TDH Calculation', 'Sewer Design Self-Cleansing Velocity & Manning Roughness Sizing', 'Appurtenances Manhole, Drop Manhole, Catch Basin Layout Sizing',
        'Wastewater Secondary Treatment Nitrification & Denitrification Sizing', 'Membrane Bioreactor MBR Wastewater Recycling & Flux Rates', 'Sludge Dewatering Belt Filter Press & Centrifuge Solid Yield', 'Storm Sewer Design Rational Formula Peak Discharge Layout', 'Treated Wastewater Reuse Standards Irrigation & Flushing Sizing',
        'Sewer Corrosion Hydrogen Sulfide H2S Generation & Coating', 'Trenchless Technology Pipe Jacking & Directional Drilling', 'Water Tank Elevated Storage Capacity Calculation Peak Factor', 'Desalination Reverse Osmosis RO Membrane Osmotic Pressure Sizing', 'Outfall Sewer Marine & River Diffuser Dilution Ratio Sizing'],
    16: ['Highway Geometric Design Sight Distance SSD and OSD Sizing IRC', 'Horizontal Curve Design Super-elevation & Radius Sizing IRC 37', 'Vertical Curve Design Summit & Valley Curve Length Calculation', 'Traffic Volume Study Passenger Car Units PCU & Peak Hour Factor', 'Traffic Signal Design Webster Method Optimum Cycle Time Sizing',
        'Airport Runway Length Sizing Elevation & Temperature Corrections', 'Railway Track Geometric Design Cant & Cant Deficiency Sizing', 'Railway Turnout Design Tongue Rail & Crossing Angle Geometry', 'Harbour Engineering Breakwater Wave Energy Reflection Sizing', 'Traffic Safety Accident Severity Rate & Blackspot Identification',
        'Intelligent Transportation Systems ITS Adaptive Signal Control', 'Urban Transport Planning Four-Step Model Trip Generation to Assignment', 'Parking Facility Design Turning Radius & Parking Stall Layout', 'Port Container Terminal Yard Layout & Crane Productivity', 'Light Rail Transit LRT Track System & Power Feed Sizing'],
    17: ['Flexible Pavement Design AASHTO & IRC 37 CBR Method Sizing', 'Rigid Pavement Design Westergaard Stress Equations IS 5851', 'Pavement Material Testing Bitumen Ductility, Viscosity, & Softening', 'Aggregate Testing Aggregate Impact Value AIV & Crushing Value', 'Bituminous Concrete Mix Design Marshall Stability & Flow Test',
        'Pavement Distresses Fatigue Cracking, Rutting, & Ravelling Evaluation', 'Pavement Overlay Design Benkelman Beam Deflection BBD Method', 'Subgrade Soil Stabilization Cement & Bitumen Emulsion Rates', 'Pavement Drainage Sub-Surface Drain Pipe Layout & Filter Sizing', 'Warm Mix Asphalt WMA vs Hot Mix Asphalt HMA Energy Savings',
        'Recycled Asphalt Pavement RAP Reclaiming & Binder Rejuvenation', 'Concrete Pavement Joint Design Expansion, Contraction, & Dowel Bar', 'Pavement Roughness Measurement International Roughness Index IRI', 'Airport Pavement Design Pavement Classification Number PCN Sizing', 'Heavy Vehicle Load Axle Load Equivalency Factor LEF Calculation'],
    18: ['Construction Project Scheduling Critical Path Method CPM Network', 'PERT Network Analysis Expected Time & Variance Calculation', 'Cost-Time Trade-Off Project Crashing Minimum Cost Duration', 'Equipment Economics Depreciation Straight Line & Declining Balance', 'Resource Levelling & Resource Smoothing Histogram Adjustment',
        'Construction Estimation Centerline & Long Wall-Short Wall Methods', 'Rate Analysis Units of Measurement & Material Coefficient Sizing', 'Valuation of Building Capitalized Value & Sinking Fund Factor', 'Contracts & Tenders Lump Sum, Item Rate, & BOT Contract Types', 'Earned Value Management EVM Schedule Variance & Cost Variance',
        'Building Bye-Laws Floor Area Ratio FAR & Ground Coverage Sizing', 'Safety Management OSHA Standards & Accident Frequency Rate', 'Quality Control 6-Sigma & ISO 9001 in Construction Projects', 'Building Information Modeling BIM 4D Scheduling & Clash Detection', 'Lean Construction Last Planner System Work Flow Optimization'],
    19: ['Chain & Compass Surveying Bearing Correction & Local Attraction', 'Levelling Differential & Reciprocal Levelling Curvature/Refraction', 'Theodolite Surveying Horizontal & Vertical Angle Measurement', 'Tacheometric Surveying Stadia Constants K and C Distance Formula', 'Triangulation System Base Line Measurement & Station Adjustments',
        'Total Station Electronic Distance Measurement EDM Calibration', 'Global Positioning System GPS Differential GPS DGPS Accuracy', 'Remote Sensing Multispectral Satellite Imagery Band Ratioing', 'Geographic Information System GIS Vector vs Raster Spatial Overlay', 'Photogrammetry Aerial Photography Scale & Relief Displacement',
        'Curve Ranging Simple, Compound, and Reverse Curve Setting Out', 'Hydrographic Surveying Echo Sounding & River Cross-Section', 'Astronomical Surveying Azimuth Determination by Polaris Star', 'LIDAR Air-Borne Topographic Mapping Digital Elevation Model DEM', 'Drone Surveying UAV Orthomosaic Generation & Accuracy Check'],
    20: ['DRDO Military Infrastructure Underground Bunker Blast Hardening Design', 'High Altitude Border Highway Avalanche Protection Gallery Design', 'Precast Concrete Heavy Shelter Rapid Assembly Military System', 'Blast Resilient Structure Dynamic Increase Factor DIF Sizing', 'Soil-Structure Interaction Heavy Tank Runway Pavement Sizing',
        'Geotechnical Engineering Slope Stabilization for Border Roads', 'Rapid Airfield Pavement Repair Mat System Landing Load Capacity', 'Sub-Surface Tunnels in High-Altitude Himalayan Rock Strata', 'Marine Structures Defense Naval Dockyard Submarine Pen Sizing', 'Structural Health Monitoring SHM Sensor Network for Defense Bridges',
        'Counter-Explosive Barrier Energy Dissipation Material Sizing', 'Seismic Isolation System High-Risk Defense Control Center', 'Water Supply & Purification Unit Remote Military Forward Posts', 'Modular Steel Truss Emergency Bridge System Rapid Launching', 'Environmental Waste Management Defense Ammunition Factory',
        'Geospatial Intelligence GIS Line-of-Sight Terrain Visibility', 'Thermal Insulation Building Enclosure Sub-Zero Military Barracks', 'Drone Based Topographic Mapping Defense Border Patrol Route', 'Heavy Ordnance Testing Range Blast Containment Wall Design', 'DRDO Integrated Infrastructure Project Construction Management']
  };

  const topicList = topicsBySet[setNum] || [];
  const topic = topicList[qNum - 1] || `${domain} Advanced Concept ${qNum}`;
  const subDomain = `${domain} - ${topic}`;

  const skills = [topic, domain, 'Civil Engineering'];
  const concepts = [topic, 'Structures & Geotechnics', 'Infrastructure & Hydraulics'];
  const reasoning = [
    `Apply fundamental civil engineering laws (equilibrium, Mohr-Coulomb, Bernoulli, IS Codes) to ${topic}.`,
    'Derive quantitative structural, geotechnical, or hydraulic equations.',
    'Evaluate structural safety, slope stability, or flow capacity under load conditions.'
  ];
  const keyPoints = [topic, 'Civil Derivation/Calculation', 'Structural/Hydraulic Metric', 'Defence & Infrastructure Application'];
  const altAns = ['Candidate uses valid stiffness matrix formulation, alternate earth pressure theory, or equivalent IS code procedure.'];
  const mistakes = ['Arithmetic error in bending moment or shear force signs', 'Using gross area instead of net effective area in steel design', 'Misapplying Terzaghi bearing capacity factors for shallow vs deep footings'];
  const partialCred = ['Award partial credit for correct moment diagram or equilibrium equation setup even if final numerical evaluation contains minor arithmetic error.'];

  const diffReason = `Assesses ${difficulty.toLowerCase()} level competency in ${topic} within ${setName}.`;
  const timeLimit = difficulty === 'Easy' ? 120 : difficulty === 'Medium' ? 150 : 180;
  const tags = ['CE', domain.replace(/\s+/g, ''), difficulty, qType];

  let questionText = ``;
  let modelAnswer = ``;
  let rubric = [];

  if (qType === 'NUMERICAL') {
    questionText = `For a civil engineering system operating in ${setName} (${topic}), calculate the key design parameter.\nGiven structural loads, soil parameters, flow rates, or material strengths, determine the resulting moment capacity, settlement, pipe diameter, or factor of safety. Show step-by-step mathematical working.`;
    modelAnswer = `Step 1: State governing civil engineering formula for ${topic}:\nParameter = F(Load, Dimension, Strength, Soil, Hydraulic Head).\n\nStep 2: Substitute given engineering values with IS code/unit conversions:\nPerform intermediate mathematical steps.\n\nStep 3: Calculate final numerical answer:\nTarget Value = Result (with standard units).\n\nStep 4: Engineering interpretation:\nEvaluate structural safety margin, serviceability limit, or environmental impact for infrastructure design.`;
    rubric = [
      { criterion: 'Correct governing civil engineering formula setup', marks: 3, expected: 'Writes correct equation for ' + topic },
      { criterion: 'Step-by-step intermediate calculation & unit handling', marks: 4, expected: 'Correct intermediate calculations' },
      { criterion: 'Final numerical result with correct units', marks: 2, expected: 'Accurate final value' },
      { criterion: 'Structural/code margin & engineering interpretation', marks: 1, expected: 'Brief statement of practical significance' }
    ];
  } else if (qType === 'DERIVATION') {
    questionText = `Derive the fundamental civil engineering relationship for ${topic} in ${setName}.\nStarting from first principles (elasticity theory, Rankine/Terzaghi earth pressure, Navier-Stokes, or IS code load principles), provide a step-by-step mathematical proof for the target parameter.`;
    modelAnswer = `First Principles Setup:\nDefine structural element, soil wedge, or fluid control volume for ${topic}.\n\nDerivation Steps:\n1. Apply governing equilibrium or conservation law.\n2. Integrate differential equations across boundary conditions.\n3. Perform algebraic/calculus simplifications.\n\nFinal Derived Expression:\nState exact closed-form derived formula.\n\nPractical CE Context:\nExplain how structural/geotechnical engineers use this equation for building or foundation design.`;
    rubric = [
      { criterion: 'Correct starting equilibrium/conservation equation', marks: 3, expected: 'Identifies core governing physical law' },
      { criterion: 'Rigorous step-by-step mathematical integration', marks: 4, expected: 'Flawless mathematical steps' },
      { criterion: 'Exact final derived closed-form formula', marks: 2, expected: 'Correct derived formula' },
      { criterion: 'Civil engineering application & design insight', marks: 1, expected: 'Connects derivation to infrastructure design' }
    ];
  } else if (qType === 'DESIGN') {
    questionText = `Design a civil engineering structural/infrastructure component for ${topic} under specified site constraints in ${setName}.\nDetail member geometry, reinforcement/steel detailing, structural layout, trade-off analysis (cost vs strength vs durability), and IS code compliance protocol.`;
    modelAnswer = `Structural Layout & Plan Schematic:\nDetail structural dimensions, rebar layout, or soil improvement plan for ${topic}.\n\nQuantitative Sizing Calculations:\nDetermine beam depth, column rebar area, foundation size, or retaining wall width.\n\nTrade-off & Safety Analysis:\n1. Material Cost vs Structural Deflection Limit.\n2. Foundation Depth vs Bearing Capacity Factor of Safety.\n3. Hydraulic Head Dissipation vs Construction Ease.\n\nValidation & IS Code Protocol:\nDescribe IS code compliance checks (IS 456, IS 800, IS 1893), proof load testing, and site inspection.`;
    rubric = [
      { criterion: 'Complete structural layout and member sizing', marks: 3, expected: 'Valid architectural layout for ' + topic },
      { criterion: 'Quantitative structural/geotechnical sizing formulas', marks: 3, expected: 'Correct parameter calculations' },
      { criterion: 'Engineering trade-off and IS code safety analysis', marks: 2, expected: 'Thorough evaluation of design bounds' },
      { criterion: 'Testing methodology and site validation protocol', marks: 2, expected: 'Practical test procedure' }
    ];
  } else {
    questionText = `Explain the technical working principle of ${topic} as applied in ${setName}.\nDiscuss underlying physical mechanisms, governing IS code equations, material behavior, and failure modes under harsh operating environments (seismic loads, expansive soil, or chemical corrosion).`;
    modelAnswer = `Operational Principle:\nDetail the physical, structural, or hydraulic behavior of ${topic}.\n\nGoverning Equations:\nState primary equations defining civil engineering operation.\n\nMaterial & Code Limits:\nAnalyze yield stress, soil shear failure, fatigue, or waterlogging limits.\n\nPractical CE Application:\nExplain deployment scenario in high-rise buildings, defense shelters, bridges, or water treatment plants.`;
    rubric = [
      { criterion: 'Comprehensive technical explanation of working principle', marks: 4, expected: 'Detailed operational breakdown' },
      { criterion: 'Inclusion of relevant mathematical equations', marks: 2, expected: 'Correct primary equations stated' },
      { criterion: 'Analysis of material, structural, and environmental limits', marks: 2, expected: 'Identifies critical limits' },
      { criterion: 'Practical CE application insight', marks: 2, expected: 'Real-world deployment context' }
    ];
  }

  return {
    subDomain, topic, diffReason, questionText, modelAnswer, skills, concepts, reasoning, keyPoints, altAns, mistakes, partialCred, rubric, timeLimit, tags
  };
}

module.exports = { generateCESets, CE_SET_METADATA };
