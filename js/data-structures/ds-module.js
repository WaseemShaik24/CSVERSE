import { VisualizationEngine } from '../visualization-engine.js';
import { storage } from '../storage.js';
import { escapeHtml, toast, downloadReport } from '../utils/dom.js';

const DS_INFO = {
  array: { name: 'Array', time: 'Access O(1) | Insert/Del O(n) | Search O(n)', space: 'O(n)', desc: 'Contiguous memory elements indexed from 0.' },
  linkedlist: { name: 'Linked List', time: 'Insert/Del Head O(1) | Search O(n)', space: 'O(n)', desc: 'Nodes connected via pointers. Switch between Singly, Doubly, and Circular.' },
  stack: { name: 'Stack (LIFO)', time: 'Push/Pop/Peek O(1) | Search O(n)', space: 'O(n)', desc: 'Last-In, First-Out linear structure.' },
  queue: { name: 'Queue (FIFO)', time: 'Enqueue/Dequeue O(1) | Search O(n)', space: 'O(n)', desc: 'First-In, First-Out linear structure.' },
  cqueue: { name: 'Circular Queue', time: 'Enqueue/Dequeue O(1)', space: 'O(k) fixed', desc: 'Fixed-size ring buffer where rear wraps around to reuse freed slots.' },
  hashtable: { name: 'Hash Table', time: 'Avg O(1) | Worst O(n)', space: 'O(n + m)', desc: 'Maps keys to buckets using h(k) = k mod size with chaining.' },
  bst: { name: 'Binary Search Tree', time: 'Avg O(log n) | Worst O(n)', space: 'O(n)', desc: 'Left subtree < node < right subtree.' },
  avl: { name: 'AVL Tree', time: 'Search/Insert/Del O(log n)', space: 'O(n)', desc: 'Self-balancing BST maintaining |height(L) - height(R)| <= 1 via rotations.' },
  heap: { name: 'Binary Min-Heap', time: 'Insert/Extract O(log n) | Peek O(1)', space: 'O(n)', desc: 'Complete binary tree where each parent <= its children.' },
  graph: { name: 'Graph (Adjacency)', time: 'Add Edge O(1) | BFS/DFS O(V + E)', space: 'O(V + E)', desc: 'Vertices connected by edges; inspect adjacency list & traversal.' }
};

export function renderDataStructures(container) {
  let activeType = 'array';
  let llMode = 'singly';
  let lastReportData = { op: 'Initial', state: '' };

  // State per DS
  let arrData = [14, 27, 42, 58, 73];
  let llData = [10, 25, 40, 55];
  let stackData = [12, 24, 36];
  let queueData = [5, 15, 25, 35];
  const cqCap = 6;
  let cqData = new Array(cqCap).fill(null);
  cqData[0] = 11; cqData[1] = 22; cqData[2] = 33;
  let cqFront = 0, cqRear = 2, cqCount = 3;

  const htSize = 7;
  let htBuckets = Array.from({ length: htSize }, () => []);
  [15, 22, 8, 19, 30].forEach(k => htBuckets[k % htSize].push(k));

  let bstRoot = null;
  let avlRoot = null;
  let heapData = [10, 20, 15, 35, 40, 25];
  let graphAdj = {
    A: ['B', 'C'],
    B: ['A', 'D', 'E'],
    C: ['A', 'F'],
    D: ['B'],
    E: ['B', 'F'],
    F: ['C', 'E']
  };

  // BST & AVL helpers
  const newNode = (val) => ({ val, left: null, right: null, h: 1 });
  const height = (n) => (n ? n.h : 0);
  const bf = (n) => (n ? height(n.left) - height(n.right) : 0);
  const updH = (n) => { n.h = 1 + Math.max(height(n.left), height(n.right)); };

  function bstInsert(node, val) {
    if (!node) return newNode(val);
    if (val < node.val) node.left = bstInsert(node.left, val);
    else if (val > node.val) node.right = bstInsert(node.right, val);
    return node;
  }
  function bstDelete(node, val) {
    if (!node) return null;
    if (val < node.val) node.left = bstDelete(node.left, val);
    else if (val > node.val) node.right = bstDelete(node.right, val);
    else {
      if (!node.left) return node.right;
      if (!node.right) return node.left;
      let succ = node.right;
      while (succ.left) succ = succ.left;
      node.val = succ.val;
      node.right = bstDelete(node.right, succ.val);
    }
    return node;
  }

  function rotRight(y) {
    const x = y.left, T2 = x.right;
    x.right = y; y.left = T2;
    updH(y); updH(x);
    return x;
  }
  function rotLeft(x) {
    const y = x.right, T2 = y.left;
    y.left = x; x.right = T2;
    updH(x); updH(y);
    return y;
  }
  function avlInsert(node, val, log = []) {
    if (!node) return newNode(val);
    if (val < node.val) node.left = avlInsert(node.left, val, log);
    else if (val > node.val) node.right = avlInsert(node.right, val, log);
    else return node;
    updH(node);
    const balance = bf(node);
    if (balance > 1 && val < node.left.val) {
      log.push(`LL imbalance at ${node.val} → Right Rotate`);
      return rotRight(node);
    }
    if (balance < -1 && val > node.right.val) {
      log.push(`RR imbalance at ${node.val} → Left Rotate`);
      return rotLeft(node);
    }
    if (balance > 1 && val > node.left.val) {
      log.push(`LR imbalance at ${node.val} → Left-Right Rotate`);
      node.left = rotLeft(node.left);
      return rotRight(node);
    }
    if (balance < -1 && val < node.right.val) {
      log.push(`RL imbalance at ${node.val} → Right-Left Rotate`);
      node.right = rotRight(node.right);
      return rotLeft(node);
    }
    return node;
  }
  function avlDelete(node, val) {
    if (!node) return null;
    if (val < node.val) node.left = avlDelete(node.left, val);
    else if (val > node.val) node.right = avlDelete(node.right, val);
    else {
      if (!node.left || !node.right) return node.left || node.right;
      let succ = node.right;
      while (succ.left) succ = succ.left;
      node.val = succ.val;
      node.right = avlDelete(node.right, succ.val);
    }
    updH(node);
    const balance = bf(node);
    if (balance > 1 && bf(node.left) >= 0) return rotRight(node);
    if (balance > 1 && bf(node.left) < 0) { node.left = rotLeft(node.left); return rotRight(node); }
    if (balance < -1 && bf(node.right) <= 0) return rotLeft(node);
    if (balance < -1 && bf(node.right) > 0) { node.right = rotRight(node.right); return rotLeft(node); }
    return node;
  }

  [50, 30, 70, 20, 40, 60, 80].forEach(v => { bstRoot = bstInsert(bstRoot, v); });
  [30, 20, 40, 10, 25, 50].forEach(v => { avlRoot = avlInsert(avlRoot, v); });

  const cloneTree = (n) => (n ? { val: n.val, h: n.h, left: cloneTree(n.left), right: cloneTree(n.right) } : null);

  container.innerHTML = `
    <div class="module-header">
      <div class="module-title-wrap">
        <h1>🧱 Data Structures Visualizer</h1>
        <p>Manipulate linear, hashed, tree, and graph structures with step-by-step state inspection.</p>
      </div>
      <button id="ds-report-btn" class="btn btn-secondary btn-sm">📄 Download Report</button>
    </div>

    <div class="tab-bar" id="ds-tabs">
      ${Object.entries(DS_INFO).map(([k, v]) => `
        <button class="tab-btn ${k === activeType ? 'active' : ''}" data-ds="${k}">${v.name}</button>
      `).join('')}
    </div>

    <div class="sim-layout">
      <div class="card control-panel" id="ds-controls"></div>
      <div class="card stage-panel">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <strong id="ds-title">Array</strong>
            <div id="ds-desc" style="font-size:0.8rem;color:var(--text-secondary);"></div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <span id="ds-time" class="badge badge-cyan"></span>
            <span id="ds-space" class="badge badge-violet"></span>
          </div>
        </div>

        <div id="ds-stage" class="viz-stage"></div>

        <div class="playback-bar">
          <div class="playback-btns">
            <button id="ds-step-back" class="btn btn-ghost btn-sm">⏮ Step Back</button>
            <button id="ds-play" class="btn btn-primary btn-sm">▶ Play</button>
            <button id="ds-step-fwd" class="btn btn-ghost btn-sm">Step Fwd ⏭</button>
            <button id="ds-reset-play" class="btn btn-ghost btn-sm">↺ Reset</button>
          </div>
          <div class="speed-control">
            <span>Speed</span>
            <input type="range" id="ds-speed" min="80" max="1200" value="500" />
          </div>
        </div>

        <div id="ds-explain" class="explanation-box">Choose an operation on the left to watch step-by-step execution.</div>
        <div id="ds-internal-state" class="console-output" style="min-height:68px;max-height:110px;"></div>
      </div>
    </div>
  `;

  const stageEl = document.getElementById('ds-stage');
  const explainEl = document.getElementById('ds-explain');
  const internalEl = document.getElementById('ds-internal-state');

  const engine = new VisualizationEngine({
    speedMs: 500,
    onRender: (step) => {
      renderStep(step);
      explainEl.textContent = step.explanation || '';
      internalEl.textContent = step.internalState || '';
    },
    onStateChange: (st) => {
      const playBtn = document.getElementById('ds-play');
      if (playBtn) playBtn.textContent = st.isPlaying ? '⏸ Pause' : '▶ Play';
    }
  });

  function renderTreeSvg(root, highlightVal = null, showBf = false) {
    if (!root) return `<div style="color:var(--text-muted);">Tree is empty. Insert a value to begin.</div>`;
    const nodes = [];
    const edges = [];
    function layout(n, x, y, dx) {
      if (!n) return;
      nodes.push({ val: n.val, x, y, bf: bf(n), h: n.h });
      if (n.left) {
        edges.push({ x1: x, y1: y, x2: x - dx, y2: y + 66 });
        layout(n.left, x - dx, y + 66, Math.max(28, dx * 0.54));
      }
      if (n.right) {
        edges.push({ x1: x, y1: y, x2: x + dx, y2: y + 66 });
        layout(n.right, x + dx, y + 66, Math.max(28, dx * 0.54));
      }
    }
    layout(root, 320, 36, 130);
    return `
      <svg viewBox="0 0 640 310" style="width:100%;max-width:660px;height:auto;">
        ${edges.map(e => `<line x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" stroke="rgba(148,163,184,0.45)" stroke-width="2" />`).join('')}
        ${nodes.map(n => {
          const isHi = n.val === highlightVal;
          return `
            <g>
              <circle cx="${n.x}" cy="${n.y}" r="20" fill="${isHi ? '#10b981' : '#1e293b'}" stroke="${isHi ? '#34d399' : '#38bdf8'}" stroke-width="2.2" />
              <text x="${n.x}" y="${n.y + 5}" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700" font-family="JetBrains Mono, monospace">${n.val}</text>
              ${showBf ? `<text x="${n.x}" y="${n.y - 24}" text-anchor="middle" fill="#a78bfa" font-size="10" font-family="JetBrains Mono">bf:${n.bf}</text>` : ''}
            </g>
          `;
        }).join('')}
      </svg>
    `;
  }

  function renderStep(step) {
    if (!step) return;
    if (step.kind === 'linear') {
      const { items, activeIdx = -1, foundIdx = -1, removedIdx = -1, mode = 'array' } = step;
      if (!items.length) {
        stageEl.innerHTML = `<div style="color:var(--text-muted);">Structure is empty.</div>`;
        return;
      }
      if (mode === 'stack') {
        stageEl.innerHTML = `
          <div style="display:flex;flex-direction:column-reverse;gap:8px;align-items:center;min-width:140px;padding:12px;border:2px dashed rgba(148,163,184,0.3);border-top:none;border-radius:0 0 12px 12px;">
            ${items.map((v, i) => `
              <div class="ds-cell ${i === activeIdx ? 'active' : ''} ${i === foundIdx ? 'found' : ''} ${i === removedIdx ? 'removed' : ''}" style="width:120px;">
                <span>${escapeHtml(v)}</span>
                <span class="ds-cell-idx">${i === items.length - 1 ? 'TOP' : `idx ${i}`}</span>
              </div>
            `).join('')}
          </div>
        `;
        return;
      }
      const sep = mode === 'linkedlist' ? (llMode === 'doubly' ? ' ⇄ ' : ' → ') : '';
      stageEl.innerHTML = `
        <div class="ds-row">
          ${items.map((v, i) => `
            <div class="ds-cell ${i === activeIdx ? 'active' : ''} ${i === foundIdx ? 'found' : ''} ${i === removedIdx ? 'removed' : ''}">
              <span>${escapeHtml(v)}</span>
              <span class="ds-cell-idx">${mode === 'queue' ? (i === 0 ? 'FRONT' : i === items.length - 1 ? 'REAR' : i) : i}</span>
            </div>
            ${sep && i < items.length - 1 ? `<span style="color:var(--accent-cyan);font-weight:700;">${sep}</span>` : ''}
          `).join('')}
          ${mode === 'linkedlist' && llMode === 'circular' ? `<span style="color:var(--accent-violet);font-weight:700;"> ↩ HEAD</span>` : ''}
        </div>
      `;
    } else if (step.kind === 'cqueue') {
      const { buf, front, rear, activeIdx = -1 } = step;
      stageEl.innerHTML = `
        <div class="ds-row">
          ${buf.map((v, i) => `
            <div class="ds-cell ${i === activeIdx ? 'active' : ''}" style="min-width:70px;height:68px;">
              <span>${v === null ? '—' : escapeHtml(v)}</span>
              <span class="ds-cell-idx">[${i}] ${i === front ? 'F' : ''}${i === rear ? 'R' : ''}</span>
            </div>
          `).join('')}
        </div>
      `;
    } else if (step.kind === 'hashtable') {
      const { buckets, highlightBucket = -1, highlightVal = null } = step;
      stageEl.innerHTML = `
        <div style="width:100%;display:flex;flex-direction:column;gap:8px;">
          ${buckets.map((chain, idx) => `
            <div style="display:flex;align-items:center;gap:10px;">
              <div class="ds-cell ${idx === highlightBucket ? 'active' : ''}" style="min-width:54px;height:38px;">[${idx}]</div>
              <span style="color:var(--text-muted);">→</span>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                ${chain.length ? chain.map(val => `
                  <div class="ds-cell ${val === highlightVal ? 'found' : ''}" style="min-width:46px;height:38px;">${val}</div>
                `).join('') : `<span style="color:var(--text-muted);font-size:0.8rem;">null</span>`}
              </div>
            </div>
          `).join('')}
        </div>
      `;
    } else if (step.kind === 'tree') {
      stageEl.innerHTML = renderTreeSvg(step.root, step.highlightVal, step.showBf);
    } else if (step.kind === 'heap') {
      const { arr, activeIdx = -1 } = step;
      stageEl.innerHTML = `
        <div style="width:100%;display:flex;flex-direction:column;gap:16px;align-items:center;">
          <div class="ds-row">
            ${arr.map((v, i) => `
              <div class="ds-cell ${i === activeIdx ? 'active' : ''}">
                <span>${v}</span>
                <span class="ds-cell-idx">i=${i}</span>
              </div>
            `).join('')}
          </div>
          <div style="font-size:0.8rem;color:var(--text-secondary);">Root (Min): <strong style="color:var(--accent-emerald);">${arr[0] ?? 'empty'}</strong> | Parent(i) = ⌊(i-1)/2⌋</div>
        </div>
      `;
    } else if (step.kind === 'graph') {
      const { adj, visited = [], current = null } = step;
      const keys = Object.keys(adj);
      const pos = {};
      keys.forEach((k, idx) => {
        const ang = (2 * Math.PI * idx) / keys.length - Math.PI / 2;
        pos[k] = { x: 240 + 135 * Math.cos(ang), y: 155 + 110 * Math.sin(ang) };
      });
      const drawn = new Set();
      let lines = '';
      keys.forEach(u => {
        adj[u].forEach(v => {
          const key = [u, v].sort().join('-');
          if (!drawn.has(key) && pos[u] && pos[v]) {
            drawn.add(key);
            lines += `<line x1="${pos[u].x}" y1="${pos[u].y}" x2="${pos[v].x}" y2="${pos[v].y}" stroke="rgba(148,163,184,0.45)" stroke-width="2" />`;
          }
        });
      });
      stageEl.innerHTML = `
        <div style="display:grid;grid-template-columns:1.2fr 1fr;gap:14px;width:100%;align-items:center;">
          <svg viewBox="0 0 480 310" style="width:100%;height:auto;">
            ${lines}
            ${keys.map(k => {
              const isCur = k === current;
              const isVis = visited.includes(k);
              return `
                <g>
                  <circle cx="${pos[k].x}" cy="${pos[k].y}" r="22" fill="${isCur ? '#f59e0b' : isVis ? '#10b981' : '#1e293b'}" stroke="#38bdf8" stroke-width="2" />
                  <text x="${pos[k].x}" y="${pos[k].y + 5}" text-anchor="middle" fill="#fff" font-weight="700" font-size="14">${k}</text>
                </g>
              `;
            }).join('')}
          </svg>
          <div style="font-family:var(--font-mono);font-size:0.8rem;">
            <div style="margin-bottom:8px;color:var(--accent-cyan);font-weight:600;">Adjacency List</div>
            ${keys.map(k => `<div>${k}: [${adj[k].join(', ')}]</div>`).join('')}
          </div>
        </div>
      `;
    }
  }

  function loadInitialView() {
    const info = DS_INFO[activeType];
    document.getElementById('ds-title').textContent = info.name;
    document.getElementById('ds-desc').textContent = info.desc;
    document.getElementById('ds-time').textContent = info.time;
    document.getElementById('ds-space').textContent = `Space ${info.space}`;

    if (activeType === 'array') {
      engine.loadSteps([{ kind: 'linear', mode: 'array', items: [...arrData], explanation: 'Array ready. Indices 0 to ' + (arrData.length - 1), internalState: `Array = [${arrData.join(', ')}]` }]);
    } else if (activeType === 'linkedlist') {
      engine.loadSteps([{ kind: 'linear', mode: 'linkedlist', items: [...llData], explanation: `${llMode.toUpperCase()} Linked List ready.`, internalState: `Head → ${llData.join(' → ')} → ${llMode === 'circular' ? 'Head' : 'null'}` }]);
    } else if (activeType === 'stack') {
      engine.loadSteps([{ kind: 'linear', mode: 'stack', items: [...stackData], explanation: 'Stack ready (LIFO).', internalState: `Stack (bottom→top) = [${stackData.join(', ')}]` }]);
    } else if (activeType === 'queue') {
      engine.loadSteps([{ kind: 'linear', mode: 'queue', items: [...queueData], explanation: 'Queue ready (FIFO).', internalState: `Queue (front→rear) = [${queueData.join(', ')}]` }]);
    } else if (activeType === 'cqueue') {
      engine.loadSteps([{ kind: 'cqueue', buf: [...cqData], front: cqFront, rear: cqRear, explanation: 'Circular Queue ready.', internalState: `Buffer=[${cqData.map(x => x ?? '_').join(', ')}], front=${cqFront}, rear=${cqRear}, count=${cqCount}` }]);
    } else if (activeType === 'hashtable') {
      engine.loadSteps([{ kind: 'hashtable', buckets: htBuckets.map(b => [...b]), explanation: `Hash Table (size ${htSize}) ready.`, internalState: htBuckets.map((b, i) => `[${i}]: ${b.join(', ')}`).join(' | ') }]);
    } else if (activeType === 'bst') {
      engine.loadSteps([{ kind: 'tree', root: cloneTree(bstRoot), showBf: false, explanation: 'Binary Search Tree ready.', internalState: `Inorder: [${inorderList(bstRoot).join(', ')}]` }]);
    } else if (activeType === 'avl') {
      engine.loadSteps([{ kind: 'tree', root: cloneTree(avlRoot), showBf: true, explanation: 'AVL Self-Balancing Tree ready.', internalState: `Inorder: [${inorderList(avlRoot).join(', ')}]` }]);
    } else if (activeType === 'heap') {
      engine.loadSteps([{ kind: 'heap', arr: [...heapData], explanation: 'Min-Heap ready.', internalState: `Heap array = [${heapData.join(', ')}]` }]);
    } else if (activeType === 'graph') {
      engine.loadSteps([{ kind: 'graph', adj: structuredClone(graphAdj), explanation: 'Undirected Graph ready.', internalState: `Vertices: ${Object.keys(graphAdj).join(', ')}` }]);
    }
  }

  function inorderList(n, out = []) {
    if (!n) return out;
    inorderList(n.left, out);
    out.push(n.val);
    inorderList(n.right, out);
    return out;
  }

  function renderControls() {
    const ctrl = document.getElementById('ds-controls');
    if (activeType === 'array') {
      ctrl.innerHTML = `
        <div class="control-group"><label>Value</label><input type="number" id="ds-val" value="99" /></div>
        <div class="control-group"><label>Index (for Insert/Delete/Update)</label><input type="number" id="ds-idx" value="2" min="0" /></div>
        <div class="control-row">
          <button id="op-insert" class="btn btn-primary btn-sm">Insert</button>
          <button id="op-delete" class="btn btn-danger btn-sm">Delete</button>
        </div>
        <div class="control-row">
          <button id="op-search" class="btn btn-secondary btn-sm">Search</button>
          <button id="op-update" class="btn btn-secondary btn-sm">Update</button>
        </div>
        <div class="control-group"><label>Custom Array (comma separated)</label><input type="text" id="ds-custom" value="${arrData.join(', ')}" /></div>
        <button id="op-load-custom" class="btn btn-ghost btn-sm">Apply Custom Array</button>
      `;
      document.getElementById('op-insert').onclick = () => {
        const v = Number(document.getElementById('ds-val').value);
        const idx = Math.max(0, Math.min(arrData.length, Number(document.getElementById('ds-idx').value) || 0));
        const steps = [];
        for (let i = arrData.length - 1; i >= idx; i--) {
          steps.push({ kind: 'linear', mode: 'array', items: [...arrData], activeIdx: i, explanation: `Shifting element at index ${i} (${arrData[i]}) right to make room.`, internalState: `Array = [${arrData.join(', ')}]` });
        }
        arrData.splice(idx, 0, v);
        steps.push({ kind: 'linear', mode: 'array', items: [...arrData], foundIdx: idx, explanation: `Inserted ${v} at index ${idx}.`, internalState: `Array = [${arrData.join(', ')}]` });
        storage.recordSimulation(`Array Insert ${v}`);
        lastReportData = { op: `Array Insert ${v} at ${idx}`, state: `[${arrData.join(', ')}]` };
        engine.loadSteps(steps); engine.play();
      };
      document.getElementById('op-delete').onclick = () => {
        if (!arrData.length) return toast('Array is empty', 'warning');
        const idx = Math.max(0, Math.min(arrData.length - 1, Number(document.getElementById('ds-idx').value) || 0));
        const removed = arrData[idx];
        const steps = [{ kind: 'linear', mode: 'array', items: [...arrData], removedIdx: idx, explanation: `Marking index ${idx} (${removed}) for removal.`, internalState: `Array = [${arrData.join(', ')}]` }];
        arrData.splice(idx, 1);
        steps.push({ kind: 'linear', mode: 'array', items: [...arrData], explanation: `Deleted ${removed} and shifted remaining elements left.`, internalState: `Array = [${arrData.join(', ')}]` });
        storage.recordSimulation(`Array Delete idx ${idx}`);
        engine.loadSteps(steps); engine.play();
      };
      document.getElementById('op-search').onclick = () => {
        const target = Number(document.getElementById('ds-val').value);
        const steps = [];
        let found = -1;
        for (let i = 0; i < arrData.length; i++) {
          const isMatch = arrData[i] === target;
          steps.push({ kind: 'linear', mode: 'array', items: [...arrData], activeIdx: isMatch ? -1 : i, foundIdx: isMatch ? i : -1, explanation: isMatch ? `Found ${target} at index ${i}!` : `Checking index ${i}: ${arrData[i]} ≠ ${target}`, internalState: `Array = [${arrData.join(', ')}]` });
          if (isMatch) { found = i; break; }
        }
        if (found === -1) steps.push({ kind: 'linear', mode: 'array', items: [...arrData], explanation: `${target} not found in array.`, internalState: `Array = [${arrData.join(', ')}]` });
        engine.loadSteps(steps); engine.play();
      };
      document.getElementById('op-update').onclick = () => {
        if (!arrData.length) return;
        const v = Number(document.getElementById('ds-val').value);
        const idx = Math.max(0, Math.min(arrData.length - 1, Number(document.getElementById('ds-idx').value) || 0));
        arrData[idx] = v;
        engine.loadSteps([{ kind: 'linear', mode: 'array', items: [...arrData], foundIdx: idx, explanation: `Updated index ${idx} to ${v} in O(1) time.`, internalState: `Array = [${arrData.join(', ')}]` }]);
      };
      document.getElementById('op-load-custom').onclick = () => {
        const parsed = document.getElementById('ds-custom').value.split(',').map(s => Number(s.trim())).filter(n => !Number.isNaN(n));
        if (!parsed.length) return toast('Enter valid comma-separated numbers', 'error');
        arrData = parsed.slice(0, 14);
        loadInitialView();
      };
    } else if (activeType === 'linkedlist') {
      ctrl.innerHTML = `
        <div class="control-group">
          <label>List Type</label>
          <select id="ll-mode">
            <option value="singly" ${llMode === 'singly' ? 'selected' : ''}>Singly Linked List</option>
            <option value="doubly" ${llMode === 'doubly' ? 'selected' : ''}>Doubly Linked List</option>
            <option value="circular" ${llMode === 'circular' ? 'selected' : ''}>Circular Linked List</option>
          </select>
        </div>
        <div class="control-group"><label>Node Value</label><input type="number" id="ds-val" value="70" /></div>
        <div class="control-row">
          <button id="ll-ins-head" class="btn btn-primary btn-sm">Insert Head</button>
          <button id="ll-ins-tail" class="btn btn-secondary btn-sm">Insert Tail</button>
        </div>
        <div class="control-row">
          <button id="ll-del" class="btn btn-danger btn-sm">Delete Value</button>
          <button id="ll-search" class="btn btn-secondary btn-sm">Search</button>
        </div>
      `;
      document.getElementById('ll-mode').onchange = (e) => { llMode = e.target.value; loadInitialView(); };
      document.getElementById('ll-ins-head').onclick = () => {
        const v = Number(document.getElementById('ds-val').value);
        llData.unshift(v);
        storage.recordSimulation(`LinkedList Insert Head ${v}`);
        engine.loadSteps([{ kind: 'linear', mode: 'linkedlist', items: [...llData], foundIdx: 0, explanation: `Inserted ${v} at head (${llMode}).`, internalState: `Head → ${llData.join(' → ')}` }]);
      };
      document.getElementById('ll-ins-tail').onclick = () => {
        const v = Number(document.getElementById('ds-val').value);
        const steps = llData.map((_, i) => ({ kind: 'linear', mode: 'linkedlist', items: [...llData], activeIdx: i, explanation: `Traversing node ${i} (${llData[i]}) to reach tail...`, internalState: `Current: ${llData[i]}` }));
        llData.push(v);
        steps.push({ kind: 'linear', mode: 'linkedlist', items: [...llData], foundIdx: llData.length - 1, explanation: `Appended ${v} at tail.`, internalState: `Head → ${llData.join(' → ')}` });
        storage.recordSimulation(`LinkedList Insert Tail ${v}`);
        engine.loadSteps(steps); engine.play();
      };
      document.getElementById('ll-del').onclick = () => {
        const v = Number(document.getElementById('ds-val').value);
        const idx = llData.indexOf(v);
        if (idx === -1) return toast(`${v} not found in list`, 'warning');
        llData.splice(idx, 1);
        engine.loadSteps([{ kind: 'linear', mode: 'linkedlist', items: [...llData], explanation: `Deleted node ${v} and relinked pointers.`, internalState: `Head → ${llData.join(' → ')}` }]);
      };
      document.getElementById('ll-search').onclick = () => {
        const v = Number(document.getElementById('ds-val').value);
        const steps = [];
        for (let i = 0; i < llData.length; i++) {
          const hit = llData[i] === v;
          steps.push({ kind: 'linear', mode: 'linkedlist', items: [...llData], activeIdx: hit ? -1 : i, foundIdx: hit ? i : -1, explanation: hit ? `Found ${v} at node ${i}!` : `Visiting node ${i}: ${llData[i]} ≠ ${v}`, internalState: `List: [${llData.join(', ')}]` });
          if (hit) break;
        }
        engine.loadSteps(steps); engine.play();
      };
    } else if (activeType === 'stack') {
      ctrl.innerHTML = `
        <div class="control-group"><label>Value</label><input type="number" id="ds-val" value="48" /></div>
        <div class="control-row">
          <button id="st-push" class="btn btn-primary btn-sm">Push</button>
          <button id="st-pop" class="btn btn-danger btn-sm">Pop</button>
          <button id="st-peek" class="btn btn-secondary btn-sm">Peek</button>
        </div>
      `;
      document.getElementById('st-push').onclick = () => {
        const v = Number(document.getElementById('ds-val').value);
        stackData.push(v);
        storage.recordSimulation(`Stack Push ${v}`);
        engine.loadSteps([{ kind: 'linear', mode: 'stack', items: [...stackData], foundIdx: stackData.length - 1, explanation: `Pushed ${v} onto top of stack.`, internalState: `Stack = [${stackData.join(', ')}]` }]);
      };
      document.getElementById('st-pop').onclick = () => {
        if (!stackData.length) return toast('Stack underflow!', 'warning');
        const popped = stackData.pop();
        engine.loadSteps([{ kind: 'linear', mode: 'stack', items: [...stackData], explanation: `Popped ${popped} from top of stack.`, internalState: `Stack = [${stackData.join(', ')}]` }]);
      };
      document.getElementById('st-peek').onclick = () => {
        if (!stackData.length) return toast('Stack is empty', 'warning');
        engine.loadSteps([{ kind: 'linear', mode: 'stack', items: [...stackData], activeIdx: stackData.length - 1, explanation: `Top element is ${stackData[stackData.length - 1]}.`, internalState: `Stack = [${stackData.join(', ')}]` }]);
      };
    } else if (activeType === 'queue') {
      ctrl.innerHTML = `
        <div class="control-group"><label>Value</label><input type="number" id="ds-val" value="45" /></div>
        <div class="control-row">
          <button id="q-enq" class="btn btn-primary btn-sm">Enqueue</button>
          <button id="q-deq" class="btn btn-danger btn-sm">Dequeue</button>
        </div>
      `;
      document.getElementById('q-enq').onclick = () => {
        const v = Number(document.getElementById('ds-val').value);
        queueData.push(v);
        storage.recordSimulation(`Queue Enqueue ${v}`);
        engine.loadSteps([{ kind: 'linear', mode: 'queue', items: [...queueData], foundIdx: queueData.length - 1, explanation: `Enqueued ${v} at rear.`, internalState: `Queue = [${queueData.join(', ')}]` }]);
      };
      document.getElementById('q-deq').onclick = () => {
        if (!queueData.length) return toast('Queue is empty', 'warning');
        const d = queueData.shift();
        engine.loadSteps([{ kind: 'linear', mode: 'queue', items: [...queueData], explanation: `Dequeued ${d} from front.`, internalState: `Queue = [${queueData.join(', ')}]` }]);
      };
    } else if (activeType === 'cqueue') {
      ctrl.innerHTML = `
        <div class="control-group"><label>Value (Capacity ${cqCap})</label><input type="number" id="ds-val" value="44" /></div>
        <div class="control-row">
          <button id="cq-enq" class="btn btn-primary btn-sm">Enqueue</button>
          <button id="cq-deq" class="btn btn-danger btn-sm">Dequeue</button>
        </div>
      `;
      document.getElementById('cq-enq').onclick = () => {
        if (cqCount === cqCap) return toast('Circular Queue is full!', 'warning');
        const v = Number(document.getElementById('ds-val').value);
        cqRear = (cqRear + 1) % cqCap;
        cqData[cqRear] = v;
        cqCount++;
        storage.recordSimulation(`Circular Queue Enqueue ${v}`);
        engine.loadSteps([{ kind: 'cqueue', buf: [...cqData], front: cqFront, rear: cqRear, activeIdx: cqRear, explanation: `Enqueued ${v} at rear=(rear+1)%${cqCap} = ${cqRear}.`, internalState: `Buffer=[${cqData.map(x => x ?? '_').join(', ')}], front=${cqFront}, rear=${cqRear}` }]);
      };
      document.getElementById('cq-deq').onclick = () => {
        if (cqCount === 0) return toast('Circular Queue is empty!', 'warning');
        const removed = cqData[cqFront];
        cqData[cqFront] = null;
        cqFront = (cqFront + 1) % cqCap;
        cqCount--;
        engine.loadSteps([{ kind: 'cqueue', buf: [...cqData], front: cqFront, rear: cqRear, activeIdx: cqFront, explanation: `Dequeued ${removed}. Front advanced to ${cqFront}.`, internalState: `Buffer=[${cqData.map(x => x ?? '_').join(', ')}], front=${cqFront}, rear=${cqRear}` }]);
      };
    } else if (activeType === 'hashtable') {
      ctrl.innerHTML = `
        <div class="control-group"><label>Integer Key (h(k) = k mod ${htSize})</label><input type="number" id="ds-val" value="29" /></div>
        <div class="control-row">
          <button id="ht-ins" class="btn btn-primary btn-sm">Insert</button>
          <button id="ht-search" class="btn btn-secondary btn-sm">Search</button>
          <button id="ht-del" class="btn btn-danger btn-sm">Delete</button>
        </div>
      `;
      document.getElementById('ht-ins').onclick = () => {
        const k = Math.abs(Number(document.getElementById('ds-val').value) || 0);
        const b = k % htSize;
        if (!htBuckets[b].includes(k)) htBuckets[b].push(k);
        storage.recordSimulation(`HashTable Insert ${k}`);
        engine.loadSteps([{ kind: 'hashtable', buckets: htBuckets.map(x => [...x]), highlightBucket: b, highlightVal: k, explanation: `h(${k}) = ${k} mod ${htSize} = ${b}. Inserted into bucket ${b}.`, internalState: `Bucket ${b} = [${htBuckets[b].join(', ')}]` }]);
      };
      document.getElementById('ht-search').onclick = () => {
        const k = Math.abs(Number(document.getElementById('ds-val').value) || 0);
        const b = k % htSize;
        const found = htBuckets[b].includes(k);
        engine.loadSteps([{ kind: 'hashtable', buckets: htBuckets.map(x => [...x]), highlightBucket: b, highlightVal: found ? k : null, explanation: found ? `Found ${k} in bucket ${b}!` : `${k} not in bucket ${b}.`, internalState: `Bucket ${b} = [${htBuckets[b].join(', ')}]` }]);
      };
      document.getElementById('ht-del').onclick = () => {
        const k = Math.abs(Number(document.getElementById('ds-val').value) || 0);
        const b = k % htSize;
        htBuckets[b] = htBuckets[b].filter(x => x !== k);
        engine.loadSteps([{ kind: 'hashtable', buckets: htBuckets.map(x => [...x]), highlightBucket: b, explanation: `Removed ${k} from bucket ${b} (if present).`, internalState: `Bucket ${b} = [${htBuckets[b].join(', ')}]` }]);
      };
    } else if (activeType === 'bst' || activeType === 'avl') {
      ctrl.innerHTML = `
        <div class="control-group"><label>Node Value</label><input type="number" id="ds-val" value="35" /></div>
        <div class="control-row">
          <button id="tr-ins" class="btn btn-primary btn-sm">Insert</button>
          <button id="tr-del" class="btn btn-danger btn-sm">Delete</button>
          <button id="tr-search" class="btn btn-secondary btn-sm">Search</button>
        </div>
      `;
      const isAvl = activeType === 'avl';
      document.getElementById('tr-ins').onclick = () => {
        const v = Number(document.getElementById('ds-val').value);
        const rotLog = [];
        if (isAvl) avlRoot = avlInsert(avlRoot, v, rotLog);
        else bstRoot = bstInsert(bstRoot, v);
        const root = isAvl ? avlRoot : bstRoot;
        storage.recordSimulation(`${isAvl ? 'AVL' : 'BST'} Insert ${v}`);
        engine.loadSteps([{ kind: 'tree', root: cloneTree(root), highlightVal: v, showBf: isAvl, explanation: `Inserted ${v}. ${rotLog.length ? rotLog.join('; ') : 'No rotation needed.'}`, internalState: `Inorder: [${inorderList(root).join(', ')}]` }]);
      };
      document.getElementById('tr-del').onclick = () => {
        const v = Number(document.getElementById('ds-val').value);
        if (isAvl) avlRoot = avlDelete(avlRoot, v);
        else bstRoot = bstDelete(bstRoot, v);
        const root = isAvl ? avlRoot : bstRoot;
        engine.loadSteps([{ kind: 'tree', root: cloneTree(root), showBf: isAvl, explanation: `Deleted ${v} and re-linked/balanced tree.`, internalState: `Inorder: [${inorderList(root).join(', ')}]` }]);
      };
      document.getElementById('tr-search').onclick = () => {
        const v = Number(document.getElementById('ds-val').value);
        let cur = isAvl ? avlRoot : bstRoot;
        const steps = [];
        while (cur) {
          const hit = cur.val === v;
          steps.push({ kind: 'tree', root: cloneTree(isAvl ? avlRoot : bstRoot), highlightVal: cur.val, showBf: isAvl, explanation: hit ? `Found ${v}!` : `${v} ${v < cur.val ? '<' : '>'} ${cur.val} → go ${v < cur.val ? 'left' : 'right'}`, internalState: `Visiting ${cur.val}` });
          if (hit) break;
          cur = v < cur.val ? cur.left : cur.right;
        }
        if (!cur) steps.push({ kind: 'tree', root: cloneTree(isAvl ? avlRoot : bstRoot), showBf: isAvl, explanation: `${v} not found in tree.`, internalState: 'Search ended at null' });
        engine.loadSteps(steps); engine.play();
      };
    } else if (activeType === 'heap') {
      ctrl.innerHTML = `
        <div class="control-group"><label>Value</label><input type="number" id="ds-val" value="8" /></div>
        <div class="control-row">
          <button id="hp-ins" class="btn btn-primary btn-sm">Insert</button>
          <button id="hp-ext" class="btn btn-danger btn-sm">Extract Min</button>
        </div>
      `;
      document.getElementById('hp-ins').onclick = () => {
        const v = Number(document.getElementById('ds-val').value);
        heapData.push(v);
        let i = heapData.length - 1;
        const steps = [{ kind: 'heap', arr: [...heapData], activeIdx: i, explanation: `Appended ${v} at index ${i}. Sifting up...`, internalState: `Heap = [${heapData.join(', ')}]` }];
        while (i > 0) {
          const p = Math.floor((i - 1) / 2);
          if (heapData[p] <= heapData[i]) break;
          [heapData[p], heapData[i]] = [heapData[i], heapData[p]];
          i = p;
          steps.push({ kind: 'heap', arr: [...heapData], activeIdx: i, explanation: `Swapped with parent at index ${i}.`, internalState: `Heap = [${heapData.join(', ')}]` });
        }
        storage.recordSimulation(`Heap Insert ${v}`);
        engine.loadSteps(steps); engine.play();
      };
      document.getElementById('hp-ext').onclick = () => {
        if (!heapData.length) return toast('Heap is empty', 'warning');
        const min = heapData[0];
        const last = heapData.pop();
        if (heapData.length) {
          heapData[0] = last;
          let i = 0;
          while (true) {
            let l = 2 * i + 1, r = 2 * i + 2, sm = i;
            if (l < heapData.length && heapData[l] < heapData[sm]) sm = l;
            if (r < heapData.length && heapData[r] < heapData[sm]) sm = r;
            if (sm === i) break;
            [heapData[i], heapData[sm]] = [heapData[sm], heapData[i]];
            i = sm;
          }
        }
        engine.loadSteps([{ kind: 'heap', arr: [...heapData], activeIdx: 0, explanation: `Extracted min ${min} and heapified down.`, internalState: `Heap = [${heapData.join(', ')}]` }]);
      };
    } else if (activeType === 'graph') {
      ctrl.innerHTML = `
        <div class="control-row">
          <div class="control-group"><label>From</label><input type="text" id="g-u" value="A" maxlength="2" /></div>
          <div class="control-group"><label>To</label><input type="text" id="g-v" value="D" maxlength="2" /></div>
        </div>
        <div class="control-row">
          <button id="g-add-edge" class="btn btn-primary btn-sm">Add Edge</button>
          <button id="g-bfs" class="btn btn-secondary btn-sm">Run BFS (A)</button>
        </div>
      `;
      document.getElementById('g-add-edge').onclick = () => {
        const u = document.getElementById('g-u').value.trim().toUpperCase();
        const v = document.getElementById('g-v').value.trim().toUpperCase();
        if (!u || !v || u === v) return toast('Enter two distinct vertex labels', 'warning');
        if (!graphAdj[u]) graphAdj[u] = [];
        if (!graphAdj[v]) graphAdj[v] = [];
        if (!graphAdj[u].includes(v)) graphAdj[u].push(v);
        if (!graphAdj[v].includes(u)) graphAdj[v].push(u);
        loadInitialView();
      };
      document.getElementById('g-bfs').onclick = () => {
        const start = Object.keys(graphAdj)[0];
        const q = [start], vis = [start], steps = [];
        while (q.length) {
          const cur = q.shift();
          steps.push({ kind: 'graph', adj: structuredClone(graphAdj), visited: [...vis], current: cur, explanation: `Visiting ${cur}. Queue: [${q.join(', ')}]`, internalState: `Visited order: ${vis.join(' → ')}` });
          for (const nb of graphAdj[cur] || []) {
            if (!vis.includes(nb)) { vis.push(nb); q.push(nb); }
          }
        }
        storage.recordSimulation('Graph BFS');
        engine.loadSteps(steps); engine.play();
      };
    }
  }

  document.getElementById('ds-tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;
    activeType = btn.dataset.ds;
    document.querySelectorAll('#ds-tabs .tab-btn').forEach(b => b.classList.toggle('active', b === btn));
    renderControls();
    loadInitialView();
  });

  document.getElementById('ds-play').onclick = () => engine.toggle();
  document.getElementById('ds-step-fwd').onclick = () => engine.stepForward();
  document.getElementById('ds-step-back').onclick = () => engine.stepBackward();
  document.getElementById('ds-reset-play').onclick = () => engine.reset();
  document.getElementById('ds-speed').oninput = (e) => engine.setSpeed(1280 - Number(e.target.value));
  document.getElementById('ds-report-btn').onclick = () => {
    downloadReport(`csverse-${activeType}-report.txt`, `Data Structure: ${DS_INFO[activeType].name}`, [
      { heading: 'Complexity', body: `${DS_INFO[activeType].time}\nSpace: ${DS_INFO[activeType].space}` },
      { heading: 'Last Operation', body: `${lastReportData.op}\nState: ${internalEl.textContent}` }
    ]);
  };

  renderControls();
  loadInitialView();

  return () => engine.destroy();
}
