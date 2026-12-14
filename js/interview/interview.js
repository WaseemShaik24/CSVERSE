import { storage } from '../storage.js';
import { escapeHtml } from '../utils/dom.js';

const QUESTIONS = [
  { cat: 'DSA', diff: 'Beginner', q: 'What is the worst-case time complexity of Binary Search on a sorted array of size n?', opts: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], ans: 1, exp: 'Binary search halves the search interval at every step, yielding O(log n).' },
  { cat: 'DSA', diff: 'Intermediate', q: 'Which data structure is used internally for Breadth-First Search (BFS)?', opts: ['Stack', 'Queue', 'Priority Queue', 'Hash Set only'], ans: 1, exp: 'BFS explores level by level using a FIFO Queue.' },
  { cat: 'OS', diff: 'Intermediate', q: 'Which CPU scheduling algorithm can suffer from Belady’s Anomaly in paging?', opts: ['LRU', 'Optimal', 'FIFO', 'LFU'], ans: 2, exp: 'FIFO page replacement can experience more page faults when given more frames (Belady’s Anomaly).' },
  { cat: 'OS', diff: 'Advanced', q: 'Which condition is NOT one of the 4 Coffman conditions for Deadlock?', opts: ['Mutual Exclusion', 'Hold and Wait', 'Preemption Allowed', 'Circular Wait'], ans: 2, exp: 'Deadlock requires No Preemption (not Preemption Allowed).' },
  { cat: 'DBMS', diff: 'Beginner', q: 'Which SQL clause filters grouped rows after aggregation?', opts: ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'], ans: 1, exp: 'WHERE filters rows before grouping; HAVING filters groups after GROUP BY.' },
  { cat: 'DBMS', diff: 'Intermediate', q: 'A table in 3NF must be in 2NF and have no:', opts: ['Primary keys', 'Transitive dependencies', 'Foreign keys', 'Indexes'], ans: 1, exp: '3NF eliminates transitive dependencies of non-key attributes on candidate keys.' },
  { cat: 'Networks', diff: 'Beginner', q: 'Which transport protocol is connectionless and does not guarantee delivery?', opts: ['TCP', 'UDP', 'HTTP', 'TLS'], ans: 1, exp: 'UDP is connectionless and lightweight without ACK/retransmission.' },
  { cat: 'OOP', diff: 'Beginner', q: 'Wrapping data and methods together while hiding internal state is called:', opts: ['Polymorphism', 'Encapsulation', 'Inheritance', 'Overloading'], ans: 1, exp: 'Encapsulation bundles state and behavior and restricts direct external access.' },
  { cat: 'JavaScript', diff: 'Intermediate', q: 'Where do Promise `.then()` callbacks execute in the JS Event Loop?', opts: ['Macrotask Queue', 'Microtask Queue', 'Call Stack directly', 'WebWorker'], ans: 1, exp: 'Promise reactions are queued in the Microtask Queue, which drains before the next macrotask.' },
  { cat: 'SE', diff: 'Beginner', q: 'In Scrum, a fixed-length iteration (typically 1–4 weeks) is called a:', opts: ['Waterfall', 'Sprint', 'Commit', 'Milestone'], ans: 1, exp: 'Scrum organizes work into time-boxed Sprints.' },
  { cat: 'Aptitude', diff: 'Beginner', q: 'If a server handles 120 requests/sec, how many requests does it process in 2.5 minutes?', opts: ['3,000', '12,000', '18,000', '24,000'], ans: 2, exp: '2.5 minutes = 150 seconds; 150 × 120 = 18,000 requests.' }
];

export function renderInterview(container) {
  let selectedCat = 'All';
  let interviewMode = false;
  let quizList = [];
  let idx = 0;
  let answers = [];
  let timerSec = 0;
  let timerId = null;

  container.innerHTML = `
    <div class="module-header">
      <div class="module-title-wrap">
        <h1>🎯 Technical Interview Prep Center</h1>
        <p>Practice CS fundamentals, timed mock interviews, and review detailed explanations.</p>
      </div>
    </div>
    <div id="int-body"></div>
  `;

  const body = document.getElementById('int-body');

  function stopTimer() {
    if (timerId) { clearInterval(timerId); timerId = null; }
  }

  function renderLobby() {
    stopTimer();
    const cats = ['All', ...new Set(QUESTIONS.map(q => q.cat))];
    body.innerHTML = `
      <div class="card" style="margin-bottom:16px;">
        <h3 style="margin-bottom:10px;">Configure Practice Session</h3>
        <div class="control-row" style="max-width:540px;margin-bottom:14px;">
          <div class="control-group">
            <label>Topic Filter</label>
            <select id="int-cat">
              ${cats.map(c => `<option value="${c}" ${c === selectedCat ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
          <button id="int-start-prac" class="btn btn-primary" style="align-self:flex-end;">Start Practice</button>
          <button id="int-start-mock" class="btn btn-secondary" style="align-self:flex-end;">⏱️ Timed Interview Mode</button>
        </div>
        <p style="font-size:0.84rem;color:var(--text-secondary);">Covers DSA, Operating Systems, DBMS, Networks, OOP, JavaScript, Software Engineering, and Aptitude.</p>
      </div>
    `;

    document.getElementById('int-start-prac').onclick = () => startQuiz(false);
    document.getElementById('int-start-mock').onclick = () => startQuiz(true);
  }

  function startQuiz(isMock) {
    selectedCat = document.getElementById('int-cat').value;
    interviewMode = isMock;
    quizList = selectedCat === 'All' ? [...QUESTIONS] : QUESTIONS.filter(q => q.cat === selectedCat);
    idx = 0;
    answers = new Array(quizList.length).fill(null);
    timerSec = isMock ? quizList.length * 45 : 0;

    if (isMock) {
      timerId = setInterval(() => {
        timerSec--;
        const tEl = document.getElementById('int-timer');
        if (tEl) tEl.textContent = `⏱️ ${Math.floor(timerSec / 60)}:${String(timerSec % 60).padStart(2, '0')}`;
        if (timerSec <= 0) finishQuiz();
      }, 1000);
    }
    renderQuestion();
  }

  function renderQuestion() {
    const q = quizList[idx];
    body.innerHTML = `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <span class="badge badge-cyan">${q.cat} • ${q.diff}</span>
          <div style="display:flex;gap:10px;align-items:center;">
            ${interviewMode ? `<span id="int-timer" class="badge badge-amber">⏱️ ${Math.floor(timerSec / 60)}:${String(timerSec % 60).padStart(2, '0')}</span>` : ''}
            <span style="font-size:0.84rem;color:var(--text-secondary);">Question ${idx + 1} / ${quizList.length}</span>
          </div>
        </div>
        <h3 style="margin-bottom:16px;font-size:1.1rem;">${escapeHtml(q.q)}</h3>
        <div style="display:grid;gap:10px;margin-bottom:18px;">
          ${q.opts.map((opt, oi) => `
            <button class="btn ${answers[idx] === oi ? 'btn-primary' : 'btn-secondary'} opt-btn" data-oi="${oi}" style="justify-content:flex-start;text-align:left;padding:12px 16px;">
              ${String.fromCharCode(65 + oi)}. ${escapeHtml(opt)}
            </button>
          `).join('')}
        </div>
        <div style="display:flex;justify-content:space-between;">
          <button id="q-prev" class="btn btn-ghost btn-sm" ${idx === 0 ? 'disabled' : ''}>← Previous</button>
          ${idx < quizList.length - 1
            ? `<button id="q-next" class="btn btn-primary btn-sm">Next →</button>`
            : `<button id="q-finish" class="btn btn-primary btn-sm">Submit &amp; Review</button>`}
        </div>
      </div>
    `;

    body.querySelectorAll('.opt-btn').forEach(b => {
      b.onclick = () => { answers[idx] = Number(b.dataset.oi); renderQuestion(); };
    });
    document.getElementById('q-prev').onclick = () => { if (idx > 0) { idx--; renderQuestion(); } };
    const nextBtn = document.getElementById('q-next');
    if (nextBtn) nextBtn.onclick = () => { idx++; renderQuestion(); };
    const finBtn = document.getElementById('q-finish');
    if (finBtn) finBtn.onclick = finishQuiz;
  }

  function finishQuiz() {
    stopTimer();
    let score = 0;
    quizList.forEach((q, i) => { if (answers[i] === q.ans) score++; });
    storage.recordQuiz(selectedCat, score, quizList.length);

    body.innerHTML = `
      <div class="card" style="margin-bottom:16px;">
        <h2>Results: ${score} / ${quizList.length} (${Math.round((score / quizList.length) * 100)}%)</h2>
        <p style="color:var(--text-secondary);margin:6px 0 14px;">Your score has been saved to Learning Analytics.</p>
        <button id="int-again" class="btn btn-primary btn-sm">Back to Interview Lobby</button>
      </div>
      <div style="display:grid;gap:12px;">
        ${quizList.map((q, i) => {
          const ok = answers[i] === q.ans;
          return `
            <div class="card" style="border-color:${ok ? 'rgba(16,185,129,0.4)' : 'rgba(244,63,94,0.4)'};">
              <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
                <strong>Q${i + 1}: ${escapeHtml(q.q)}</strong>
                <span class="badge ${ok ? 'badge-emerald' : 'badge-rose'}">${ok ? 'Correct' : 'Incorrect'}</span>
              </div>
              <div style="font-size:0.84rem;color:var(--text-secondary);">
                Your answer: ${answers[i] !== null ? escapeHtml(q.opts[answers[i]]) : 'Unanswered'} • Correct: <strong>${escapeHtml(q.opts[q.ans])}</strong>
              </div>
              <div class="explanation-box" style="margin-top:8px;">${escapeHtml(q.exp)}</div>
            </div>
          `;
        }).join('')}
      </div>
    `;
    document.getElementById('int-again').onclick = renderLobby;
  }

  renderLobby();
  return () => stopTimer();
}
