export const MODULES_CATALOG = [
  {
    id: 'data-structures',
    title: 'Data Structures',
    icon: '🧱',
    route: '/data-structures',
    difficulty: 'Beginner',
    description: 'Interactive arrays, linked lists, stacks, queues, hash tables, BST, AVL trees, heaps, and graphs.',
    concepts: ['Arrays', 'Singly/Doubly/Circular Linked Lists', 'Stacks', 'Queues & Circular Queues', 'Hash Tables', 'Binary Search Trees', 'AVL Trees', 'Heaps', 'Graphs']
  },
  {
    id: 'algorithms',
    title: 'Algorithms Lab',
    icon: '⚡',
    route: '/algorithms',
    difficulty: 'Intermediate',
    description: 'Step-by-step sorting, searching, graph traversals, shortest paths, MST, and live algorithm race mode.',
    concepts: ['Bubble Sort', 'Selection Sort', 'Insertion Sort', 'Merge Sort', 'Quick Sort', 'Heap Sort', 'Linear Search', 'Binary Search', 'Jump Search', 'BFS & DFS', 'Dijkstra', 'A* Search', 'Prim & Kruskal']
  },
  {
    id: 'operating-systems',
    title: 'Operating Systems',
    icon: '🖥️',
    route: '/operating-systems',
    difficulty: 'Intermediate',
    description: 'CPU scheduling Gantt charts, process states, memory allocation, paging, page replacement, and Banker’s algorithm.',
    concepts: ['FCFS / SJF / SRTF / RR / Priority', 'Process States & Context Switch', 'First/Best/Worst Fit', 'Paging & Segmentation', 'FIFO / LRU / Optimal Page Replacement', 'Deadlock & Banker’s Algorithm']
  },
  {
    id: 'dbms',
    title: 'DBMS & SQL',
    icon: '🗄️',
    route: '/dbms',
    difficulty: 'Intermediate',
    description: 'In-browser SQL playground, JOINs, normalization (1NF–3NF), ER diagrams, B-Tree indexing, and ACID transactions.',
    concepts: ['SQL Playground (SELECT/JOIN/GROUP BY)', 'Normalization (1NF/2NF/3NF)', 'ER Diagram Visualizer', 'B-Tree Indexing', 'Transactions & ACID']
  },
  {
    id: 'networks',
    title: 'Computer Networks',
    icon: '🌐',
    route: '/networks',
    difficulty: 'Intermediate',
    description: 'OSI & TCP/IP encapsulation, TCP 3-way handshake, DNS & HTTP lifecycles, IP subnet calculator, and packet routing.',
    concepts: ['OSI 7-Layer & TCP/IP', 'TCP 3-Way Handshake', 'TCP vs UDP', 'DNS Resolution', 'HTTP Lifecycle', 'IP Subnet Calculator', 'Packet Routing']
  },
  {
    id: 'oop',
    title: 'Object-Oriented (OOP)',
    icon: '🧬',
    route: '/oop',
    difficulty: 'Beginner',
    description: 'Interactive classes, objects, inheritance, polymorphism, encapsulation, abstraction, and live relationship diagrams.',
    concepts: ['Classes & Objects', 'Inheritance & Overriding', 'Polymorphism', 'Encapsulation', 'Abstraction & Interfaces', 'Constructors']
  },
  {
    id: 'compiler',
    title: 'Compiler Design',
    icon: '⚙️',
    route: '/compiler',
    difficulty: 'Advanced',
    description: 'Live expression lexer, token stream, recursive-descent parse tree, AST, symbol table, and three-address code.',
    concepts: ['Lexical Analysis', 'Token Identification', 'Parse Tree & AST', 'Symbol Table', 'Intermediate Code Generation']
  },
  {
    id: 'software-eng',
    title: 'Software Engineering',
    icon: '📐',
    route: '/software-eng',
    difficulty: 'Beginner',
    description: 'SDLC models, interactive Scrum sprint board, test case generator, UML visualizer, and COCOMO / Function Point estimator.',
    concepts: ['SDLC & Waterfall vs Agile', 'Scrum Sprint Board', 'STLC & Test Case Generator', 'UML Diagrams', 'COCOMO & Function Points']
  },
  {
    id: 'architecture',
    title: 'Computer Architecture',
    icon: '🔌',
    route: '/architecture',
    difficulty: 'Intermediate',
    description: 'CPU/ALU/CU/Registers/Cache/RAM simulator, fetch-decode-execute cycle, instruction pipelining, and binary arithmetic.',
    concepts: ['CPU & Memory Hierarchy', 'Fetch-Decode-Execute Cycle', '5-Stage Pipelining', 'Number System Converter', 'Binary Arithmetic']
  },
  {
    id: 'cybersecurity',
    title: 'Cybersecurity',
    icon: '🔐',
    route: '/cybersecurity',
    difficulty: 'Intermediate',
    description: 'Caesar & substitution ciphers, SHA-256 hashing, password strength analyzer, symmetric vs asymmetric crypto, and digital signatures.',
    concepts: ['Caesar & Substitution Ciphers', 'Cryptographic Hashing', 'Password Strength Checker', 'Symmetric vs Asymmetric', 'Digital Signatures']
  }
];

export const SEARCHABLE_ITEMS = [
  ...MODULES_CATALOG.flatMap(mod => [
    {
      id: mod.id,
      title: mod.title,
      category: mod.id,
      categoryLabel: mod.title,
      difficulty: mod.difficulty,
      route: mod.route,
      keywords: `${mod.title} ${mod.description} ${mod.concepts.join(' ')}`
    },
    ...mod.concepts.map((c, idx) => ({
      id: `${mod.id}-${idx}`,
      title: c,
      category: mod.id,
      categoryLabel: mod.title,
      difficulty: mod.difficulty,
      route: mod.route,
      keywords: `${c} ${mod.title}`
    }))
  ]),
  { id: 'playground', title: 'Interactive Code Playground', category: 'all', categoryLabel: 'Practice', difficulty: 'Beginner', route: '/playground', keywords: 'javascript sandbox editor console challenges' },
  { id: 'interview', title: 'Technical Interview Prep Center', category: 'all', categoryLabel: 'Practice', difficulty: 'Intermediate', route: '/interview', keywords: 'mcq quiz timer interview coding' },
  { id: 'analytics', title: 'Learning Analytics Dashboard', category: 'all', categoryLabel: 'Platform', difficulty: 'Beginner', route: '/analytics', keywords: 'progress streak badges scores' },
  { id: 'concept-map', title: 'Interactive Concept Relationship Map', category: 'all', categoryLabel: 'Platform', difficulty: 'Beginner', route: '/concept-map', keywords: 'graph map prerequisites' }
];
