import { MODULES_CATALOG } from '../catalog.js';
import { storage } from '../storage.js';
import { escapeHtml } from '../utils/dom.js';

export function renderHome(container) {
  const s = storage.state;
  const totalModules = MODULES_CATALOG.length;
  const completedCount = s.completedModules.length;
  const avgQuiz = s.quizHistory.length
    ? Math.round(s.quizHistory.reduce((acc, q) => acc + q.pct, 0) / s.quizHistory.length)
    : 0;

  container.innerHTML = `
    <section class="hero-banner">
      <div>
        <div class="hero-eyebrow">⚡ Pure HTML5 • CSS3 • ES6+ Vanilla JS</div>
        <h1 class="hero-title">Understand Computer Science. <span>One Simulation at a Time.</span></h1>
        <p class="hero-subtitle">Explore algorithms, simulate operating systems, visualize data structures, and master the engineering behind modern computing.</p>
        <div class="hero-cta-row">
          <a href="#/algorithms" class="btn btn-primary">Explore Simulations</a>
          <a href="#/data-structures" class="btn btn-secondary">Start Learning</a>
          <a href="#/concept-map" class="btn btn-ghost">🕸️ Concept Map</a>
        </div>
      </div>
      <div class="hero-preview-box">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;font-size:0.78rem;color:#94a3b8;">
          <span>Live Preview: Quick Sort Partition</span>
          <span class="badge badge-cyan">Real-Time Engine</span>
        </div>
        <div id="hero-mini-bars" style="display:flex;align-items:flex-end;gap:6px;height:140px;padding:8px 4px;"></div>
        <div id="hero-mini-caption" style="font-family:var(--font-mono);font-size:0.74rem;color:#38bdf8;margin-top:8px;">Initializing preview...</div>
      </div>
    </section>

    <section class="stats-grid" aria-label="Your Learning Statistics">
      <div class="card stat-card">
        <span class="stat-label">Concepts Explored</span>
        <span class="stat-value">${s.exploredConcepts.length}</span>
        <span class="stat-sub">Tracked from your sessions</span>
      </div>
      <div class="card stat-card">
        <span class="stat-label">Simulations Run</span>
        <span class="stat-value">${s.simulationsRun}</span>
        <span class="stat-sub">${completedCount} / ${totalModules} modules completed</span>
      </div>
      <div class="card stat-card">
        <span class="stat-label">Quiz Accuracy</span>
        <span class="stat-value">${s.quizHistory.length ? `${avgQuiz}%` : '—'}</span>
        <span class="stat-sub">${s.quizHistory.length} quizzes taken</span>
      </div>
      <div class="card stat-card">
        <span class="stat-label">Learning Streak</span>
        <span class="stat-value">${s.streakDays} day${s.streakDays > 1 ? 's' : ''}</span>
        <span class="stat-sub">${Math.floor(s.totalSeconds / 60)}m active time</span>
      </div>
    </section>

    ${(s.recentActivity.length || s.bookmarks.length) ? `
      <section class="two-col" style="margin-bottom:24px;">
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
            <h3 style="font-size:1rem;">🕒 Recently Explored</h3>
            <a href="#/analytics" style="font-size:0.8rem;">View all</a>
          </div>
          ${s.recentActivity.length ? `
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${s.recentActivity.slice(0, 5).map(item => `
                <a href="#${escapeHtml(item.route)}" class="search-result-item" style="border:1px solid var(--border-subtle);">
                  <span>${escapeHtml(item.label)}</span>
                  <span style="font-size:0.74rem;color:var(--text-muted);">${new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </a>
              `).join('')}
            </div>
          ` : `<p style="color:var(--text-muted);font-size:0.85rem;">Open any module to start tracking your activity.</p>`}
        </div>
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
            <h3 style="font-size:1rem;">🔖 Bookmarked Modules</h3>
            <span class="badge badge-violet">${s.bookmarks.length} saved</span>
          </div>
          ${s.bookmarks.length ? `
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${s.bookmarks.slice(0, 5).map(b => `
                <a href="#${escapeHtml(b.route)}" class="search-result-item" style="border:1px solid var(--border-subtle);">
                  <span>🔖 ${escapeHtml(b.title)}</span>
                  <span style="font-size:0.74rem;color:var(--accent-cyan);">Open →</span>
                </a>
              `).join('')}
            </div>
          ` : `<p style="color:var(--text-muted);font-size:0.85rem;">Click the bookmark icon in the top bar to save any module for quick access.</p>`}
        </div>
      </section>
    ` : ''}

    <div class="section-head">
      <h2>Core Computer Science Modules</h2>
      <span class="badge badge-cyan">${MODULES_CATALOG.length} Interactive Labs</span>
    </div>

    <section class="modules-grid">
      ${MODULES_CATALOG.map(mod => {
        const done = s.completedModules.includes(mod.id);
        return `
          <a href="#${mod.route}" class="card module-card" style="color:inherit;">
            <div>
              <div class="module-card-top">
                <div class="module-icon-lg">${mod.icon}</div>
                <span class="badge ${mod.difficulty === 'Beginner' ? 'badge-emerald' : mod.difficulty === 'Intermediate' ? 'badge-cyan' : 'badge-violet'}">${mod.difficulty}</span>
              </div>
              <h3>${mod.title}</h3>
              <p>${mod.description}</p>
            </div>
            <div class="module-card-foot">
              <span>${mod.concepts.length} topics</span>
              <span style="color:${done ? 'var(--accent-emerald)' : 'var(--accent-cyan)'};font-weight:600;">${done ? '✓ Explored' : 'Launch →'}</span>
            </div>
          </a>
        `;
      }).join('')}
    </section>

    <div class="section-head" style="margin-top:36px;">
      <h2>Learning Roadmap &amp; Platform Capabilities</h2>
    </div>
    <section class="three-col">
      <div class="card">
        <span class="badge badge-emerald">Phase 1 • Foundations</span>
        <h3 style="margin:10px 0 6px;font-size:1.02rem;">Data Structures &amp; OOP</h3>
        <p style="font-size:0.85rem;color:var(--text-secondary);">Master memory layout, pointers, trees, graphs, and object-oriented design patterns through direct manipulation.</p>
      </div>
      <div class="card">
        <span class="badge badge-cyan">Phase 2 • Systems</span>
        <h3 style="margin:10px 0 6px;font-size:1.02rem;">OS, Architecture &amp; Networks</h3>
        <p style="font-size:0.85rem;color:var(--text-secondary);">Simulate CPU scheduling, virtual memory, instruction pipelines, TCP handshakes, and packet routing.</p>
      </div>
      <div class="card">
        <span class="badge badge-violet">Phase 3 • Engineering</span>
        <h3 style="margin:10px 0 6px;font-size:1.02rem;">DBMS, Compilers &amp; Interview</h3>
        <p style="font-size:0.85rem;color:var(--text-secondary);">Run SQL queries, inspect ASTs, practice in the sandboxed JS playground, and ace technical interviews.</p>
      </div>
    </section>

    <section class="card" style="margin-top:22px;">
      <h3 style="font-size:1.05rem;margin-bottom:8px;">Technology Showcase &amp; Architecture</h3>
      <p style="font-size:0.86rem;color:var(--text-secondary);margin-bottom:12px;">
        CSVERSE is engineered with zero external frontend frameworks—built on modular ES6+ JavaScript, a custom step-based <code>VisualizationEngine</code>, hash-based URL routing, a sandboxed <code>iframe</code> code runner, and persistent <code>localStorage</code> analytics.
      </p>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        <span class="badge badge-cyan">HTML5 Semantic Shell</span>
        <span class="badge badge-violet">CSS3 Glassmorphism &amp; Grid</span>
        <span class="badge badge-emerald">Vanilla ES6+ Modules</span>
        <span class="badge badge-amber">Sandboxed Execution</span>
        <span class="badge badge-cyan">Static Deploy Ready</span>
      </div>
    </section>

    <footer class="site-footer">
      <div><strong>CSVERSE</strong> — The Interactive Computer Science Universe</div>
      <div>Built with HTML5, CSS3 &amp; Vanilla ES6+ JavaScript • Portfolio Showcase Edition</div>
    </footer>
  `;

  // Live animated mini-preview in Hero
  const barsEl = document.getElementById('hero-mini-bars');
  const capEl = document.getElementById('hero-mini-caption');
  const demoArr = [38, 82, 24, 65, 92, 47, 71, 18, 56];
  let step = 0;

  function renderMiniBars(arr, hi = [], sorted = []) {
    if (!barsEl) return;
    barsEl.innerHTML = arr.map((v, i) => {
      const bg = sorted.includes(i)
        ? 'linear-gradient(180deg,#34d399,#10b981)'
        : hi.includes(i)
          ? 'linear-gradient(180deg,#fbbf24,#f59e0b)'
          : 'linear-gradient(180deg,#38bdf8,#3b82f6)';
      return `<div style="flex:1;height:${v}%;background:${bg};border-radius:5px 5px 0 0;transition:all 0.25s ease;"></div>`;
    }).join('');
  }

  let working = [...demoArr];
  renderMiniBars(working);

  const timer = setInterval(() => {
    const i = step % (working.length - 1);
    if (working[i] > working[i + 1]) {
      [working[i], working[i + 1]] = [working[i + 1], working[i]];
      capEl.textContent = `Swapped index ${i} & ${i + 1} → [${working.join(', ')}]`;
    } else {
      capEl.textContent = `Comparing index ${i} (${working[i]}) & ${i + 1} (${working[i + 1]})`;
    }
    renderMiniBars(working, [i, i + 1]);
    step++;
    if (step > 28) {
      working = [...demoArr];
      step = 0;
    }
  }, 650);

  return () => clearInterval(timer);
}

export function renderConceptMap(container) {
  const nodes = [
    { id: 'arch', label: 'Computer Architecture', x: 140, y: 70, route: '/architecture', color: '#38bdf8' },
    { id: 'os', label: 'Operating Systems', x: 380, y: 70, route: '/operating-systems', color: '#3b82f6' },
    { id: 'ds', label: 'Data Structures', x: 140, y: 190, route: '/data-structures', color: '#10b981' },
    { id: 'algo', label: 'Algorithms Lab', x: 380, y: 190, route: '/algorithms', color: '#38bdf8' },
    { id: 'oop', label: 'OOP Design', x: 620, y: 130, route: '/oop', color: '#8b5cf6' },
    { id: 'compiler', label: 'Compiler Design', x: 620, y: 260, route: '/compiler', color: '#f59e0b' },
    { id: 'dbms', label: 'DBMS & SQL', x: 140, y: 320, route: '/dbms', color: '#3b82f6' },
    { id: 'net', label: 'Computer Networks', x: 380, y: 320, route: '/networks', color: '#10b981' },
    { id: 'sec', label: 'Cybersecurity', x: 620, y: 380, route: '/cybersecurity', color: '#f43f5e' },
    { id: 'se', label: 'Software Engineering', x: 380, y: 420, route: '/software-eng', color: '#a78bfa' }
  ];

  const edges = [
    ['arch', 'os'], ['arch', 'compiler'], ['ds', 'algo'], ['ds', 'dbms'],
    ['os', 'net'], ['algo', 'compiler'], ['oop', 'se'], ['oop', 'ds'],
    ['net', 'sec'], ['dbms', 'se'], ['compiler', 'oop']
  ];

  const nodeById = Object.fromEntries(nodes.map(n => [n.id, n]));

  container.innerHTML = `
    <div class="module-header">
      <div class="module-title-wrap">
        <h1>🕸️ Interactive Concept Relationship Map</h1>
        <p>Click any Computer Science domain node to jump directly to its interactive simulation lab.</p>
      </div>
    </div>
    <div class="card">
      <div class="viz-stage" style="min-height:480px;overflow:auto;">
        <svg viewBox="0 0 780 470" style="width:100%;max-width:860px;height:auto;">
          ${edges.map(([a, b]) => {
            const na = nodeById[a], nb = nodeById[b];
            return `<line x1="${na.x}" y1="${na.y}" x2="${nb.x}" y2="${nb.y}" stroke="rgba(148,163,184,0.35)" stroke-width="2" stroke-dasharray="5,4" />`;
          }).join('')}
          ${nodes.map(n => `
            <g class="concept-node" data-route="${n.route}" style="cursor:pointer;">
              <rect x="${n.x - 86}" y="${n.y - 24}" width="172" height="48" rx="12" fill="rgba(15,23,42,0.92)" stroke="${n.color}" stroke-width="2" />
              <text x="${n.x}" y="${n.y + 5}" text-anchor="middle" fill="#f1f5f9" font-size="13" font-weight="600" font-family="Inter, sans-serif">${n.label}</text>
            </g>
          `).join('')}
        </svg>
      </div>
    </div>
  `;

  container.querySelectorAll('.concept-node').forEach(g => {
    g.addEventListener('click', () => {
      location.hash = `#${g.dataset.route}`;
    });
  });
}
