// NexusPanel MCQ Screening Question Bank
// High-stakes screening MCQs aligned with DRDO / RAC Scientist 'B' disciplines

export const MCQ_QUESTION_BANK = [
  // ==========================================
  // COMPUTER SCIENCE & ENGINEERING
  // ==========================================
  {
    questionId: 'MCQ-CS-01',
    discipline: 'Computer Science',
    topic: 'Data Structures & Algorithms',
    questionText: 'What is the tightest worst-case time complexity of QuickSelect for finding the k-th smallest element, and what is its average-case time complexity with randomized pivot selection?',
    options: [
      { key: 'A', text: 'Worst-case: O(N log N), Average-case: O(N)' },
      { key: 'B', text: 'Worst-case: O(N²), Average-case: O(N)' },
      { key: 'C', text: 'Worst-case: O(N), Average-case: O(log N)' },
      { key: 'D', text: 'Worst-case: O(N²), Average-case: O(N log N)' }
    ],
    correctAnswer: 'B',
    explanation: 'QuickSelect has an average-case time complexity of O(N) due to geometric series summation of remaining partitions, but degrades to O(N²) in the worst case if poor pivots are repeatedly chosen.'
  },
  {
    questionId: 'MCQ-CS-02',
    discipline: 'Computer Science',
    topic: 'Operating Systems & Concurrency',
    questionText: 'In a real-time operating system (RTOS) used for missile guidance, which scheduling algorithm guarantees meeting all deadlines if total CPU utilization is below N(2^(1/N) - 1)?',
    options: [
      { key: 'A', text: 'Earliest Deadline First (EDF)' },
      { key: 'B', text: 'Rate Monotonic Scheduling (RMS)' },
      { key: 'C', text: 'Round Robin with Dynamic Priority' },
      { key: 'D', text: 'Shortest Remaining Time First (SRTF)' }
    ],
    correctAnswer: 'B',
    explanation: 'Liu and Layland proved that Rate Monotonic Scheduling (RMS), a static-priority scheme assigning higher priority to shorter periods, guarantees schedulability if utilization U ≤ N(2^(1/N) - 1).'
  },
  {
    questionId: 'MCQ-CS-03',
    discipline: 'Computer Science',
    topic: 'Computer Networks & Security',
    questionText: 'Which cryptographic mechanism provides Forward Secrecy in secure tactical key exchange protocols?',
    options: [
      { key: 'A', text: 'RSA public-key encryption with static private keys' },
      { key: 'B', text: 'Ephemeral Diffie-Hellman (DHE / ECDHE)' },
      { key: 'C', text: 'HMAC-SHA256 message authentication' },
      { key: 'D', text: 'AES-GCM 256-bit symmetric block cipher' }
    ],
    correctAnswer: 'B',
    explanation: 'Ephemeral Diffie-Hellman generates temporary, disposable session keys for each handshake, ensuring that long-term private key compromise does not decrypt past recorded sessions.'
  },
  {
    questionId: 'MCQ-CS-04',
    discipline: 'Computer Science',
    topic: 'Database Systems & Storage',
    questionText: 'In distributed storage systems, which property does the Raft consensus algorithm guarantee during network partition scenarios?',
    options: [
      { key: 'A', text: 'Log matching property and leader election safety' },
      { key: 'B', text: 'Instantaneous multi-master linearizable writes across partitions' },
      { key: 'C', text: 'Total partition tolerance without quorum majority' },
      { key: 'D', text: 'Zero latency write replication over asynchronous networks' }
    ],
    correctAnswer: 'A',
    explanation: 'Raft guarantees safety invariants: election safety (at most one leader per term), leader append-only, log matching, and state machine safety across majorities.'
  },
  {
    questionId: 'MCQ-CS-05',
    discipline: 'Computer Science',
    topic: 'Computer Architecture & Memory',
    questionText: 'What is the primary purpose of a Translation Lookaside Buffer (TLB) in modern microprocessor memory management?',
    options: [
      { key: 'A', text: 'Cache instruction opcodes before decoding' },
      { key: 'B', text: 'Cache recent virtual-to-physical address translations to avoid multi-level page table walks' },
      { key: 'C', text: 'Synchronize cache lines across distinct processor cores via MESI' },
      { key: 'D', text: 'Buffer write operations before committing to physical DRAM' }
    ],
    correctAnswer: 'B',
    explanation: 'The TLB is a high-speed associative hardware cache that stores recent virtual-to-physical page mappings, preventing costly multi-cycle page-table memory lookups.'
  },
  {
    questionId: 'MCQ-CS-06',
    discipline: 'Computer Science',
    topic: 'Compilers & Formal Methods',
    questionText: 'Under the DO-178C avionics software certification standard, what level of structural code coverage is mandated for Level A (Catastrophic) software?',
    options: [
      { key: 'A', text: 'Statement coverage only' },
      { key: 'B', text: 'Decision / branch coverage only' },
      { key: 'C', text: 'Modified Condition / Decision Coverage (MC/DC)' },
      { key: 'D', text: 'Path coverage of all execution loops' }
    ],
    correctAnswer: 'C',
    explanation: 'DO-178C Level A safety-critical avionics software mandates Modified Condition / Decision Coverage (MC/DC), verifying that each condition independently affects decision outcomes.'
  },
  {
    questionId: 'MCQ-CS-07',
    discipline: 'Computer Science',
    topic: 'Distributed Systems',
    questionText: 'According to the CAP theorem, when a network partition occurs in a distributed data link network, what trade-off must be chosen?',
    options: [
      { key: 'A', text: 'System must sacrifice Partition Tolerance completely' },
      { key: 'B', text: 'System must choose between Consistency (returning errors/blocking) and Availability (returning stale data)' },
      { key: 'C', text: 'System automatically maintains both Consistency and Availability without performance loss' },
      { key: 'D', text: 'System must forfeit data durability on disk' }
    ],
    correctAnswer: 'B',
    explanation: 'When partition (P) is inevitable in physical networks, a distributed system must trade off strict consistency (CP: fail/wait rather than return inconsistency) or availability (AP: accept writes/reads but risk inconsistency).'
  },
  {
    questionId: 'MCQ-CS-08',
    discipline: 'Computer Science',
    topic: 'Algorithms & Dynamic Programming',
    questionText: 'What is the optimal substructure and time complexity for finding the Longest Common Subsequence (LCS) of two strings of lengths M and N using standard dynamic programming?',
    options: [
      { key: 'A', text: 'O(M + N) time and O(1) space' },
      { key: 'B', text: 'O(M * N) time and O(M * N) or O(min(M, N)) space' },
      { key: 'C', text: 'O(2^(M+N)) time with memoization' },
      { key: 'D', text: 'O(M log N) time using binary heaps' }
    ],
    correctAnswer: 'B',
    explanation: 'LCS breaks down into subproblems matching suffixes/prefixes: DP[i][j] depends on DP[i-1][j-1] or max(DP[i-1][j], DP[i][j-1]), taking O(M * N) time.'
  },
  {
    questionId: 'MCQ-CS-09',
    discipline: 'Computer Science',
    topic: 'Cyber Security & Vulnerability Analysis',
    questionText: 'Which defensive measure prevents stack-based buffer overflows from executing arbitrary shellcode injected into user stack memory?',
    options: [
      { key: 'A', text: 'Address Space Layout Randomization (ASLR) and Data Execution Prevention (DEP / NX bit)' },
      { key: 'B', text: 'Using static IP routing tables' },
      { key: 'C', text: 'Increasing physical cache line size to 128 bytes' },
      { key: 'D', text: 'Replacing TCP with UDP sockets' }
    ],
    correctAnswer: 'A',
    explanation: 'Data Execution Prevention (NX/XD bit) marks stack pages non-executable to prevent direct code execution, while ASLR randomizes stack/heap base addresses to defeat return-oriented payloads.'
  },
  {
    questionId: 'MCQ-CS-10',
    discipline: 'Computer Science',
    topic: 'Graph Theory & Network Routing',
    questionText: 'Dijkstra’s algorithm using a Fibonacci heap achieves what asymptotic time complexity for a graph with V vertices and E edges?',
    options: [
      { key: 'A', text: 'O(V²)' },
      { key: 'B', text: 'O(E + V log V)' },
      { key: 'C', text: 'O(E log V)' },
      { key: 'D', text: 'O(V * E)' }
    ],
    correctAnswer: 'B',
    explanation: 'Using a Fibonacci heap, decrease-key runs in amortized O(1) time across E edges and extract-min runs in O(log V) across V vertices, giving O(E + V log V).'
  },
  {
    questionId: 'MCQ-CS-11',
    discipline: 'Computer Science',
    topic: 'Database Concurrency & ACID',
    questionText: 'What anomaly is permitted under Snapshot Isolation that is strictly prevented under Serializable isolation?',
    options: [
      { key: 'A', text: 'Dirty Reads' },
      { key: 'B', text: 'Non-repeatable Reads' },
      { key: 'C', text: 'Write Skew anomaly' },
      { key: 'D', text: 'Lost Updates' }
    ],
    correctAnswer: 'C',
    explanation: 'Snapshot Isolation avoids dirty reads, non-repeatable reads, and lost updates, but allows write skew (where concurrent transactions read overlapping data and update disjoint subsets that violate a global invariant).'
  },
  {
    questionId: 'MCQ-CS-12',
    discipline: 'Computer Science',
    topic: 'Software Engineering & Microservices',
    questionText: 'In high-throughput microservice design, which design pattern protects upstream services from cascading failures when a downstream dependency experiences severe latency spikes?',
    options: [
      { key: 'A', text: 'Circuit Breaker pattern' },
      { key: 'B', text: 'Singleton pattern' },
      { key: 'C', text: 'Visitor pattern' },
      { key: 'D', text: 'Flyweight pattern' }
    ],
    correctAnswer: 'A',
    explanation: 'The Circuit Breaker pattern trips into an OPEN state when failures cross a defined threshold, failing fast and preventing upstream thread pool starvation.'
  },

  // ==========================================
  // AI / ML & DATA SCIENCE
  // ==========================================
  {
    questionId: 'MCQ-AIML-01',
    discipline: 'AI/ML',
    topic: 'Neural Networks & Optimization',
    questionText: 'Why does batch normalization accelerate deep neural network training and reduce sensitivity to weight initialization?',
    options: [
      { key: 'A', text: 'It completely eliminates all non-linear activation functions' },
      { key: 'B', text: 'It stabilizes the distribution of layer inputs by normalizing mini-batch activations to zero mean and unit variance' },
      { key: 'C', text: 'It replaces backpropagation with closed-form matrix inversions' },
      { key: 'D', text: 'It guarantees the global minimum of non-convex loss functions' }
    ],
    correctAnswer: 'B',
    explanation: 'Batch normalization mitigates internal covariate shift by standardizing mini-batch inputs with learnable scale (gamma) and shift (beta) parameters, smoothing the optimization landscape.'
  },
  {
    questionId: 'MCQ-AIML-02',
    discipline: 'AI/ML',
    topic: 'Transformer Architectures',
    questionText: 'In Multi-Head Self-Attention, what is the computational and memory complexity of computing the attention matrix QK^T / sqrt(d_k) with respect to sequence length L?',
    options: [
      { key: 'A', text: 'O(L) linear complexity' },
      { key: 'B', text: 'O(L log L)' },
      { key: 'C', text: 'O(L²) quadratic complexity' },
      { key: 'D', text: 'O(L³)' }
    ],
    correctAnswer: 'C',
    explanation: 'Pairwise dot product between queries of length L and keys of length L produces an L x L attention matrix, leading to O(L²) time and memory complexity without flash attention or sparse approximations.'
  },
  {
    questionId: 'MCQ-AIML-03',
    discipline: 'AI/ML',
    topic: 'Model Evaluation & Metrics',
    questionText: 'In a missile threat detection classifier where missing an incoming threat is catastrophic, which metric should be prioritized?',
    options: [
      { key: 'A', text: 'High Precision at the expense of Recall' },
      { key: 'B', text: 'High Recall (Sensitivity) to minimize False Negatives' },
      { key: 'C', text: 'Raw Accuracy regardless of class imbalance' },
      { key: 'D', text: 'Mean Squared Error of classification logits' }
    ],
    correctAnswer: 'B',
    explanation: 'Recall = TP / (TP + FN). When false negatives represent mission failure (undetected missile threat), high recall minimizes missed detections.'
  },
  {
    questionId: 'MCQ-AIML-04',
    discipline: 'AI/ML',
    topic: 'Overfitting & Regularization',
    questionText: 'What is the key difference between L1 (Lasso) and L2 (Ridge) regularization on model weights?',
    options: [
      { key: 'A', text: 'L1 regularization encourages exact sparsity by driving less important weights to zero, while L2 shrinks weights asymptotically' },
      { key: 'B', text: 'L2 causes exact weight sparsity, while L1 only shrinks magnitudes' },
      { key: 'C', text: 'L1 is differentiable at zero whereas L2 is non-differentiable' },
      { key: 'D', text: 'L2 can only be applied to decision trees' }
    ],
    correctAnswer: 'A',
    explanation: 'The L1 norm penalty |w| has constant gradient sign, creating corner solutions that set coefficients to exactly zero (feature selection/sparsity), whereas L2 penalty w² penalizes large weights proportionally.'
  },
  {
    questionId: 'MCQ-AIML-05',
    discipline: 'AI/ML',
    topic: 'Computer Vision & Convolution',
    questionText: 'What is the receptive field formula for stacked 3x3 convolutional layers without padding and with stride 1?',
    options: [
      { key: 'A', text: 'Two stacked 3x3 convolutions have an effective receptive field of 5x5, using fewer parameters than a single 5x5 filter' },
      { key: 'B', text: 'Two stacked 3x3 convolutions have a receptive field of 3x3' },
      { key: 'C', text: 'Two stacked 3x3 convolutions require 50% more parameters than a single 5x5 filter' },
      { key: 'D', text: 'Receptive field scales exponentially as 3^N' }
    ],
    correctAnswer: 'A',
    explanation: 'Stacking two 3x3 layers yields a 5x5 receptive field (2*(3-1)+1 = 5) with 2*(3*3) = 18 weights per channel, compared to 25 weights for a single 5x5 filter, plus an extra non-linearity.'
  },
  {
    questionId: 'MCQ-AIML-06',
    discipline: 'Data Science',
    topic: 'Dimensionality Reduction',
    questionText: 'Principal Component Analysis (PCA) identifies projection directions by solving which mathematical formulation?',
    options: [
      { key: 'A', text: 'Eigenvectors corresponding to the largest eigenvalues of the data covariance matrix' },
      { key: 'B', text: 'Minimizing the Euclidean distance between cluster centroids in k-means' },
      { key: 'C', text: 'Maximizing the cross-entropy loss between output features' },
      { key: 'D', text: 'Inverting the Hessian matrix of second-order gradients' }
    ],
    correctAnswer: 'A',
    explanation: 'PCA maximizes variance of projected data, which is equivalent to finding the orthonormal eigenvectors corresponding to the largest eigenvalues of the sample covariance matrix.'
  },

  // ==========================================
  // ELECTRONICS & COMMUNICATION (ECE)
  // ==========================================
  {
    questionId: 'MCQ-EC-01',
    discipline: 'Electronics',
    topic: 'Radar & Sensor Systems',
    questionText: 'In an Active Electronically Scanned Array (AESA) radar, how is the directional radar beam steered across space without mechanical rotation?',
    options: [
      { key: 'A', text: 'By adjusting the rotational speed of the antenna turntable' },
      { key: 'B', text: 'By dynamically shifting the relative phase and amplitude of individual solid-state Transmit/Receive (T/R) modules' },
      { key: 'C', text: 'By physically bending parabolic reflector plates using piezo-actuators' },
      { key: 'D', text: 'By modulating the intermediate frequency (IF) mixer filter bandwidth' }
    ],
    correctAnswer: 'B',
    explanation: 'AESA radars steer beams electronically via constructive/destructive wave interference by controlling the relative phase shifts across thousands of individual T/R elements.'
  },
  {
    questionId: 'MCQ-EC-02',
    discipline: 'Electronics',
    topic: 'Signal Processing & Sampling',
    questionText: 'According to the Nyquist-Shannon sampling theorem, what minimum sampling frequency F_s is required to avoid aliasing for a band-limited signal with maximum frequency component F_max = 40 MHz?',
    options: [
      { key: 'A', text: 'F_s ≥ 20 MHz' },
      { key: 'B', text: 'F_s ≥ 40 MHz' },
      { key: 'C', text: 'F_s ≥ 80 MHz' },
      { key: 'D', text: 'F_s ≥ 160 MHz' }
    ],
    correctAnswer: 'C',
    explanation: 'The Nyquist rate requires sampling at F_s ≥ 2 * F_max. For F_max = 40 MHz, F_s must be at least 80 MHz.'
  },
  {
    questionId: 'MCQ-EC-03',
    discipline: 'Electronics',
    topic: 'RF & Microwave Engineering',
    questionText: 'What is the voltage standing wave ratio (VSWR) on a lossless transmission line when the load impedance is perfectly matched to the characteristic impedance (Z_L = Z_0)?',
    options: [
      { key: 'A', text: 'VSWR = 0' },
      { key: 'B', text: 'VSWR = 1.0' },
      { key: 'C', text: 'VSWR = Infinity' },
      { key: 'D', text: 'VSWR = -1.0' }
    ],
    correctAnswer: 'B',
    explanation: 'When Z_L = Z_0, the reflection coefficient Γ = (Z_L - Z_0)/(Z_L + Z_0) = 0. VSWR = (1 + |Γ|) / (1 - |Γ|) = 1.0, representing ideal power transfer.'
  },
  {
    questionId: 'MCQ-EC-04',
    discipline: 'Electronics',
    topic: 'VLSI & Digital Systems',
    questionText: 'In digital synchronous CMOS circuits, what causes setup time violation and how is it resolved?',
    options: [
      { key: 'A', text: 'Data arrives too late before the clock edge; resolved by reducing combinational path delay or lowering clock frequency' },
      { key: 'B', text: 'Data changes too quickly after the clock edge; resolved by removing buffers' },
      { key: 'C', text: 'Excessive ground bounce; resolved by eliminating decoupling capacitors' },
      { key: 'D', text: 'Clock jitter exceeding threshold voltage V_th' }
    ],
    correctAnswer: 'A',
    explanation: 'Setup time requires data to remain stable for T_setup before the active clock edge: T_clk ≥ T_cq + T_comb + T_setup - T_skew. Late arrival causes violation, solved by optimizing logic or reducing frequency.'
  },
  {
    questionId: 'MCQ-EC-05',
    discipline: 'Electronics',
    topic: 'Analog Circuits & Op-Amps',
    questionText: 'For an ideal operational amplifier in negative feedback configuration, which conditions define the concept of virtual ground at the inputs?',
    options: [
      { key: 'A', text: 'Zero input impedance and infinite input current' },
      { key: 'B', text: 'Infinite input impedance (zero input bias current) and infinite open-loop gain (differential voltage V_+ - V_- = 0)' },
      { key: 'C', text: 'Zero open-loop gain and infinite output resistance' },
      { key: 'D', text: 'Positive input tied directly to power rail V_CC' }
    ],
    correctAnswer: 'B',
    explanation: 'With infinite open-loop gain A_OL, V_out = A_OL*(V_+ - V_-). For finite V_out in negative feedback, V_+ - V_- ≈ 0. High input impedance ensures negligible input pin current.'
  },
  {
    questionId: 'MCQ-EC-06',
    discipline: 'Electronics',
    topic: 'Wireless & Spread Spectrum',
    questionText: 'What is the primary tactical advantage of Frequency Hopping Spread Spectrum (FHSS) in military communication links?',
    options: [
      { key: 'A', text: 'Resistance to electronic jamming and interception due to pseudorandom carrier frequency switching' },
      { key: 'B', text: 'Simpler hardware architecture than narrow-band AM' },
      { key: 'C', text: 'Complete elimination of all antenna requirements' },
      { key: 'D', text: 'Unlimited transmission distance through physical obstacles' }
    ],
    correctAnswer: 'A',
    explanation: 'FHSS shifts carrier frequency rapidly following a pseudorandom sequence known only to transmitter and receiver, providing high anti-jamming (AJ) and low probability of intercept (LPI).'
  },

  // ==========================================
  // ELECTRICAL ENGINEERING (EE)
  // ==========================================
  {
    questionId: 'MCQ-EE-01',
    discipline: 'Electrical',
    topic: 'Power Systems & Stability',
    questionText: 'In three-phase power transmission systems, what condition causes the Ferranti effect on long unloaded or lightly loaded transmission lines?',
    options: [
      { key: 'A', text: 'Line charging capacitance draws leading current through line inductance, making receiving-end voltage exceed sending-end voltage' },
      { key: 'B', text: 'Excessive thermal resistance causing corona discharge' },
      { key: 'C', text: 'Severe inductive load causing voltage collapse' },
      { key: 'D', text: 'Zero-sequence earth fault current circulation' }
    ],
    correctAnswer: 'A',
    explanation: 'On long unloaded lines, shunt capacitance dominates; the charging current flowing through the line series inductance produces a voltage rise, causing V_receiving > V_sending.'
  },
  {
    questionId: 'MCQ-EE-02',
    discipline: 'Electrical',
    topic: 'Power Electronics & Drives',
    questionText: 'Why are Wide Bandgap (WBG) semiconductors such as Silicon Carbide (SiC) and Gallium Nitride (GaN) preferred for defence electric vehicle inverters?',
    options: [
      { key: 'A', text: 'They operate only at low voltages below 12V' },
      { key: 'B', text: 'They offer higher breakdown electric field, higher switching frequency, lower switching losses, and superior thermal conductivity compared to silicon' },
      { key: 'C', text: 'They do not require gate driver circuits' },
      { key: 'D', text: 'They eliminate the need for permanent magnets in motors' }
    ],
    correctAnswer: 'B',
    explanation: 'SiC and GaN possess large energy bandgaps, allowing operation at higher voltages, temperatures, and switching frequencies with dramatically reduced switching losses and heatsink volume.'
  },
  {
    questionId: 'MCQ-EE-03',
    discipline: 'Electrical',
    topic: 'Electrical Machines',
    questionText: 'In a Permanent Magnet Synchronous Motor (PMSM) controlled via Field Oriented Control (FOC), what is the target value of the direct-axis current (i_d) below base speed for maximum torque per ampere (MTPA)?',
    options: [
      { key: 'A', text: 'i_d is set to maximum positive rated current' },
      { key: 'B', text: 'i_d = 0 for surface-mounted PMSM (SPMSM)' },
      { key: 'C', text: 'i_d must equal quadrature current i_q at all operating points' },
      { key: 'D', text: 'i_d is kept at 100A regardless of load' }
    ],
    correctAnswer: 'B',
    explanation: 'In surface PMSM where L_d = L_q (no reluctance torque), electromagnetic torque T_e = 1.5 * p * psi_f * i_q. Setting i_d = 0 minimizes stator copper losses for a given torque output.'
  },
  {
    questionId: 'MCQ-EE-04',
    discipline: 'Electrical',
    topic: 'Control Systems',
    questionText: 'In the Nyquist stability criterion, a closed-loop system is stable if and only if the Nyquist contour encircles the critical point (-1 + j0) in what manner?',
    options: [
      { key: 'A', text: 'N = P counter-clockwise encirclements, where P is the number of open-loop poles in the right-half plane' },
      { key: 'B', text: 'Zero encirclements regardless of open-loop poles' },
      { key: 'C', text: 'N = P clockwise encirclements' },
      { key: 'D', text: 'Encirclements must pass directly through (-1 + j0)' }
    ],
    correctAnswer: 'A',
    explanation: 'From Cauchy argument principle, Z = P - N. For closed-loop stability, right-half plane poles Z must be 0, requiring N = P counter-clockwise encirclements of (-1, 0).'
  },

  // ==========================================
  // MECHANICAL ENGINEERING (ME)
  // ==========================================
  {
    questionId: 'MCQ-ME-01',
    discipline: 'Mechanical',
    topic: 'Thermodynamics & Power Cycles',
    questionText: 'In gas turbine engines (Brayton cycle), how does the addition of an intercooler between compressor stages affect the net work output and thermal efficiency?',
    options: [
      { key: 'A', text: 'Decreases compressor work and increases net work output' },
      { key: 'B', text: 'Increases compressor work and decreases net work' },
      { key: 'C', text: 'Has no effect on compressor work' },
      { key: 'D', text: 'Eliminates turbine expansion work completely' }
    ],
    correctAnswer: 'A',
    explanation: 'Intercooling reduces air temperature between compressor stages, decreasing the specific volume and reducing the work required for compression (W = integral v dp), which increases net cycle work.'
  },
  {
    questionId: 'MCQ-ME-02',
    discipline: 'Mechanical',
    topic: 'Fluid Mechanics & Aerodynamics',
    questionText: 'For steady, incompressible, irrotational fluid flow, Bernoulli’s equation represents the conservation of which physical quantity along a streamline?',
    options: [
      { key: 'A', text: 'Total momentum' },
      { key: 'B', text: 'Mechanical energy (sum of pressure, kinetic, and potential energy per unit volume)' },
      { key: 'C', text: 'Entropy per unit mass' },
      { key: 'D', text: 'Dynamic viscosity' }
    ],
    correctAnswer: 'B',
    explanation: 'Bernoulli’s equation (P + 0.5 * rho * v² + rho * g * z = constant) expresses conservation of mechanical energy per unit volume along a streamline in inviscid, incompressible flow.'
  },
  {
    questionId: 'MCQ-ME-03',
    discipline: 'Mechanical',
    topic: 'Solid Mechanics & Failure Theories',
    questionText: 'Which failure criterion is most suitable for predicting yield in ductile metallic materials subjected to multiaxial stress states?',
    options: [
      { key: 'A', text: 'Maximum Principal Stress Theory (Rankine)' },
      { key: 'B', text: 'Distortion Energy Theory (Von Mises / Octahedral Shear Stress)' },
      { key: 'C', text: 'Maximum Principal Strain Theory (St. Venant)' },
      { key: 'D', text: 'Mohr-Coulomb Failure Criterion' }
    ],
    correctAnswer: 'B',
    explanation: 'Von Mises (distortion energy) theory predicts yielding occurs when distortion energy per unit volume equals that at yield in simple tension; it shows highest agreement with experimental data for ductile metals.'
  },
  {
    questionId: 'MCQ-ME-04',
    discipline: 'Mechanical',
    topic: 'Heat Transfer',
    questionText: 'In steady-state 1D heat conduction through a cylindrical pipe wall of inner radius r_1 and outer radius r_2, what is the critical radius of insulation r_cr for convection coefficient h and thermal conductivity k?',
    options: [
      { key: 'A', text: 'r_cr = k / h' },
      { key: 'B', text: 'r_cr = 2k / h' },
      { key: 'C', text: 'r_cr = h / k' },
      { key: 'D', text: 'r_cr = sqrt(k * h)' }
    ],
    correctAnswer: 'A',
    explanation: 'For a cylinder, total thermal resistance R = ln(r/r_1)/(2*pi*k*L) + 1/(2*pi*r*L*h). Differentiating with respect to r and setting to 0 yields the critical radius r_cr = k / h.'
  },
  {
    questionId: 'MCQ-ME-05',
    discipline: 'Mechanical',
    topic: 'Vibrations & Structural Dynamics',
    questionText: 'What is the transmissibility ratio at resonance (frequency ratio r = 1) for a single-degree-of-freedom system with damping ratio zeta?',
    options: [
      { key: 'A', text: 'TR = 0' },
      { key: 'B', text: 'TR = sqrt(1 + (2*zeta)²) / (2*zeta)' },
      { key: 'C', text: 'TR = 1.0 regardless of damping' },
      { key: 'D', text: 'TR = Infinity for all damping ratios' }
    ],
    correctAnswer: 'B',
    explanation: 'At resonance (r = omega / omega_n = 1), substituting into the transmissibility formula TR = sqrt(1 + (2*zeta*r)²) / sqrt((1-r²)² + (2*zeta*r)²) gives TR = sqrt(1 + 4*zeta²) / (2*zeta).'
  },

  // ==========================================
  // AEROSPACE & AERONAUTICAL (AE)
  // ==========================================
  {
    questionId: 'MCQ-AE-01',
    discipline: 'Aerospace',
    topic: 'Flight Mechanics & Dynamics',
    questionText: 'Which longitudinal dynamic stability mode in aircraft is characterized by a slow, long-period oscillation involving gradual exchange between altitude and airspeed at nearly constant angle of attack?',
    options: [
      { key: 'A', text: 'Short-Period Pitching Oscillation' },
      { key: 'B', text: 'Phugoid Mode' },
      { key: 'C', text: 'Dutch Roll Mode' },
      { key: 'D', text: 'Spiral Divergence' }
    ],
    correctAnswer: 'B',
    explanation: 'The phugoid mode is a lightly damped, long-period longitudinal oscillation where kinetic energy (airspeed) and potential energy (altitude) trade off while angle of attack remains nearly constant.'
  },
  {
    questionId: 'MCQ-AE-02',
    discipline: 'Aerospace',
    topic: 'Propulsion & Gas Turbines',
    questionText: 'What dangerous aerodynamic phenomenon occurs in axial-flow gas turbine compressors when adverse pressure gradients cause flow separation across entire blade rows, resulting in complete flow breakdown?',
    options: [
      { key: 'A', text: 'Compressor Surge' },
      { key: 'B', text: 'Choked Nozzle Flow' },
      { key: 'C', text: 'Ram Recovery' },
      { key: 'D', text: 'Scramjet Transition' }
    ],
    correctAnswer: 'A',
    explanation: 'Compressor surge is a violent, axisymmetric flow reversal and oscillation through the entire compressor duct when operated beyond the surge line, potentially destroying engine components.'
  },
  {
    questionId: 'MCQ-AE-03',
    discipline: 'Aerospace',
    topic: 'Hypersonic & Supersonic Aerodynamics',
    questionText: 'Across an oblique shock wave in supersonic flow, which of the following property variations is correct?',
    options: [
      { key: 'A', text: 'Static pressure decreases, Mach number increases, total pressure increases' },
      { key: 'B', text: 'Static pressure increases, static temperature increases, total pressure decreases' },
      { key: 'C', text: 'Flow velocity increases and flow direction remains unchanged' },
      { key: 'D', text: 'Entropy remains strictly constant' }
    ],
    correctAnswer: 'B',
    explanation: 'Shock waves are irreversible thermodynamic compressions: static pressure, temperature, and density increase, whereas total (stagnation) pressure decreases due to entropy generation.'
  },
  {
    questionId: 'MCQ-AE-04',
    discipline: 'Aerospace',
    topic: 'Aeroelasticity & Structures',
    questionText: 'What is aircraft wing flutter and why is it dangerous during high-speed flight?',
    options: [
      { key: 'A', text: 'A stable fuel sloshing phenomenon in external drop tanks' },
      { key: 'B', text: 'A self-excited, unstable aeroelastic oscillation where aerodynamic forces feed energy into structural bending and torsion modes, causing catastrophic structural failure' },
      { key: 'C', text: 'Static deflection of wingtips under maximum payload' },
      { key: 'D', text: 'Turbulence caused exclusively by clear air downdrafts' }
    ],
    correctAnswer: 'B',
    explanation: 'Wing flutter is a dynamic aeroelastic instability where aerodynamic forces couple with wing torsional and bending vibrations; beyond the flutter speed, damping becomes negative, destroying the wing in seconds.'
  },

  // ==========================================
  // CHEMICAL ENGINEERING (CH)
  // ==========================================
  {
    questionId: 'MCQ-CH-01',
    discipline: 'Chemical',
    topic: 'Chemical Reaction Engineering',
    questionText: 'For an isothermal, irreversible first-order liquid-phase reaction, which reactor configuration requires the smallest volume to achieve a given conversion X?',
    options: [
      { key: 'A', text: 'Continuous Stirred Tank Reactor (CSTR)' },
      { key: 'B', text: 'Plug Flow Reactor (PFR)' },
      { key: 'C', text: 'A single large CSTR with recycle ratio of 5' },
      { key: 'D', text: 'Volume is strictly identical for CSTR and PFR' }
    ],
    correctAnswer: 'B',
    explanation: 'In a PFR, reactant concentration decreases along the reactor length, maintaining higher average reaction rate than a CSTR (which operates uniformly at exit low concentration), thus requiring less volume.'
  },
  {
    questionId: 'MCQ-CH-02',
    discipline: 'Chemical',
    topic: 'Mass Transfer & Separation',
    questionText: 'In binary distillation column design using the McCabe-Thiele method, what does the q-line represent?',
    options: [
      { key: 'A', text: 'The equilibrium curve between vapor and liquid' },
      { key: 'B', text: 'The thermal condition and quality of the feed stream entering the column' },
      { key: 'C', text: 'The condenser cooling water duty curve' },
      { key: 'D', text: 'The tray efficiency variation across column height' }
    ],
    correctAnswer: 'B',
    explanation: 'The q-line represents the feed condition (q = heat needed to vaporize 1 mole of feed / molar latent heat). Its slope q/(q-1) indicates whether feed is cold liquid, saturated liquid, vapor-liquid mix, or vapor.'
  },
  {
    questionId: 'MCQ-CH-03',
    discipline: 'Chemical',
    topic: 'Transport Phenomena',
    questionText: 'According to Fick’s first law of diffusion, molar flux J_A is directly proportional to what quantity?',
    options: [
      { key: 'A', text: 'Temperature difference squared' },
      { key: 'B', text: 'Negative concentration gradient (-dC_A / dz)' },
      { key: 'C', text: 'Fluid dynamic viscosity' },
      { key: 'D', text: 'Reynolds number of the surrounding medium' }
    ],
    correctAnswer: 'B',
    explanation: 'Fick’s first law states J_A = -D_AB * (dC_A / dz), showing molecular diffusion flux is driven by the negative spatial gradient of concentration.'
  },

  // ==========================================
  // CIVIL ENGINEERING (CE)
  // ==========================================
  {
    questionId: 'MCQ-CE-01',
    discipline: 'Civil',
    topic: 'Structural Analysis & Mechanics',
    questionText: 'In a simply supported beam of length L carrying a uniformly distributed load w across its entire span, what is the maximum bending moment and where does it occur?',
    options: [
      { key: 'A', text: 'M_max = wL² / 8 at midspan (x = L/2)' },
      { key: 'B', text: 'M_max = wL² / 4 at supports' },
      { key: 'C', text: 'M_max = wL² / 12 at x = L/3' },
      { key: 'D', text: 'M_max = wL / 2 at midspan' }
    ],
    correctAnswer: 'A',
    explanation: 'Reactions are R = wL/2. Bending moment M(x) = (wL/2)*x - w*x²/2. Setting dM/dx = 0 gives x = L/2, where M_max = wL²/8.'
  },
  {
    questionId: 'MCQ-CE-02',
    discipline: 'Civil',
    topic: 'Soil Mechanics & Geotechnical',
    questionText: 'According to Terzaghi’s 1D consolidation theory, the effective stress sigma_prime in a saturated soil mass is defined as:',
    options: [
      { key: 'A', text: 'Total stress plus pore water pressure (sigma + u)' },
      { key: 'B', text: 'Total stress minus pore water pressure (sigma - u)' },
      { key: 'C', text: 'Pore water pressure divided by soil void ratio' },
      { key: 'D', text: 'Bulk density multiplied by shear strength' }
    ],
    correctAnswer: 'B',
    explanation: 'Terzaghi’s principle states effective stress sigma_prime = sigma - u, representing the actual inter-granular stress carried by the soil skeleton.'
  },
  {
    questionId: 'MCQ-CE-03',
    discipline: 'Civil',
    topic: 'Reinforced Concrete Design',
    questionText: 'Under limit state design of reinforced concrete (IS 456), an under-reinforced section is preferred over an over-reinforced section because:',
    options: [
      { key: 'A', text: 'Steel yields before concrete crushes, providing ductile failure with visible warning deflections and cracks' },
      { key: 'B', text: 'It uses 90% less concrete and zero shear stirrups' },
      { key: 'C', text: 'Concrete crushes suddenly without any warning' },
      { key: 'D', text: 'It completely eliminates tensile stresses in the member' }
    ],
    correctAnswer: 'A',
    explanation: 'In under-reinforced beams, tensile steel reaches its yield strain before concrete reaches its ultimate compressive strain (0.0035), giving a progressive, ductile failure with warning.'
  },

  // ==========================================
  // MATERIALS & METALLURGY (MT)
  // ==========================================
  {
    questionId: 'MCQ-MT-01',
    discipline: 'Materials & Metallurgical',
    topic: 'Phase Diagrams & Heat Treatment',
    questionText: 'In the iron-carbon equilibrium phase diagram, what microconstituent forms via a diffusionless, athermal martensitic transformation upon rapid water quenching of austenite?',
    options: [
      { key: 'A', text: 'Body-Centered Tetragonal (BCT) Martensite with high hardness and internal strain' },
      { key: 'B', text: 'Coarse lamellar Pearlite' },
      { key: 'C', text: 'Equiaxed Ferrite with low dislocation density' },
      { key: 'D', text: 'Spheroidized Cementite' }
    ],
    correctAnswer: 'A',
    explanation: 'Rapid quenching suppresses carbon diffusion; FCC austenite shears into a supersaturated, highly strained BCT lattice known as martensite, conferring extreme hardness and brittleness.'
  },
  {
    questionId: 'MCQ-MT-02',
    discipline: 'Materials & Metallurgical',
    topic: 'Crystallography & Dislocations',
    questionText: 'Which crystal structure exhibits the highest ductility at room temperature due to possessing 12 close-packed slip systems ({111}<110>)?',
    options: [
      { key: 'A', text: 'Hexagonal Close-Packed (HCP)' },
      { key: 'B', text: 'Face-Centered Cubic (FCC)' },
      { key: 'C', text: 'Body-Centered Orthorhombic' },
      { key: 'D', text: 'Simple Cubic' }
    ],
    correctAnswer: 'B',
    explanation: 'FCC metals (Cu, Al, Ni, Au) have 4 {111} slip planes with 3 <110> directions each, providing 12 independent slip systems without a sharp ductile-to-brittle transition temperature.'
  },
  {
    questionId: 'MCQ-MT-03',
    discipline: 'Materials & Metallurgical',
    topic: 'Aerospace Superalloys',
    questionText: 'Why are single-crystal nickel-based superalloys (such as CMSX-4) utilized for modern gas turbine blades in defence engines?',
    options: [
      { key: 'A', text: 'Elimination of grain boundaries prevents high-temperature grain boundary sliding and creep cavitation' },
      { key: 'B', text: 'They are lighter than structural fiberglass' },
      { key: 'C', text: 'They do not require thermal barrier coatings' },
      { key: 'D', text: 'They melt at room temperature' }
    ],
    correctAnswer: 'A',
    explanation: 'Grain boundaries are primary sites of creep failure and diffusion-assisted void coalescence at high temperatures (above 1000°C); eliminating them yields superior creep rupture life.'
  },

  // ==========================================
  // PHYSICS (PH)
  // ==========================================
  {
    questionId: 'MCQ-PH-01',
    discipline: 'Physics',
    topic: 'Quantum Mechanics',
    questionText: 'What quantum phenomenon allows subatomic particles with energy E to traverse a finite potential barrier V_0 where E < V_0?',
    options: [
      { key: 'A', text: 'Quantum Tunneling due to non-zero exponential decay of the wave function within the barrier' },
      { key: 'B', text: 'Thermal runaway over the barrier' },
      { key: 'C', text: 'Classical elastic rebound' },
      { key: 'D', text: 'Total internal reflection without evanescent fields' }
    ],
    correctAnswer: 'A',
    explanation: 'Inside the barrier where V_0 > E, the time-independent Schrödinger equation yields an evanescent wave function psi(x) ~ exp(-kappa * x), leaving a finite probability of transmission on the other side.'
  },
  {
    questionId: 'MCQ-PH-02',
    discipline: 'Physics',
    topic: 'Electromagnetism',
    questionText: 'In Maxwell’s equations, which term did James Clerk Maxwell introduce into Ampere’s Law to ensure mathematical consistency with charge conservation (continuity equation)?',
    options: [
      { key: 'A', text: 'Magnetic monopole current' },
      { key: 'B', text: 'Displacement current density (epsilon_0 * dE/dt)' },
      { key: 'C', text: 'Lorentz force gauge parameter' },
      { key: 'D', text: 'Ohmic conduction tensor' }
    ],
    correctAnswer: 'B',
    explanation: 'Maxwell added the displacement current term J_D = epsilon_0 * dE/dt to Ampère’s law curl(B) = mu_0 * (J + J_D), ensuring div(curl(B)) = 0 and yielding electromagnetic wave propagation.'
  },
  {
    questionId: 'MCQ-PH-03',
    discipline: 'Physics',
    topic: 'Optics & Lasers',
    questionText: 'What fundamental condition must be satisfied in an optical cavity to achieve laser amplification via stimulated emission?',
    options: [
      { key: 'A', text: 'Population Inversion where upper energy state population exceeds lower state population (N_2 > N_1)' },
      { key: 'B', text: 'Thermal equilibrium defined by the Boltzmann distribution' },
      { key: 'C', text: 'Complete absorption of all incident photons' },
      { key: 'D', text: 'Zero optical feedback from cavity mirrors' }
    ],
    correctAnswer: 'A',
    explanation: 'At thermal equilibrium, N_2 < N_1. To overcome absorption and achieve stimulated emission dominance, population inversion (N_2 > N_1) must be sustained by external pumping.'
  },

  // ==========================================
  // MATHEMATICS & OPERATIONS RESEARCH (MA)
  // ==========================================
  {
    questionId: 'MCQ-MA-01',
    discipline: 'Mathematics / Operations Research',
    topic: 'Linear Algebra',
    questionText: 'For an N x N real symmetric matrix A, which fundamental spectral property always holds true?',
    options: [
      { key: 'A', text: 'All eigenvalues are strictly imaginary' },
      { key: 'B', text: 'All eigenvalues are real, and eigenvectors corresponding to distinct eigenvalues are mutually orthogonal' },
      { key: 'C', text: 'The determinant of A must equal 0' },
      { key: 'D', text: 'Matrix A cannot be diagonalized' }
    ],
    correctAnswer: 'B',
    explanation: 'The Spectral Theorem for real symmetric matrices guarantees that all eigenvalues are real and the matrix can be orthogonally diagonalized by a matrix of orthonormal eigenvectors (A = Q * Lambda * Q^T).'
  },
  {
    questionId: 'MCQ-MA-02',
    discipline: 'Mathematics / Operations Research',
    topic: 'Linear Programming & Optimization',
    questionText: 'In the Simplex algorithm for linear programming, what condition signals that an optimal solution has been reached in a maximization problem?',
    options: [
      { key: 'A', text: 'All reduced costs (c_j - z_j) in the objective row are non-positive (≤ 0)' },
      { key: 'B', text: 'All basic variables equal zero' },
      { key: 'C', text: 'The pivot element becomes negative' },
      { key: 'D', text: 'Dual variables become unbounded' }
    ],
    correctAnswer: 'A',
    explanation: 'In a maximization LP tableau, when all reduced costs c_j - z_j ≤ 0, no non-basic variable can enter the basis to increase the objective value, confirming optimality.'
  },
  {
    questionId: 'MCQ-MA-03',
    discipline: 'Mathematics / Operations Research',
    topic: 'Calculus & Vector Theorems',
    questionText: 'Stokes’ Theorem relates which two integrals for a vector field F over an oriented surface S bounded by a closed curve C?',
    options: [
      { key: 'A', text: 'Line integral of F along C equals surface integral of curl(F) over S' },
      { key: 'B', text: 'Surface integral of F equals volume integral of div(F)' },
      { key: 'C', text: 'Double integral of F equals zero everywhere' },
      { key: 'D', text: 'Gradient of F equals line integral along C' }
    ],
    correctAnswer: 'A',
    explanation: 'Stokes’ theorem states integral_C F · dr = integral_S (curl F) · dS, connecting circulation around boundary C to the flux of curl(F) through surface S.'
  }
];

// Helper to resolve candidates discipline to the question bank discipline categories
export function matchMcqDiscipline(candidateDiscipline = '') {
  const d = String(candidateDiscipline || '').toLowerCase().trim();
  if (/comp|software|cse|it|information tech/i.test(d)) return 'Computer Science';
  if (/ai|artificial intel|machine learn|deep learn/i.test(d)) return 'AI/ML';
  if (/data sci|data analy|big data/i.test(d)) return 'Data Science';
  if (/ece|electronic|embedded|vlsi|telecom/i.test(d)) return 'Electronics';
  if (/eee|electrical|power sys/i.test(d)) return 'Electrical';
  if (/mech|cad|thermo|automobile|manufacturing/i.test(d)) return 'Mechanical';
  if (/aero|avionics|space|flight/i.test(d)) return 'Aerospace';
  if (/chem|process eng/i.test(d)) return 'Chemical';
  if (/civil|structur|construct/i.test(d)) return 'Civil';
  if (/metallurg|material/i.test(d)) return 'Materials & Metallurgical';
  if (/physic/i.test(d)) return 'Physics';
  if (/math|operat.*research|statist/i.test(d)) return 'Mathematics / Operations Research';
  return 'Computer Science'; // Safe default
}

// Generate 10 unique, discipline-relevant MCQs without duplicates
export function getMcqQuestionsForCandidate(candidateDiscipline = '', count = 10) {
  const targetCategory = matchMcqDiscipline(candidateDiscipline);

  // Filter pool prioritizing target category
  let pool = MCQ_QUESTION_BANK.filter(q => q.discipline.toLowerCase() === targetCategory.toLowerCase());

  // If pool has fewer than required count, supplement with closely related categories
  if (pool.length < count) {
    if (targetCategory === 'AI/ML' || targetCategory === 'Data Science') {
      const extra = MCQ_QUESTION_BANK.filter(q => q.discipline === 'Computer Science' || q.discipline === 'Mathematics / Operations Research');
      pool = [...pool, ...extra];
    } else if (targetCategory === 'Aerospace') {
      const extra = MCQ_QUESTION_BANK.filter(q => q.discipline === 'Mechanical' || q.discipline === 'Physics');
      pool = [...pool, ...extra];
    } else if (targetCategory === 'Electronics') {
      const extra = MCQ_QUESTION_BANK.filter(q => q.discipline === 'Electrical' || q.discipline === 'Physics');
      pool = [...pool, ...extra];
    } else if (targetCategory === 'Electrical') {
      const extra = MCQ_QUESTION_BANK.filter(q => q.discipline === 'Electronics' || q.discipline === 'Physics');
      pool = [...pool, ...extra];
    } else {
      const extra = MCQ_QUESTION_BANK.filter(q => q.discipline !== targetCategory);
      pool = [...pool, ...extra];
    }
  }

  // Deduplicate pool by questionId
  const uniquePool = [];
  const seenIds = new Set();
  for (const q of pool) {
    if (!seenIds.has(q.questionId)) {
      seenIds.add(q.questionId);
      uniquePool.push(q);
    }
  }

  // Shuffle without replacement (Fisher-Yates)
  const shuffled = [...uniquePool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  // Take exactly 10 questions
  const selected = shuffled.slice(0, Math.min(count, shuffled.length));

  // If still fewer than count (unlikely), fill from entire bank
  if (selected.length < count) {
    for (const q of MCQ_QUESTION_BANK) {
      if (!selected.some(s => s.questionId === q.questionId)) {
        selected.push(q);
        if (selected.length >= count) break;
      }
    }
  }

  return balanceAnswerPositions(selected);
}

// Re-order each question's options so the right answer lands on A, B, C and D about equally often.
function balanceAnswerPositions(questions) {
  const letters = ['A', 'B', 'C', 'D'];
  const targets = [];
  while (targets.length < questions.length) targets.push(...letters);
  targets.length = questions.length;
  for (let i = targets.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [targets[i], targets[j]] = [targets[j], targets[i]];
  }
  return questions.map((q, idx) => {
    const opts = (q.options || []).map(o => ({ ...o }));
    if (opts.length !== 4) return q;
    const correctOpt = opts.find(o => o.key === q.correctAnswer);
    if (!correctOpt) return q;
    const others = opts.filter(o => o !== correctOpt);
    for (let i = others.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [others[i], others[j]] = [others[j], others[i]];
    }
    const pos = letters.indexOf(targets[idx]);
    const arranged = [];
    let o = 0;
    for (let k = 0; k < 4; k++) arranged.push(k === pos ? correctOpt : others[o++]);
    return { ...q, options: arranged.map((opt, k) => ({ ...opt, key: letters[k] })), correctAnswer: letters[pos] };
  });
}

// Authoritative backend scoring: score out of 10
export function evaluateMcqAnswers(questions = [], candidateAnswers = {}) {
  let score = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;

  const breakdown = questions.map((q, idx) => {
    const qKey = q.questionId || q.id || `q_${idx}`;
    const selected = (
      candidateAnswers[q.questionId] ||
      candidateAnswers[q.id] ||
      candidateAnswers[qKey] ||
      candidateAnswers[`q_${idx}`] ||
      candidateAnswers[idx] ||
      ''
    ).trim().toUpperCase();
    const correct = (q.correctAnswer || '').trim().toUpperCase();
    const isAnswered = Boolean(selected);
    const isCorrect = isAnswered && selected === correct;

    if (!isAnswered) {
      unansweredCount++;
    } else if (isCorrect) {
      correctCount++;
      score += 1.0;
    } else {
      incorrectCount++;
    }

    return {
      id: q.questionId || q.id,
      questionId: q.questionId || q.id,
      questionNumber: idx + 1,
      question: q.questionText || q.question || '',
      questionText: q.questionText || q.question || '',
      options: q.options,
      selectedAnswer: selected || null,
      candidateAnswer: selected || null,
      correctAnswer: correct,
      isCorrect,
      isUnanswered: !isAnswered,
      marksAwarded: isCorrect ? 1.0 : 0.0,
      maxMarks: 1.0,
      topic: q.topic,
      explanation: q.explanation || ''
    };
  });

  const totalScore = Number(score.toFixed(1));
  const isEligible = totalScore >= 5.0; // Strictly >= 5.0 qualifies

  return {
    score: totalScore,
    maxScore: 10.0,
    qualifyingScore: 5.0,
    isEligible,
    eligibilityStatus: isEligible ? 'QUALIFIED' : 'NOT_QUALIFIED',
    correctCount,
    incorrectCount,
    unansweredCount,
    totalQuestions: questions.length,
    breakdown
  };
}

// Sanitize questions for candidate before submission (strip correctAnswer and explanation)
export function sanitizeQuestionsForCandidate(questions = []) {
  return questions.map((q, idx) => ({
    id: q.questionId || q.id || `q_${idx}`,
    questionId: q.questionId || q.id || `q_${idx}`,
    questionNumber: idx + 1,
    question: q.questionText || q.question || '',
    questionText: q.questionText || q.question || '',
    options: (q.options || []).map(opt => ({ key: opt.key, text: opt.text })),
    topic: q.topic,
    discipline: q.discipline
  }));
}

export const QUALIFYING_CUTOFF_SCORE = 5.0;
export const getRandomMcqQuestions = getMcqQuestionsForCandidate;
export const evaluateMcqSubmission = evaluateMcqAnswers;
export const sanitizeMcqForCandidate = sanitizeQuestionsForCandidate;
