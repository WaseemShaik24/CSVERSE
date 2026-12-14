import { storage } from '../storage.js';
import { escapeHtml, toast } from '../utils/dom.js';

export function renderDBMS(container) {
  let tab = 'sql';

  // In-memory relational database (Browser Simulation)
  const db = {
    students: [
      { id: 1, name: 'Aarav', dept: 'CS', gpa: 3.9 },
      { id: 2, name: 'Maya', dept: 'CS', gpa: 3.7 },
      { id: 3, name: 'Liam', dept: 'EE', gpa: 3.4 },
      { id: 4, name: 'Zara', dept: 'IT', gpa: 3.8 },
      { id: 5, name: 'Noah', dept: 'EE', gpa: 3.2 }
    ],
    enrollments: [
      { eid: 101, student_id: 1, course: 'Algorithms', grade: 'A' },
      { eid: 102, student_id: 2, course: 'Operating Systems', grade: 'A-' },
      { eid: 103, student_id: 3, course: 'Networks', grade: 'B+' },
      { eid: 104, student_id: 4, course: 'DBMS', grade: 'A' }
    ]
  };

  container.innerHTML = `
    <div class="module-header">
      <div class="module-title-wrap">
        <h1>🗄️ DBMS &amp; SQL Lab</h1>
        <p>Experiment with simulated SQL queries, relational JOINs, normalization, ER diagrams, B-Tree indexes, and ACID transactions.</p>
      </div>
      <span class="badge badge-amber">Simulated In-Browser SQL Engine</span>
    </div>

    <div class="tab-bar" id="db-tabs">
      <button class="tab-btn active" data-tab="sql">SQL Playground</button>
      <button class="tab-btn" data-tab="norm">Normalization (1NF–3NF)</button>
      <button class="tab-btn" data-tab="er">ER Diagram</button>
      <button class="tab-btn" data-tab="btree">B-Tree Indexing</button>
      <button class="tab-btn" data-tab="acid">Transactions &amp; ACID</button>
    </div>

    <div id="db-body"></div>
  `;

  function executeSimulatedSQL(rawSql) {
    const sql = rawSql.trim().replace(/;$/, '');
    const upper = sql.toUpperCase();

    // SELECT ... FROM ... [JOIN ...] [WHERE ...] [GROUP BY ...] [ORDER BY ...]
    if (upper.startsWith('SELECT')) {
      if (upper.includes('JOIN')) {
        const rows = db.students.flatMap(s =>
          db.enrollments
            .filter(e => e.student_id === s.id)
            .map(e => ({ id: s.id, name: s.name, dept: s.dept, course: e.course, grade: e.grade }))
        );
        return {
          rows,
          plan: '1. Scan `students` (PK: id) → 2. Hash/Nested-Loop INNER JOIN `enrollments` on `students.id = enrollments.student_id` → 3. Project joined columns.'
        };
      }

      if (upper.includes('GROUP BY DEPT')) {
        const groups = {};
        db.students.forEach(s => {
          if (!groups[s.dept]) groups[s.dept] = { dept: s.dept, count: 0, sumGpa: 0 };
          groups[s.dept].count++;
          groups[s.dept].sumGpa += s.gpa;
        });
        const rows = Object.values(groups).map(g => ({
          dept: g.dept,
          student_count: g.count,
          avg_gpa: (g.sumGpa / g.count).toFixed(2)
        }));
        return {
          rows,
          plan: '1. Full Table Scan on `students` → 2. Hash Aggregate by `dept` → 3. Compute COUNT(*) and AVG(gpa).'
        };
      }

      const fromMatch = sql.match(/FROM\s+(\w+)/i);
      const tableName = fromMatch ? fromMatch[1].toLowerCase() : 'students';
      if (!db[tableName]) throw new Error(`Table "${tableName}" does not exist. Try: students or enrollments.`);
      let rows = db[tableName].map(r => ({ ...r }));

      const whereMatch = sql.match(/WHERE\s+(.+?)(?:\s+ORDER\s+BY|\s+GROUP\s+BY|$)/i);
      if (whereMatch) {
        const cond = whereMatch[1].trim();
        const m = cond.match(/^(\w+)\s*(=|>|<|>=|<=)\s*'?([^']+)'?$/);
        if (m) {
          const [, col, op, valRaw] = m;
          const val = Number.isNaN(Number(valRaw)) ? valRaw : Number(valRaw);
          rows = rows.filter(r => {
            if (op === '=') return String(r[col]) === String(val);
            if (op === '>') return Number(r[col]) > Number(val);
            if (op === '<') return Number(r[col]) < Number(val);
            if (op === '>=') return Number(r[col]) >= Number(val);
            if (op === '<=') return Number(r[col]) <= Number(val);
            return true;
          });
        }
      }

      const orderMatch = sql.match(/ORDER\s+BY\s+(\w+)(?:\s+(ASC|DESC))?/i);
      if (orderMatch) {
        const col = orderMatch[1];
        const desc = (orderMatch[2] || 'ASC').toUpperCase() === 'DESC';
        rows.sort((a, b) => (a[col] > b[col] ? 1 : -1) * (desc ? -1 : 1));
      }

      const selMatch = sql.match(/SELECT\s+(.+?)\s+FROM/i);
      if (selMatch && selMatch[1].trim() !== '*') {
        const cols = selMatch[1].split(',').map(c => c.trim());
        rows = rows.map(r => Object.fromEntries(cols.map(c => [c, r[c]])));
      }

      return {
        rows,
        plan: `1. Scan \`${tableName}\` → ${whereMatch ? `2. Filter (${whereMatch[1]}) → ` : ''}${orderMatch ? `3. Sort by ${orderMatch[1]} → ` : ''}Project result set (${rows.length} rows).`
      };
    }

    if (upper.startsWith('INSERT INTO STUDENTS')) {
      const m = sql.match(/VALUES\s*\(\s*(\d+)\s*,\s*'([^']+)'\s*,\s*'([^']+)'\s*,\s*([\d.]+)\s*\)/i);
      if (!m) throw new Error("Syntax: INSERT INTO students VALUES (6, 'Elena', 'CS', 3.95)");
      const id = Number(m[1]);
      if (db.students.some(s => s.id === id)) throw new Error(`Primary Key Violation: id=${id} already exists!`);
      db.students.push({ id, name: m[2], dept: m[3], gpa: Number(m[4]) });
      return { rows: db.students, plan: `Inserted row with PK id=${id} into \`students\`.` };
    }

    if (upper.startsWith('UPDATE STUDENTS')) {
      const m = sql.match(/SET\s+gpa\s*=\s*([\d.]+)\s+WHERE\s+id\s*=\s*(\d+)/i);
      if (!m) throw new Error('Syntax: UPDATE students SET gpa = 4.0 WHERE id = 1');
      const target = db.students.find(s => s.id === Number(m[2]));
      if (!target) throw new Error(`No student found with id=${m[2]}`);
      target.gpa = Number(m[1]);
      return { rows: db.students, plan: `Updated row id=${m[2]} in \`students\`.` };
    }

    if (upper.startsWith('DELETE FROM STUDENTS')) {
      const m = sql.match(/WHERE\s+id\s*=\s*(\d+)/i);
      if (!m) throw new Error('Syntax: DELETE FROM students WHERE id = 5');
      const id = Number(m[1]);
      if (db.enrollments.some(e => e.student_id === id)) {
        throw new Error(`Foreign Key Constraint: Student id=${id} is referenced in \`enrollments\`!`);
      }
      db.students = db.students.filter(s => s.id !== id);
      return { rows: db.students, plan: `Deleted row id=${id} after checking FK constraints.` };
    }

    throw new Error('Unsupported query in simulator. Use the preset buttons or SELECT/INSERT/UPDATE/DELETE on `students`.');
  }

  function renderSQL() {
    const body = document.getElementById('db-body');
    const presets = [
      { label: 'SELECT *', q: 'SELECT * FROM students ORDER BY gpa DESC;' },
      { label: 'WHERE Filter', q: "SELECT name, gpa FROM students WHERE dept = 'CS' ORDER BY gpa DESC;" },
      { label: 'GROUP BY', q: 'SELECT dept, COUNT(*), AVG(gpa) FROM students GROUP BY dept;' },
      { label: 'INNER JOIN', q: 'SELECT students.name, enrollments.course, enrollments.grade FROM students INNER JOIN enrollments ON students.id = enrollments.student_id;' },
      { label: 'INSERT (PK)', q: "INSERT INTO students VALUES (6, 'Elena', 'CS', 3.95);" },
      { label: 'UPDATE', q: 'UPDATE students SET gpa = 4.0 WHERE id = 2;' },
      { label: 'DELETE (FK Check)', q: 'DELETE FROM students WHERE id = 1;' }
    ];

    body.innerHTML = `
      <div class="card" style="margin-bottom:16px;">
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
          ${presets.map((p, i) => `<button class="btn btn-secondary btn-xs sql-preset" data-i="${i}">${p.label}</button>`).join('')}
        </div>
        <textarea id="sql-input" class="code-editor-area" style="min-height:90px;">${presets[0].q}</textarea>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;">
          <span style="font-size:0.78rem;color:var(--text-muted);">Tables: <code>students(id PK, name, dept, gpa)</code>, <code>enrollments(eid PK, student_id FK, course, grade)</code></span>
          <button id="sql-run" class="btn btn-primary btn-sm">▶ Execute Simulated Query</button>
        </div>
      </div>

      <div class="card">
        <div id="sql-plan" class="explanation-box" style="margin-bottom:12px;">Run a query to inspect execution plan and output rows.</div>
        <div id="sql-output" class="data-table-wrap"></div>
      </div>
    `;

    const run = () => {
      try {
        const res = executeSimulatedSQL(document.getElementById('sql-input').value);
        document.getElementById('sql-plan').innerHTML = `<strong>Execution Plan:</strong> ${escapeHtml(res.plan)}`;
        if (!res.rows.length) {
          document.getElementById('sql-output').innerHTML = `<div style="color:var(--text-muted);padding:12px;">0 rows returned.</div>`;
        } else {
          const cols = Object.keys(res.rows[0]);
          document.getElementById('sql-output').innerHTML = `
            <table class="data-table">
              <thead><tr>${cols.map(c => `<th>${escapeHtml(c)}</th>`).join('')}</tr></thead>
              <tbody>${res.rows.map(r => `<tr>${cols.map(c => `<td>${escapeHtml(r[c])}</td>`).join('')}</tr>`).join('')}</tbody>
            </table>
          `;
        }
        storage.recordSimulation('SQL Query');
      } catch (err) {
        document.getElementById('sql-plan').innerHTML = `<span style="color:var(--accent-rose);"><strong>Error:</strong> ${escapeHtml(err.message)}</span>`;
      }
    };

    body.querySelectorAll('.sql-preset').forEach(b => {
      b.onclick = () => {
        document.getElementById('sql-input').value = presets[Number(b.dataset.i)].q;
        run();
      };
    });
    document.getElementById('sql-run').onclick = run;
    run();
  }

  function renderNormalization() {
    const body = document.getElementById('db-body');
    const stages = {
      '0nf': { title: 'Unnormalized (0NF)', desc: 'Repeating groups in `courses` column.', rows: [['1', 'Aarav', 'CS, Math', 'Dr. Rao']] },
      '1nf': { title: 'First Normal Form (1NF)', desc: 'Atomic values only; composite PK (StudentID, Course).', rows: [['1', 'Aarav', 'CS', 'Dr. Rao'], ['1', 'Aarav', 'Math', 'Dr. Lin']] },
      '2nf': { title: 'Second Normal Form (2NF)', desc: 'No partial dependencies. Split Student(ID, Name) and Enrollment(ID, Course, Instructor).', rows: [['Student: (1, Aarav)', 'Enrollment: (1, CS, Dr. Rao)', 'Enrollment: (1, Math, Dr. Lin)']] },
      '3nf': { title: 'Third Normal Form (3NF)', desc: 'No transitive dependencies. Course → Instructor moved to Course table.', rows: [['Student(ID, Name)', 'Enrollment(ID, CourseID)', 'Course(CourseID, Instructor)']] }
    };
    let cur = '0nf';
    const draw = () => {
      const s = stages[cur];
      body.innerHTML = `
        <div class="card">
          <div style="display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap;">
            ${Object.keys(stages).map(k => `<button class="btn ${k === cur ? 'btn-primary' : 'btn-secondary'} btn-sm norm-btn" data-k="${k}">${k.toUpperCase()}</button>`).join('')}
          </div>
          <h3>${s.title}</h3>
          <p style="color:var(--text-secondary);margin:6px 0 14px;">${s.desc}</p>
          <div class="console-output">${s.rows.map(r => r.join('  |  ')).join('\n')}</div>
        </div>
      `;
      body.querySelectorAll('.norm-btn').forEach(b => { b.onclick = () => { cur = b.dataset.k; draw(); }; });
    };
    draw();
  }

  function renderER() {
    document.getElementById('db-body').innerHTML = `
      <div class="card">
        <h3 style="margin-bottom:10px;">Entity-Relationship (ER) Diagram</h3>
        <div class="viz-stage">
          <svg viewBox="0 0 720 260" style="width:100%;max-width:740px;height:auto;">
            <rect x="30" y="60" width="160" height="120" rx="10" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
            <text x="110" y="88" text-anchor="middle" fill="#38bdf8" font-weight="700">STUDENT</text>
            <text x="45" y="116" fill="#e2e8f0" font-size="12">🔑 id (PK)</text>
            <text x="45" y="138" fill="#94a3b8" font-size="12">name, dept, gpa</text>

            <polygon points="360,70 430,120 360,170 290,120" fill="#1e1b4b" stroke="#8b5cf6" stroke-width="2"/>
            <text x="360" y="125" text-anchor="middle" fill="#e2e8f0" font-size="12" font-weight="700">ENROLLS</text>

            <rect x="520" y="60" width="170" height="120" rx="10" fill="#0f172a" stroke="#10b981" stroke-width="2"/>
            <text x="605" y="88" text-anchor="middle" fill="#10b981" font-weight="700">COURSE</text>
            <text x="535" y="116" fill="#e2e8f0" font-size="12">🔑 course_id (PK)</text>
            <text x="535" y="138" fill="#94a3b8" font-size="12">title, credits</text>

            <line x1="190" y1="120" x2="290" y2="120" stroke="#94a3b8" stroke-width="2"/>
            <text x="235" y="110" fill="#fbbf24" font-size="12">1 : N</text>
            <line x1="430" y1="120" x2="520" y2="120" stroke="#94a3b8" stroke-width="2"/>
            <text x="468" y="110" fill="#fbbf24" font-size="12">N : 1</text>
          </svg>
        </div>
      </div>
    `;
  }

  function renderBTree() {
    let keys = [10, 20, 30, 40, 50, 60, 70, 80];
    const body = document.getElementById('db-body');
    const draw = (found = null) => {
      const root = [30, 60];
      const leaves = [
        keys.filter(k => k < 30),
        keys.filter(k => k >= 30 && k < 60),
        keys.filter(k => k >= 60)
      ];
      body.innerHTML = `
        <div class="card">
          <div class="control-row" style="max-width:420px;margin-bottom:14px;">
            <input type="number" id="bt-val" value="45" />
            <button id="bt-ins" class="btn btn-primary btn-sm">Insert Key</button>
            <button id="bt-find" class="btn btn-secondary btn-sm">Search Key</button>
          </div>
          <div class="viz-stage" style="flex-direction:column;gap:24px;">
            <div class="ds-cell active" style="padding:8px 18px;">Root: [${root.join(' | ')}]</div>
            <div style="display:flex;gap:18px;flex-wrap:wrap;justify-content:center;">
              ${leaves.map(lf => `
                <div class="ds-cell ${found !== null && lf.includes(found) ? 'found' : ''}" style="padding:8px 14px;">[${lf.join(' , ')}]</div>
              `).join('')}
            </div>
          </div>
          <div class="explanation-box" style="margin-top:12px;">
            ${found !== null ? `B-Tree Index Search: Traversed Root → Leaf in <strong>2 disk I/Os</strong> (vs ${keys.length} linear scan).` : 'B-Tree keeps keys sorted in balanced multi-way nodes for O(log n) database index lookups.'}
          </div>
        </div>
      `;
      document.getElementById('bt-ins').onclick = () => {
        const v = Number(document.getElementById('bt-val').value);
        if (!keys.includes(v)) keys.push(v);
        keys.sort((a, b) => a - b);
        draw(v);
      };
      document.getElementById('bt-find').onclick = () => {
        const v = Number(document.getElementById('bt-val').value);
        if (!keys.includes(v)) toast(`${v} not found in B-Tree`, 'warning');
        draw(keys.includes(v) ? v : null);
      };
    };
    draw();
  }

  function renderACID() {
    let accA = 1000, accB = 500, pending = 0;
    const body = document.getElementById('db-body');
    const draw = (msg = 'Transfer \$200 from Account A to B atomically.') => {
      body.innerHTML = `
        <div class="card">
          <div class="metrics-row" style="margin-bottom:14px;">
            <div class="metric-box"><div class="m-label">Account A</div><div class="m-val">\$${accA}</div></div>
            <div class="metric-box"><div class="m-label">Account B</div><div class="m-val">\$${accB}</div></div>
            <div class="metric-box"><div class="m-label">Total Invariant (A+B)</div><div class="m-val" style="color:var(--accent-emerald);">\$${accA + accB}</div></div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
            <button id="tx-begin" class="btn btn-primary btn-sm">1. Debit A (\$200)</button>
            <button id="tx-commit" class="btn btn-secondary btn-sm">2. Credit B &amp; COMMIT</button>
            <button id="tx-fail" class="btn btn-danger btn-sm">⚡ Simulate Crash &amp; ROLLBACK</button>
          </div>
          <div class="explanation-box">${msg}</div>
        </div>
      `;
      document.getElementById('tx-begin').onclick = () => {
        if (pending > 0) return toast('Transaction already in progress', 'warning');
        accA -= 200; pending = 200;
        draw('BEGIN TX: Debited \$200 from A (uncommitted). Total temporarily \$1300 until COMMIT or ROLLBACK.');
      };
      document.getElementById('tx-commit').onclick = () => {
        if (pending === 0) return toast('Debit A first', 'warning');
        accB += pending; pending = 0;
        draw('COMMIT ✅: Credited \$200 to B. Atomicity & Consistency preserved (Total = \$1500).');
      };
      document.getElementById('tx-fail').onclick = () => {
        if (pending > 0) { accA += pending; pending = 0; }
        draw('ROLLBACK ↺: System crash detected before COMMIT. Restored Account A from WAL log (Total = \$1500).');
      };
    };
    draw();
  }

  document.getElementById('db-tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;
    tab = btn.dataset.tab;
    document.querySelectorAll('#db-tabs .tab-btn').forEach(b => b.classList.toggle('active', b === btn));
    if (tab === 'sql') renderSQL();
    else if (tab === 'norm') renderNormalization();
    else if (tab === 'er') renderER();
    else if (tab === 'btree') renderBTree();
    else renderACID();
  });

  renderSQL();
}
