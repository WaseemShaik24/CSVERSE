import { storage } from '../storage.js';
import { MODULES_CATALOG } from '../catalog.js';
import { escapeHtml, toast } from '../utils/dom.js';

export function renderAnalytics(container) {
  const s = storage.state;
  const avgQuiz = s.quizHistory.length
    ? Math.round(s.quizHistory.reduce((acc, q) => acc + q.pct, 0) / s.quizHistory.length)
    : 0;

  const badges = [
    { name: 'First Simulation', unlocked: s.simulationsRun >= 1, icon: '⚡' },
    { name: 'Explorer (5+ Concepts)', unlocked: s.exploredConcepts.length >= 5, icon: '🧭' },
    { name: 'Quiz Challenger', unlocked: s.quizHistory.length >= 1, icon: '🎯' },
    { name: 'Code Runner', unlocked: s.solvedChallenges.length >= 1, icon: '💻' },
    { name: 'CS Polymath (5+ Modules)', unlocked: s.completedModules.length >= 5, icon: '🏆' }
  ];

  container.innerHTML = `
    <div class="module-header">
      <div class="module-title-wrap">
        <h1>📊 Real-Time Learning Analytics</h1>
        <p>All metrics are computed directly from your actual CSVERSE activity stored in <code>localStorage</code>.</p>
      </div>
      <button id="an-reset" class="btn btn-danger btn-sm">Reset Local Progress</button>
    </div>

    <section class="stats-grid">
      <div class="card stat-card"><span class="stat-label">Concepts Explored</span><span class="stat-value">${s.exploredConcepts.length}</span><span class="stat-sub">Unique concepts visited</span></div>
      <div class="card stat-card"><span class="stat-label">Modules Completed</span><span class="stat-value">${s.completedModules.length} / ${MODULES_CATALOG.length}</span><span class="stat-sub">Core CS labs</span></div>
      <div class="card stat-card"><span class="stat-label">Average Quiz Score</span><span class="stat-value">${s.quizHistory.length ? `${avgQuiz}%` : '—'}</span><span class="stat-sub">${s.quizHistory.length} quizzes recorded</span></div>
      <div class="card stat-card"><span class="stat-label">Challenges Solved</span><span class="stat-value">${s.solvedChallenges.length}</span><span class="stat-sub">Streak: ${s.streakDays}d • ${Math.floor(s.totalSeconds / 60)}m active</span></div>
    </section>

    <div class="two-col" style="margin-bottom:16px;">
      <div class="card">
        <h3 style="margin-bottom:12px;">🏅 Achievement Badges</h3>
        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          ${badges.map(b => `
            <div class="ds-cell ${b.unlocked ? 'found' : ''}" style="height:auto;padding:10px 14px;opacity:${b.unlocked ? 1 : 0.45};">
              <span>${b.icon} ${b.name}</span>
              <span style="font-size:0.68rem;">${b.unlocked ? 'Unlocked' : 'Locked'}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="card">
        <h3 style="margin-bottom:12px;">📈 Recent Quiz Scores</h3>
        ${s.quizHistory.length ? `
          <div style="display:flex;align-items:flex-end;gap:10px;height:140px;padding-top:14px;">
            ${s.quizHistory.slice(0, 8).reverse().map(q => `
              <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end;">
                <div style="width:100%;max-width:34px;height:${Math.max(10, q.pct)}%;background:var(--grad-primary);border-radius:6px 6px 0 0;"></div>
                <span style="font-size:0.7rem;">${q.pct}%</span>
              </div>
            `).join('')}
          </div>
        ` : `<p style="color:var(--text-muted);font-size:0.86rem;">Complete a quiz in the Interview Prep Center to see your score chart.</p>`}
      </div>
    </div>

    <div class="card">
      <h3 style="margin-bottom:10px;">🕒 Recent Activity Log</h3>
      ${s.recentActivity.length ? `
        <div class="data-table-wrap">
          <table class="data-table">
            <thead><tr><th>Activity</th><th>Route</th><th>Time</th></tr></thead>
            <tbody>
              ${s.recentActivity.map(a => `
                <tr>
                  <td>${escapeHtml(a.label)}</td>
                  <td><a href="#${escapeHtml(a.route)}">#${escapeHtml(a.route)}</a></td>
                  <td>${new Date(a.timestamp).toLocaleString()}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : `<p style="color:var(--text-muted);font-size:0.86rem;">No recorded activity yet.</p>`}
    </div>
  `;

  document.getElementById('an-reset').onclick = () => {
    storage.resetAll();
    toast('Local progress reset.', 'info');
    renderAnalytics(container);
  };
}
