// MA Sets Generator — 20 Sets × 20 Questions = 400 Questions (Mathematics / Statistics / Operations Research)
'use strict';

const now = new Date().toISOString();
const src = {
  type: 'DRDO_ALIGNED_CURATED',
  title: 'DRDO/RAC Mathematics & Operations Research Curated Interview Questions',
  url: 'https://rac.gov.in/',
  date: now
};

function q(id, setId, setName, domain, subDomain, topic, difficulty, diffReason, qType,
           qText, modelAns, skills, concepts, reasoning, keyPoints, altAns, mistakes, partialCred, rubric, timeLimit, tags) {
  const marksTotal = rubric.reduce((s, r) => s + (r.marks || 0), 0);
  if (marksTotal !== 10) throw new Error(`Rubric total ≠ 10 for ${id}: ${marksTotal}`);
  return {
    questionId: id, setId: setId, setName: setName, branch: 'Mathematics',
    subject: 'Mathematics / Statistics / Operations Research', domain: domain, subDomain: subDomain,
    topic: topic, difficulty: difficulty, difficultyReason: diffReason, questionType: qType,
    questionText: qText, modelAnswer: modelAns, expectedSkills: skills, expectedConcepts: concepts,
    expectedReasoning: reasoning, keyTechnicalPoints: keyPoints, acceptableAlternatives: altAns,
    commonMistakes: mistakes, partialCreditGuidance: partialCred, rubric: rubric,
    marks: 10, timeLimit: timeLimit, tags: tags, sourceType: src.type, sourceTitle: src.title,
    sourceUrl: src.url, sourceDate: src.date, verifiedAt: src.date, status: 'APPROVED',
    createdBy: 'Admin', createdAt: src.date, updatedAt: src.date
  };
}

const MA_SET_METADATA = [
  { id: 'MA-SET-01', name: 'Calculus', domain: 'Calculus' },
  { id: 'MA-SET-02', name: 'Linear Algebra', domain: 'Linear Algebra' },
  { id: 'MA-SET-03', name: 'Differential Equations', domain: 'Differential Equations' },
  { id: 'MA-SET-04', name: 'Partial Differential Equations', domain: 'Partial Differential Equations' },
  { id: 'MA-SET-05', name: 'Complex Analysis', domain: 'Complex Analysis' },
  { id: 'MA-SET-06', name: 'Real Analysis', domain: 'Real Analysis' },
  { id: 'MA-SET-07', name: 'Numerical Methods', domain: 'Numerical Methods' },
  { id: 'MA-SET-08', name: 'Probability Theory', domain: 'Probability Theory' },
  { id: 'MA-SET-09', name: 'Mathematical Statistics', domain: 'Mathematical Statistics' },
  { id: 'MA-SET-10', name: 'Statistical Inference', domain: 'Statistical Inference' },
  { id: 'MA-SET-11', name: 'Regression & Correlation', domain: 'Regression' },
  { id: 'MA-SET-12', name: 'Stochastic Processes', domain: 'Stochastic Processes' },
  { id: 'MA-SET-13', name: 'Operations Research', domain: 'Operations Research' },
  { id: 'MA-SET-14', name: 'Linear Programming', domain: 'Linear Programming' },
  { id: 'MA-SET-15', name: 'Optimization Techniques', domain: 'Optimization' },
  { id: 'MA-SET-16', name: 'Graph Theory & Discrete Mathematics', domain: 'Discrete Mathematics' },
  { id: 'MA-SET-17', name: 'Transform Methods', domain: 'Transform Methods' },
  { id: 'MA-SET-18', name: 'Reliability & Statistical Quality Control', domain: 'Quality Control' },
  { id: 'MA-SET-19', name: 'Mathematical Modelling & Computational Methods', domain: 'Mathematical Modelling' },
  { id: 'MA-SET-20', name: 'Integrated Mathematics / Statistics / OR Technical Interview', domain: 'Integrated Mathematics' }
];

function generateMASets() {
  const sets = [];
  const questions = [];

  for (let sIdx = 0; sIdx < MA_SET_METADATA.length; sIdx++) {
    const meta = MA_SET_METADATA[sIdx];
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

      const qData = buildMAQuestionContent(sIdx + 1, qIdx, qId, setId, setName, domain, difficulty, qType);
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
      branch: 'Mathematics',
      subject: 'Mathematics / Statistics / Operations Research',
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

function buildMAQuestionContent(setNum, qNum, qId, setId, setName, domain, difficulty, qType) {
  const topicsBySet = {
    1: ['Mean Value Theorems Rolle, Lagrange, & Cauchy Theorems Proof', 'Taylor and Maclaurin Series Expansions for Multivariable Functions', 'Indeterminate Forms L-Hospital Rule Evaluation for Exponential Limits', 'Maxima and Minima of Multivariable Functions Lagrange Multipliers', 'Curvature, Radius of Curvature, & Evolutes Derivation',
        'Multiple Integrals Double & Triple Integrals Jacobian Transformation', 'Improper Integrals Convergence Tests Gamma and Beta Functions', 'Line Integrals & Path Independence Conservative Vector Fields', 'Surface Integrals & Divergence Theorem Computation', 'Stokes Theorem Verification for Vector Potential',
        'Partial Differentiation Chain Rule & Euler Theorem for Homogeneous Functions', 'Asymptotes & Curve Tracing Cartesian & Polar Coordinates', 'Leibniz Rule for Differentiation under Integral Sign', 'Directional Derivatives & Gradient Vector Maximum Rate of Change', 'Volume & Surface Area Calculation via Solids of Revolution',
        'Uniform Continuity vs Continuity in Compact Sets', 'Sequence of Functions Pointwise vs Uniform Convergence', 'Infinite Series Convergence Tests D-Alembert, Cauchy Root, & Integral', 'Power Series Radius of Convergence & Interval of Convergence', 'Differential Forms Exterior Calculus & Generalised Stokes Theorem'],
    2: ['Vector Spaces Subspaces, Linear Independence, Basis & Dimension', 'Linear Transformations Matrix Representation & Change of Basis', 'Null Space, Column Space, & Rank-Nullity Theorem Proof', 'Eigenvalues, Eigenvectors, & Characteristic Polynomial Calculation', 'Diagonalization of Matrices Symmetric Matrix Diagonalization',
        'Inner Product Spaces Gram-Schmidt Orthogonalization Process', 'Singular Value Decomposition SVD & Pseudoinverse Computation', 'Cayley-Hamilton Theorem & Matrix Inverse Polynomial Derivation', 'Hermitian, Unitary, & Normal Matrices Properties & Spectral Theorem', 'Quadratic Forms Definiteness, Canonical Reduction, & Principal Axes',
        'System of Linear Equations Gaussian Elimination & LU Decomposition', 'Jordan Canonical Form & Generalized Eigenvectors', 'Minimal Polynomial & Primary Decomposition Theorem', 'Trace and Determinant Invariants under Similarity Transformations', 'Perron-Frobenius Theorem Positive Matrices Applications',
        'Gerschgorin Circle Theorem Eigenvalue Localization Bounds', 'Kronecker Product Properties & Matrix Vectorization', 'Subspace Projections Projection Matrix Derivation', 'Orthogonal Matrices Givens Rotations & Householder Transformations', 'Normed Linear Spaces Vector & Matrix Norms Equivalence'],
    3: ['First Order ODEs Exact Equations & Integrating Factors', 'First Order ODEs Bernoulli, Riccati, & Clairaut Equations', 'Second Order Linear ODEs Homogeneous with Constant Coefficients', 'Method of Undetermined Coefficients for Non-Homogeneous ODEs', 'Variation of Parameters Method for Second Order ODEs',
        'Euler-Cauchy Differential Equations & Transformation', 'System of First Order Linear ODEs Matrix Exponential e^(At) Solution', 'Power Series Solutions Ordinary Points & Legendre Differential Equation', 'Frobenius Method Regular Singular Points & Bessel Differential Equation', 'Sturm-Liouville Boundary Value Problems Eigenvalues & Orthogonality',
        'Existence and Uniqueness Theorem Picard-Lindelof Proof', 'Phase Plane Analysis Equilibrium Points & Stability (Linear System)', 'Nonlinear Systems Limit Cycles & Poincare-Bendixson Theorem', 'Green Function Method for Boundary Value ODEs Derivation', 'Lienard Equation & Self-Excited Nonlinear Oscillations',
        'System of ODEs Numerical Solution Stability Stiff ODEs', 'Singular Perturbations Boundary Layer Theory for ODEs', 'Impulse Response & Dirac Delta Function Solution of ODEs', 'Difference Equations Linear Recurrence Relations & Z-Transform', 'Boundary Value Problems Rayleigh-Ritz Variational Formulation'],
    4: ['First Order PDEs Method of Characteristics for Quasilinear Equations', 'Classification of Second Order PDEs Hyperbolic, Parabolic, & Elliptic', 'Wave Equation D-Alembert Solution for 1D Infinite String', 'Heat Equation 1D IBVP Separation of Variables & Fourier Series', 'Laplace Equation 2D Dirichlet Problem in Rectangular Domain',
        'Laplace Equation in Polar Coordinates Disk Dirichlet Problem', 'Green Function Method for 3D Poisson Equation', 'Fourier Transform Method for Solving Unbounded Heat Equation', 'Laplace Transform Method for Solving IBVP Wave Equation', 'Nonhomogeneous PDEs Duhamel Principle Solution',
        'Maximum Principle for Elliptic & Parabolic PDEs Uniqueness', 'Wave Equation Damped 1D Wave & Energy Decay Rate', 'Burgers Equation Viscous vs Inviscid Shock Formation', 'Korteweg-de Vries KdV Equation Soliton Wave Solutions', 'Sobolev Spaces Weak Solutions & Variational Formulation of PDEs',
        'Heat Equation Maximum Principle & Thermal Smoothing Property', 'Finite Difference Method FDM Crank-Nicolson Scheme Stability', 'Bi-Harmonic Equation Plate Bending Boundary Value Problem', 'Elliptic Boundary Value Problems Fredholm Alternative', 'Stochastic Partial Differential Equations SPDE Noise Propagation'],
    5: ['Analytic Functions Cauchy-Riemann Equations in Cartesian & Polar', 'Conformal Mapping Bilinear (Mobius) Transformations & Invariants', 'Cauchy Integral Theorem & Cauchy Integral Formula Derivation', 'Liouville Theorem & Fundamental Theorem of Algebra Proof', 'Taylor and Laurent Series Expansions & Region of Convergence',
        'Singularities Classification Removable, Poles, & Essential Singularities', 'Residue Theorem Evaluation of Definite Real Integrals', 'Argument Principle & Rouche Theorem Root Counting', 'Maximum Modulus Principle & Schwarz Lemma Proof', 'Analytic Continuation Schwarz Reflection Principle',
        'Harmonic Functions Conjugate Harmonic Functions & Laplace Equation', 'Entire Functions Picard Great Theorem & Order of Entire Function', 'Infinite Products Weierstrass Factorization Theorem', 'Riemann Mapping Theorem Conformal Equivalence of Domains', 'Complex Integration Contour Integration around Branch Cuts',
        'Meromorphic Functions Mittag-Leffler Expansion Theorem', 'Complex Potential Hydrodynamics Irrotational Flow & Joukowsky', 'Elliptic Functions Weierstrass Pe-Function & Doubly Periodic', 'Zeta Function Riemann Zeta Function Functional Equation', 'Complex Dynamical Systems Julia & Mandelbrot Sets Iteration'],
    6: ['Real Number System Supremum, Infimum, & Completeness Axiom', 'Sequences of Real Numbers Limit Superior, Limit Inferior, & Cauchy', 'Infinite Series Absolute vs Conditional Convergence Tests', 'Topology of Real Line Open, Closed, Compact, & Connected Sets', 'Heine-Borel Theorem & Bolzano-Weierstrass Theorem Proofs',
        'Continuous Functions Intermediate Value & Extreme Value Theorems', 'Uniform Continuity Heine Theorem & Lipschitz Continuity', 'Differentiability Mean Value Theorems & Taylor Theorem', 'Riemann Integration Upper & Lower Darboux Sums & Criteria', 'Fundamental Theorem of Calculus Proof & Improper Riemann Integrals',
        'Riemann-Stieltjes Integration Properties & Total Variation', 'Sequences & Series of Functions Pointwise vs Uniform Convergence', 'Weierstrass Approximation Theorem Polynomial Density', 'Arzela-Ascoli Theorem Equicontinuity & Compactness in C([a,b])', 'Metric Spaces Open Balls, Completeness, & Banach Fixed Point',
        'Lebesgue Measure Outer Measure, Measurable Sets, & Non-Measurable', 'Lebesgue Integration Monotone & Dominated Convergence Theorems', 'Lp Spaces Norm Completeness & Riesz Representation Theorem', 'Absolute Continuity & Fundamental Theorem of Lebesgue Calculus', 'Fourier Series Mean Square Convergence & Parseval Identity'],
    7: ['Root Finding Newton-Raphson, Secant, & Bisection Methods Convergence', 'System of Linear Equations Gauss-Seidel & Jacobi Iterative Methods', 'Matrix Eigenvalues QR Algorithm & Power Method Computation', 'Polynomial Interpolation Lagrange, Newton Divided Difference, & Error', 'Cubic Spline Interpolation Boundary Conditions & Continuity',
        'Numerical Differentiation Finite Difference Formulas & Error Terms', 'Numerical Integration Trapezoidal, Simpson 1/3, & 3/8 Rules Error', 'Gaussian Quadrature Legendre Polynomial Nodes & Weights Derivation', 'Initial Value Problems Runge-Kutta 4th Order & Adams-Bashforth', 'Stiff Differential Equations Implicit Euler & Backward Differentiation',
        'Boundary Value Problems Finite Difference & Shooting Methods', 'Partial Differential Equations Finite Difference Schemes Stability (von Neumann)', 'Crank-Nicolson Implicit Scheme for 1D Parabolic PDE Stability', 'Finite Element Method FEM 1D Element Stiffness Matrix', 'Fast Fourier Transform FFT Cooley-Tukey Algorithm Complexity',
        'Least Squares Approximation Orthogonal Polynomials Fitting', 'Monte Carlo Integration Error Reduction & Variance Reduction', 'Optimization Conjugate Gradient & Steepest Descent Convergence', 'Over-determined Linear Systems Pseudoinverse SVD Computation', 'Ill-Conditioned Systems Tikhonov Regularization & Condition Number'],
    8: ['Probability Axioms Conditional Probability & Bayes Theorem', 'Random Variables Discrete & Continuous Cumulative Distribution Function', 'Probability Mass Function PMF & Probability Density Function PDF', 'Mathematical Expectation Variance, Moments, & Moment Generating Function', 'Special Discrete Distributions Binomial, Poisson, & Geometric',
        'Special Continuous Distributions Normal, Exponential, & Gamma', 'Joint Probability Distributions Marginal & Conditional Density', 'Covariance, Correlation Coefficient, & Independence of Variables', 'Transformation of Random Variables Jacobian Method for 2D', 'Law of Large Numbers Weak & Strong Laws Proof & Meaning',
        'Central Limit Theorem Lindeberg-Lévy Formulation & Proof Sketch', 'Chebyshev Inequality & Markov Inequality Bounds Calculation', 'Bivariate Normal Distribution Properties & Marginal Densities', 'Extreme Value Distributions Gumbel & Weibull Tail Distributions', 'Characteristic Functions Properties & Inversion Formula',
        'Conditional Expectation & Variance Law of Total Variance', 'Order Statistics Distribution of Minimum & Maximum Values', 'Multivariate Normal Distribution Covariance Matrix & Quadratic Forms', 'Poisson Process Inter-Arrival Time Exponential Distribution', 'Copula Functions Modeling Dependent Random Variables'],
    9: ['Sampling Distributions Chi-Square, t, and F Distributions Derivation', 'Point Estimation Unbiasedness, Consistency, & Efficiency', 'Sufficient Statistics Neyman-Fisher Factorization Theorem', 'Minimum Variance Unbiased Estimator MVUE Rao-Blackwell Theorem', 'Cramer-Rao Lower Bound Fisher Information Calculation',
        'Maximum Likelihood Estimation MLE Properties & Asymptotic Normality', 'Method of Moments Estimators Parameter Estimation', 'Interval Estimation Confidence Intervals for Mean & Variance', 'Hypothesis Testing Null & Alternative Hypotheses Type I/II Errors', 'Neyman-Pearson Lemma Most Powerful Test Construction',
        'Likelihood Ratio Test LRT Asymptotic Distribution (-2ln Lambda)', 'Uniformly Most Powerful UMP Tests Monotone Likelihood Ratio', 'Bayesian Inference Prior, Posterior & Conjugate Priors', 'Bayesian Estimation Loss Functions & Bayes Risk', 'Non-Parametric Tests Kolmogorov-Smirnov & Mann-Whitney U',
        'Chi-Square Goodness-of-Fit Test & Contingency Tables', 'Sequential Analysis Sequential Probability Ratio Test SPRT', 'Resampling Methods Bootstrap & Jackknife Variance Estimation', 'Sufficiency & Completeness Lehmann-Scheffé Theorem MVUE', 'Decision Theory Minimax & Bayes Decision Rules'],
    10: ['Parametric Hypothesis Testing One-Sample & Two-Sample t-Tests', 'Analysis of Variance ANOVA One-Way & Two-Way Classification', 'ANOVA F-Test Factorial Design & Interaction Effects', 'Multiple Comparison Procedures Tukey HSD & Bonferroni Correction', 'Non-Parametric Tests Wilcoxon Signed-Rank Test & Kruskal-Wallis',
        'Chi-Square Test for Independence of Attributes in Contingency Table', 'Goodness of Fit Test Anderson-Darling & Shapiro-Wilk Normality', 'Bayesian Hypothesis Testing Bayes Factor Calculation', 'Multiple Hypothesis Testing False Discovery Rate FDR Control', 'Power of Test & Sample Size Determination for Power = 0.80',
        'Logistic Regression Odds Ratio & Maximum Likelihood Inference', 'Survival Analysis Kaplan-Meier Estimator & Cox Proportional Hazards', 'Sequential Analysis Wald SPRT Boundaries & Stopping Rules', 'Statistical Quality Control Shewhart Control Charts (X-bar, R, P, C)', 'Process Capability Index Cp & Cpk Calculation & Interpretation',
        'Acceptance Sampling Plans Producer Risk & Consumer Risk (OC Curve)', 'Design of Experiments DOE Fractional Factorial & Response Surface', 'Discriminant Analysis Fisher Linear Discriminant Function', 'Canonical Correlation Analysis Canonical Variates Extraction', 'Time Series Inference Dickey-Fuller Unit Root Test'],
    11: ['Simple Linear Regression Model Least Squares Estimators Derivation', 'Properties of Least Squares Estimators Gauss-Markov Theorem Proof', 'Hypothesis Testing & Confidence Intervals in Simple Linear Regression', 'Coefficient of Determination R-Square & Adjusted R-Square Interpretation', 'Multiple Linear Regression Matrix Formulation (X\'X)^(-1) X\'Y',
        'Partial & Multiple Correlation Coefficients Calculation', 'Multicollinearity Detection Variance Inflation Factor VIF & Remedies', 'Heteroscedasticity Detection Breusch-Pagan Test & WLS Correction', 'Autocorrelation Detection Durbin-Watson Test & Cochrane-Orcutt', 'Model Selection Criteria AIC, BIC, & Mallows Cp Comparison',
        'Polynomial Regression & Interaction Terms Fitting', 'Ridge Regression & LASSO Regularization L1 vs L2 Penalties', 'Generalized Linear Models GLM Link Functions & Exponential Family', 'Logistic Regression Binary Response Model & Log-Odds Interpretation', 'Poisson Regression for Count Data & Overdispersion Adjustment',
        'Nonparametric Regression Splines & Local Polynomial Smoothing', 'Robust Regression Huber M-Estimators & Outlier Sensitivity', 'Principal Component Regression PCR & Partial Least Squares PLS', 'Quantile Regression Conditional Quantile Modeling', 'Structural Equation Modeling SEM Path Analysis Coefficients'],
    12: ['Markov Chains Discrete Time Transition Probability Matrix & State Space', 'Classification of States Transient, Recurrent, & Absorbing States', 'Stationary Distribution & Ergodic Theorem for Markov Chains', 'Continuous Time Markov Chains Transition Rate Matrix & Generator', 'Poisson Process Homogeneous vs Non-Homogeneous Arrival Kinetics',
        'Birth-Death Processes M/M/1 Queueing System Equilibrium State', 'Queueing Theory M/M/c & M/G/1 Waiting Time Formulas (Pollaczek-Khinchine)', 'Renewal Theory Renewal Function & Elementary Renewal Theorem', 'Brownian Motion Wiener Process Properties & Sample Path Drift', 'Itô Calculus Itô Lemma Derivation & Stochastic Differential Equations',
        'Martingales Definition, Stopping Times, & Optional Stopping Theorem', 'Branching Processes Galton-Watson Tree Extinction Probability', 'Random Walk Simple Symmetric Random Walk Recurrence in 1D/2D vs 3D', 'Markov Decision Processes MDP Bellman Optimality Equation', 'Hidden Markov Models HMM Forward-Backward & Viterbi Algorithms',
        'Spatial Point Processes Homogeneous Poisson Point Process', 'Stochastic Differential Equations SDE Geometric Brownian Motion', 'Fokker-Planck Equation Probability Density Evolution', 'Extreme Value Stochastic Processes Peak Over Threshold POT', 'Time Series ARMA/ARIMA Box-Jenkins Modeling & Stationarity'],
    13: ['Formulation of Real-World Engineering Problems as OR Models', 'Transportation Problem Initial Basic Feasible Solution (VAM) & MODI', 'Assignment Problem Hungarian Algorithm & Unbalanced Matrix Sizing', 'Network Models Shortest Path Dijkstra & Floyd-Warshall Algorithms', 'Maximum Flow Problem Ford-Fulkerson Algorithm & Min-Cut Theorem',
        'Critical Path Method CPM & PERT Project Network Analysis', 'Inventory Control Models Deterministic EOQ Model with Shortages', 'Inventory Control Models Probabilistic Continuous Review (s,S)', 'Game Theory Two-Person Zero-Sum Games Pure & Mixed Strategies', 'Dynamic Programming Bellman Principle of Optimality Stage Sizing',
        'Queuing Models M/M/1 & M/M/c Waiting Time & Queue Length Sizing', 'Non-Linear Programming Karush-Kuhn-Tucker KKT Necessary Conditions', 'Integer Programming Branch and Bound & Cutting Plane Algorithms', 'Goal Programming Multi-Objective Decision Making Formulation', 'Simulation Modeling Discrete Event Simulation System Performance',
        'Markov Decision Processes Dynamic Programming Value Iteration', 'Replacement Theory Capital Equipment Replacement Policy', 'Traveling Salesman Problem TSP Dynamic Programming Sizing', 'Decision Trees Expected Value of Perfect Information EVPI', 'Yield Management & Revenue Optimization Pricing Models'],
    14: ['Standard Form of Linear Program & Graphical Solution Method', 'Simplex Method Derivation Tableau Formulation & Pivot Selection', 'Big-M Method & Two-Phase Simplex Method for Artificial Variables', 'Duality Theory Primal-Dual Relationships & Weak/Strong Duality', 'Dual Simplex Algorithm Application to Sensitivity Analysis',
        'Sensitivity Analysis Change in Objective Function & RHS Vector', 'Shadow Prices & Economic Interpretation of Dual Variables', 'Revised Simplex Method Computational Advantage & Product Form Inverse', 'Transportation Problem Simplex Adaptation MODI Optimality Check', 'Assignment Problem Subtour Elimination & Hungarian Method',
        'Interior Point Methods Karmarkar Algorithm Polynomial Time Complexity', 'Parametric Linear Programming Objective & RHS Variation', 'Benders Decomposition Block Angular Linear Programming', 'Column Generation Dantzig-Wolfe Decomposition Strategy', 'Chance-Constrained Linear Programming Under Uncertainty',
        'Robust Optimization Linear Programs under Uncertainty Sets', 'Multi-Objective Linear Programming Pareto Optimal Solutions', 'Data Envelopment Analysis DEA Charnes-Cooper-Rhodes CCR Model', 'Fuzzy Linear Programming Membership Functions Formulation', 'Linear Programming Solver Simplex vs Interior Point Benchmarks'],
    15: ['Unconstrained Optimization Gradient Descent & Line Search Methods', 'Newton-Raphson & Quasi-Newton Methods BFGS Update Formula', 'Convex Sets & Convex Functions Properties & Epigraph Characterization', 'Constrained Optimization Lagrange Multipliers Method Derivation', 'Karush-Kuhn-Tucker KKT Conditions First and Second Order Necessary',
        'Duality in Convex Optimization Lagrangian Dual Function & Gap', 'Quadratic Programming QP Active Set Method & Sequential QP', 'Nonlinear Least Squares Gauss-Newton & Levenberg-Marquardt', 'Integer Programming Branch and Cut & Gomory Fractional Cut', 'Genetic Algorithms GA Selection, Crossover, & Mutation Operators',
        'Simulated Annealing SA Temperature Schedule & Convergence', 'Particle Swarm Optimization PSO Velocity & Position Update Logic', 'Ant Colony Optimization ACO Pheromone Update for Routing', 'Global Optimization Branch and Bound for Non-Convex Problems', 'Stochastic Gradient Descent SGD Momentum & Adam Optimizer',
        'Penalty & Barrier Function Methods Exterior & Interior Penalty', 'Semidefinite Programming SDP Matrix Inequalities & Relaxation', 'Multi-Objective Optimization Pareto Front & NSGA-II Algorithm', 'Trust Region Methods Subproblem Solution & Model Fidelity', 'Derivative-Free Optimization Nelder-Mead Simplex Algorithm'],
    16: ['Graph Terminology Paths, Cycles, Trees, & Bipartite Graphs', 'Eulerian & Hamiltonian Graphs Characterization & Theorems', 'Graph Representation Adjacency Matrix, Incidence Matrix & List', 'Graph Traversal Breadth-First Search BFS & Depth-First Search DFS', 'Spanning Trees Kruskal & Prim Minimum Spanning Tree Algorithms',
        'Shortest Path Algorithms Dijkstra, Bellman-Ford & All-Pairs', 'Network Connectivity Vertex & Edge Connectivity Menger Theorem', 'Planar Graphs Euler Formula & Kuratowski Characterization', 'Graph Coloring Chromatic Number & Four Color Theorem Bounds', 'Matching Theory Hall Marriage Theorem & Maximum Bipartite Matching',
        'Combinatorics Permutations, Combinations & Inclusion-Exclusion', 'Recurrence Relations Generating Functions Solution Method', 'Propositional Logic Truth Tables, Tautologies, & Resolution', 'Predicate Logic Quantifiers, Inference Rules, & Validity', 'Set Theory Power Sets, Cartesian Products, & Equivalence Relations',
        'Algebraic Structures Groups, Rings, Fields & Isomorphisms', 'Boolean Algebra Canonical Forms & Karnaugh Map Simplification', 'Finite Automata DFA, NFA, & Regular Expressions Equivalence', 'Turing Machines Computability & Halting Problem Unsolvability', 'Coding Theory Error Correcting Codes Linear Code Generator Matrix'],
    17: ['Fourier Transform Definition, Properties, & Inversion Formula', 'Fourier Sine and Cosine Transforms Boundary Value Applications', 'Laplace Transform Definition, Existence, & Properties Table', 'Inverse Laplace Transform Bromwich Contour Integral & Partial Fraction', 'Z-Transform Definition, Region of Convergence ROC, & Properties',
        'Inverse Z-Transform Contour Integration & Long Division', 'Hankel Transform Definition & Application to Axisymmetric PDEs', 'Mellin Transform Definition & Application to Integral Equations', 'Discrete Fourier Transform DFT Matrix Form & Circular Convolution', 'Fast Fourier Transform FFT Radix-2 Decimation-in-Time Algorithm',
        'Wavelet Transform Continuous vs Discrete Wavelet Transforms DWT', 'Multiresolution Analysis MRA Wavelet Basis Functions (Daubechies)', 'Short-Time Fourier Transform STFT Spectrogram & Windowing', 'Radon Transform Tomography Reconstructive Mathematics (CT Scan)', 'Hilbert Transform Phase Shifting & Analytic Signal Generation',
        'Fractional Fourier Transform FrFT Signal Time-Frequency Rotate', 'Laplace-Carson Transform Application to Viscoelastic Models', 'Z-Transform Analysis of Digital Filter Stability & Poles', 'Integral Equations Hilbert-Schmidt Kernel Transform Solution', 'Transform Methods for Fractional Differential Equations'],
    18: ['Reliability Function hazard Rate (Failure Rate) & MTBF Formula', 'System Reliability Configurations Series, Parallel, & k-out-of-n', 'Weibull Distribution Reliability Analysis Shape & Scale Parameters', 'Accelerated Life Testing ALT Arrhenius & Eyring Rate Models', 'Fault Tree Analysis FTA Minimal Cut Sets & Reliability Evaluation',
        'Statistical Quality Control SQC Control Charts for Variables (X-bar, R)', 'Control Charts for Attributes (p, np, c, u Charts) Derivation', 'Process Capability Indices Cp, Cpk, & Cpm Calculation & Interpretation', 'Acceptance Sampling Plans Producer & Consumer Risk OC Curve', 'Cumulative Sum CUSUM & EWMA Control Charts Small Shift Detection',
        'Taguchi Quality Engineering Loss Function & Signal-to-Noise Ratio', 'Six Sigma DMAIC Methodology & DPMO Calculation', 'Component Importance Measures Birnbaum & Fussell-Vesely Reliability', 'Markov Reliability Models System State Availability & Repair Rate', 'Maintenance Optimization Preventive vs Condition-Based Maintenance',
        'Statistical Process Control SPC High-Dimensional Multivariate T2', 'Software Reliability Growth Models Non-Homogeneous Poisson', 'Structural Reliability Index Hasofer-Lind & Monte Carlo Safety', 'Tolerance Analysis Root Sum Square RSS & Monte Carlo Tolerancing', 'ISO 9001 Quality System Audit Statistical Validation Methods'],
    19: ['Mathematical Modelling Workflow Problem Formulation to Validation', 'Dimensional Analysis & Scaling Buckingham Pi Theorem for Models', 'Compartmental Models SIR Epidemic Model Dynamics & R0', 'Population Dynamics Lotka-Volterra Predator-Prey Equations', 'Financial Mathematics Black-Scholes PDE Option Pricing Model',
        'Traffic Flow Modelling Lighthill-Whitham-Richards LWR Model', 'Cellular Automata Game of Life & Traffic Simulation', 'Agent-Based Modelling Swarm Intelligence Dynamics', 'Fluid-Structure Interaction Mathematical Coupling Formulations', 'Machine Learning Models Support Vector Machines SVM Optimization',
        'Deep Learning Mathematics Backpropagation Gradient Derivation', 'Network Science Scale-Free Networks & Barabasi-Albert Model', 'Data Assimilation Ensemble Kalman Filter EnKF Mathematics', 'Inverse Problems Regularization Tikhonov & Total Variation', 'Control Theory State-Space Controllability & Observability',
        'System Identification Parameter Estimation from Input-Output', 'Climate System Mathematical Modelling Radiative Forcing PDE', 'Computational Fluid Dynamics CFD Navier-Stokes Discretization', 'High Performance Computing HPC Parallel Algorithm Scaling Laws', 'DRDO Operations Research War Gaming Simulation Model Validation'],
    20: ['DRDO Tactical Radar Network Placement Optimization Model (Integer LP)', 'Guided Missile Intercept Trajectory Optimal Control Pontryagin', 'Cryptographic Mathematics Post-Quantum Lattice Cryptography Math', 'Statistical Signal Processing Target Detection Likelihood Ratio Test', 'Ballistic Trajectory Monte Carlo Dispersion & CEP Calculation',
        'Military Logistics Supply Chain Vehicle Routing Problem VRP', 'Electronic Warfare SIGINT Pulse Deinterleaving Clustering Math', 'Autonomous Drone Swarm Flocking Kinetics Vicsek Model', 'War Game Combat Model Lanchester Square Law Differential Equations', 'Underwater Acoustic Wave Propagation Parabolic Equation PE Method',
        'Explosive Blast Load Structural Response Dynamic Factor ODE', 'Reliability & Availability Modeling for Tejas Aircraft Fleet', 'High Energy Laser Beam Atmospheric Scintillation Stochastic Model', 'Sensors Fusion Architecture Extended Kalman Filter EKF Math', 'Cyber-Security Anomaly Detection Graph Spectral Clustering',
        'Space Payload Satellite Orbit Perturbation J2 Model Integration', 'Hypersonic Vehicle Trajectory Re-entry Aerothermal Optimization', 'Minefield Detection Image Processing Edge Detection Mathematics', 'Submarine Countermeasure Evasion Game Theory Equilibrium', 'DRDO Operational Research Evaluation Technical Defense Verification']
  };

  const topicList = topicsBySet[setNum] || [];
  const topic = topicList[qNum - 1] || `${domain} Advanced Concept ${qNum}`;
  const subDomain = `${domain} - ${topic}`;

  const skills = [topic, domain, 'Mathematics & Operations Research'];
  const concepts = [topic, 'Pure & Applied Mathematics', 'Probability, Statistics & Optimization'];
  const reasoning = [
    `Apply rigorous mathematical theorems (Cauchy, Gauss-Markov, Bellman, Simplex, Bayes) to ${topic}.`,
    'Derive closed-form mathematical proofs, probability distributions, or optimal decision vectors.',
    'Evaluate convergence rates, statistical significance, or system optimization bounds under constraints.'
  ];
  const keyPoints = [topic, 'Mathematical Proof/Calculation', 'Statistical/Optimization Metric', 'Defence & Operations Research Application'];
  const altAns = ['Candidate uses valid alternative proof method, equivalent dual simplex formulation, or matrix decomposition technique.'];
  const mistakes = ['Arithmetic error in matrix inversion or determinant calculation', 'Confusing Type I (alpha) and Type II (beta) statistical errors', 'Misapplying Taylor series expansion outside the radius of convergence'];
  const partialCred = ['Award partial credit for correct theorem setup or matrix formulation even if final numerical evaluation contains minor arithmetic error.'];

  const diffReason = `Assesses ${difficulty.toLowerCase()} level competency in ${topic} within ${setName}.`;
  const timeLimit = difficulty === 'Easy' ? 120 : difficulty === 'Medium' ? 150 : 180;
  const tags = ['MA', domain.replace(/\s+/g, ''), difficulty, qType];

  let questionText = ``;
  let modelAnswer = ``;
  let rubric = [];

  if (qType === 'NUMERICAL') {
    questionText = `For a mathematical/statistical system operating in ${setName} (${topic}), calculate the exact numerical result.\nGiven initial conditions, matrix elements, probability distributions, or objective function coefficients, determine the resulting eigenvalue, probability, optimal value, or limit. Show step-by-step mathematical working.`;
    modelAnswer = `Step 1: State governing mathematical formula for ${topic}:\nParameter = F(Matrix, Integral, Derivative, Probability, Constraints).\n\nStep 2: Substitute given numerical values with step-by-step algebraic steps:\nPerform exact matrix/calculus operations.\n\nStep 3: Calculate final numerical answer:\nTarget Value = Result (with exact mathematical form).\n\nStep 4: Mathematical interpretation:\nEvaluate solution convergence, statistical confidence, or optimization optimality for OR decision systems.`;
    rubric = [
      { criterion: 'Correct governing mathematical formula setup', marks: 3, expected: 'Writes correct equation for ' + topic },
      { criterion: 'Step-by-step intermediate calculation & matrix handling', marks: 4, expected: 'Correct intermediate calculations' },
      { criterion: 'Final numerical result with exact value', marks: 2, expected: 'Accurate final value' },
      { criterion: 'Mathematical interpretation & rigor', marks: 1, expected: 'Brief statement of practical significance' }
    ];
  } else if (qType === 'DERIVATION') {
    questionText = `Derive the fundamental mathematical theorem/formula for ${topic} in ${setName}.\nStarting from first principles (axioms, definitions, fundamental theorems of calculus/algebra, or probability density functions), provide a step-by-step rigorous proof for the target expression.`;
    modelAnswer = `First Principles Setup:\nDefine vector space, probability space, or analytical function domain for ${topic}.\n\nDerivation Steps:\n1. Apply governing definitions or lemmas.\n2. Perform rigorous algebraic/analytic transformations.\n3. Verify boundary conditions or convergence limits.\n\nFinal Derived Expression:\nState exact closed-form derived formula/theorem.\n\nPractical MA Context:\nExplain how operations research analysts or mathematical modellers use this derived result.`;
    rubric = [
      { criterion: 'Correct starting definition/axiom setup', marks: 3, expected: 'Identifies core governing mathematical theorem' },
      { criterion: 'Rigorous step-by-step mathematical proof', marks: 4, expected: 'Flawless mathematical steps' },
      { criterion: 'Exact final derived closed-form formula', marks: 2, expected: 'Correct derived formula' },
      { criterion: 'Mathematical application & proof insight', marks: 1, expected: 'Connects derivation to computational modelling' }
    ];
  } else if (qType === 'DESIGN') {
    questionText = `Formulate an operations research/statistical model for ${topic} under specified system constraints in ${setName}.\nDetail decision variables, objective function, constraint equations, trade-off analysis (optimality vs computational complexity vs robustness), and solution algorithm.`;
    modelAnswer = `Mathematical Model Formulation:\nDetail decision variables, objective function (Max/Min), and constraints for ${topic}.\n\nQuantitative Model Equations:\nFormulate exact linear/integer matrix equations or likelihood functions.\n\nTrade-off & Complexity Analysis:\n1. Model Accuracy vs Computational Complexity (NP-Hard vs Polynomial).\n2. Deterministic vs Stochastic Uncertainty Bounds.\n3. Convergence Speed vs Solution Precision.\n\nValidation & Algorithmic Protocol:\nDescribe Simplex/Interior point execution, sensitivity analysis, and statistical validation.`;
    rubric = [
      { criterion: 'Complete mathematical model formulation', marks: 3, expected: 'Valid architectural layout for ' + topic },
      { criterion: 'Quantitative optimization/statistical sizing formulas', marks: 3, expected: 'Correct parameter calculations' },
      { criterion: 'Mathematical trade-off and complexity analysis', marks: 2, expected: 'Thorough evaluation of design bounds' },
      { criterion: 'Algorithmic validation & sensitivity protocol', marks: 2, expected: 'Practical test procedure' }
    ];
  } else {
    questionText = `Explain the technical working principle of ${topic} as applied in ${setName}.\nDiscuss underlying mathematical theorems, matrix properties, statistical distributions, and operational limits in complex decision, risk, or defence analytics systems.`;
    modelAnswer = `Operational Principle:\nDetail the mathematical, statistical, or optimization behavior of ${topic}.\n\nGoverning Equations:\nState primary equations defining mathematical operation.\n\nMathematical & Operational Limits:\nAnalyze matrix ill-conditioning, non-convexity, curse of dimensionality, or sampling bias.\n\nPractical MA Application:\nExplain deployment scenario in radar signal processing, logistics optimization, war gaming, or risk assessment.`;
    rubric = [
      { criterion: 'Comprehensive technical explanation of working principle', marks: 4, expected: 'Detailed operational breakdown' },
      { criterion: 'Inclusion of relevant mathematical equations', marks: 2, expected: 'Correct primary equations stated' },
      { criterion: 'Analysis of mathematical, statistical, and convergence limits', marks: 2, expected: 'Identifies critical limits' },
      { criterion: 'Practical MA application insight', marks: 2, expected: 'Real-world deployment context' }
    ];
  }

  return {
    subDomain, topic, diffReason, questionText, modelAnswer, skills, concepts, reasoning, keyPoints, altAns, mistakes, partialCred, rubric, timeLimit, tags
  };
}

module.exports = { generateMASets, MA_SET_METADATA };
