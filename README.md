# CSVERSE – The Interactive Computer Science Universe

> **Understand Computer Science. One Simulation at a Time.**

CSVERSE is an interactive Computer Science learning and simulation platform built entirely with **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+)**—with zero frontend frameworks or external runtime dependencies.

## Features

- **10 Interactive CS Simulation Modules**:
  - **Data Structures**: Arrays, Singly/Doubly/Circular Linked Lists, Stacks, Queues, Circular Queues, Hash Tables, BST, AVL Trees (with rotations), Min-Heaps, and Graphs.
  - **Algorithms Lab**: Bubble, Selection, Insertion, Merge, Quick, and Heap Sort; Linear, Binary, and Jump Search; BFS, DFS, Dijkstra, A*, Prim's, and Kruskal's MST; **Algorithm Race Mode** & **Big-O Complexity Analyzer**.
  - **Operating Systems**: CPU Scheduling (FCFS, SJF, SRTF, Round Robin, Priority) with Gantt charts, Process State & Context Switch simulator, Memory Allocation (First/Best/Worst Fit), Paging & Segmentation, Page Replacement (FIFO, LRU, Optimal), and Banker's Deadlock Avoidance.
  - **DBMS & SQL**: In-browser simulated SQL playground (`SELECT`, `INSERT`, `UPDATE`, `DELETE`, `WHERE`, `ORDER BY`, `GROUP BY`, `INNER JOIN`), Normalization Explorer (1NF–3NF), ER Diagram, B-Tree Index visualization, and ACID Transaction simulator.
  - **Computer Networks**: OSI 7-layer & TCP/IP encapsulation, TCP 3-way handshake, TCP vs UDP, DNS & HTTP lifecycle, IPv4 CIDR Subnet Calculator, and Packet Routing.
  - **Object-Oriented Programming**: Classes, Inheritance, Polymorphism, Encapsulation, Abstraction, and Object Relationship Diagrams.
  - **Compiler Design**: Live expression Lexer, Recursive-Descent AST Parser, Symbol Table, and Three-Address Code Generator.
  - **Software Engineering**: Scrum Sprint Board, Boundary-Value Test Case Generator, UML Sequence Diagram, and COCOMO / Function Point Estimator.
  - **Computer Architecture**: Fetch-Decode-Execute cycle, 5-stage pipeline, Number System Converter, and ALU Binary Arithmetic.
  - **Cybersecurity**: Caesar Cipher, WebCrypto SHA-256 Hashing, Password Entropy Checker, and Digital Signatures.
- **Sandboxed Code Playground**: Executes JavaScript inside a strictly restricted `<iframe sandbox="allow-scripts">` (no `eval()`).
- **Technical Interview Prep Center**: Topic-filtered MCQs, Timed Interview Mode, and detailed answer review.
- **Real-Time Learning Analytics**: `localStorage`-backed tracking of explored concepts, quiz scores, streak, badges, and downloadable simulation reports.
- **UX & Accessibility**: Dark/Light theme toggle, Global Search (`Ctrl+K`) with category/difficulty filters, Concept Relationship Map, shareable hash URLs, and responsive mobile drawer.

## Technology Stack

- **Markup**: Semantic HTML5
- **Styling**: Modular CSS3 (Custom Properties, Grid, Flexbox, Glassmorphism)
- **Logic**: Vanilla ES6+ Modules (`import`/`export`)
- **Storage**: Browser `localStorage`

## Architecture

```
CSVERSE/
├── index.html
├── README.md
├── docs/
│   └── ARCHITECTURE.md
├── css/
│   ├── style.css
│   ├── dashboard.css
│   ├── modules.css
│   ├── animations.css
│   └── responsive.css
└── js/
    ├── app.js
    ├── catalog.js
    ├── router.js
    ├── storage.js
    ├── visualization-engine.js
    ├── utils/dom.js
    ├── home/dashboard.js
    ├── data-structures/ds-module.js
    ├── algorithms/algo-module.js
    ├── operating-systems/os-module.js
    ├── databases/dbms-module.js
    ├── networks/net-module.js
    ├── oop/oop-module.js
    ├── compiler/compiler-module.js
    ├── software-eng/se-module.js
    ├── architecture/arch-module.js
    ├── cybersecurity/sec-module.js
    ├── playground/playground.js
    ├── interview/interview.js
    └── analytics/analytics.js
```

## How to Run Locally

Because CSVERSE uses ES6 Modules (`type="module"`), serve the directory over HTTP:

```bash
# Option 1: Python
python -m http.server 8080

# Option 2: Node.js
npx serve .
```

Then open `http://localhost:8080` in your browser.

## Deployment (GitHub Pages / Netlify)

1. Push this repository to GitHub.
2. **GitHub Pages**: Enable Pages from the `main` branch root (`/`).
3. **Netlify**: Connect the repository with no build command and publish directory `.`.

## Known Limitations

- The DBMS SQL Playground uses an in-browser JavaScript simulation rather than a persistent SQL server.
- The Code Playground executes JavaScript locally in a sandboxed `iframe`; non-JS languages are explained conceptually.
