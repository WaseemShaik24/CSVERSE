import { storage } from '../storage.js';
import { escapeHtml } from '../utils/dom.js';

export function renderSoftwareEng(container) {
  let tab = 'scrum';
  let tasks = [
    { id: 1, title: 'Design Auth API', pts: 5, col: 'done' },
    { id: 2, title: 'Build SQL Engine', pts: 8, col: 'progress' },
    { id: 3, title: 'Add Unit Tests', pts: 3, col: 'todo' },
    { id: 4, title: 'Deploy to Netlify', pts: 2, col: 'todo' }
  ];

  container.innerHTML = `
    <div class="module-header">
      <div class="module-title-wrap">
        <h1>📐 Software Engineering Studio</h1>
        <p>Interactive SDLC models, Scrum sprint board, STLC test case generator, UML viewer, and COCOMO / Function Point estimator.</p>
      </div>
    </div>

    <div class="tab-bar" id="se-tabs">
      <button class="tab-btn active" data-tab="scrum">Scrum &amp; SDLC</button>
      <button class="tab-btn" data-tab="testing">STLC &amp; Test Generator</button>
      <button class="tab-btn" data-tab="uml">UML Diagrams</button>
      <button class="tab-btn" data-tab="cocomo">COCOMO &amp; FP Estimator</button>
    </div>

    <div id="se-body"></div>
  `;

  function renderScrum() {
    const body = document.getElementById('se-body');
    const cols = [
      { id: 'todo', title: 'To Do' },
      { id: 'progress', title: 'In Progress' },
      { id: 'done', title: 'Done' }
    ];
    const donePts = tasks.filter(t => t.col === 'done').reduce((s, t) => s + t.pts, 0);
    const totalPts = tasks.reduce((s, t) => s + t.pts, 0);

    body.innerHTML = `
      <div class="card" style="margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <h3>Sprint 1 Board (Velocity: ${donePts}/${totalPts} pts)</h3>
          <div style="display:flex;gap:8px;">
            <input type="text" id="se-new-task" placeholder="New user story..." />
            <button id="se-add-task" class="btn btn-primary btn-sm">+ Add Story</button>
          </div>
        </div>
        <div class="three-col">
          ${cols.map(c => `
            <div class="card" style="padding:12px;">
              <div style="font-weight:700;font-size:0.85rem;margin-bottom:10px;color:var(--accent-cyan);">${c.title}</div>
              <div style="display:grid;gap:8px;">
                ${tasks.filter(t => t.col === c.id).map(t => `
                  <div style="padding:10px;border:1px solid var(--border-subtle);border-radius:8px;background:rgba(148,163,184,0.05);">
                    <div style="font-size:0.86rem;font-weight:600;">${escapeHtml(t.title)}</div>
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;">
                      <span class="badge badge-violet">${t.pts} pts</span>
                      <button class="btn btn-ghost btn-xs move-task" data-id="${t.id}">Move →</button>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
      <div class="card">
        <h3 style="font-size:1rem;margin-bottom:8px;">SDLC: Waterfall vs Agile</h3>
        <p style="font-size:0.85rem;color:var(--text-secondary);"><strong>Waterfall:</strong> Sequential phases (Requirements → Design → Implementation → Verification → Maintenance). Best for fixed-scope systems.<br/><strong>Agile / Scrum:</strong> Iterative 2-week sprints with continuous stakeholder feedback and adaptive planning.</p>
      </div>
    `;

    document.getElementById('se-add-task').onclick = () => {
      const title = document.getElementById('se-new-task').value.trim();
      if (!title) return;
      tasks.push({ id: Date.now(), title, pts: 3, col: 'todo' });
      renderScrum();
    };
    body.querySelectorAll('.move-task').forEach(b => {
      b.onclick = () => {
        const t = tasks.find(x => x.id === Number(b.dataset.id));
        const order = ['todo', 'progress', 'done'];
        t.col = order[(order.indexOf(t.col) + 1) % 3];
        storage.recordSimulation('Scrum Sprint Move');
        renderScrum();
      };
    });
  }

  function renderTesting() {
    const body = document.getElementById('se-body');
    body.innerHTML = `
      <div class="card">
        <h3 style="margin-bottom:8px;">STLC &amp; Boundary-Value Test Case Generator</h3>
        <div class="control-row" style="max-width:520px;margin-bottom:14px;">
          <input type="text" id="tc-fn" value="validateAge(age)" placeholder="Function name" />
          <input type="number" id="tc-min" value="18" placeholder="Min" />
          <input type="number" id="tc-max" value="65" placeholder="Max" />
          <button id="tc-gen" class="btn btn-primary btn-sm">Generate Cases</button>
        </div>
        <div id="tc-table" class="data-table-wrap"></div>
      </div>
    `;
    const gen = () => {
      const fn = document.getElementById('tc-fn').value.trim() || 'fn(x)';
      const min = Number(document.getElementById('tc-min').value);
      const max = Number(document.getElementById('tc-max').value);
      const cases = [
        { id: 'TC-01', type: 'Below Min (Invalid)', input: min - 1, expected: 'Reject / Error' },
        { id: 'TC-02', type: 'Min Boundary (Valid)', input: min, expected: 'Accept (true)' },
        { id: 'TC-03', type: 'Nominal (Valid)', input: Math.round((min + max) / 2), expected: 'Accept (true)' },
        { id: 'TC-04', type: 'Max Boundary (Valid)', input: max, expected: 'Accept (true)' },
        { id: 'TC-05', type: 'Above Max (Invalid)', input: max + 1, expected: 'Reject / Error' }
      ];
      document.getElementById('tc-table').innerHTML = `
        <table class="data-table">
          <thead><tr><th>ID</th><th>Technique</th><th>Input for ${escapeHtml(fn)}</th><th>Expected Result</th></tr></thead>
          <tbody>${cases.map(c => `<tr><td>${c.id}</td><td>${c.type}</td><td><code>${c.input}</code></td><td>${c.expected}</td></tr>`).join('')}</tbody>
        </table>
      `;
    };
    document.getElementById('tc-gen').onclick = gen;
    gen();
  }

  function renderUML() {
    document.getElementById('se-body').innerHTML = `
      <div class="card">
        <h3 style="margin-bottom:10px;">UML Sequence Diagram: User Checkout</h3>
        <div class="viz-stage">
          <svg viewBox="0 0 640 240" style="width:100%;max-width:680px;height:auto;">
            <rect x="40" y="15" width="110" height="36" rx="6" fill="#0f172a" stroke="#38bdf8"/><text x="95" y="38" text-anchor="middle" fill="#fff" font-size="12">:Customer</text>
            <rect x="265" y="15" width="110" height="36" rx="6" fill="#0f172a" stroke="#8b5cf6"/><text x="320" y="38" text-anchor="middle" fill="#fff" font-size="12">:OrderCtrl</text>
            <rect x="490" y="15" width="110" height="36" rx="6" fill="#0f172a" stroke="#10b981"/><text x="545" y="38" text-anchor="middle" fill="#fff" font-size="12">:PaymentSvc</text>
            <line x1="95" y1="51" x2="95" y2="220" stroke="#475569" stroke-dasharray="4,4"/>
            <line x1="320" y1="51" x2="320" y2="220" stroke="#475569" stroke-dasharray="4,4"/>
            <line x1="545" y1="51" x2="545" y2="220" stroke="#475569" stroke-dasharray="4,4"/>
            <line x1="95" y1="90" x2="320" y2="90" stroke="#38bdf8" stroke-width="2"/><text x="207" y="83" text-anchor="middle" fill="#38bdf8" font-size="11">1. placeOrder(cart)</text>
            <line x1="320" y1="135" x2="545" y2="135" stroke="#8b5cf6" stroke-width="2"/><text x="432" y="128" text-anchor="middle" fill="#a78bfa" font-size="11">2. chargeCard(total)</text>
            <line x1="545" y1="175" x2="320" y2="175" stroke="#10b981" stroke-width="2" stroke-dasharray="5,3"/><text x="432" y="168" text-anchor="middle" fill="#34d399" font-size="11">3. receiptId</text>
          </svg>
        </div>
      </div>
    `;
  }

  function renderCOCOMO() {
    const body = document.getElementById('se-body');
    body.innerHTML = `
      <div class="card">
        <h3 style="margin-bottom:10px;">Basic COCOMO &amp; Function Point Estimator</h3>
        <div class="control-row" style="max-width:560px;margin-bottom:14px;">
          <div class="control-group"><label>Estimated KLOC</label><input type="number" id="coc-kloc" value="32" min="1" /></div>
          <div class="control-group">
            <label>Project Mode</label>
            <select id="coc-mode">
              <option value="organic">Organic (a=2.4, b=1.05)</option>
              <option value="semi">Semi-Detached (a=3.0, b=1.12)</option>
              <option value="embedded">Embedded (a=3.6, b=1.20)</option>
            </select>
          </div>
          <div class="control-group"><label>Function Points (UFP)</label><input type="number" id="coc-ufp" value="180" min="1" /></div>
          <button id="coc-calc" class="btn btn-primary btn-sm" style="align-self:flex-end;">Estimate</button>
        </div>
        <div id="coc-out" class="metrics-row"></div>
      </div>
    `;
    const calc = () => {
      const kloc = Math.max(1, Number(document.getElementById('coc-kloc').value) || 10);
      const ufp = Math.max(1, Number(document.getElementById('coc-ufp').value) || 100);
      const mode = document.getElementById('coc-mode').value;
      const params = { organic: [2.4, 1.05, 2.5, 0.38], semi: [3.0, 1.12, 2.5, 0.35], embedded: [3.6, 1.20, 2.5, 0.32] }[mode];
      const effort = params[0] * Math.pow(kloc, params[1]);
      const time = params[2] * Math.pow(effort, params[3]);
      const staff = effort / time;
      document.getElementById('coc-out').innerHTML = `
        <div class="metric-box"><div class="m-label">Effort (Person-Months)</div><div class="m-val">${effort.toFixed(1)} PM</div></div>
        <div class="metric-box"><div class="m-label">Dev Time (Months)</div><div class="m-val">${time.toFixed(1)} mo</div></div>
        <div class="metric-box"><div class="m-label">Avg Team Size</div><div class="m-val">${Math.ceil(staff)} devs</div></div>
        <div class="metric-box"><div class="m-label">Adjusted FP (VAF=1.05)</div><div class="m-val">${Math.round(ufp * 1.05)}</div></div>
      `;
      storage.recordSimulation('COCOMO Estimation');
    };
    document.getElementById('coc-calc').onclick = calc;
    calc();
  }

  document.getElementById('se-tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;
    tab = btn.dataset.tab;
    document.querySelectorAll('#se-tabs .tab-btn').forEach(b => b.classList.toggle('active', b === btn));
    if (tab === 'scrum') renderScrum();
    else if (tab === 'testing') renderTesting();
    else if (tab === 'uml') renderUML();
    else renderCOCOMO();
  });

  renderScrum();
}
