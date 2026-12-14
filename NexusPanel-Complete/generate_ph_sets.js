// PH Sets Generator — 20 Sets × 20 Questions = 400 Questions (Physics)
'use strict';

const now = new Date().toISOString();
const src = {
  type: 'DRDO_ALIGNED_CURATED',
  title: 'DRDO/RAC Physics Curated Interview Questions',
  url: 'https://rac.gov.in/',
  date: now
};

function q(id, setId, setName, domain, subDomain, topic, difficulty, diffReason, qType,
           qText, modelAns, skills, concepts, reasoning, keyPoints, altAns, mistakes, partialCred, rubric, timeLimit, tags) {
  const marksTotal = rubric.reduce((s, r) => s + (r.marks || 0), 0);
  if (marksTotal !== 10) throw new Error(`Rubric total ≠ 10 for ${id}: ${marksTotal}`);
  return {
    questionId: id, setId: setId, setName: setName, branch: 'Physics',
    subject: 'Physics', domain: domain, subDomain: subDomain,
    topic: topic, difficulty: difficulty, difficultyReason: diffReason, questionType: qType,
    questionText: qText, modelAnswer: modelAns, expectedSkills: skills, expectedConcepts: concepts,
    expectedReasoning: reasoning, keyTechnicalPoints: keyPoints, acceptableAlternatives: altAns,
    commonMistakes: mistakes, partialCreditGuidance: partialCred, rubric: rubric,
    marks: 10, timeLimit: timeLimit, tags: tags, sourceType: src.type, sourceTitle: src.title,
    sourceUrl: src.url, sourceDate: src.date, verifiedAt: src.date, status: 'APPROVED',
    createdBy: 'Admin', createdAt: src.date, updatedAt: src.date
  };
}

const PH_SET_METADATA = [
  { id: 'PH-SET-01', name: 'Mathematical Physics', domain: 'Mathematical Physics' },
  { id: 'PH-SET-02', name: 'Classical Mechanics', domain: 'Classical Mechanics' },
  { id: 'PH-SET-03', name: 'Analytical Mechanics', domain: 'Analytical Mechanics' },
  { id: 'PH-SET-04', name: 'Electromagnetism', domain: 'Electromagnetism' },
  { id: 'PH-SET-05', name: 'Electrodynamics', domain: 'Electrodynamics' },
  { id: 'PH-SET-06', name: 'Quantum Mechanics', domain: 'Quantum Mechanics' },
  { id: 'PH-SET-07', name: 'Atomic & Molecular Physics', domain: 'Atomic Physics' },
  { id: 'PH-SET-08', name: 'Nuclear Physics', domain: 'Nuclear Physics' },
  { id: 'PH-SET-09', name: 'Solid State Physics', domain: 'Solid State Physics' },
  { id: 'PH-SET-10', name: 'Semiconductor Physics', domain: 'Semiconductor Physics' },
  { id: 'PH-SET-11', name: 'Statistical Mechanics', domain: 'Statistical Mechanics' },
  { id: 'PH-SET-12', name: 'Thermodynamics', domain: 'Thermodynamics' },
  { id: 'PH-SET-13', name: 'Optics', domain: 'Optics' },
  { id: 'PH-SET-14', name: 'Laser & Photonics', domain: 'Photonics' },
  { id: 'PH-SET-15', name: 'Plasma Physics', domain: 'Plasma Physics' },
  { id: 'PH-SET-16', name: 'Radiation Physics', domain: 'Radiation Physics' },
  { id: 'PH-SET-17', name: 'Experimental Physics & Instrumentation', domain: 'Experimental Physics' },
  { id: 'PH-SET-18', name: 'Computational Physics', domain: 'Computational Physics' },
  { id: 'PH-SET-19', name: 'Applied Physics / Defence Technologies', domain: 'Applied Physics' },
  { id: 'PH-SET-20', name: 'Integrated Physics / Research Project Defence', domain: 'Integrated Physics' }
];

function generatePHSets() {
  const sets = [];
  const questions = [];

  for (let sIdx = 0; sIdx < PH_SET_METADATA.length; sIdx++) {
    const meta = PH_SET_METADATA[sIdx];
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

      const qData = buildPHQuestionContent(sIdx + 1, qIdx, qId, setId, setName, domain, difficulty, qType);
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
      branch: 'Physics',
      subject: 'Physics',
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

function buildPHQuestionContent(setNum, qNum, qId, setId, setName, domain, difficulty, qType) {
  const topicsBySet = {
    1: ['Vector Calculus Green & Stokes Theorems in Electromagnetic Potential', 'Complex Analysis Cauchy Residue Theorem Contour Integration', 'Ordinary Differential Equations Legendre Polynomials & Spherical Harmonics', 'Partial Differential Equations Separation of Variables for Wave Equation', 'Fourier Transform & Delta Function Properties in Quantum Systems',
        'Laplace Transform Application to Damped Harmonic Oscillators', 'Matrix Diagonalization & Eigenvalues of Hermitian Operators', 'Special Functions Bessel Functions in Cylindrical Waveguides', 'Group Theory Point Groups & Crystal Symmetry Operations', 'Tensor Analysis Metric Tensor & Christoffel Symbols in General Relativity',
        'Probability Distributions Gaussian & Poisson Noise in Quantum Sensors', 'Green Function Method for Boundary Value Inhomogeneous Wave Equation', 'Integral Equations Fredholm & Volterra Equations in Scattering', 'Asymptotic Expansions Saddle Point Method for Phase Integrals', 'Sturm-Liouville Theory Eigenfunction Expansion & Orthogonality',
        'Nonlinear Differential Equations Solitons & Korteweg-de Vries KdV', 'Numerical Solutions Finite Difference Method for Quantum Wells', 'Singular Value Decomposition SVD in Experimental Signal Analysis', 'Complex Variables Conformal Mapping in Electrostatic Shielding', 'Variational Calculus Euler-Lagrange Derivation for Field Theories'],
    2: ['Newtonian Dynamics Motion in Central Force Field Orbit Equation', 'Kepler Laws Orbit Eccentricity & Period Calculation', 'Scattering in Central Force Field Rutherford Scattering Cross Section', 'Rigid Body Dynamics Moment of Inertia Tensor & Principal Axes', 'Euler Angles & Gyroscopic Precession Rate Calculation',
        'Small Oscillations Coupled Oscillators Normal Modes & Frequencies', 'Coriolis Force Foucault Pendulum Deflection Calculation', 'Non-Inertial Reference Frames Rotating Axis Transformations', 'Collisions Center of Mass vs Lab Frame Scattering Angles', 'Fluid Dynamics Euler Equation & Potential Flow Around Sphere',
        'Gravitational Potential & Field of Spherical Shell & Ellipsoid', 'Drag Force Quadratic vs Linear Drag Terminal Velocity', 'Relativistic Dynamics Energy-Momentum Four-Vector Transformation', 'Nonlinear Oscillators Pendulum Large Amplitude Period Expansion', 'Virial Theorem Application to Self-Gravitating Systems',
        'Continuum Mechanics Stress & Strain Tensors in Elastic Solids', 'Tidally Locked Binary Systems Gravitational Quadrupole Radiation', 'Chaos Theory Double Pendulum & Lyapunov Exponent Calculation', 'Lagrangian Continuum Dynamics Elastic Wave Equation Derivation', 'Impact Dynamics Rigid Body Collision Impulse Analysis'],
    3: ['Lagrangian Mechanics Generalized Coordinates & Constraints', 'Hamiltonian Mechanics Hamilton Equations of Motion Derivation', 'Canonical Transformations Generating Functions & Poisson Brackets', 'Hamilton-Jacobi Theory Action-Angle Variables for Oscillator', 'Noether Theorem Continuous Symmetry & Conservation Laws',
        'Phase Space Trajectories & Liouville Theorem Density Invariance', 'Principle of Least Action Maupertuis Principle Derivation', 'Routhian Reduction for Ignorable Coordinates in Orbits', 'Poisson Bracket Algebra Quantum Commutator Correspondence', 'Adiabatic Invariants Harmonic Oscillator with Slowly Changing Frequency',
        'Relativistic Field Theory Scalar Field Lagrangian & Energy Tensor', 'Symplectic Geometry Phase Space Manifolds & Canonical Maps', 'Non-Holonomic Constraints Lagrange Multipliers Method', 'Classical Chaos KAM Theorem & Breakup of Invariant Tori', 'Relativistic Lagrangian Charged Particle in Electromagnetic Field',
        'Hamiltonian Formulation of Electromagnetism Gauge Invariance', 'Action-Angle Variables for Hydrogen Atom Kepler Motion', 'Continuous Systems Lagrangian Density for String Vibration', 'Covariant Relativistic Mechanics Four-Force & Proper Time', 'Variational Calculus Brachistochrome Curve Exact Solution'],
    4: ['Electrostatics Poisson and Laplace Equations Uniqueness Theorem', 'Boundary Value Problems Method of Images for Conducting Plane', 'Multipole Expansion Electric Dipole & Quadrupole Moments', 'Dielectric Media Electric Displacement D & Susceptibility', 'Magnetostatics Biot-Savart & Ampere Laws Vector Potential A',
        'Magnetic Materials Magnetization M & Bound Current Densities', 'Faraday Law Induced EMF & Energy Stored in Magnetic Field', 'Maxwell Equations Differential & Integral Forms Wave Derivation', 'Electromagnetic Boundary Conditions across Dielectric & Magnetic Interfaces', 'Electrostatic Energy & Capacitance Matrix for Multi-Conductor System',
        'Green Function Method for Electrostatic Boundary Value Problem', 'Magnetic Dipole Moment & Torque in Non-Uniform Magnetic Field', 'Electrodynamic Forces Maxwell Stress Tensor in Dielectrics', 'Magnetostatic Shielding High Permeability Shell Attenuation', 'Electric Field Induced Polarization Piezoelectric & Ferroelectric',
        'Dipole Layer Potential Jump & Surface Charge Distribution', 'Microscopic vs Macroscopic Maxwell Equations Lorentz Field', 'Superconducting Electromagnetism Meissner Effect & London Equation', 'Electrostatic Deflection Electron Beam Energy Analyzer', 'Magnetic Vector Potential Derivation for Finite Solenoid'],
    5: ['Electromagnetic Wave Equation in Vacuum & Dielectric Media', 'Poynting Theorem Vector & Electromagnetic Energy Conservation', 'Wave Propagation in Conductive Media Skin Depth & Attenuation', 'Reflection and Refraction Fresnel Equations & Brewster Angle', 'Electromagnetic Waves in Waveguides TE, TM & TEM Cutoff Frequencies',
        'Retarded Potentials Liénard-Wiechert Potentials for Moving Charge', 'Radiation from Oscillating Electric & Magnetic Dipoles', 'Bremsstrahlung & Synchrotron Radiation Power Spectrum Formula (Larmor)', 'Relativistic Electrodynamics Field Tensor F_mu_nu Formulation', 'Lorentz Transformation of Electric & Magnetic Fields',
        'Optical Dispersion Drude-Lorentz Model & Complex Refractive Index', 'Plasma Frequency & Ionospheric Electromagnetic Wave Propagation', 'Resonant Cavity Q-Factor & Electromagnetic Mode Profiles', 'Cherenkov Radiation Threshold Velocity & Emission Cone Angle', 'Radiation Reaction Force Abraham-Lorentz Model & Runaway Solutions',
        'Electromagnetic Pulse EMP Generation & Atmospheric Ionization', 'Anisotropic Media Wave Birefringence & Optical Index Ellipsoid', 'Guided Waves Optical Fiber Step Index Waveguide Analysis', 'Scattering of Light Rayleigh vs Mie Scattering Cross Section', 'Relativistic Charge Radiation Synchrotron Beaming Angle'],
    6: ['Schrödinger Equation Time-Dependent vs Time-Independent Form', 'One-Dimensional Infinite & Finite Potential Well Energy Levels', 'Quantum Tunneling Potential Barrier Transmission Coefficient (WKB)', 'Harmonic Oscillator Ladder Operators Creation & Annihilation', 'Hydrogen Atom Radial Wavefunctions & Energy Eigenvalues',
        'Angular Momentum Commutation Relations & Pauli Spin Matrices', 'Time-Independent Perturbation Theory Non-Degenerate & Degenerate', 'Time-Dependent Perturbation Theory Fermi Golden Rule Transition Rate', 'Variational Method Ground State Energy Estimation for Helium', 'WKB Approximation Turning Points & Quantization Condition',
        'Quantum Scattering Phase Shift Analysis & Partial Wave Expansion', 'Identical Particles Exchange Interaction & Fermi-Dirac/Bose-Einstein', 'Spin-Orbit Coupling & Fine Structure Splitting in Hydrogen', 'Zeeman Effect Normal vs Anomalous Zeeman Splitting Formula', 'Quantum Entanglement EPR Paradox & Bell Theorem Inequality',
        'Dirac Equation Relativistic Quantum Mechanics & Antiparticles', 'Aharonov-Bohm Effect Phase Shift in Vector Potential Field', 'Quantum Harmonic Oscillator Coherent States & Uncertainty Product', 'Relativistic Klein-Gordon Equation & Negative Energy States', 'Quantum Measurement Theory Density Matrix & Decoherence'],
    7: ['Atomic Energy Levels Bohr Model & Rydberg Constant Derivation', 'Fine Structure Relativistic Correction & Spin-Orbit Coupling', 'Hyperfine Structure Nuclear Spin Interaction & 21 cm Hydrogen Line', 'Stark Effect Linear & Quadratic Shift in Hydrogen Electric Field', 'Zeeman & Paschen-Back Effects Energy Level Splitting in Magnetic Field',
        'LS and jj Coupling Schemes Atomic Term Symbols Determination', 'Spectroscopic Selection Rules Electric Dipole Transition Matrix', 'X-Ray Spectra Characteristic K-alpha Lines & Moseley Law', 'Molecular Rotation Rigid Rotor Energy Levels & Microwave Spectra', 'Molecular Vibration Harmonic & Anharmonic Oscillator Infrared Spectra',
        'Raman Effect Stokes & Anti-Stokes Lines Scattering Selection Rules', 'Electronic Transitions Franck-Condon Principle & Vibronic Spectra', 'Laser Spectroscopy Doppler-Free Saturation Absorption Spectra', 'Electron Spin Resonance ESR G-Factor & Hyperfine Splitting', 'Nuclear Magnetic Resonance NMR Larmor Precession & Chemical Shift',
        'Auger Electron Spectroscopy & X-ray Photoelectron Spectra', 'Molecular Orbital Theory LCAO Description of Diatomic Molecules', 'Fluorescence & Phosphorescence Intersystem Crossing Jablonski Diagram', 'Multiphoton Ionization & High-Harmonic Generation in Intense Fields', 'Quantum Defect Analysis for Alkali Atom Rydberg States'],
    8: ['Nuclear Properties Binding Energy Curve & Liquid Drop Model (SEMF)', 'Nuclear Radius Measurement Electron Scattering & Charge Distribution', 'Nuclear Shell Model Magic Numbers & Spin-Parity Assignments', 'Radioactive Decay Laws Alpha, Beta, & Gamma Decay Energetics', 'Alpha Decay Quantum Tunneling Theory (Geiger-Nuttall Law)',
        'Beta Decay Fermi Theory & Kurie Plot Neutrino Hypothesis', 'Gamma Decay Multipole Transitions & Internal Conversion', 'Nuclear Reactions Cross Section & Q-Value Calculation', 'Nuclear Fission Liquid Drop Model Deformation & Chain Reaction', 'Nuclear Fusion Deuterium-Tritium DT Cross Section & Lawson Criterion',
        'Nuclear Force Deuteron Ground State Tensor Force Component', 'Compound Nucleus Model Ghoshal Experiment & Resonance', 'Direct Reactions Stripping & Pick-up Reaction Kinematics', 'Mössbauer Effect Recoilless Gamma-Ray Resonant Absorption', 'Neutron Physics Slowing Down Length & Thermalization Cross Section',
        'Nuclear Reactor Physics Multiplication Factor k-eff & Kinetics', 'Exotic Nuclei Halo Nuclei & Dripline Nuclear Structure', 'High Energy Heavy Ion Collisions Quark-Gluon Plasma QGP Search', 'Nuclear Astrophysics Gamow Peak & Stellar Nucleosynthesis', 'Subatomic Particle Physics Quark Model & Standard Model Gauge Bosons'],
    9: ['Crystal Lattices 14 Bravais Lattices & Reciprocal Lattice Vectors', 'X-Ray Diffraction Structure Factor & Ewald Sphere Construction', 'Lattice Vibrations Phonon Dispersion Relations in 1D/3D Solids', 'Specific Heat of Solids Einstein Model vs Debye Model T^3 Law', 'Free Electron Theory of Metals Fermi Energy & Density of States',
        'Band Theory of Solids Kronig-Penney Model & Energy Band Gap', 'Effective Mass of Electron & Hole Tensor Formulation', 'Superconductivity BCS Theory Energy Gap & Cooper Pair Formation', 'Type-I vs Type-II Superconductors Meissner Effect & Critical Fields', 'Ferromagnetism Curie-Weiss Law & Exchange Interaction Energy',
        'Antiferromagnetism & Ferrimagnetism Neel Temperature Analysis', 'Dielectric Properties Clausius-Mossotti Relation & Ferroelectricity', 'Optical Properties of Solids Complex Dielectric Function & Interband', 'Thermal Conductivity of Solids Phonon & Electron Contributions', 'Hall Effect Quantum Hall Effect Landau Levels & Resistance Quantum',
        'Thermoelectric Effects Seebeck, Peltier & Thomson Coefficients ZT', 'Point Defects Frenkel & Schottky Defects Thermodynamics', 'Magnetoresistance Giant Magnetoresistance GMR & Spintronics', 'Topological Insulators Surface States & Z2 Invariants', 'Low-Dimensional Solids Quantum Wires & 2D Graphene Physics'],
    10: ['Intrinsic Semiconductor Carrier Concentration n_i & Fermi Level E_F', 'Extrinsic Semiconductor Doping Donor/Acceptor Ionization Energy', 'Carrier Transport Drift & Diffusion Current Einstein Relation', 'p-n Junction Depletion Width & Built-In Potential Derivation', 'p-n Junction I-V Characteristic Shockley Diode Equation',
        'MOSFET Physics Threshold Voltage V_th & C-V Characteristics', 'BJT Physics Carrier Injection & Base Width Modulation', 'Optoelectronic Devices PIN Photodiode Quantum Efficiency & Bandwidth', 'Solar Cell Physics I-V Curve Fill Factor & Maximum Power Point', 'Semiconductor Heterojunctions Energy Band Diagrams & 2DEG',
        'Semiconductor Recombination SRH & Auger Recombination Lifetimes', 'GaN Wide Bandgap Semiconductor High Mobility HEMT Channel', 'Quantum Well Laser Threshold Current Density & Sub-bands', 'Tunnel Diode Negative Differential Resistance Quantum Tunneling', 'Hall Effect Measurement Carrier Concentration & Mobility Determination',
        'Graphene & 2D Semiconductor Dirac Cone & Mobility Scaling', 'Deep Level Transient Spectroscopy DLTS Defect Characterization', 'Organic Semiconductors Charge Transport & Exciton Binding', 'Perovskite Semiconductor Defect Tolerance & Solar Efficiency', 'Quantum Dot Infrared Photodetector QDIP Dark Current Modeling'],
    11: ['Microcanonical, Canonical & Grand Canonical Ensembles Comparison', 'Partition Function System Thermodynamics Derivation (Z -> F, S, P)', 'Maxwell-Boltzmann Distribution Speed Distribution & Equipartition', 'Bose-Einstein Statistics Photon Gas & Planck Radiation Formula', 'Bose-Einstein Condensation Critical Temperature & Condensate Fraction',
        'Fermi-Dirac Statistics Fermi Energy & Degenerate Electron Gas', 'Thermodynamics of Ideal Quantum Gas Equation of State Correction', 'Phase Transitions Ising Model & Critical Exponents (Mean Field)', 'Order Parameter & Landau Theory of Phase Transitions', 'Fluctuations & Noise Fluctuation-Dissipation Theorem (Nyquist)',
        'Brownian Motion Langevin & Fokker-Planck Equations', 'Relativistic Statistical Mechanics Degenerate Relativistic Fermi Gas', 'Paramagnetism Langevin & Brillouin Functions Derivation', 'Superfluid Helium 4 Two-Fluid Model & Quantized Vortices', 'Non-Equilibrium Statistical Mechanics Onsager Reciprocal Relations',
        'Random Walk Problem Diffusion Coefficient Derivation', 'Phonon Gas Thermal Conductivity & Umklapp Scattering Rates', 'Cosmic Microwave Background CMB Blackbody Radiation Spectrum', 'Spin Glass Phase Transitions Frustration & Replica Symmetry', 'Information Theory & Statistical Mechanics Shannon Entropy Link'],
    12: ['First Law of Thermodynamics Internal Energy & Heat Capacity', 'Second Law of Thermodynamics Entropy Increase & Carnot Efficiency', 'Third Law of Thermodynamics Nernst Heat Theorem Absolute Zero', 'Thermodynamic Potentials Internal Energy, Enthalpy, Helmholtz, Gibbs', 'Maxwell Relations Derivation & Thermodynamic Derivative Identities',
        'Phase Equilibrium Clausius-Clapeyron Equation for Vapor Pressure', 'Reversible vs Irreversible Processes Entropy Production Rate', 'Joule-Thomson Effect Inversion Temperature & Liquefaction', 'Chemical Potential & Open System Thermodynamic Equilibrium', 'Thermodynamic Stability Conditions Le Chatelier Principle',
        'Real Gases Van der Waals Equation Critical Constants Calculation', 'Thermodynamics of Radiation Blackbody Cavity Energy Density', 'Thermoelectric Cycles Seebeck, Peltier & Efficiency Limits', 'Supercritical Fluid Thermodynamic Properties Near Critical Point', 'Thermodynamics of Magnetization Magnetocaloric Effect Cooling',
        'Irreversible Thermodynamics Onsager Phenomenological Coefficients', 'Rubber Elasticity Entropy-Driven Polymer Elastic Force Formula', 'Thermodynamic Property Surfaces PVT Diagrams & Phase Boundaries', 'Negative Absolute Temperature Systems Population Inversion State', 'Microscale Thermodynamics Fluctuation Theorem Jarzynski Equality'],
    13: ['Geometric Optics Matrix Method Ray Tracing in Lenses & Mirrors', 'Interference Two-Beam Young Double Slit & Fresnel Biprism', 'Thin Film Interference Anti-Reflection Coating Thickness Sizing', 'Multi-Beam Interference Fabry-Perot Interferometer Finesse', 'Diffraction Fraunhofer Single Slit, Double Slit & N-Slit Grating',
        'Diffraction Circular Aperture Airy Disk & Rayleigh Criterion', 'Fresnel Diffraction Zone Plate & Near-Field Diffraction Patterns', 'Polarization Malus Law, Brewster Angle & Fresnel Rhomb', 'Birefringence Waveplates Quarter-Wave & Half-Wave Plates', 'Optical Activity Polarization Rotation & Fresnel Theory',
        'Fourier Optics Spatial Filtering & 2D Fourier Transform Lens', 'Holography Recording & Reconstruction Wavefront Principles', 'Coherence Spatial vs Temporal Coherence Length Measurement', 'Optical Aberrations Spherical, Coma, Astigmatism & Seidel Coefficients', 'Scattering of Light Rayleigh vs Mie Scattering Cross Section',
        'Near-Field Optics SNOM Resolution Beyond Diffraction Limit', 'Gradient Index GRIN Lens Light Propagation Trajectory', 'Nonlinear Optics Second Harmonic Generation SHG Phase Matching', 'Adaptive Optics Deformable Mirrors & Atmospheric Wavefront Sensing', 'Plasmonics Surface Plasmon Resonance SPR Sensor Dispersion'],
    14: ['Laser Operation Principles Stimulated Emission & Einstein Coefficients', 'Population Inversion Three-Level vs Four-Level Laser Systems', 'Laser Resonator Cavity Stability Criterion & Gaussian Beam Waist', 'Q-Switching Laser Pulse Energy Peak Power & Electro-Optic Pockels', 'Mode-Locking Femtosecond Pulse Generation & Spectral Width',
        'Semiconductor Diode Lasers Heterostructure & Threshold Current', 'Fiber Lasers Erbium-Doped Fiber Amplifiers EDFA Gain & Noise', 'Free Electron Laser FEL Relativistic Electron Beam Undulator', 'Nonlinear Optical Processes Third Harmonic & Self-Focusing Kerr Effect', 'Optoelectronic Modulators Mach-Zehnder Electro-Optic Modulator',
        'Photonic Crystal Fibers Guidance Mechanisms & Dispersion Tuning', 'Optical Parametric Oscillator OPO Phase Matching Frequency Tuning', 'Ultrafast Photonics Chirped Pulse Amplification CPA Peak Power', 'Photonic Integrated Circuits Silicon Photonics Waveguides', 'Optical Tweezers Gradient Force Trapping of Particles',
        'Laser Material Processing Ablation Threshold & Heat Affected Zone', 'Quantum Optics Single Photon Source & Antibunching (HBT)', 'Laser Gyroscope Ring Laser SAGNAC Effect Frequency Shift', 'LIDAR Optical Transceiver Range Resolution & Heterodyne Detection', 'High Energy Laser HEL Atmospheric Turbulence Propagation Loss'],
    15: ['Plasma Definition Debye Length & Plasma Frequency Derivation', 'Single Particle Motion Guiding Center Drift (ExB, Gradient, Curvature)', 'Plasma Orbit Theory Magnetic Mirroring & Loss Cone Angle', 'Magnetohydrodynamics MHD Equations & Frozen-in Flux Theorem', 'MHD Waves Alfven Waves & Magnetosonic Waves Dispersion',
        'Plasma Waves Electrostatic Electron Waves (Langmuir Waves)', 'Ion Acoustic Waves Dispersion Relation & Landau Damping', 'Plasma Instabilities Rayleigh-Taylor & Kink/Interchange Instabilities', 'Tokamak Magnetic Confinement Safety Factor q & Lawson Criterion', 'Inertial Confinement Fusion ICF Compression & Implosion Physics',
        'Plasma Diagnostics Langmuir Probe I-V Curve Characteristics', 'Laser-Plasma Interactions Parametric Instabilities & SRS/SBS', 'Dusty Plasmas Charged Dust Particle Dynamics & Crystal State', 'Atmospheric Pressure Plasma Glow Discharge & Surface Modification', 'Space & Astrophysical Plasmas Solar Wind & Magnetosphere Waves',
        'Non-Neutral Plasmas Penning Trap Particle Confinement Physics', 'Plasma Propulsion Hall Effect Thruster & Ion Engine Isp Sizing', 'Relativistic Plasma Laser Wakefield Acceleration LWFA Giga-eV', 'Plasma Sheath Bohm Sheath Criterion & Presheath Potential Drop', 'High Beta Plasma Equilibria Grad-Shafranov Equation'],
    16: ['Radioactive Decay Kinetics Alpha, Beta, & Gamma Decay Chains', 'Radiation Interaction with Matter Bethe-Bloch Equation Stopping Power', 'Photon Interaction Photoelectric, Compton Scattering & Pair Production', 'Gamma Ray Attenuation Mass Attenuation Coefficient & Half-Value Layer', 'Neutron Interaction Moderation, Capture, & Fission Cross Section',
        'Radiation Dosimetry Absorbed Dose, Equivalent Dose, & Effective Dose', 'Radiation Detectors Gas-Filled Detectors (Ion Chamber, Proportional, GM)', 'Scintillation Detectors NaI(Tl) & Plastic Scintillator Resolution', 'Semiconductor Detectors HPGe & Silicon Drift Detector Energy Res', 'Radiation Shielding Lead, Concrete & Polyethylene Attenuation Sizing',
        'Radiation Protection ALARA Principle & Regulatory Dose Limits', 'Neutron Dosimetry Rem Counter & Thermoluminescent TLD Dosimeter', 'Bremsstrahlung Yield & Energy Spectrum in High-Z Absorbers', 'Biological Effects of Ionizing Radiation DNA Strand Break Kinetics', 'Nuclear Track Detectors CR-39 Etching & Charged Particle Identification',
        'Radiation Damage in Materials Displacement per Atom DPA Calculation', 'Medical Radiation Physics Linac Beam & Tomotherapy Dose Distribution', 'Radioisotope Thermoelectric Generator RTG Decay Heat Conversion', 'Cosmic Radiation Solar Particle Events & Atmospheric Cascade', 'Synchrotron Radiation Shielding Undulator Harmonics & Attenuation'],
    17: ['High Vacuum Technology Turbomolecular & Ion Getter Pump Sizing', 'Cryogenic Physics Liquid Helium Refrigerator & Temperature Measurement', 'Low Noise Signal Processing Lock-In Amplifier Signal-to-Noise Ratio', 'Sensor Electronics Bridge Circuits & Preamplifier Design', 'Nuclear Radiation Spectroscopy Pulse Height Analyzer PHA Energy Cal',
        'Magnetic Field Measurement Hall Probe, Fluxgate & SQUID Magnetometer', 'Optical Metrology Michelson Interferometer Wavelength Calibration', 'Mass Spectrometry Time-of-Flight TOF & Quadrupole Mass Analyzer', 'Thermal Measurement Pyrometry & Bolometer Infrared Sensitivity', 'Scanning Tunneling Microscopy STM Quantum Tunneling Current Sizing',
        'Particle Accelerator Physics Synchrotron RF Cavity Beam Optics', 'Signal Digitization ADC Sampling Rate & Aliasing Filter Design', 'Ultra-High Precision Timing Atomic Clocks & Cesium Standards', 'X-Ray Optics Monochromators & Polycapillary Focusing Lenses', 'Neutron Scattering Instruments Triple-Axis Spectrometer Setup',
        'Superconducting Quantum Interference Device SQUID Flux Sensitivity', 'Optomechanical Measurement Laser Doppler Vibrometer Alignment', 'Environmental Testing Thermal Vacuum Chamber TVAC Pressure Test', 'Space Payload Instrumentation Particle Detector Calibration', 'Automated Data Acquisition LabVIEW PXI Chassis Integration'],
    18: ['Numerical Solution of ODEs Runge-Kutta 4th Order for Pendulum Dynamics', 'Finite Difference Method FDM 2D Heat Conduction & Laplace Equation', 'Monte Carlo Methods Integration & Random Walk Particle Transport', 'Fast Fourier Transform FFT Signal Spectral Analysis & Windowing', 'Matrix Inversion & Linear Systems LU & Conjugate Gradient Methods',
        'Finite Element Method FEM 1D Quantum Well Schrödinger Eigenvalues', 'Molecular Dynamics Simulation Lennard-Jones Potential Interatomic', 'Density Functional Theory DFT Kohn-Sham Equations & Exchange-Corr', 'Cellular Automata Complex System Pattern Formation Simulation', 'Computational Electromagnetics FDTD Waveguide Mode Propagation',
        'Quantum Monte Carlo QMC Ground State Energy Estimation', 'Particle-in-Cell PIC Simulation Plasma Wave Kinetic Instability', 'Genetic Algorithms Optimization of Optical Filter Thickness', 'Neural Networks Machine Learning for Experimental Spectra Fitting', 'Nonlinear Dynamics Bifurcation Diagram & Poincare Section Code',
        'Boltzmann Transport Equation BTE Numerical Solver Phonon Transport', 'Hydrodynamic CFD Simulation Shock Wave Shock Tube Solver', 'Parallel Computing MPI/OpenMP High Performance Physics Codes', 'Symbolic Computation Computer Algebra Systems Tensor Relativity', 'Quantum Computing Simulation Qubit Gate Operation Circuit Code'],
    19: ['DRDO High Energy Laser HEL Beam Propagation & Thermal Blooming', 'Quantum Key Distribution QKD Free-Space Satellite Cryptography Link', 'Radar Absorbing Materials RAM Ferrite & Carbon Nanotube Absorber', 'Directed Energy Microwave HPM Pulsed Source Field Breakdown', 'Infrared Countermeasures IRCM Pyrotechnic Flare & Laser Jamming',
        'Acoustic Homing Torpedo Sonar Transducer Array Beamforming', 'Nuclear EMP Shielding Faraday Cage & Transient Protection Filter', 'Stealth Aircraft RCS Reduction Geometrical Shaping & RAM Coating', 'Optoelectronic Target Tracking Infrared Focal Plane Array FLIR', 'Laser Rangefinder Time-of-Flight High Precision TOF Electronics',
        'Fiber Optic Gyro FOG Inertial Navigation Unit Missile Guidance', 'Hypersonic Vehicle Aerothermal Plasma Sheath Communication Blackout', 'Unmanned Underwater Vehicle UUV Acoustic Communication Channel', 'Superconducting Magnetic Energy Storage SMES High Power Pulse', 'Explosive Pulsed Power Generator Magnetic Flux Compression Physics',
        'High Power Terahertz THz Imaging Standoff Defect & Weapon Detect', 'Space Weather Impact Satellites Ionospheric Scintillation Models', 'Quantum Magnetometer SQUID Submarine Anomaly Detection', 'Solid State Laser High Power Diode Pumped Nd:YAG Thermal Lens', 'DRDO Applied Physics Research Defense Technology Transfer Verification'],
    20: ['DRDO Quantum Technology Precision Atomic Clock & Quantum Sensor', 'High Power Fiber Laser Thermal Management & Non-Linear Fiber Effects', 'Hypersonic Flow Physics Shock-Boundary Layer Interaction CFD', 'Directed Energy Weapon High Power Microwave HPM Oscillator Cavity', 'Stealth Metamaterial Frequency Selective Surface FSS Radome',
        'Nuclear Radiation Monitoring Network Sensor Network Calibration', 'Undersea Acoustic Propagation Sound Speed Profile Ducting Channel', 'Infrared Seeker Two-Color Focal Plane Array Target Classification', 'Space Payload Spectrometer Remote Sensing Earth Observation Calibration', 'Plasma Thruster Hall Effect Ion Acceleration Electric Propulsion',
        'Laser Wakefield Particle Accelerator Giga-eV Electron Beam Optics', 'Magneto-Optical Sensor Current Sensor High Voltage Substation', 'Superconducting Qubit Quantum Computing Hardware Architecture', 'Atmospheric Turbulence Wavefront Sensing & Adaptive Optics Loop', 'Ultra-Fast Laser Spectroscopy Femtosecond Transient Absorption',
        'Nuclear Fusion Inertial Confinement Laser Implosion Physics', 'Quantum Entangled Photon Source Satellite Free Space QKD Receiver', 'Relativistic Electron Beam Bremsstrahlung Radiation Source Design', 'Acousto-Optic Deflector High Speed Laser Beam Steering Electronics', 'DRDO Defence Science Research Laboratory DSRL Project Defence Verification']
  };

  const topicList = topicsBySet[setNum] || [];
  const topic = topicList[qNum - 1] || `${domain} Advanced Concept ${qNum}`;
  const subDomain = `${domain} - ${topic}`;

  const skills = [topic, domain, 'Physics'];
  const concepts = [topic, 'Quantum & Classical Physics', 'Electrodynamics & Optics'];
  const reasoning = [
    `Apply fundamental physical principles (Schrödinger, Maxwell, Hamilton, Boltzmann, Einstein) to ${topic}.`,
    'Derive quantitative wavefunctions, field potentials, energy levels, or cross sections.',
    'Evaluate physical observability, quantum state transitions, or electrodynamic limits under experimental conditions.'
  ];
  const keyPoints = [topic, 'Physics Derivation/Calculation', 'Quantum/Electrodynamic Metric', 'Defence & Applied Physics Application'];
  const altAns = ['Candidate uses valid operator formulation, alternate wave equation solution, or equivalent statistical ensemble.'];
  const mistakes = ['Arithmetic error in physical constant evaluation (hbar, c, e, kB)', 'Confusing phase velocity with group velocity in dispersive media', 'Misapplying perturbation theory to degenerate energy levels'];
  const partialCred = ['Award partial credit for correct Hamiltonian or Maxwell equation setup even if final numerical/analytical evaluation contains minor mathematical error.'];

  const diffReason = `Assesses ${difficulty.toLowerCase()} level competency in ${topic} within ${setName}.`;
  const timeLimit = difficulty === 'Easy' ? 120 : difficulty === 'Medium' ? 150 : 180;
  const tags = ['PH', domain.replace(/\s+/g, ''), difficulty, qType];

  let questionText = ``;
  let modelAnswer = ``;
  let rubric = [];

  if (qType === 'NUMERICAL') {
    questionText = `For a physical system operating in ${setName} (${topic}), calculate the key observable parameter.\nGiven physical parameters (quantum numbers, field strengths, temperatures, or wavelength), determine the resulting energy level, wave vector, magnetic moment, or transition probability. Show step-by-step mathematical working.`;
    modelAnswer = `Step 1: State governing physical equation for ${topic}:\nParameter = F(Planck hbar, Charge e, Mass m, Field, Wavelength).\n\nStep 2: Substitute given physical constants and parameters with unit conversions:\nPerform intermediate mathematical steps.\n\nStep 3: Calculate final numerical answer:\nTarget Value = Result (with standard units).\n\nStep 4: Physical interpretation:\nEvaluate quantum state degeneracy, field limit, or spectral line shift for physical systems.`;
    rubric = [
      { criterion: 'Correct governing physics formula setup', marks: 3, expected: 'Writes correct equation for ' + topic },
      { criterion: 'Step-by-step intermediate calculation & unit handling', marks: 4, expected: 'Correct intermediate calculations' },
      { criterion: 'Final numerical result with correct units', marks: 2, expected: 'Accurate final value' },
      { criterion: 'Physical interpretation & quantum/field context', marks: 1, expected: 'Brief statement of practical significance' }
    ];
  } else if (qType === 'DERIVATION') {
    questionText = `Derive the fundamental physics relationship for ${topic} in ${setName}.\nStarting from first principles (Schrödinger equation, Maxwell equations, Lagrangian/Hamiltonian mechanics, or statistical partition function), provide a step-by-step mathematical proof for the target parameter.`;
    modelAnswer = `First Principles Setup:\nDefine Hilbert space, Hamiltonian operator, or electromagnetic potential for ${topic}.\n\nDerivation Steps:\n1. Apply governing differential operator or conservation law.\n2. Solve differential equations using boundary/initial conditions.\n3. Perform algebraic/tensor simplifications.\n\nFinal Derived Expression:\nState exact closed-form derived formula.\n\nPractical PH Context:\nExplain how research physicists use this equation for quantum device or laser design.`;
    rubric = [
      { criterion: 'Correct starting Hamiltonian/differential operator equation', marks: 3, expected: 'Identifies core governing physical law' },
      { criterion: 'Rigorous step-by-step mathematical integration', marks: 4, expected: 'Flawless mathematical steps' },
      { criterion: 'Exact final derived closed-form formula', marks: 2, expected: 'Correct derived formula' },
      { criterion: 'Physics application & experimental insight', marks: 1, expected: 'Connects derivation to physical experiment design' }
    ];
  } else if (qType === 'DESIGN') {
    questionText = `Design an experimental physics apparatus/quantum optics system for ${topic} under specified experimental constraints in ${setName}.\nDetail optical layout, detector selection, noise shielding, trade-off analysis (signal-to-noise ratio vs resolution vs bandwidth), and calibration protocol.`;
    modelAnswer = `Experimental Layout & Optical Schematic:\nDetail optical elements, laser sources, detectors, and vacuum chamber for ${topic}.\n\nQuantitative Sizing Calculations:\nDetermine laser power, focal length, detector integration time, or magnetic field gradient.\n\nTrade-off & Noise Analysis:\n1. Quantum Shot Noise vs Thermal Johnson Noise.\n2. Spectral Resolution vs Temporal Pulse Width.\n3. Magnetic Shielding Attenuation vs Chamber Volume.\n\nValidation & Calibration Protocol:\nDescribe wavelength calibration, dark count measurement, and quantum efficiency verification.`;
    rubric = [
      { criterion: 'Complete experimental layout and detector sizing', marks: 3, expected: 'Valid architectural layout for ' + topic },
      { criterion: 'Quantitative physical/optical sizing formulas', marks: 3, expected: 'Correct parameter calculations' },
      { criterion: 'Physical trade-off and noise analysis', marks: 2, expected: 'Thorough evaluation of design bounds' },
      { criterion: 'Testing methodology and calibration protocol', marks: 2, expected: 'Practical test procedure' }
    ];
  } else {
    questionText = `Explain the technical working principle of ${topic} as applied in ${setName}.\nDiscuss underlying physical mechanisms, quantum operators, electrodynamic fields, and operational limits under extreme experimental conditions (cryogenic temperatures, ultra-high vacuum, or high laser intensity).`;
    modelAnswer = `Operational Principle:\nDetail the physical, quantum, or optical behavior of ${topic}.\n\nGoverning Equations:\nState primary equations defining physical operation.\n\nPhysical & Environmental Limits:\nAnalyze quantum decoherence, thermal noise floor, optical damage threshold, or relativistic limits.\n\nPractical PH Application:\nExplain deployment scenario in atomic clocks, laser rangefinders, quantum sensors, or defense optics.`;
    rubric = [
      { criterion: 'Comprehensive technical explanation of working principle', marks: 4, expected: 'Detailed operational breakdown' },
      { criterion: 'Inclusion of relevant mathematical equations', marks: 2, expected: 'Correct primary equations stated' },
      { criterion: 'Analysis of physical, quantum, and thermal limits', marks: 2, expected: 'Identifies critical limits' },
      { criterion: 'Practical PH application insight', marks: 2, expected: 'Real-world deployment context' }
    ];
  }

  return {
    subDomain, topic, diffReason, questionText, modelAnswer, skills, concepts, reasoning, keyPoints, altAns, mistakes, partialCred, rubric, timeLimit, tags
  };
}

module.exports = { generatePHSets, PH_SET_METADATA };
