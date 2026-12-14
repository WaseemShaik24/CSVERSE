import { VisualizationEngine } from '../visualization-engine.js';
import { storage } from '../storage.js';
import { toast, downloadReport } from '../utils/dom.js';

const ALGO_META = {
  bubble: { cat: 'sort', name: 'Bubble Sort', best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)' },
  selection: { cat: 'sort', name: 'Selection Sort', best: 'O(n²)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)' },
  insertion: { cat: 'sort', name: 'Insertion Sort', best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)' },
  merge: { cat: 'sort', name: 'Merge Sort', best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)' },
  quick: { cat: 'sort', name: 'Quick Sort', best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n²)', space: 'O(log n)' },
  heap: { cat: 'sort', name: 'Heap Sort', best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)', space: 'O(1)' },
  linear: { cat: 'search', name: 'Linear Search', best: 'O(1)', avg: 'O(n)', worst: 'O(n)', space: 'O(1)' },
  binary: { cat: 'search', name: 'Binary Search', best: 'O(1)', avg: 'O(log n)', worst: 'O(log n)', space: 'O(1)' },
  jump: { cat: 'search', name: 'Jump Search', best: 'O(1)', avg: 'O(√n)', worst: 'O(√n)', space: 'O(1)' },
  bfs: { cat: 'graph', name: 'Breadth-First Search', best: 'O(V+E)', avg: 'O(V+E)', worst: 'O(V+E)', space: 'O(V)' },
  dfs: { cat: 'graph', name: 'Depth-First Search', best: 'O(V+E)', avg: 'O(V+E)', worst: 'O(V+E)', space: 'O(V)' },
  dijkstra: { cat: 'graph', name: "Dijkstra's Shortest Path", best: 'O((V+E)log V)', avg: 'O((V+E)log V)', worst: 'O((V+E)log V)', space: 'O(V)' },
  astar: { cat: 'graph', name: 'A* Search (Heuristic)', best: 'O(E)', avg: 'O(b^d)', worst: 'O(b^d)', space: 'O(V)' },
  prim: { cat: 'graph', name: "Prim's MST", best: 'O(E log V)', avg: 'O(E log V)', worst: 'O(E log V)', space: 'O(V)' },
  kruskal: { cat: 'graph', name: "Kruskal's MST", best: 'O(E log E)', avg: 'O(E log E)', worst: 'O(E log E)', space: 'O(V)' }
};

function generateSortSteps(algo, inputArr) {
  const arr = [...inputArr];
  const steps = [];
  let comps = 0, swaps = 0;
  const sortedSet = new Set();

  const push = (comparing = [], swapping = [], msg = '') => {
    steps.push({ kind: 'bars', arr: [...arr], comparing, swapping, sorted: [...sortedSet], comps, swaps, msg });
  };

  push([], [], `Starting ${ALGO_META[algo].name} on [${arr.join(', ')}]`);

  if (algo === 'bubble') {
    for (let i = 0; i < arr.length; i++) {
      for (let j = 0; j < arr.length - i - 1; j++) {
        comps++;
        push([j, j + 1], [], `Compare ${arr[j]} and ${arr[j + 1]}`);
        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          swaps++;
          push([], [j, j + 1], `Swap ${arr[j + 1]} and ${arr[j]}`);
        }
      }
      sortedSet.add(arr.length - 1 - i);
    }
  } else if (algo === 'selection') {
    for (let i = 0; i < arr.length; i++) {
      let minIdx = i;
      for (let j = i + 1; j < arr.length; j++) {
        comps++;
        push([minIdx, j], [], `Checking if ${arr[j]} < current min ${arr[minIdx]}`);
        if (arr[j] < arr[minIdx]) minIdx = j;
      }
      if (minIdx !== i) {
        [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
        swaps++;
        push([], [i, minIdx], `Swapped ${arr[i]} into position ${i}`);
      }
      sortedSet.add(i);
    }
  } else if (algo === 'insertion') {
    sortedSet.add(0);
    for (let i = 1; i < arr.length; i++) {
      const key = arr[i];
      let j = i - 1;
      while (j >= 0 && (comps++, arr[j] > key)) {
        arr[j + 1] = arr[j];
        swaps++;
        push([j, j + 1], [j + 1], `Shifting ${arr[j]} right to insert ${key}`);
        j--;
      }
      arr[j + 1] = key;
      for (let k = 0; k <= i; k++) sortedSet.add(k);
      push([], [j + 1], `Placed ${key} at index ${j + 1}`);
    }
  } else if (algo === 'merge') {
    function mergeSort(l, r) {
      if (l >= r) return;
      const m = Math.floor((l + r) / 2);
      mergeSort(l, m);
      mergeSort(m + 1, r);
      const left = arr.slice(l, m + 1);
      const right = arr.slice(m + 1, r + 1);
      let i = 0, j = 0, k = l;
      while (i < left.length && j < right.length) {
        comps++;
        if (left[i] <= right[j]) { arr[k] = left[i++]; }
        else { arr[k] = right[j++]; swaps++; }
        push([k], [k], `Merged value ${arr[k]} at index ${k}`);
        k++;
      }
      while (i < left.length) { arr[k] = left[i++]; push([], [k], `Copying remaining ${arr[k]}`); k++; }
      while (j < right.length) { arr[k] = right[j++]; push([], [k], `Copying remaining ${arr[k]}`); k++; }
    }
    mergeSort(0, arr.length - 1);
    for (let i = 0; i < arr.length; i++) sortedSet.add(i);
  } else if (algo === 'quick') {
    function qs(l, r) {
      if (l > r) return;
      if (l === r) { sortedSet.add(l); return; }
      const pivot = arr[r];
      let i = l - 1;
      for (let j = l; j < r; j++) {
        comps++;
        push([j, r], [], `Compare ${arr[j]} with pivot ${pivot}`);
        if (arr[j] < pivot) {
          i++;
          [arr[i], arr[j]] = [arr[j], arr[i]];
          swaps++;
          push([], [i, j], `Swapped ${arr[i]} and ${arr[j]}`);
        }
      }
      [arr[i + 1], arr[r]] = [arr[r], arr[i + 1]];
      swaps++;
      const p = i + 1;
      sortedSet.add(p);
      push([], [p, r], `Pivot ${pivot} placed at index ${p}`);
      qs(l, p - 1);
      qs(p + 1, r);
    }
    qs(0, arr.length - 1);
  } else if (algo === 'heap') {
    const n = arr.length;
    function heapify(size, i) {
      let largest = i, l = 2 * i + 1, r = 2 * i + 2;
      if (l < size && (comps++, arr[l] > arr[largest])) largest = l;
      if (r < size && (comps++, arr[r] > arr[largest])) largest = r;
      if (largest !== i) {
        [arr[i], arr[largest]] = [arr[largest], arr[i]];
        swaps++;
        push([], [i, largest], `Heapify swap ${arr[i]} & ${arr[largest]}`);
        heapify(size, largest);
      }
    }
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) heapify(n, i);
    for (let i = n - 1; i > 0; i--) {
      [arr[0], arr[i]] = [arr[i], arr[0]];
      swaps++;
      sortedSet.add(i);
      push([], [0, i], `Moved max ${arr[i]} to index ${i}`);
      heapify(i, 0);
    }
    sortedSet.add(0);
  }

  push([], [], `Completed ${ALGO_META[algo].name}! Comparisons: ${comps}, Swaps: ${swaps}`);
  return steps;
}

function generateSearchSteps(algo, inputArr, target) {
  const arr = algo === 'linear' ? [...inputArr] : [...inputArr].sort((a, b) => a - b);
  const steps = [];
  let comps = 0;
  const push = (comparing = [], found = [], msg = '') => {
    steps.push({ kind: 'bars', arr: [...arr], comparing, swapping: [], sorted: found, comps, swaps: 0, msg });
  };
  push([], [], `${ALGO_META[algo].name} for target ${target}${algo !== 'linear' ? ' (array sorted first)' : ''}`);

  if (algo === 'linear') {
    for (let i = 0; i < arr.length; i++) {
      comps++;
      if (arr[i] === target) { push([], [i], `Found ${target} at index ${i}!`); return steps; }
      push([i], [], `Index ${i}: ${arr[i]} ≠ ${target}`);
    }
  } else if (algo === 'binary') {
    let l = 0, r = arr.length - 1;
    while (l <= r) {
      const m = Math.floor((l + r) / 2);
      comps++;
      if (arr[m] === target) { push([], [m], `Found ${target} at mid index ${m}!`); return steps; }
      push([m], [], `Mid=${m} (${arr[m]}). Searching ${arr[m] < target ? 'right' : 'left'} half.`);
      if (arr[m] < target) l = m + 1;
      else r = m - 1;
    }
  } else if (algo === 'jump') {
    const n = arr.length;
    const step = Math.floor(Math.sqrt(n));
    let prev = 0, curr = step;
    while (curr < n && arr[Math.min(curr, n) - 1] < target) {
      comps++;
      push([Math.min(curr, n) - 1], [], `Jumping block [${prev}..${curr - 1}], value ${arr[curr - 1]} < ${target}`);
      prev = curr;
      curr += step;
    }
    for (let i = prev; i < Math.min(curr, n); i++) {
      comps++;
      if (arr[i] === target) { push([], [i], `Found ${target} at index ${i}!`); return steps; }
      push([i], [], `Linear scan in block at index ${i} (${arr[i]})`);
    }
  }
  push([], [], `${target} not found after ${comps} comparisons.`);
  return steps;
}

const GRAPH_NODES = [
  { id: 'A', x: 90, y: 150, h: 14 },
  { id: 'B', x: 210, y: 65, h: 9 },
  { id: 'C', x: 210, y: 235, h: 10 },
  { id: 'D', x: 350, y: 65, h: 5 },
  { id: 'E', x: 350, y: 235, h: 6 },
  { id: 'F', x: 470, y: 150, h: 0 }
];
const GRAPH_EDGES = [
  ['A', 'B', 4], ['A', 'C', 2], ['B', 'C', 1], ['B', 'D', 5],
  ['C', 'E', 8], ['D', 'E', 2], ['D', 'F', 6], ['E', 'F', 3], ['B', 'E', 3]
];

function generateGraphSteps(algo) {
  const adj = {};
  GRAPH_NODES.forEach(n => { adj[n.id] = []; });
  GRAPH_EDGES.forEach(([u, v, w]) => { adj[u].push({ to: v, w }); adj[v].push({ to: u, w }); });
  const steps = [];
  const push = (visited, current, mstEdges = [], msg = '') => {
    steps.push({ kind: 'graph', visited: [...visited], current, mstEdges: [...mstEdges], msg });
  };

  if (algo === 'bfs') {
    const q = ['A'], vis = ['A'];
    while (q.length) {
      const u = q.shift();
      push(vis, u, [], `BFS visiting ${u}. Queue: [${q.join(', ')}]`);
      for (const e of adj[u]) {
        if (!vis.includes(e.to)) { vis.push(e.to); q.push(e.to); }
      }
    }
  } else if (algo === 'dfs') {
    const vis = [];
    function dfs(u) {
      vis.push(u);
      push(vis, u, [], `DFS visiting ${u}`);
      for (const e of adj[u]) if (!vis.includes(e.to)) dfs(e.to);
    }
    dfs('A');
  } else if (algo === 'dijkstra' || algo === 'astar') {
    const dist = {}, prev = {}, unvisited = new Set(GRAPH_NODES.map(n => n.id)), vis = [];
    const hMap = Object.fromEntries(GRAPH_NODES.map(n => [n.id, n.h]));
    GRAPH_NODES.forEach(n => { dist[n.id] = Infinity; });
    dist['A'] = 0;
    while (unvisited.size) {
      let u = null, best = Infinity;
      for (const id of unvisited) {
        const score = dist[id] + (algo === 'astar' ? hMap[id] : 0);
        if (score < best) { best = score; u = id; }
      }
      if (!u || dist[u] === Infinity) break;
      unvisited.delete(u);
      vis.push(u);
      push(vis, u, [], `${algo === 'astar' ? 'A*' : 'Dijkstra'} settled ${u} (dist=${dist[u]})`);
      if (algo === 'astar' && u === 'F') break;
      for (const e of adj[u]) {
        if (dist[u] + e.w < dist[e.to]) { dist[e.to] = dist[u] + e.w; prev[e.to] = u; }
      }
    }
  } else if (algo === 'prim') {
    const vis = ['A'], mst = [];
    while (vis.length < GRAPH_NODES.length) {
      let best = null;
      for (const [u, v, w] of GRAPH_EDGES) {
        const uIn = vis.includes(u), vIn = vis.includes(v);
        if (uIn !== vIn && (!best || w < best[2])) best = [u, v, w];
      }
      if (!best) break;
      mst.push(best);
      const next = vis.includes(best[0]) ? best[1] : best[0];
      vis.push(next);
      push(vis, next, mst, `Prim added edge ${best[0]}-${best[1]} (w=${best[2]})`);
    }
  } else if (algo === 'kruskal') {
    const parent = Object.fromEntries(GRAPH_NODES.map(n => [n.id, n.id]));
    const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
    const sorted = [...GRAPH_EDGES].sort((a, b) => a[2] - b[2]);
    const mst = [], vis = new Set();
    for (const [u, v, w] of sorted) {
      const ru = find(u), rv = find(v);
      if (ru !== rv) {
        parent[ru] = rv;
        mst.push([u, v, w]);
        vis.add(u); vis.add(v);
        push([...vis], v, mst, `Kruskal accepted ${u}-${v} (w=${w})`);
      }
    }
  }
  return steps;
}

export function renderAlgorithms(container) {
  let mode = 'visualizer'; // visualizer | race | complexity
  let currentAlgo = 'quick';
  let currentArray = [48, 19, 85, 32, 67, 14, 93, 55, 28, 74];
  let searchTarget = 55;

  container.innerHTML = `
    <div class="module-header">
      <div class="module-title-wrap">
        <h1>⚡ Algorithms Lab</h1>
        <p>Step through sorting, searching, and graph algorithms—or race two algorithms side by side.</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button id="algo-report-btn" class="btn btn-secondary btn-sm">📄 Download Report</button>
      </div>
    </div>

    <div class="tab-bar" id="algo-mode-tabs">
      <button class="tab-btn active" data-mode="visualizer">Algorithm Visualizer</button>
      <button class="tab-btn" data-mode="race">🏁 Algorithm Race Mode</button>
      <button class="tab-btn" data-mode="complexity">📈 Complexity Analyzer</button>
    </div>

    <div id="algo-body"></div>
  `;

  let engine = null;
  let raceTimer = null;

  function renderVisualizer() {
    const body = document.getElementById('algo-body');
    const meta = ALGO_META[currentAlgo];
    body.innerHTML = `
      <div class="sim-layout">
        <div class="card control-panel">
          <div class="control-group">
            <label>Select Algorithm</label>
            <select id="algo-select">
              <optgroup label="Sorting">
                <option value="bubble">Bubble Sort</option>
                <option value="selection">Selection Sort</option>
                <option value="insertion">Insertion Sort</option>
                <option value="merge">Merge Sort</option>
                <option value="quick">Quick Sort</option>
                <option value="heap">Heap Sort</option>
              </optgroup>
              <optgroup label="Searching">
                <option value="linear">Linear Search</option>
                <option value="binary">Binary Search</option>
                <option value="jump">Jump Search</option>
              </optgroup>
              <optgroup label="Graph Algorithms">
                <option value="bfs">Breadth-First Search (BFS)</option>
                <option value="dfs">Depth-First Search (DFS)</option>
                <option value="dijkstra">Dijkstra's Algorithm</option>
                <option value="astar">A* Search</option>
                <option value="prim">Prim's MST</option>
                <option value="kruskal">Kruskal's MST</option>
              </optgroup>
            </select>
          </div>
          <div class="control-group">
            <label>Custom Array (comma-separated)</label>
            <input type="text" id="algo-custom-arr" value="${currentArray.join(', ')}" />
          </div>
          <div class="control-group" id="target-wrap">
            <label>Search Target</label>
            <input type="number" id="algo-target" value="${searchTarget}" />
          </div>
          <div class="control-row">
            <button id="algo-rand" class="btn btn-secondary btn-sm">🎲 Randomize</button>
            <button id="algo-run" class="btn btn-primary btn-sm">⚡ Build &amp; Run</button>
          </div>
          <div class="metrics-row">
            <div class="metric-box"><div class="m-label">Comparisons</div><div class="m-val" id="m-comps">0</div></div>
            <div class="metric-box"><div class="m-label">Swaps/Writes</div><div class="m-val" id="m-swaps">0</div></div>
          </div>
          <div style="font-size:0.8rem;color:var(--text-secondary);display:grid;gap:4px;">
            <div><strong>Best:</strong> <span id="cx-best">${meta.best}</span></div>
            <div><strong>Average:</strong> <span id="cx-avg">${meta.avg}</span></div>
            <div><strong>Worst:</strong> <span id="cx-worst">${meta.worst}</span></div>
            <div><strong>Space:</strong> <span id="cx-space">${meta.space}</span></div>
          </div>
        </div>

        <div class="card stage-panel">
          <div id="algo-stage" class="viz-stage"></div>
          <div class="playback-bar">
            <div class="playback-btns">
              <button id="a-back" class="btn btn-ghost btn-sm">⏮ Back</button>
              <button id="a-play" class="btn btn-primary btn-sm">▶ Play</button>
              <button id="a-fwd" class="btn btn-ghost btn-sm">Fwd ⏭</button>
              <button id="a-reset" class="btn btn-ghost btn-sm">↺ Reset</button>
            </div>
            <div class="speed-control">
              <span>Speed</span>
              <input type="range" id="a-speed" min="40" max="900" value="350" />
            </div>
          </div>
          <div id="algo-msg" class="explanation-box">Click Build &amp; Run to start.</div>
        </div>
      </div>
    `;

    const sel = document.getElementById('algo-select');
    sel.value = currentAlgo;

    const stage = document.getElementById('algo-stage');
    const msgEl = document.getElementById('algo-msg');

    engine = new VisualizationEngine({
      speedMs: 320,
      onRender: (step) => {
        if (!step) return;
        msgEl.textContent = step.msg || '';
        document.getElementById('m-comps').textContent = step.comps ?? 0;
        document.getElementById('m-swaps').textContent = step.swaps ?? 0;

        if (step.kind === 'bars') {
          const maxV = Math.max(...step.arr, 1);
          stage.innerHTML = `<div class="bars-wrap">${step.arr.map((v, idx) => {
            const cls = step.sorted.includes(idx) ? 'sorted' : step.swapping.includes(idx) ? 'swapping' : step.comparing.includes(idx) ? 'comparing' : '';
            return `<div class="sort-bar ${cls}" style="height:${Math.max(12, Math.round((v / maxV) * 100))}%">${v}</div>`;
          }).join('')}</div>`;
        } else if (step.kind === 'graph') {
          const nMap = Object.fromEntries(GRAPH_NODES.map(n => [n.id, n]));
          const mstKeys = new Set(step.mstEdges.map(([u, v]) => [u, v].sort().join('-')));
          stage.innerHTML = `
            <svg viewBox="0 0 560 300" style="width:100%;max-width:600px;height:auto;">
              ${GRAPH_EDGES.map(([u, v, w]) => {
                const isMst = mstKeys.has([u, v].sort().join('-'));
                const nu = nMap[u], nv = nMap[v];
                return `
                  <line x1="${nu.x}" y1="${nu.y}" x2="${nv.x}" y2="${nv.y}" stroke="${isMst ? '#10b981' : 'rgba(148,163,184,0.4)'}" stroke-width="${isMst ? 4 : 2}" />
                  <text x="${(nu.x + nv.x) / 2}" y="${(nu.y + nv.y) / 2 - 6}" fill="#94a3b8" font-size="11" font-weight="600">${w}</text>
                `;
              }).join('')}
              ${GRAPH_NODES.map(n => {
                const isCur = n.id === step.current;
                const isVis = step.visited.includes(n.id);
                return `
                  <circle cx="${n.x}" cy="${n.y}" r="22" fill="${isCur ? '#f59e0b' : isVis ? '#10b981' : '#1e293b'}" stroke="#38bdf8" stroke-width="2.2" />
                  <text x="${n.x}" y="${n.y + 5}" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">${n.id}</text>
                `;
              }).join('')}
            </svg>
          `;
        }
      },
      onStateChange: (st) => {
        const b = document.getElementById('a-play');
        if (b) b.textContent = st.isPlaying ? '⏸ Pause' : '▶ Play';
      }
    });

    function buildAndLoad(autoPlay = false) {
      const m = ALGO_META[currentAlgo];
      document.getElementById('cx-best').textContent = m.best;
      document.getElementById('cx-avg').textContent = m.avg;
      document.getElementById('cx-worst').textContent = m.worst;
      document.getElementById('cx-space').textContent = m.space;
      document.getElementById('target-wrap').style.display = m.cat === 'search' ? 'flex' : 'none';

      const parsed = document.getElementById('algo-custom-arr').value.split(',').map(s => Number(s.trim())).filter(n => !Number.isNaN(n) && n > 0);
      if (parsed.length >= 2) currentArray = parsed.slice(0, 20);
      searchTarget = Number(document.getElementById('algo-target').value) || currentArray[0];

      let steps = [];
      if (m.cat === 'sort') steps = generateSortSteps(currentAlgo, currentArray);
      else if (m.cat === 'search') steps = generateSearchSteps(currentAlgo, currentArray, searchTarget);
      else steps = generateGraphSteps(currentAlgo);

      storage.recordSimulation(m.name);
      engine.loadSteps(steps);
      if (autoPlay) engine.play();
    }

    sel.onchange = () => { currentAlgo = sel.value; buildAndLoad(false); };
    document.getElementById('algo-rand').onclick = () => {
      currentArray = Array.from({ length: 12 }, () => Math.floor(Math.random() * 85) + 10);
      document.getElementById('algo-custom-arr').value = currentArray.join(', ');
      searchTarget = currentArray[Math.floor(Math.random() * currentArray.length)];
      document.getElementById('algo-target').value = searchTarget;
      buildAndLoad(false);
    };
    document.getElementById('algo-run').onclick = () => buildAndLoad(true);
    document.getElementById('a-play').onclick = () => engine.toggle();
    document.getElementById('a-fwd').onclick = () => engine.stepForward();
    document.getElementById('a-back').onclick = () => engine.stepBackward();
    document.getElementById('a-reset').onclick = () => engine.reset();
    document.getElementById('a-speed').oninput = (e) => engine.setSpeed(940 - Number(e.target.value));

    buildAndLoad(false);
  }

  function renderRaceMode() {
    const body = document.getElementById('algo-body');
    body.innerHTML = `
      <div class="card" style="margin-bottom:16px;">
        <div class="control-row" style="align-items:flex-end;">
          <div class="control-group">
            <label>Algorithm A</label>
            <select id="race-a">
              <option value="bubble">Bubble Sort</option>
              <option value="insertion">Insertion Sort</option>
              <option value="quick" selected>Quick Sort</option>
              <option value="merge">Merge Sort</option>
            </select>
          </div>
          <div class="control-group">
            <label>Algorithm B</label>
            <select id="race-b">
              <option value="bubble" selected>Bubble Sort</option>
              <option value="selection">Selection Sort</option>
              <option value="merge">Merge Sort</option>
              <option value="heap">Heap Sort</option>
            </select>
          </div>
          <button id="race-start" class="btn btn-primary">🏁 Start Race</button>
        </div>
      </div>
      <div class="two-col">
        <div class="card">
          <div style="display:flex;justify-content:space-between;margin-bottom:8px;"><strong id="race-a-title">Algorithm A</strong><span class="badge badge-cyan" id="race-a-stats">Step 0</span></div>
          <div id="race-a-stage" class="viz-stage" style="min-height:240px;"></div>
        </div>
        <div class="card">
          <div style="display:flex;justify-content:space-between;margin-bottom:8px;"><strong id="race-b-title">Algorithm B</strong><span class="badge badge-violet" id="race-b-stats">Step 0</span></div>
          <div id="race-b-stage" class="viz-stage" style="min-height:240px;"></div>
        </div>
      </div>
    `;

    document.getElementById('race-start').onclick = () => {
      if (raceTimer) clearInterval(raceTimer);
      const aKey = document.getElementById('race-a').value;
      const bKey = document.getElementById('race-b').value;
      const base = Array.from({ length: 14 }, () => Math.floor(Math.random() * 85) + 12);
      const stepsA = generateSortSteps(aKey, base);
      const stepsB = generateSortSteps(bKey, base);
      document.getElementById('race-a-title').textContent = ALGO_META[aKey].name;
      document.getElementById('race-b-title').textContent = ALGO_META[bKey].name;
      storage.recordSimulation(`Race: ${ALGO_META[aKey].name} vs ${ALGO_META[bKey].name}`);

      let idx = 0;
      const draw = (el, statsEl, step) => {
        const maxV = Math.max(...step.arr, 1);
        el.innerHTML = `<div class="bars-wrap" style="height:200px;">${step.arr.map((v, i) => {
          const cls = step.sorted.includes(i) ? 'sorted' : step.swapping.includes(i) ? 'swapping' : step.comparing.includes(i) ? 'comparing' : '';
          return `<div class="sort-bar ${cls}" style="height:${Math.round((v / maxV) * 100)}%"></div>`;
        }).join('')}</div>`;
        statsEl.textContent = `C:${step.comps} S:${step.swaps}`;
      };

      raceTimer = setInterval(() => {
        const sA = stepsA[Math.min(idx, stepsA.length - 1)];
        const sB = stepsB[Math.min(idx, stepsB.length - 1)];
        draw(document.getElementById('race-a-stage'), document.getElementById('race-a-stats'), sA);
        draw(document.getElementById('race-b-stage'), document.getElementById('race-b-stats'), sB);
        idx++;
        if (idx >= Math.max(stepsA.length, stepsB.length)) clearInterval(raceTimer);
      }, 110);
    };
  }

  function renderComplexityAnalyzer() {
    const body = document.getElementById('algo-body');
    const ns = [10, 20, 40, 60, 80, 100];
    body.innerHTML = `
      <div class="card">
        <h3 style="margin-bottom:8px;">📈 Visual Big-O Complexity Analyzer</h3>
        <p style="font-size:0.86rem;color:var(--text-secondary);margin-bottom:14px;">Compare operation growth across input size <code>n</code> from 10 to 100.</p>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Input Size (n)</th><th>O(1)</th><th>O(log n)</th><th>O(n)</th><th>O(n log n)</th><th>O(n²)</th></tr>
            </thead>
            <tbody>
              ${ns.map(n => `
                <tr>
                  <td><strong>${n}</strong></td>
                  <td>1</td>
                  <td>${Math.ceil(Math.log2(n))}</td>
                  <td>${n}</td>
                  <td>${Math.round(n * Math.log2(n))}</td>
                  <td style="color:var(--accent-rose);font-weight:600;">${n * n}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  document.getElementById('algo-mode-tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;
    mode = btn.dataset.mode;
    document.querySelectorAll('#algo-mode-tabs .tab-btn').forEach(b => b.classList.toggle('active', b === btn));
    if (engine) engine.destroy();
    if (raceTimer) clearInterval(raceTimer);
    if (mode === 'visualizer') renderVisualizer();
    else if (mode === 'race') renderRaceMode();
    else renderComplexityAnalyzer();
  });

  document.getElementById('algo-report-btn').onclick = () => {
    const m = ALGO_META[currentAlgo];
    downloadReport(`csverse-${currentAlgo}-report.txt`, `Algorithm: ${m.name}`, [
      { heading: 'Complexity', body: `Best: ${m.best}, Average: ${m.avg}, Worst: ${m.worst}, Space: ${m.space}` },
      { heading: 'Input Array', body: `[${currentArray.join(', ')}]` }
    ]);
  };

  renderVisualizer();
  return () => {
    if (engine) engine.destroy();
    if (raceTimer) clearInterval(raceTimer);
  };
}
