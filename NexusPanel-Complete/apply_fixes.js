const fs = require('fs');

// ─────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────
function makeRubric(items) {
  const total = items.reduce((s, i) => s + i.marks, 0);
  if (total !== 10) throw new Error('Rubric does not total 10: ' + JSON.stringify(items));
  return items;
}

// ─────────────────────────────────────────────────
// FIX CATALOGUE  –  key = questionId
// ─────────────────────────────────────────────────
const FIXES = {

  // ── MINOR: CS-SET-03-Q01 ── ACID properties – balanced rubric ──────────
  'CS-SET-03-Q01': {
    rubric: makeRubric([
      { criterion: 'Atomicity — all-or-nothing execution, rollback on failure', marks: 3, expected: 'Candidate defines Atomicity and explains what happens on failure (complete rollback).' },
      { criterion: 'Consistency — DB must move between valid states only', marks: 2, expected: 'Candidate explains that integrity constraints are maintained before and after the transaction.' },
      { criterion: 'Isolation — concurrent transactions do not interfere', marks: 3, expected: 'Candidate explains that transactions execute as if they were serial, covering isolation levels if needed.' },
      { criterion: 'Durability — committed data survives failures', marks: 2, expected: 'Candidate explains persistence via WAL/disk flush even after crash.' }
    ]),
    expectedConcepts: ['Atomicity', 'Consistency', 'Isolation', 'Durability', 'Transactions', 'Reliability'],
    expectedReasoning: [
      'Define each property precisely.',
      'Explain the failure scenario each property prevents.',
      'Connect the properties to the mechanisms that enforce them (e.g., WAL for Atomicity and Durability, locking for Isolation).'
    ],
    partialCreditGuidance: [
      'Award 1.5/3 for Atomicity if definition is correct but rollback mechanism is not mentioned.',
      'Award 1/2 for Isolation if the candidate names isolation but cannot distinguish levels.',
      'Award 1/2 for Durability if WAL or disk persistence is not mentioned.'
    ],
    acceptableAlternatives: [
      'Candidate may explain Isolation using snapshot isolation or MVCC rather than locking.',
      'Candidate may describe Durability via replication rather than WAL.'
    ]
  },

  // ── MINOR: CS-SET-03-Q20 ── Denormalization – include OLAP context ──────
  'CS-SET-03-Q20': {
    modelAnswer: 'To improve read performance by reducing expensive JOIN operations at the cost of write performance and additional storage. Particularly common in OLAP/data-warehouse workloads where tables are pre-joined or pre-aggregated for fast analytical queries. Trade-offs include increased update complexity and risk of data anomalies.',
    expectedConcepts: ['Denormalization', 'Read Performance', 'JOIN Reduction', 'OLAP', 'Data Warehousing', 'Trade-offs'],
    expectedReasoning: [
      'Identify that normalization creates many small tables requiring JOINs.',
      'Explain that denormalization pre-merges data to reduce JOIN cost.',
      'State the key trade-off: faster reads, slower writes, potential anomalies.',
      'Contextualise: OLAP/reporting systems vs OLTP systems.'
    ],
    rubric: makeRubric([
      { criterion: 'Correct reason: reducing expensive JOIN operations', marks: 3, expected: 'Candidate explains that normalised schemas require multi-table JOINs that are expensive at scale.' },
      { criterion: 'Read vs write trade-off', marks: 3, expected: 'Candidate explicitly states write overhead and potential anomalies increase.' },
      { criterion: 'OLAP / data warehouse context', marks: 2, expected: 'Candidate mentions analytical or reporting use-cases where denormalization is standard practice.' },
      { criterion: 'Clarity and example', marks: 2, expected: 'Candidate gives a concrete example (e.g., a flattened fact table) or contrasts with OLTP.' }
    ]),
    partialCreditGuidance: [
      'Award 5/10 if candidate correctly identifies JOIN reduction but misses OLAP context.',
      'Award 7/10 if candidate covers JOIN reduction and trade-offs but gives no warehouse context.'
    ],
    acceptableAlternatives: [
      'Candidate may discuss pre-aggregated summary tables rather than flat joins — both are valid denormalization strategies.'
    ]
  },

  // ── MINOR: CS-SET-04-Q01 ── OSI layers – graduated rubric ───────────────
  'CS-SET-04-Q01': {
    questionType: 'EXPLANATION',
    rubric: makeRubric([
      { criterion: 'Lower layers: Physical, Data Link, Network (correctly named and ordered)', marks: 3, expected: 'Candidate names and orders all three lower layers without error.' },
      { criterion: 'Transport layer: correctly identified and described', marks: 2, expected: 'Candidate identifies Transport (Layer 4) and notes its role in end-to-end delivery (TCP/UDP).' },
      { criterion: 'Upper layers: Session, Presentation, Application (correctly named and ordered)', marks: 3, expected: 'Candidate names and orders all three upper layers without error.' },
      { criterion: 'Mnemonic or overall correctness of full 7-layer sequence', marks: 2, expected: 'Candidate presents all 7 in correct order. Award 2 for perfect sequence, 1 for one transposition error.' }
    ]),
    expectedConcepts: ['OSI Model', 'Layered Networking', 'Physical Layer', 'Data Link', 'Network', 'Transport', 'Session', 'Presentation', 'Application'],
    expectedReasoning: [
      'Recall the 7-layer model from bottom to top.',
      'Understand the function of each layer (optional but earns full marks on upper/lower layer criteria).',
      'Distinguish transport (Layer 4) from network (Layer 3).'
    ],
    partialCreditGuidance: [
      'Award 1/3 for lower layers if only one is named correctly.',
      'Award 1/3 for upper layers if Session/Presentation/Application are named but in wrong order.',
      'Award 0 for Transport if the candidate omits it entirely — it is the pivotal layer.',
      'Deduct 0.5 marks per transposition error in the full sequence (criterion 4).'
    ],
    acceptableAlternatives: [
      'TCP/IP 4-layer model mapping is acceptable as supplementary context but is not a substitute for the 7-layer OSI answer.'
    ]
  },

  // ── MINOR: CS-SET-04-Q10 ── DORA – balanced rubric ───────────────────────
  'CS-SET-04-Q10': {
    rubric: makeRubric([
      { criterion: 'Discover — client broadcasts to find DHCP servers', marks: 3, expected: 'Candidate explains that client sends a broadcast DHCPDISCOVER on UDP port 67 with no IP yet assigned.' },
      { criterion: 'Offer — server proposes an IP address and lease', marks: 3, expected: 'Candidate explains server responds with DHCPOFFER containing proposed IP, subnet mask, gateway, and lease time.' },
      { criterion: 'Request — client selects and requests the offered IP', marks: 2, expected: 'Candidate explains client broadcasts DHCPREQUEST to accept the specific offer (others are declined implicitly).' },
      { criterion: 'Acknowledge — server confirms the lease', marks: 2, expected: 'Candidate explains server sends DHCPACK confirming the IP lease and parameters.' }
    ]),
    expectedConcepts: ['DHCP', 'DORA', 'Discover', 'Offer', 'Request', 'Acknowledge', 'Dynamic IP', 'Broadcast', 'UDP'],
    expectedReasoning: [
      'Explain the 4-step handshake that bootstraps an IP address for a new client.',
      'Note the use of broadcast at the Discover and Request steps (client has no IP yet).',
      'Distinguish the Offer (server-side proposal) from the Acknowledge (server-side confirmation after client Request).'
    ],
    partialCreditGuidance: [
      'Award 1.5/3 for Discover if the broadcast nature is missing but the step purpose is correct.',
      'Award 1.5/3 for Offer if lease details (subnet/gateway) are omitted but IP proposal is described.',
      'Award 1/2 for Request if candidate cannot explain why a broadcast is used at this step.',
      'Award 1/2 for Acknowledge if candidate treats it as equivalent to Offer without explaining it finalises the lease.'
    ],
    acceptableAlternatives: [
      'Candidate may refer to DHCPv6 SARR (Solicit, Advertise, Request, Reply) as the IPv6 equivalent — acceptable as a comparison.'
    ]
  },

  // ── MINOR: CS-SET-05-Q15 ── Amdahl's Law – fix questionType ─────────────
  'CS-SET-05-Q15': {
    questionType: 'EXPLANATION',
    rubric: makeRubric([
      { criterion: 'Correct statement of Amdahl\'s Law formula: Speedup = 1 / ((1−P) + P/S)', marks: 3, expected: 'Candidate states or derives the formula, defining P (parallelizable fraction) and S (number of processors).' },
      { criterion: 'Explanation of the serial bottleneck — why 100% speedup is impossible', marks: 3, expected: 'Candidate explains that the (1−P) serial portion fundamentally limits the maximum achievable speedup regardless of S.' },
      { criterion: 'Practical implication — diminishing returns with more processors', marks: 2, expected: 'Candidate notes that beyond a threshold, adding more processors yields negligible gain.' },
      { criterion: 'Example or application', marks: 2, expected: 'Candidate provides a concrete example (e.g., 80% parallel code → max 5× speedup with infinite processors).' }
    ]),
    expectedConcepts: ['Amdahl\'s Law', 'Parallel Speedup', 'Serial Fraction', 'Diminishing Returns', 'Parallelism'],
    expectedReasoning: [
      'State the formula and define each variable.',
      'Derive the limiting case (S → ∞): Speedup ≤ 1/(1−P).',
      'Explain why real programs always have a serial portion that caps improvement.',
      'Apply the formula to a concrete example.'
    ],
    partialCreditGuidance: [
      'Award 6/10 if formula is stated correctly but no discussion of the serial bottleneck limit.',
      'Award 8/10 if all theoretical elements are correct but no practical example is given.'
    ],
    acceptableAlternatives: [
      'Gustafson\'s Law (scales problem size with more processors) is an acceptable counterpoint that should receive credit if correctly described as a complementary law.'
    ]
  },

  // ── MINOR: CS-SET-10-Q10 ── HTTP Methods – balanced rubric ──────────────
  'CS-SET-10-Q10': {
    rubric: makeRubric([
      { criterion: 'GET — safe and idempotent read, retrieves resource without side effects', marks: 3, expected: 'Candidate states GET is used to retrieve a resource and must not modify server state (safe + idempotent).' },
      { criterion: 'POST — non-idempotent create/submit, typically with a request body', marks: 3, expected: 'Candidate explains POST creates a resource or submits data; repeated calls may create multiple entries.' },
      { criterion: 'PUT/PATCH — idempotent update (full vs partial)', marks: 2, expected: 'Candidate distinguishes PUT (full replacement) from PATCH (partial update); both are idempotent.' },
      { criterion: 'DELETE — idempotent removal of a resource', marks: 2, expected: 'Candidate explains DELETE removes the specified resource; calling it twice on the same resource is safe (404 on second call).' }
    ]),
    expectedConcepts: ['HTTP Methods', 'REST', 'Idempotency', 'Safety', 'GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    expectedReasoning: [
      'Map each HTTP verb to its CRUD operation.',
      'Distinguish safe methods (no side effects) from idempotent methods (repeated calls = same result).',
      'Identify which methods carry a request body (POST, PUT, PATCH) vs those that do not (GET, DELETE).'
    ],
    partialCreditGuidance: [
      'Award 1.5/3 for GET if candidate identifies read-only purpose but cannot explain idempotency.',
      'Award 1.5/3 for POST if candidate identifies creation but confuses it with PUT.',
      'Award 1/2 for PUT/PATCH if candidate conflates the two without explaining partial vs full update.'
    ],
    acceptableAlternatives: [
      'Candidate may also mention HEAD, OPTIONS, or CONNECT if additional methods are discussed accurately as a bonus, but the primary 4 are required.'
    ]
  },

  // ── MINOR: CS-SET-10-Q20 ── Traceroute – fix questionType + rubric ──────
  'CS-SET-10-Q20': {
    questionType: 'EXPLANATION',
    expectedConcepts: ['Traceroute', 'TTL', 'ICMP', 'Routing', 'UDP', 'Hop-by-Hop', 'Network Diagnostics'],
    expectedReasoning: [
      'Explain that TTL (Time To Live) is a field in the IP header decremented at each hop.',
      'Explain that when TTL reaches 0, the router discards the packet and sends an ICMP "Time Exceeded" message back to the sender.',
      'Explain how Traceroute exploits this by sending packets with TTL=1, 2, 3, … revealing each intermediate router.'
    ],
    rubric: makeRubric([
      { criterion: 'TTL mechanism — TTL is decremented at each hop and packet is discarded at 0', marks: 3, expected: 'Candidate correctly describes TTL decrement and discard behaviour.' },
      { criterion: 'ICMP Time Exceeded response — discarding router sends ICMP back to source', marks: 3, expected: 'Candidate explains that the discarding router\'s IP is revealed via the ICMP message.' },
      { criterion: 'Iterative TTL increment — how Traceroute uses TTL=1,2,3,… to reveal each hop', marks: 3, expected: 'Candidate explains the iterative probing strategy that builds the path one hop at a time.' },
      { criterion: 'Application and limitations', marks: 1, expected: 'Candidate mentions use in network diagnostics or notes limitations (ICMP-blocking firewalls, asymmetric routes).' }
    ]),
    partialCreditGuidance: [
      'Award 5/10 if candidate understands TTL decrement but cannot explain ICMP Time Exceeded.',
      'Award 7/10 if candidate explains the mechanism correctly but cannot explain why some hops show "* * *" (firewall/ICMP blocking).'
    ],
    acceptableAlternatives: [
      'Windows Tracert uses ICMP Echo Requests instead of UDP; Unix/Linux Traceroute uses UDP by default. Both are acceptable descriptions of the same TTL-based mechanism.'
    ]
  },

  // ── MAJOR: CS-SET-19-Q15 ── Containerization/Docker ─────────────────────
  'CS-SET-19-Q15': {
    expectedConcepts: ['Docker', 'Containerization', 'Dockerfile', 'Base Image', 'Layers', 'CMD/ENTRYPOINT', 'Multi-stage Build', 'Port Exposure'],
    expectedReasoning: [
      'Explain the purpose of containerization (packaging app + dependencies for portability).',
      'Walk through the key Dockerfile instructions in logical order.',
      'Discuss optimizations: lightweight base images, layer caching, multi-stage builds.',
      'Explain how the container is built (docker build) and run (docker run).'
    ],
    rubric: makeRubric([
      { criterion: 'Correct base image selection — lightweight (Alpine, Debian-slim) with justification', marks: 2, expected: 'Candidate selects an appropriate minimal base image and explains why (small attack surface, small size).' },
      { criterion: 'Essential Dockerfile instructions — COPY, RUN (install deps), EXPOSE, CMD/ENTRYPOINT', marks: 4, expected: 'Candidate mentions all key instructions in correct logical order: FROM, RUN, COPY, EXPOSE, CMD.' },
      { criterion: 'Build optimization — layer caching (COPY package.json first) or multi-stage builds', marks: 2, expected: 'Candidate explains copying dependency manifest first so Docker caches dependency layer, or uses multi-stage to exclude build tools from final image.' },
      { criterion: 'Practical correctness — resulting container is correctly runnable', marks: 2, expected: 'Candidate\'s described Dockerfile, if executed, would produce a runnable container (correct port, entry command).' }
    ]),
    partialCreditGuidance: [
      'Award 5/10 if candidate knows FROM, RUN, COPY, CMD but cannot discuss caching or multi-stage.',
      'Award 7/10 if all instructions are correct but no mention of image size optimization.',
      'Award 8/10 if multi-stage build is described but EXPOSE is omitted.'
    ],
    acceptableAlternatives: [
      'Podman or Buildah are acceptable alternatives to Docker with identical Dockerfile syntax.',
      'Using ENTRYPOINT + CMD combination instead of CMD alone is acceptable and should receive full marks.'
    ]
  },

  // ── MAJOR: CS-SET-19-Q20 ── Production Monitoring ────────────────────────
  'CS-SET-19-Q20': {
    expectedConcepts: ['APM', 'Observability', 'Metrics', 'Logs', 'Traces', 'Alerting', 'Health Checks', 'SLO/SLA', 'ELK Stack', 'Datadog'],
    expectedReasoning: [
      'Explain the three pillars of observability: Metrics, Logs, and Traces.',
      'Describe how each pillar is collected and what it reveals (e.g., metrics for CPU/latency, logs for errors, traces for request flow).',
      'Explain health check endpoints and how load balancers and orchestrators use them.',
      'Describe how alerting is configured (thresholds, SLOs) and who gets notified.'
    ],
    rubric: makeRubric([
      { criterion: 'Metrics collection — identifying APM/monitoring tools and key system metrics', marks: 3, expected: 'Candidate names tools (Datadog, Prometheus, CloudWatch) and key metrics (latency p99, error rate, CPU, memory).' },
      { criterion: 'Log aggregation — centralised logging and structured log format', marks: 2, expected: 'Candidate describes centralised log aggregation (ELK/Splunk/CloudWatch Logs) and mentions structured/JSON logs.' },
      { criterion: 'Health check endpoints — /health or /readiness probes', marks: 2, expected: 'Candidate explains that the service exposes a health endpoint polled by load balancers or Kubernetes readiness probes.' },
      { criterion: 'Alerting strategy — thresholds, on-call, SLO-based', marks: 2, expected: 'Candidate describes configuring alerts on error rate or latency breaches with on-call escalation (PagerDuty).' },
      { criterion: 'Distributed tracing — correlating requests across services', marks: 1, expected: 'Candidate mentions distributed tracing (Jaeger, Zipkin, OpenTelemetry) for end-to-end request tracking.' }
    ]),
    partialCreditGuidance: [
      'Award 5/10 if candidate only mentions a monitoring tool by name without explaining what it measures.',
      'Award 7/10 if metrics and logging are covered well but health checks and alerting are missing.',
      'Award 8/10 if observability pillars are well described but distributed tracing is omitted.'
    ],
    acceptableAlternatives: [
      'Prometheus + Grafana is an equally valid stack to Datadog for metrics and dashboards.',
      'Loki + Grafana is a valid alternative to ELK for log aggregation.'
    ]
  }
};

// ─────────────────────────────────────────────────
// SET-20 QUESTION-SPECIFIC METADATA  (20 questions)
// ─────────────────────────────────────────────────
const SET20_FIXES = {

  'CS-SET-20-Q01': {
    expectedConcepts: ['Virtual Memory', 'Paging', 'TLB', 'Page Fault', 'CPU Cache', 'Disk I/O', 'Memory Hierarchy'],
    expectedReasoning: [
      'Explain how the CPU first checks the TLB for a fast virtual-to-physical address translation.',
      'On TLB miss, the MMU walks the page table in RAM.',
      'On page fault, the OS reads the page from disk to RAM and updates the page table.',
      'Explain how data then moves from RAM into L1/L2 cache for CPU access.'
    ],
    rubric: makeRubric([
      { criterion: 'TLB and MMU role — virtual to physical address translation path', marks: 3, expected: 'Candidate explains TLB hit (fast) vs miss (page table walk) and the MMU\'s role.' },
      { criterion: 'Page fault handling — OS intervention to load page from disk', marks: 4, expected: 'Candidate describes the trap to OS, disk read, page table update, and instruction restart.' },
      { criterion: 'Cache hierarchy involvement — data moves from RAM to L1/L2/L3', marks: 3, expected: 'Candidate explains that once in RAM, data is cached in CPU caches on access for subsequent speed.' }
    ]),
    partialCreditGuidance: ['Award 5/10 for correct paging description without explaining cache involvement.'],
    acceptableAlternatives: ['Candidate may describe the process for a specific ISA (x86) rather than generically.']
  },

  'CS-SET-20-Q02': {
    expectedConcepts: ['Load Balancing', 'Auto-scaling', 'Stateless Architecture', 'Caching', 'Database Sharding', 'CDN', 'High Availability'],
    expectedReasoning: [
      'Identify that 100k req/sec requires horizontal scaling across multiple servers.',
      'Design stateless application servers behind a load balancer so any server can handle any request.',
      'Add a caching layer (Redis/CDN) to absorb read-heavy traffic before it hits the DB.',
      'Scale the database with read replicas or sharding for write throughput.'
    ],
    rubric: makeRubric([
      { criterion: 'Load balancing — L4/L7 load balancer distributing across stateless workers', marks: 3, expected: 'Candidate describes a load balancer strategy (Round Robin, Least Connections) across stateless app servers.' },
      { criterion: 'Caching layer — Redis or CDN to reduce DB and compute pressure', marks: 3, expected: 'Candidate places a caching layer between the app and DB, explaining cache-aside or write-through.' },
      { criterion: 'Database scaling — read replicas, sharding, or connection pooling', marks: 2, expected: 'Candidate explains how the DB tier scales (read replicas for reads, sharding or partitioning for writes).' },
      { criterion: 'Reliability and failure handling — auto-scaling and health checks', marks: 2, expected: 'Candidate mentions auto-scaling triggers (CPU/request-rate), health checks, and multi-AZ redundancy.' }
    ]),
    partialCreditGuidance: ['Award 6/10 for good app-tier scaling without addressing DB tier bottleneck.'],
    acceptableAlternatives: ['Candidate may propose a microservices decomposition instead of a monolith with horizontal scaling.']
  },

  'CS-SET-20-Q03': {
    expectedConcepts: ['DNS Resolution', 'TCP Handshake', 'TLS Handshake', 'HTTP Request', 'OS Socket', 'Application Server', 'Web Browser'],
    expectedReasoning: [
      'Start from the browser: DNS lookup resolves the hostname to an IP.',
      'OS establishes a TCP connection (3-way handshake) and then TLS handshake for HTTPS.',
      'Browser sends HTTP GET; OS sends the data via the socket API to the NIC.',
      'Server receives, processes, queries DB if needed, and returns the HTTP response.'
    ],
    rubric: makeRubric([
      { criterion: 'DNS resolution — recursive lookup to find the server IP', marks: 2, expected: 'Candidate describes local cache check → recursive resolver → root/TLD → authoritative nameserver.' },
      { criterion: 'TCP and TLS establishment', marks: 3, expected: 'Candidate describes TCP 3-way handshake followed by TLS handshake (Certificate verification, session key exchange).' },
      { criterion: 'HTTP request and OS socket handling', marks: 3, expected: 'Candidate explains the browser sending an HTTP GET over the established socket, and the OS role in buffering and dispatching.' },
      { criterion: 'Server processing and response', marks: 2, expected: 'Candidate describes server receiving the request, processing (optionally DB query), and returning HTTP response including headers.' }
    ]),
    partialCreditGuidance: ['Award 5/10 if DNS and HTTP are described but TCP/TLS establishment is omitted.'],
    acceptableAlternatives: ['Candidate may describe HTTP/2 or HTTP/3 (QUIC/UDP) as the transport — both are valid modern answers.']
  },

  'CS-SET-20-Q04': {
    expectedConcepts: ['B-Trees', 'Random I/O', 'LSM-Trees', 'Sequential I/O', 'RDBMS', 'NoSQL', 'Disk Access Patterns'],
    expectedReasoning: [
      'RDBMS (PostgreSQL, MySQL) uses B-Tree indexes — balanced, supports random reads and writes, causing random disk seeks.',
      'NoSQL (Cassandra, RocksDB) uses LSM-Trees — writes go to an in-memory memtable then are flushed sequentially (SSTables), making writes fast but compaction costly.',
      'Sequential I/O is faster than random I/O on both HDDs and SSDs, explaining the write throughput advantage of LSM-based stores.'
    ],
    rubric: makeRubric([
      { criterion: 'RDBMS B-Tree storage — random I/O for reads and writes', marks: 3, expected: 'Candidate explains B-Tree random access pattern and why it bottlenecks on write-heavy workloads.' },
      { criterion: 'NoSQL LSM-Tree storage — sequential writes via memtable + SSTables', marks: 4, expected: 'Candidate describes LSM-Tree write path: memtable → flush → SSTables → compaction.' },
      { criterion: 'I/O performance comparison — sequential vs random and practical impact', marks: 3, expected: 'Candidate explains that sequential writes are faster than random seeks, giving LSM-based stores better write throughput.' }
    ]),
    partialCreditGuidance: ['Award 5/10 if candidate correctly identifies random vs sequential I/O but cannot explain the LSM write path.'],
    acceptableAlternatives: ['Candidate may use RocksDB or LevelDB as LSM-Tree examples instead of Cassandra.']
  },

  'CS-SET-20-Q05': {
    expectedConcepts: ['Query Optimization', 'Database Indexes', 'Algorithmic Complexity', 'Caching', 'Load Balancing', 'Profiling', 'N+1 Query Problem'],
    expectedReasoning: [
      'First, profile to find the actual bottleneck (DB slow query log, APM traces).',
      'DB layer: add indexes on WHERE/JOIN columns, fix N+1 queries (eager loading), use query EXPLAIN.',
      'Algorithmic layer: identify O(N²) loops that can be replaced with hash maps or set operations.',
      'Infrastructure layer: add Redis caching for expensive reads, scale horizontally, or add a read replica.'
    ],
    rubric: makeRubric([
      { criterion: 'Profiling first — identify the bottleneck before optimizing', marks: 2, expected: 'Candidate mentions profiling tools (APM, EXPLAIN, slow query log) to find the actual source of slowness.' },
      { criterion: 'Database optimization — indexes, query rewrite, N+1 fix', marks: 3, expected: 'Candidate discusses adding indexes, fixing slow queries with EXPLAIN, and resolving N+1 query problems.' },
      { criterion: 'Algorithmic optimization — reducing time complexity', marks: 3, expected: 'Candidate identifies algorithmic inefficiency (e.g., O(N²) nested loop) and proposes a lower-complexity approach.' },
      { criterion: 'Infrastructure optimization — caching or horizontal scaling', marks: 2, expected: 'Candidate suggests Redis/CDN caching for expensive read queries or horizontal scaling as a last resort.' }
    ]),
    partialCreditGuidance: ['Award 5/10 if only one layer (e.g., just DB indexes) is addressed.'],
    acceptableAlternatives: ['Candidate may propose query result pagination or async processing as valid optimizations.']
  },

  'CS-SET-20-Q06': {
    expectedConcepts: ['Thread Scheduling', 'Context Switching', 'DB Locking', 'Priority Inversion', 'Connection Pooling', 'Deadlock'],
    expectedReasoning: [
      'OS scheduler preempts threads on a time quantum basis regardless of whether the thread holds a DB lock.',
      'If a thread holding a DB lock is preempted, all other threads waiting for that lock are blocked.',
      'Priority inversion occurs when a low-priority thread holds a lock a high-priority thread needs.',
      'Connection pools limit the number of threads that can simultaneously acquire DB connections.'
    ],
    rubric: makeRubric([
      { criterion: 'OS preemption while holding a DB lock — other threads blocked', marks: 3, expected: 'Candidate explains that the scheduler can preempt a lock-holding thread, blocking DB operations for all waiters.' },
      { criterion: 'Priority inversion — scheduling interacts badly with locking', marks: 3, expected: 'Candidate describes priority inversion and its consequences (high-priority task blocked by low-priority lock holder).' },
      { criterion: 'Connection pool management — limits concurrent DB connections', marks: 2, expected: 'Candidate explains connection pools manage the M:N mapping between application threads and DB connections.' },
      { criterion: 'Mitigation strategies — lock timeouts, shorter critical sections', marks: 2, expected: 'Candidate proposes reducing lock hold time, using optimistic locking, or applying priority inheritance.' }
    ]),
    partialCreditGuidance: ['Award 5/10 if preemption + blocking is explained but priority inversion is omitted.'],
    acceptableAlternatives: ['Candidate may discuss async/event-driven models (Node.js) that avoid thread blocking entirely.']
  },

  'CS-SET-20-Q07': {
    expectedConcepts: ['Garbage Collection', 'Stop-the-World Pauses', 'Heap Management', 'munmap', 'GC Tuning', 'JVM', 'Application Latency'],
    expectedReasoning: [
      'GC algorithms (mark-sweep, generational) must pause application threads (Stop-the-World) to safely walk the heap.',
      'This pause causes latency spikes visible to users.',
      'After GC, memory is returned to the application heap free list; large reductions may trigger the runtime to return pages to the OS via munmap.',
      'GC tuning (heap size, GC algorithm, pause targets) is critical for latency-sensitive applications.'
    ],
    rubric: makeRubric([
      { criterion: 'GC pause types — Stop-the-World and its impact on application latency', marks: 3, expected: 'Candidate explains STW pauses and their visibility as latency spikes in production.' },
      { criterion: 'Heap management — GC reclaims heap, runtime may return to OS', marks: 3, expected: 'Candidate explains that reclaimed memory goes back to the JVM/runtime heap free list, and large shrinkages may trigger OS page deallocation (munmap/VirtualFree).' },
      { criterion: 'GC algorithms and tuning — generational GC, G1, ZGC', marks: 2, expected: 'Candidate identifies modern low-pause GC algorithms (G1GC, ZGC, Shenandoah) and explains their design goal.' },
      { criterion: 'Practical impact and mitigation — heap sizing, off-heap storage', marks: 2, expected: 'Candidate mentions GC tuning levers (max heap size, GC log analysis) or off-heap alternatives (direct buffers).' }
    ]),
    partialCreditGuidance: ['Award 5/10 if STW pauses are described but OS page reclamation is not addressed.'],
    acceptableAlternatives: ['Candidate may discuss Python or Go GC models instead of JVM — all are valid.']
  },

  'CS-SET-20-Q08': {
    expectedConcepts: ['UDP', 'Reliability', 'Sequence Numbers', 'Acknowledgements', 'Retransmission', 'Timeout', 'Application-Layer Protocol'],
    expectedReasoning: [
      'UDP provides no delivery guarantees — it is fire-and-forget.',
      'If the application needs reliability, it must implement at the application layer: sequence numbers for ordering/deduplication, ACKs for confirmation, timeouts + retransmissions for loss recovery.',
      'This is exactly what TCP implements in the transport layer — the application essentially re-implements TCP selectively.'
    ],
    rubric: makeRubric([
      { criterion: 'UDP\'s lack of guarantees — fire-and-forget, no ordering or delivery', marks: 2, expected: 'Candidate correctly states that UDP provides no delivery, ordering, or duplicate-elimination guarantees.' },
      { criterion: 'Sequence numbers — for ordering and deduplication', marks: 3, expected: 'Candidate explains how application-layer sequence numbers allow the receiver to reorder and deduplicate packets.' },
      { criterion: 'Acknowledgements and retransmissions — for reliability', marks: 3, expected: 'Candidate describes sender waiting for ACK and retransmitting after a timeout if no ACK received.' },
      { criterion: 'Real-world examples — QUIC, DTLS, game networking, RTP', marks: 2, expected: 'Candidate gives an example of a protocol that does this (QUIC, DNS over UDP with retries, RTP for media).' }
    ]),
    partialCreditGuidance: ['Award 6/10 if ACK + retransmit is described but sequence numbers for ordering are omitted.'],
    acceptableAlternatives: ['QUIC (HTTP/3) is an excellent example — it builds reliability, ordering, and multiplexing on top of UDP.']
  },

  'CS-SET-20-Q09': {
    expectedConcepts: ['Loop Unrolling', 'Compiler Optimization', 'Branch Prediction', 'Instruction Cache', 'Pipeline Efficiency', 'Code Size vs Speed'],
    expectedReasoning: [
      'Loop unrolling replicates the loop body N times, reducing loop control overhead (branch + decrement each iteration).',
      'Fewer branch instructions mean fewer pipeline flushes from branch mispredictions, improving throughput.',
      'However, larger code size may cause instruction cache misses — the CPU fetches more cache lines.',
      'The optimizer must balance pipeline efficiency against I-cache pressure.'
    ],
    rubric: makeRubric([
      { criterion: 'What loop unrolling does — replicates body, reduces loop overhead', marks: 2, expected: 'Candidate explains that unrolling copies the loop body N times and adjusts the loop counter accordingly.' },
      { criterion: 'Pipeline benefit — fewer branch instructions, fewer mispredictions', marks: 3, expected: 'Candidate connects reduced branch count to fewer pipeline stalls and flushes from misprediction.' },
      { criterion: 'I-cache pressure — larger code may cause instruction cache misses', marks: 3, expected: 'Candidate explains that increased code size may evict other instructions from the L1 I-cache, causing cache misses.' },
      { criterion: 'Trade-off conclusion — when unrolling helps vs hurts', marks: 2, expected: 'Candidate states that unrolling is beneficial for small, hot loops and harmful for large codebases with tight I-cache budgets.' }
    ]),
    partialCreditGuidance: ['Award 6/10 if pipeline benefit is explained but I-cache pressure is not mentioned.'],
    acceptableAlternatives: ['Candidate may discuss auto-vectorization (SIMD) as an alternative compiler optimization with similar trade-offs.']
  },

  'CS-SET-20-Q10': {
    expectedConcepts: ['TLS', 'Argon2', 'JWT', 'OAuth2', 'OIDC', 'Identity Provider', 'Cryptography', 'Stateless Authentication'],
    expectedReasoning: [
      'Network layer: enforce TLS everywhere — no plaintext communication.',
      'Password storage: use Argon2 (or bcrypt/scrypt) — slow, salted, memory-hard hash.',
      'Session management: issue signed JWTs so servers can verify identity without session state.',
      'Authorization: delegate to an Identity Provider (OAuth2/OIDC) to separate auth concerns from business logic.'
    ],
    rubric: makeRubric([
      { criterion: 'Network security — TLS for all communication', marks: 2, expected: 'Candidate mandates TLS/HTTPS and explains it encrypts credentials in transit.' },
      { criterion: 'Credential storage — Argon2 or bcrypt with salt', marks: 3, expected: 'Candidate specifies a slow, salted hash function and explains why fast hashes (MD5/SHA1) are inadequate.' },
      { criterion: 'Token-based authentication — JWT issuance, signing, and validation', marks: 3, expected: 'Candidate explains JWTs are signed (HMAC or RSA), stateless, and validated by verifying the signature.' },
      { criterion: 'Identity Provider / delegation — OAuth2/OIDC', marks: 2, expected: 'Candidate mentions using an established IdP (Auth0, Cognito, Keycloak) rather than building auth from scratch.' }
    ]),
    partialCreditGuidance: ['Award 6/10 if TLS and password hashing are covered but JWT/IdP delegation is missing.'],
    acceptableAlternatives: ['Session cookies with HttpOnly/Secure flags are a valid alternative to JWTs for web-only applications.']
  },

  'CS-SET-20-Q11': {
    expectedConcepts: ['Semaphores', 'Distributed Locks', 'Zookeeper', 'Redis SETNX', 'IPC', 'Kernel', 'Network Latency', 'Consensus'],
    expectedReasoning: [
      'OS semaphores are kernel objects — they work within a single machine\'s shared memory/kernel.',
      'Distributed locks must coordinate across separate machines with no shared memory, requiring network consensus.',
      'Redis SETNX (SET if Not eXists) with TTL provides a fast but not perfectly safe distributed lock.',
      'Zookeeper uses Paxos-derived consensus for stronger correctness guarantees at the cost of higher latency.'
    ],
    rubric: makeRubric([
      { criterion: 'Semaphores — kernel-level, single machine, shared memory', marks: 3, expected: 'Candidate explains that semaphores operate within one OS kernel and cannot span machines.' },
      { criterion: 'Distributed locks — network-based, no shared memory, failure risk', marks: 3, expected: 'Candidate explains that distributed locks require a separate coordination service with network communication.' },
      { criterion: 'Implementation trade-offs — Redis TTL vs Zookeeper Paxos', marks: 2, expected: 'Candidate compares a fast/unsafe approach (Redis TTL) to a correct/slow approach (Zookeeper/etcd).' },
      { criterion: 'Failure scenarios — lock holder crashes, lease expiry, fencing tokens', marks: 2, expected: 'Candidate discusses what happens if a lock holder crashes (TTL expiry) and mentions fencing tokens for correctness.' }
    ]),
    partialCreditGuidance: ['Award 5/10 for correctly distinguishing scope (single-machine vs distributed) without implementation detail.'],
    acceptableAlternatives: ['etcd or Consul are valid alternatives to Zookeeper for distributed locking.']
  },

  'CS-SET-20-Q12': {
    expectedConcepts: ['Hypervisor', 'VT-x', 'cgroups', 'Namespaces', 'Docker', 'Guest OS', 'Container Isolation', 'Resource Overhead'],
    expectedReasoning: [
      'Type 1 Hypervisor (VMware ESXi, Xen) uses CPU hardware virtualization (VT-x) to run each VM with its own Guest OS and kernel.',
      'Docker containers share the Host OS kernel — isolation is provided by Linux namespaces (process, network, filesystem) and resource limits by cgroups.',
      'VMs have stronger isolation (separate kernels) but are heavier (GB-scale images, slower boot).',
      'Containers are lightweight (MB-scale, seconds to start) but a kernel exploit affects all containers.'
    ],
    rubric: makeRubric([
      { criterion: 'Hypervisor mechanism — VT-x hardware isolation, full Guest OS per VM', marks: 3, expected: 'Candidate explains hardware-assisted virtualization and that each VM runs its own full kernel.' },
      { criterion: 'Container mechanism — shared kernel, namespaces, cgroups', marks: 4, expected: 'Candidate correctly explains namespace isolation (PID, NET, MNT) and cgroup resource limits.' },
      { criterion: 'Performance and overhead comparison', marks: 2, expected: 'Candidate quantifies the difference: VM starts in minutes with GB images; containers in seconds with MB images.' },
      { criterion: 'Security trade-off — stronger isolation in VMs vs shared kernel risk in containers', marks: 1, expected: 'Candidate notes that VMs provide stronger security boundaries and containers have a shared kernel attack surface.' }
    ]),
    partialCreditGuidance: ['Award 5/10 if VM vs container differences are described conceptually without mentioning namespaces/cgroups.'],
    acceptableAlternatives: ['Candidate may describe gVisor or Kata Containers as a middle-ground approach.']
  },

  'CS-SET-20-Q13': {
    expectedConcepts: ['Hash Table', 'Big-O Complexity', 'Cache Miss', 'CPU Cache Line', 'RAM Latency', 'Collision Handling'],
    expectedReasoning: [
      'Hash Table has O(1) average lookup using hashing; worst case O(N) with all keys colliding.',
      'Space complexity is O(N).',
      'On a hardware cache miss, the CPU stalls, the memory controller fetches a cache line (64 bytes) from RAM (~100ns latency), and the evicted line is written back if dirty.',
      'Hash tables are cache-unfriendly due to random memory access patterns (pointer chasing on chaining).'
    ],
    rubric: makeRubric([
      { criterion: 'Time complexity — O(1) average, O(N) worst-case, with explanation', marks: 3, expected: 'Candidate states both average and worst cases and explains that worst case occurs with hash collisions (all keys same bucket).' },
      { criterion: 'Space complexity — O(N)', marks: 1, expected: 'Candidate states O(N) space proportional to number of elements stored.' },
      { criterion: 'CPU cache miss mechanism — stall, fetch cache line from RAM', marks: 4, expected: 'Candidate explains: CPU checks L1→L2→L3 cache, on miss stalls, memory controller fetches 64-byte cache line from DRAM (~100ns).' },
      { criterion: 'Cache-friendliness of hash tables vs arrays', marks: 2, expected: 'Candidate notes that hash tables with chaining cause pointer chasing (cache-unfriendly) while open-addressing is more cache-friendly.' }
    ]),
    partialCreditGuidance: ['Award 5/10 for correct complexity and cache-miss description without cache-friendliness analysis.'],
    acceptableAlternatives: ['Candidate may discuss open addressing (linear probing) as cache-friendlier than chaining.']
  },

  'CS-SET-20-Q14': {
    expectedConcepts: ['BST', 'B-Tree', 'Branching Factor', 'Disk I/O', 'Tree Height', 'Database Index', 'Random Access'],
    expectedReasoning: [
      'A BST has branching factor 2 — for N elements, height is O(log₂ N), requiring O(log N) disk I/O.',
      'A B-Tree has branching factor M (typically 100–1000) — height is O(log_M N), drastically reducing disk I/O.',
      'Each disk access (random seek) dominates query time (~10ms HDD, ~0.1ms SSD) — fewer levels means fewer disk accesses.',
      'B-Tree nodes are sized to match disk block/page size, maximising data read per I/O.'
    ],
    rubric: makeRubric([
      { criterion: 'BST branching factor 2 — leads to deep tree and many disk I/O', marks: 3, expected: 'Candidate explains that BST height is O(log₂ N) and each level is a disk access, creating O(log₂ N) I/O for large N.' },
      { criterion: 'B-Tree high branching factor — shallow tree, minimal disk I/O', marks: 4, expected: 'Candidate explains that B-Tree branching factor of 100–1000 reduces height to 2–4 levels for billions of records.' },
      { criterion: 'Disk block alignment — B-Tree node equals disk page for I/O efficiency', marks: 2, expected: 'Candidate explains that B-Tree nodes are sized to fit disk pages (4–16 KB), maximising data fetched per I/O.' },
      { criterion: 'B+ Tree linked leaves — range query support', marks: 1, expected: 'Candidate mentions B+ Trees link leaf nodes for efficient range scans, which plain BSTs cannot do efficiently.' }
    ]),
    partialCreditGuidance: ['Award 6/10 if the branching factor explanation is correct but disk alignment is not mentioned.'],
    acceptableAlternatives: ['Candidate may discuss LSM-Trees as an alternative write-optimised index structure — valid context.']
  },

  'CS-SET-20-Q15': {
    expectedConcepts: ['Memory Leaks', 'Valgrind', 'AddressSanitizer', 'RAII', 'Smart Pointers', 'unique_ptr', 'shared_ptr', 'Heap Allocation'],
    expectedReasoning: [
      'Detection: run Valgrind (memcheck) or compile with AddressSanitizer (-fsanitize=address) to instrument heap allocation tracking.',
      'Prevention: use RAII — wrap every heap resource in a smart pointer so the destructor automatically frees memory when the object goes out of scope.',
      'Avoid raw new/delete in application code — use std::unique_ptr for exclusive ownership, std::shared_ptr for shared ownership.'
    ],
    rubric: makeRubric([
      { criterion: 'Detection tools — Valgrind memcheck or AddressSanitizer', marks: 3, expected: 'Candidate names specific tools and explains they instrument allocation/deallocation to find unmatched pairs.' },
      { criterion: 'RAII principle — resource lifetime tied to object scope', marks: 3, expected: 'Candidate explains that RAII ties heap resource lifetime to stack object lifetime via constructors/destructors.' },
      { criterion: 'Smart pointer usage — unique_ptr and shared_ptr replacing raw pointers', marks: 3, expected: 'Candidate specifies unique_ptr for single ownership and shared_ptr for shared ownership, with automatic deletion.' },
      { criterion: 'Common leak patterns — forgot delete, exception path skips delete, cyclic shared_ptr', marks: 1, expected: 'Candidate identifies at least one common leak pattern such as exception-skipped delete or cyclic shared_ptr references.' }
    ]),
    partialCreditGuidance: ['Award 6/10 if smart pointers are correctly described but detection tools are not named.'],
    acceptableAlternatives: ['Candidate may mention Google\'s TCMalloc heap profiler or sanitizer-based CI integration.']
  },

  'CS-SET-20-Q16': {
    expectedConcepts: ['CAP Theorem', 'Consistency', 'Availability', 'Partition Tolerance', 'SQL Database', 'Synchronous Replication', 'CP Systems'],
    expectedReasoning: [
      'CAP: Consistency (all reads see latest write), Availability (every request gets a response), Partition Tolerance (survives network splits).',
      'Network partitions are unavoidable in multi-region deployments → P is mandatory.',
      'The choice is C or A during a partition.',
      'Multi-region SQL (e.g., Aurora Global, CockroachDB) typically chooses CP — during a partition, the primary region\'s writes are authoritative; replicas in the partitioned region go read-only.'
    ],
    rubric: makeRubric([
      { criterion: 'Define all three CAP properties accurately', marks: 3, expected: 'Candidate correctly defines Consistency (linearizability), Availability (every request responds), Partition Tolerance (survives network split).' },
      { criterion: 'Why P is non-negotiable in multi-region', marks: 2, expected: 'Candidate explains that network partitions between data centers are a real, unavoidable failure mode.' },
      { criterion: 'CP choice for SQL — consistency over availability during partition', marks: 3, expected: 'Candidate explains that SQL DBs sacrifice Availability (pause writes, return errors) to maintain Consistency during a partition.' },
      { criterion: 'Practical example — Aurora Global, CockroachDB, or similar', marks: 2, expected: 'Candidate names a concrete multi-region SQL product and explains its consistency guarantees.' }
    ]),
    partialCreditGuidance: ['Award 5/10 if CAP is defined but application to SQL specifically is missing.'],
    acceptableAlternatives: ['Candidate may correctly argue for eventual consistency in multi-region SQL with relaxed isolation (e.g., Azure Cosmos DB in session mode).']
  },

  'CS-SET-20-Q17': {
    expectedConcepts: ['Microservices', 'Monolith', 'Network Latency', 'Distributed Transactions', 'Eventual Consistency', 'Saga Pattern', 'Operational Complexity'],
    expectedReasoning: [
      'Monolith: function calls are in-process (nanoseconds), ACID transactions span all data, no serialization overhead.',
      'Microservices: every inter-service call is a network hop (milliseconds), requiring retries and timeouts.',
      'Distributed transactions across services require Saga patterns (eventual consistency) since 2PC is too slow and brittle.',
      'Microservices have higher operational complexity (service discovery, distributed tracing, separate deployments).'
    ],
    rubric: makeRubric([
      { criterion: 'Monolith latency advantage — in-process calls vs network hops', marks: 3, expected: 'Candidate quantifies the difference: in-process μs vs network ms, and explains serialization overhead.' },
      { criterion: 'Monolith consistency advantage — ACID transactions across all data', marks: 2, expected: 'Candidate explains that a monolith can use a single DB transaction spanning multiple entities.' },
      { criterion: 'Microservices latency cost — retries, timeouts, circuit breakers needed', marks: 3, expected: 'Candidate explains that each service call can fail and requires resilience patterns (retry, circuit breaker, timeout).' },
      { criterion: 'Microservices consistency complexity — Saga pattern for distributed transactions', marks: 2, expected: 'Candidate explains that cross-service data consistency requires Sagas (choreography or orchestration) with compensating transactions.' }
    ]),
    partialCreditGuidance: ['Award 5/10 if latency trade-off is described but consistency/transaction complexity is not addressed.'],
    acceptableAlternatives: ['Candidate may propose a modular monolith as a middle-ground that avoids both extremes.']
  },

  'CS-SET-20-Q18': {
    expectedConcepts: ['IDS', 'WAF', 'OSI Layers', 'Network Traffic', 'HTTP Inspection', 'OWASP Top 10', 'Signature-based Detection', 'Anomaly Detection'],
    expectedReasoning: [
      'IDS operates at network layer (L3/L4): analyses raw TCP/IP packets for known attack signatures or anomalous traffic patterns.',
      'WAF operates at application layer (L7): understands HTTP/HTTPS semantics, inspects request bodies, headers, and URLs for web-specific attacks.',
      'An IDS cannot see inside TLS-encrypted HTTP traffic (without TLS termination); a WAF sits after TLS termination and can inspect plaintext HTTP.',
      'They are complementary — IDS for network-level threats, WAF for application-level threats.'
    ],
    rubric: makeRubric([
      { criterion: 'IDS layer and scope — L3/L4 network analysis, signature/anomaly-based', marks: 3, expected: 'Candidate explains IDS monitors network packets for known signatures (e.g., port scan, DoS) or anomalous patterns.' },
      { criterion: 'WAF layer and scope — L7 HTTP inspection for web vulnerabilities', marks: 3, expected: 'Candidate explains WAF parses HTTP requests after TLS termination and blocks SQLi, XSS, CSRF, etc.' },
      { criterion: 'Placement and TLS visibility difference', marks: 2, expected: 'Candidate notes IDS cannot inspect encrypted traffic without decryption; WAF sits post-TLS termination.' },
      { criterion: 'Complementary role — IDS and WAF are used together', marks: 2, expected: 'Candidate explains that IDS and WAF are complementary, covering different attack surfaces.' }
    ]),
    partialCreditGuidance: ['Award 5/10 if the layer difference is stated but TLS visibility implication is missing.'],
    acceptableAlternatives: ['NGFW (Next-Generation Firewall) with deep packet inspection is an acceptable alternative that combines some IDS and WAF functionality.']
  },

  'CS-SET-20-Q19': {
    expectedConcepts: ['CPU-bound', 'Thread Parallelism', 'Core Count', 'Context Switching', 'Hyperthreading', 'Amdahl\'s Law', 'Thrashing'],
    expectedReasoning: [
      'For CPU-bound work, useful parallelism is limited to the number of physical CPU cores.',
      'Adding threads beyond core count causes context switching — the CPU wastes cycles saving and restoring thread state.',
      'Hyperthreading provides 2 logical cores per physical core — beneficial only if there is instruction-level parallelism.',
      'Amdahl\'s Law: even with infinite threads, the serial portion of the code limits maximum speedup.'
    ],
    rubric: makeRubric([
      { criterion: 'Core count ceiling — threads beyond physical cores do not add CPU capacity', marks: 3, expected: 'Candidate explains that physical cores determine true parallelism; additional threads share the same cores.' },
      { criterion: 'Context switching overhead — scheduler cost with many threads', marks: 3, expected: 'Candidate explains that excessive threads increase context switch overhead (save/restore registers, TLB flush).' },
      { criterion: 'Hyperthreading nuance — logical vs physical cores', marks: 2, expected: 'Candidate distinguishes logical (HT) from physical cores and explains when HT helps vs when it is saturated.' },
      { criterion: 'Amdahl\'s Law application — serial code limits speedup', marks: 2, expected: 'Candidate applies Amdahl\'s Law to explain that any serial portion caps the benefit of more threads.' }
    ]),
    partialCreditGuidance: ['Award 5/10 if core count ceiling is explained but context switch overhead is not quantified.'],
    acceptableAlternatives: ['Candidate may suggest work-stealing thread pools (e.g., ForkJoinPool) as an efficient strategy.']
  },

  'CS-SET-20-Q20': {
    expectedConcepts: ['HTTP Request Lifecycle', 'React', 'AJAX/Fetch', 'Node.js Event Loop', 'Express Middleware', 'Mongoose', 'MongoDB B-Tree', 'TCP', 'TLS', 'BSON'],
    expectedReasoning: [
      'Client: React calls fetch() which triggers an AJAX request over the network.',
      'Network: OS establishes TCP connection, TLS handshake happens, HTTP request is sent.',
      'Server: Node.js event loop receives the request, passes it through Express middleware, calls Mongoose.',
      'DB: Mongoose sends a BSON-encoded wire protocol message to MongoDB; MongoDB uses its B-Tree index to locate documents, returns BSON.',
      'Response: Node serialises to JSON, sends HTTP response; React receives and updates the virtual DOM.'
    ],
    rubric: makeRubric([
      { criterion: 'Client side — React fetch, TCP/TLS connection establishment', marks: 2, expected: 'Candidate describes the browser fetch API triggering TCP 3-way handshake and TLS for HTTPS.' },
      { criterion: 'Network layer — HTTP request with headers, body, method', marks: 2, expected: 'Candidate explains the HTTP GET/POST is sent over the established connection with correct headers.' },
      { criterion: 'Server side — Node.js event loop, Express routing, middleware', marks: 3, expected: 'Candidate explains that Node\'s single-threaded event loop receives the request, routes it through Express middleware (auth, parsing).' },
      { criterion: 'Database side — Mongoose, MongoDB wire protocol, B-Tree index lookup, BSON', marks: 2, expected: 'Candidate explains Mongoose translates query to MongoDB wire protocol; MongoDB uses index for lookup, returns BSON.' },
      { criterion: 'Response path — serialisation, HTTP response, React DOM update', marks: 1, expected: 'Candidate describes Node serialising result to JSON, sending HTTP response, and React updating the DOM.' }
    ]),
    partialCreditGuidance: ['Award 6/10 if frontend-to-backend flow is described correctly but MongoDB internals are missing.'],
    acceptableAlternatives: ['Candidate may describe the flow using a different stack (e.g., Vue + Django + PostgreSQL) — structural understanding is what\'s evaluated.']
  }
};

// ─────────────────────────────────────────────────
// APPLY FIXES
// ─────────────────────────────────────────────────
const questions = JSON.parse(fs.readFileSync('computer-science-question-bank.json', 'utf-8'));
let repairedCount = 0;

questions.forEach(q => {
  const fix = FIXES[q.questionId];
  if (fix) {
    Object.assign(q, fix);
    repairedCount++;
    console.log('Fixed:', q.questionId);
  }
  
  // Also fix all remaining SET-20 questions via SET20_FIXES
  const s20fix = SET20_FIXES[q.questionId];
  if (s20fix) {
    Object.assign(q, s20fix);
    repairedCount++;
    console.log('Fixed SET20:', q.questionId);
  }
});

// ─────────────────────────────────────────────────
// SAVE OUTPUTS
// ─────────────────────────────────────────────────
fs.writeFileSync('computer-science-question-bank.json', JSON.stringify(questions, null, 2));

// CSV (metadata only)
let csv = "questionId,setId,setName,branch,domain,topic,difficulty,questionType,status\n";
questions.forEach(q => {
  const safeSetName = q.setName.replace(/"/g, '""');
  const safeTopic = q.topic.replace(/"/g, '""');
  csv += `"${q.questionId}","${q.setId}","${safeSetName}","${q.branch}","${q.domain}","${safeTopic}","${q.difficulty}","${q.questionType}","${q.status}"\n`;
});
fs.writeFileSync('computer-science-question-bank.csv', csv);

// ─────────────────────────────────────────────────
// VALIDATION
// ─────────────────────────────────────────────────
console.log('\n========================================');
console.log('POST-FIX VALIDATION');
console.log('========================================');
console.log('Total questions:', questions.length);

const invalidRubrics = questions.filter(q => q.rubric.reduce((s, r) => s + r.marks, 0) !== 10);
const missingAnswers = questions.filter(q => !q.modelAnswer);
const placeholders = questions.filter(q => q.questionText.includes('Explain a concept related to'));
const genericAnswers = questions.filter(q => q.modelAnswer && q.modelAnswer.includes('Point 1'));
const dupIds = new Set(questions.map(q => q.questionId)).size !== questions.length;
const dupText = new Set(questions.map(q => q.questionText)).size !== questions.length;

console.log('Duplicate IDs:', dupIds ? 'YES' : '0');
console.log('Duplicate question text:', dupText ? 'YES' : '0');
console.log('Placeholder questions:', placeholders.length);
console.log('Generic "Point 1" answers:', genericAnswers.length);
console.log('Missing model answers:', missingAnswers.length);
console.log('Invalid rubrics (not total 10):', invalidRubrics.length);
if (invalidRubrics.length > 0) {
  invalidRubrics.forEach(q => console.log('  ->', q.questionId, 'total:', q.rubric.reduce((s, r) => s + r.marks, 0)));
}

// Spot-check the fixed questions
const spotCheck = [
  'CS-SET-03-Q01', 'CS-SET-03-Q20',
  'CS-SET-04-Q01', 'CS-SET-04-Q10',
  'CS-SET-05-Q15', 'CS-SET-10-Q10', 'CS-SET-10-Q20',
  'CS-SET-19-Q15', 'CS-SET-19-Q20',
  'CS-SET-20-Q01', 'CS-SET-20-Q10', 'CS-SET-20-Q20'
];
console.log('\n--- SPOT CHECK ---');
spotCheck.forEach(id => {
  const q = questions.find(x => x.questionId === id);
  if (!q) { console.log(id, '-> NOT FOUND'); return; }
  const rubricSum = q.rubric.reduce((s, r) => s + r.marks, 0);
  const hasGenericConcepts = q.expectedConcepts.includes('Full Stack Hardware/OS') || q.expectedConcepts.includes('Data Integrity');
  const hasGenericRubric = q.rubric.some(r => r.criterion === 'Virtual Memory to RAM' || r.criterion === 'ACID properties');
  console.log(`${id} | Type:${q.questionType} | RubricSum:${rubricSum} | GenericConcepts:${hasGenericConcepts} | GenericRubric:${hasGenericRubric}`);
});

console.log('\nRepaired questions:', repairedCount);
