import { storage } from '../storage.js';
import { escapeHtml, toast } from '../utils/dom.js';

const SAMPLES = {
  twoSum: {
    name: 'Two Sum (Hash Map)',
    code: `function twoSum(nums, target) {\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (map.has(need)) return [map.get(need), i];\n    map.set(nums[i], i);\n  }\n  return [];\n}\nconsole.log("Indices:", twoSum([2, 7, 11, 15], 9));`,
    explain: 'Uses a Hash Map for O(n) single-pass lookup instead of O(n²) nested loops.'
  },
  binarySearch: {
    name: 'Binary Search',
    code: `function binarySearch(arr, target) {\n  let l = 0, r = arr.length - 1;\n  while (l <= r) {\n    const m = Math.floor((l + r) / 2);\n    if (arr[m] === target) return m;\n    if (arr[m] < target) l = m + 1;\n    else r = m - 1;\n  }\n  return -1;\n}\nconsole.log("Found at index:", binarySearch([3, 8, 14, 22, 39, 51], 22));`,
    explain: 'Halves the sorted search space each iteration for O(log n) time.'
  },
  fibonacci: {
    name: 'DP Fibonacci (Memoized)',
    code: `function fib(n) {\n  const dp = [0, 1];\n  for (let i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];\n  return dp[n];\n}\nconsole.log("Fib(10):", fib(10));`,
    explain: 'Bottom-up dynamic programming computes Fib(n) in O(n) time.'
  }
};

const CHALLENGES = [
  {
    id: 'ch-rev',
    title: 'Reverse String',
    prompt: 'Write `solve(str)` that returns the reversed string.',
    starter: `function solve(str) {\n  return str.split('').reverse().join('');\n}\nconsole.log(solve("CSVERSE"));`,
    testCode: `if (typeof solve !== 'function') throw new Error('Define solve(str)'); if (solve('hello') !== 'olleh') throw new Error('Failed test: solve("hello")'); console.log('✅ Challenge Passed!');`
  },
  {
    id: 'ch-max',
    title: 'Array Maximum',
    prompt: 'Write `solve(arr)` that returns the maximum number in an array.',
    starter: `function solve(arr) {\n  return Math.max(...arr);\n}\nconsole.log(solve([4, 19, 2, 42, 8]));`,
    testCode: `if (typeof solve !== 'function') throw new Error('Define solve(arr)'); if (solve([3, 99, 12]) !== 99) throw new Error('Failed test: solve([3,99,12])'); console.log('✅ Challenge Passed!');`
  }
];

export function renderPlayground(container) {
  let activeSample = 'twoSum';
  let activeChallenge = null;

  container.innerHTML = `
    <div class="module-header">
      <div class="module-title-wrap">
        <h1>💻 Sandboxed Code Playground</h1>
        <p>Write and run JavaScript in a strictly isolated <code>iframe</code> sandbox (no <code>eval()</code>, no parent DOM access).</p>
      </div>
      <span class="badge badge-emerald">JS Executed Locally • Python/SQL Explained</span>
    </div>

    <div class="sim-layout">
      <div class="card control-panel">
        <div class="control-group">
          <label>Sample Programs</label>
          <select id="pg-sample">
            ${Object.entries(SAMPLES).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('')}
          </select>
        </div>
        <div class="control-group">
          <label>Algorithm Challenges</label>
          <div style="display:grid;gap:6px;">
            ${CHALLENGES.map(c => `<button class="btn btn-secondary btn-sm ch-btn" data-id="${c.id}">🎯 ${c.title}</button>`).join('')}
          </div>
        </div>
        <div id="pg-explain" class="explanation-box">${SAMPLES[activeSample].explain}</div>
        <div class="control-group">
          <label>Standard Input (available as <code>INPUT</code>)</label>
          <input type="text" id="pg-stdin" value="CSVERSE" />
        </div>
      </div>

      <div class="card stage-panel">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <strong id="pg-title">${SAMPLES[activeSample].name}</strong>
          <div style="display:flex;gap:8px;">
            <button id="pg-run" class="btn btn-primary btn-sm">▶ Run in Sandbox</button>
            <button id="pg-reset" class="btn btn-ghost btn-sm">↺ Reset</button>
          </div>
        </div>
        <textarea id="pg-code" class="code-editor-area" spellcheck="false">${SAMPLES[activeSample].code}</textarea>
        <div>
          <div style="font-size:0.78rem;color:var(--text-secondary);margin-bottom:6px;">Console Output</div>
          <pre id="pg-console" class="console-output">Click "Run in Sandbox" to execute.</pre>
        </div>
      </div>
    </div>
  `;

  const codeEl = document.getElementById('pg-code');
  const consoleEl = document.getElementById('pg-console');
  let activeIframe = null;

  function onSandboxMessage(e) {
    if (!e.data || e.data.source !== 'csverse-sandbox') return;
    if (e.data.type === 'done') {
      consoleEl.textContent = e.data.logs.length ? e.data.logs.join('\n') : '(Program finished with no console output)';
      if (activeChallenge && e.data.logs.some(l => l.includes('✅ Challenge Passed!'))) {
        storage.markChallengeSolved(activeChallenge.id);
        toast(`Solved "${activeChallenge.title}"!`, 'success');
      }
      if (activeIframe) { activeIframe.remove(); activeIframe = null; }
    } else if (e.data.type === 'error') {
      consoleEl.textContent = `Runtime Error: ${e.data.message}`;
      if (activeIframe) { activeIframe.remove(); activeIframe = null; }
    }
  }
  window.addEventListener('message', onSandboxMessage);

  function runInSandbox() {
    if (activeIframe) activeIframe.remove();
    const userCode = codeEl.value;
    const stdin = JSON.stringify(document.getElementById('pg-stdin').value);
    const extraTest = activeChallenge ? activeChallenge.testCode : '';
    consoleEl.textContent = 'Running in sandboxed iframe...';
    storage.recordSimulation('Code Playground Run');

    const iframe = document.createElement('iframe');
    iframe.setAttribute('sandbox', 'allow-scripts');
    iframe.style.display = 'none';
    const safeScript = `
      <script>
        const logs = [];
        const INPUT = ${stdin};
        console.log = (...args) => logs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' '));
        console.error = (...args) => logs.push('ERROR: ' + args.join(' '));
        try {
          ${userCode}
          ${extraTest}
          parent.postMessage({ source: 'csverse-sandbox', type: 'done', logs }, '*');
        } catch (err) {
          parent.postMessage({ source: 'csverse-sandbox', type: 'error', message: err.message }, '*');
        }
      <\/script>
    `;
    iframe.srcdoc = `<!DOCTYPE html><html><body>${safeScript}</body></html>`;
    document.body.appendChild(iframe);
    activeIframe = iframe;
  }

  document.getElementById('pg-sample').onchange = (e) => {
    activeChallenge = null;
    activeSample = e.target.value;
    codeEl.value = SAMPLES[activeSample].code;
    document.getElementById('pg-title').textContent = SAMPLES[activeSample].name;
    document.getElementById('pg-explain').textContent = SAMPLES[activeSample].explain;
  };

  container.querySelectorAll('.ch-btn').forEach(btn => {
    btn.onclick = () => {
      activeChallenge = CHALLENGES.find(c => c.id === btn.dataset.id);
      codeEl.value = activeChallenge.starter;
      document.getElementById('pg-title').textContent = `Challenge: ${activeChallenge.title}`;
      document.getElementById('pg-explain').textContent = activeChallenge.prompt;
    };
  });

  document.getElementById('pg-run').onclick = runInSandbox;
  document.getElementById('pg-reset').onclick = () => {
    codeEl.value = activeChallenge ? activeChallenge.starter : SAMPLES[activeSample].code;
    consoleEl.textContent = 'Reset complete.';
  };

  return () => {
    window.removeEventListener('message', onSandboxMessage);
    if (activeIframe) activeIframe.remove();
  };
}
