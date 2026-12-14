import { storage } from '../storage.js';
import { toast, downloadReport } from '../utils/dom.js';

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899', '#06b6d4'];

export function renderOperatingSystems(container) {
  let tab = 'cpu';

  container.innerHTML = `
    <div class="module-header">
      <div class="module-title-wrap">
        <h1>🖥️ Operating System Simulator</h1>
        <p>Simulate CPU scheduling, process lifecycle, memory allocation, page replacement, and Banker's deadlock avoidance.</p>
      </div>
      <button id="os-report-btn" class="btn btn-secondary btn-sm">📄 Download Report</button>
    </div>

    <div class="tab-bar" id="os-tabs">
      <button class="tab-btn active" data-tab="cpu">CPU Scheduling</button>
      <button class="tab-btn" data-tab="process">Process &amp; Context Switch</button>
      <button class="tab-btn" data-tab="memory">Memory &amp; Paging</button>
      <button class="tab-btn" data-tab="pagerepl">Page Replacement</button>
      <button class="tab-btn" data-tab="deadlock">Deadlock &amp; Banker's</button>
    </div>

    <div id="os-body"></div>
  `;

  let lastSummary = 'No simulation run yet.';

  function renderCPU() {
    let procs = [
      { id: 'P1', at: 0, bt: 5, pr: 2 },
      { id: 'P2', at: 1, bt: 3, pr: 1 },
      { id: 'P3', at: 2, bt: 8, pr: 4 },
      { id: 'P4', at: 3, bt: 6, pr: 3 }
    ];

    const body = document.getElementById('os-body');
    body.innerHTML = `
      <div class="sim-layout">
        <div class="card control-panel">
          <div class="control-group">
            <label>Scheduling Algorithm</label>
            <select id="cpu-algo">
              <option value="fcfs">FCFS (First-Come, First-Served)</option>
              <option value="sjf">SJF (Non-Preemptive)</option>
              <option value="srtf">SRTF (Preemptive SJF)</option>
              <option value="rr">Round Robin</option>
              <option value="priority">Priority Scheduling (Lower # = Higher)</option>
            </select>
          </div>
          <div class="control-group" id="rr-q-wrap" style="display:none;">
            <label>Time Quantum (RR)</label>
            <input type="number" id="cpu-quantum" value="2" min="1" />
          </div>
          <div class="control-group">
            <label>Add Process (AT, BT, Priority)</label>
            <div class="control-row">
              <input type="number" id="p-at" value="4" min="0" placeholder="AT" />
              <input type="number" id="p-bt" value="4" min="1" placeholder="BT" />
              <input type="number" id="p-pr" value="2" min="1" placeholder="Pri" />
            </div>
            <button id="p-add" class="btn btn-secondary btn-sm">+ Add Process</button>
          </div>
          <button id="cpu-run" class="btn btn-primary">▶ Simulate Schedule</button>
        </div>

        <div class="card stage-panel">
          <div class="data-table-wrap">
            <table class="data-table" id="cpu-proc-table"></table>
          </div>
          <div>
            <h4 style="font-size:0.9rem;margin-bottom:8px;">Gantt Chart</h4>
            <div id="cpu-gantt" class="gantt-track"></div>
          </div>
          <div class="metrics-row" id="cpu-metrics"></div>
        </div>
      </div>
    `;

    const renderTable = (results = null) => {
      const tbl = document.getElementById('cpu-proc-table');
      tbl.innerHTML = `
        <thead><tr><th>PID</th><th>Arrival</th><th>Burst</th><th>Priority</th><th>Waiting</th><th>Turnaround</th><th>Response</th><th></th></tr></thead>
        <tbody>
          ${procs.map((p, idx) => {
            const r = results?.[p.id];
            return `
              <tr>
                <td><strong>${p.id}</strong></td>
                <td>${p.at}</td>
                <td>${p.bt}</td>
                <td>${p.pr}</td>
                <td>${r ? r.wt : '—'}</td>
                <td>${r ? r.tat : '—'}</td>
                <td>${r ? r.rt : '—'}</td>
                <td><button class="btn btn-ghost btn-xs del-p" data-idx="${idx}">✕</button></td>
              </tr>
            `;
          }).join('')}
        </tbody>
      `;
      tbl.querySelectorAll('.del-p').forEach(b => {
        b.onclick = () => {
          if (procs.length <= 1) return toast('Keep at least 1 process', 'warning');
          procs.splice(Number(b.dataset.idx), 1);
          runSim();
        };
      });
    };

    const runSim = () => {
      const algo = document.getElementById('cpu-algo').value;
      const q = Math.max(1, Number(document.getElementById('cpu-quantum').value) || 2);
      document.getElementById('rr-q-wrap').style.display = algo === 'rr' ? 'flex' : 'none';

      const rem = Object.fromEntries(procs.map(p => [p.id, p.bt]));
      const firstRun = {}, finish = {};
      const gantt = [];
      let t = 0, completed = 0;
      const n = procs.length;
      const rrQueue = [];
      const inQueue = new Set();

      while (completed < n) {
        const arrived = procs.filter(p => p.at <= t && rem[p.id] > 0);
        if (algo === 'rr') {
          arrived.sort((a, b) => a.at - b.at).forEach(p => {
            if (!inQueue.has(p.id)) { rrQueue.push(p); inQueue.add(p.id); }
          });
        }

        let chosen = null;
        if (algo === 'rr') {
          chosen = rrQueue.shift() || null;
        } else if (arrived.length) {
          if (algo === 'fcfs') chosen = arrived.sort((a, b) => a.at - b.at)[0];
          else if (algo === 'sjf') chosen = arrived.sort((a, b) => a.bt - b.bt || a.at - b.at)[0];
          else if (algo === 'srtf') chosen = arrived.sort((a, b) => rem[a.id] - rem[b.id] || a.at - b.at)[0];
          else if (algo === 'priority') chosen = arrived.sort((a, b) => a.pr - b.pr || a.at - b.at)[0];
        }

        if (!chosen) {
          gantt.push({ id: 'IDLE', start: t, end: t + 1 });
          t++;
          continue;
        }

        if (firstRun[chosen.id] === undefined) firstRun[chosen.id] = t;

        const slice = (algo === 'fcfs' || algo === 'sjf' || algo === 'priority')
          ? rem[chosen.id]
          : algo === 'rr'
            ? Math.min(q, rem[chosen.id])
            : 1;

        gantt.push({ id: chosen.id, start: t, end: t + slice });
        t += slice;
        rem[chosen.id] -= slice;

        if (algo === 'rr') {
          procs.filter(p => p.at <= t && rem[p.id] > 0 && !inQueue.has(p.id)).forEach(p => { rrQueue.push(p); inQueue.add(p.id); });
          if (rem[chosen.id] > 0) rrQueue.push(chosen);
        }

        if (rem[chosen.id] === 0) {
          finish[chosen.id] = t;
          completed++;
        }
      }

      // Merge adjacent same-PID Gantt blocks
      const merged = [];
      for (const blk of gantt) {
        const last = merged[merged.length - 1];
        if (last && last.id === blk.id) last.end = blk.end;
        else merged.push({ ...blk });
      }

      const results = {};
      let sumWt = 0, sumTat = 0, sumRt = 0;
      procs.forEach(p => {
        const tat = finish[p.id] - p.at;
        const wt = tat - p.bt;
        const rt = firstRun[p.id] - p.at;
        results[p.id] = { tat, wt, rt };
        sumWt += wt; sumTat += tat; sumRt += rt;
      });

      renderTable(results);

      const totalT = Math.max(1, t);
      document.getElementById('cpu-gantt').innerHTML = merged.map((b, i) => {
        const wPct = ((b.end - b.start) / totalT) * 100;
        const color = b.id === 'IDLE' ? '#334155' : COLORS[procs.findIndex(p => p.id === b.id) % COLORS.length];
        return `<div class="gantt-block" style="width:${wPct}%;background:${color};"><span>${b.id}</span><span style="font-size:0.65rem;opacity:0.85;">${b.start}-${b.end}</span></div>`;
      }).join('');

      const avgWt = (sumWt / n).toFixed(2);
      const avgTat = (sumTat / n).toFixed(2);
      const avgRt = (sumRt / n).toFixed(2);
      document.getElementById('cpu-metrics').innerHTML = `
        <div class="metric-box"><div class="m-label">Avg Waiting Time</div><div class="m-val">${avgWt}</div></div>
        <div class="metric-box"><div class="m-label">Avg Turnaround</div><div class="m-val">${avgTat}</div></div>
        <div class="metric-box"><div class="m-label">Avg Response</div><div class="m-val">${avgRt}</div></div>
        <div class="metric-box"><div class="m-label">Total Time</div><div class="m-val">${t}</div></div>
      `;
      lastSummary = `CPU Scheduling (${algo.toUpperCase()}): Avg WT=${avgWt}, Avg TAT=${avgTat}, Avg RT=${avgRt}`;
      storage.recordSimulation(`CPU ${algo.toUpperCase()}`);
    };

    document.getElementById('p-add').onclick = () => {
      const at = Math.max(0, Number(document.getElementById('p-at').value) || 0);
      const bt = Math.max(1, Number(document.getElementById('p-bt').value) || 1);
      const pr = Math.max(1, Number(document.getElementById('p-pr').value) || 1);
      procs.push({ id: `P${procs.length + 1}`, at, bt, pr });
      runSim();
    };
    document.getElementById('cpu-algo').onchange = runSim;
    document.getElementById('cpu-run').onclick = runSim;
    runSim();
  }

  function renderProcessMgmt() {
    let processes = [
      { id: 'P1', state: 'Running', pc: '0x04A0' },
      { id: 'P2', state: 'Ready', pc: '0x01C8' },
      { id: 'P3', state: 'Ready', pc: '0x02F0' },
      { id: 'P4', state: 'Waiting', pc: '0x08B4' }
    ];
    let ctxSwitches = 0;

    const body = document.getElementById('os-body');
    const draw = (msg = 'Click an action to simulate process state transitions & context switching.') => {
      const byState = (st) => processes.filter(p => p.state === st);
      body.innerHTML = `
        <div class="card">
          <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center;margin-bottom:16px;">
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button id="pm-new" class="btn btn-primary btn-sm">+ Create Process</button>
              <button id="pm-switch" class="btn btn-secondary btn-sm">🔄 Context Switch (Timer Interrupt)</button>
              <button id="pm-io" class="btn btn-secondary btn-sm">⏳ Running → I/O Wait</button>
              <button id="pm-iodone" class="btn btn-secondary btn-sm">✅ I/O Complete → Ready</button>
              <button id="pm-term" class="btn btn-danger btn-sm">🛑 Terminate Running</button>
            </div>
            <span class="badge badge-cyan">Context Switches: ${ctxSwitches}</span>
          </div>

          <div class="three-col" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));margin-bottom:14px;">
            ${['Ready', 'Running', 'Waiting', 'Terminated'].map(st => `
              <div class="card" style="padding:12px;">
                <div style="font-size:0.78rem;font-weight:700;color:var(--text-secondary);margin-bottom:8px;">${st.toUpperCase()} QUEUE</div>
                <div style="display:flex;flex-direction:column;gap:6px;">
                  ${byState(st).length ? byState(st).map(p => `
                    <div class="ds-cell ${st === 'Running' ? 'active' : ''}" style="height:40px;flex-direction:row;justify-content:space-between;padding:0 10px;">
                      <span>${p.id}</span>
                      <span style="font-size:0.68rem;color:var(--text-muted);">PC:${p.pc}</span>
                    </div>
                  `).join('') : `<span style="font-size:0.78rem;color:var(--text-muted);">Empty</span>`}
                </div>
              </div>
            `).join('')}
          </div>
          <div class="explanation-box">${msg}</div>
        </div>
      `;

      document.getElementById('pm-new').onclick = () => {
        const id = `P${processes.length + 1}`;
        processes.push({ id, state: 'Ready', pc: `0x0${Math.floor(Math.random() * 900 + 100)}` });
        draw(`Created ${id} (New → Ready). Added to Ready Queue.`);
      };
      document.getElementById('pm-switch').onclick = () => {
        const cur = processes.find(p => p.state === 'Running');
        const next = processes.find(p => p.state === 'Ready');
        if (!next) return draw('No Ready process available to dispatch.');
        if (cur) cur.state = 'Ready';
        next.state = 'Running';
        ctxSwitches++;
        storage.recordSimulation('OS Context Switch');
        draw(`Context Switch #${ctxSwitches}: Saved PCB of ${cur ? cur.id : 'IDLE'}, loaded PCB & registers of ${next.id}.`);
      };
      document.getElementById('pm-io').onclick = () => {
        const cur = processes.find(p => p.state === 'Running');
        if (!cur) return draw('No process currently Running.');
        cur.state = 'Waiting';
        const next = processes.find(p => p.state === 'Ready');
        if (next) { next.state = 'Running'; ctxSwitches++; }
        draw(`${cur.id} requested I/O (Running → Waiting). ${next ? `Dispatched ${next.id}.` : ''}`);
      };
      document.getElementById('pm-iodone').onclick = () => {
        const w = processes.find(p => p.state === 'Waiting');
        if (!w) return draw('Waiting queue is empty.');
        w.state = 'Ready';
        draw(`${w.id} completed I/O (Waiting → Ready).`);
      };
      document.getElementById('pm-term').onclick = () => {
        const cur = processes.find(p => p.state === 'Running');
        if (!cur) return draw('No Running process to terminate.');
        cur.state = 'Terminated';
        const next = processes.find(p => p.state === 'Ready');
        if (next) { next.state = 'Running'; ctxSwitches++; }
        draw(`${cur.id} terminated and deallocated. ${next ? `Dispatched ${next.id}.` : ''}`);
      };
    };
    draw();
  }

  function renderMemory() {
    let blocks = [
      { id: 'B1', size: 100, free: 100, allocs: [] },
      { id: 'B2', size: 500, free: 500, allocs: [] },
      { id: 'B3', size: 200, free: 200, allocs: [] },
      { id: 'B4', size: 300, free: 300, allocs: [] },
      { id: 'B5', size: 600, free: 600, allocs: [] }
    ];
    let pCounter = 1;

    const body = document.getElementById('os-body');
    const draw = () => {
      const total = blocks.reduce((s, b) => s + b.size, 0);
      const used = blocks.reduce((s, b) => s + (b.size - b.free), 0);
      body.innerHTML = `
        <div class="two-col">
          <div class="card">
            <h3 style="font-size:1.02rem;margin-bottom:10px;">Contiguous Memory Allocation</h3>
            <div class="control-row" style="margin-bottom:10px;">
              <select id="mem-fit">
                <option value="first">First Fit</option>
                <option value="best">Best Fit</option>
                <option value="worst">Worst Fit</option>
              </select>
              <input type="number" id="mem-req" value="212" min="1" placeholder="KB" />
              <button id="mem-alloc" class="btn btn-primary btn-sm">Allocate</button>
              <button id="mem-reset" class="btn btn-ghost btn-sm">Reset</button>
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">
              ${blocks.map(b => {
                const usedPct = Math.round(((b.size - b.free) / b.size) * 100);
                return `
                  <div style="border:1px solid var(--border-subtle);border-radius:8px;padding:8px;">
                    <div style="display:flex;justify-content:space-between;font-size:0.78rem;margin-bottom:4px;">
                      <span><strong>${b.id}</strong> (${b.size} KB)</span>
                      <span>Free: ${b.free} KB</span>
                    </div>
                    <div class="progress-track" style="height:14px;">
                      <div class="progress-fill" style="width:${usedPct}%;"></div>
                    </div>
                    <div style="font-size:0.72rem;color:var(--text-muted);margin-top:4px;">${b.allocs.length ? b.allocs.join(', ') : 'Unallocated'}</div>
                  </div>
                `;
              }).join('')}
            </div>
            <div class="badge badge-cyan">Utilization: ${Math.round((used / total) * 100)}% (${used}/${total} KB)</div>
          </div>

          <div class="card">
            <h3 style="font-size:1.02rem;margin-bottom:10px;">Paging &amp; Segmentation Translator</h3>
            <div class="control-group" style="margin-bottom:10px;">
              <label>Logical Address (0 – 4095, Page Size = 1024 B)</label>
              <div class="control-row">
                <input type="number" id="pg-addr" value="2500" min="0" max="4095" />
                <button id="pg-calc" class="btn btn-secondary btn-sm">Translate</button>
              </div>
            </div>
            <div id="pg-result" class="explanation-box"></div>
          </div>
        </div>
      `;

      document.getElementById('mem-alloc').onclick = () => {
        const fit = document.getElementById('mem-fit').value;
        const req = Number(document.getElementById('mem-req').value) || 0;
        const candidates = blocks.filter(b => b.free >= req);
        if (!candidates.length) return toast(`No block can fit ${req} KB!`, 'error');
        let chosen = candidates[0];
        if (fit === 'best') chosen = candidates.sort((a, b) => a.free - b.free)[0];
        if (fit === 'worst') chosen = candidates.sort((a, b) => b.free - a.free)[0];
        chosen.free -= req;
        chosen.allocs.push(`P${pCounter++} (${req} KB)`);
        storage.recordSimulation(`Memory ${fit} fit`);
        draw();
      };
      document.getElementById('mem-reset').onclick = () => renderMemory();

      const pageTable = [5, 2, 7, 1];
      const translate = () => {
        const addr = Math.max(0, Math.min(4095, Number(document.getElementById('pg-addr').value) || 0));
        const page = Math.floor(addr / 1024);
        const offset = addr % 1024;
        const frame = pageTable[page];
        const phys = frame * 1024 + offset;
        document.getElementById('pg-result').innerHTML = `
          <strong>Paging:</strong> Page #${page}, Offset ${offset} → Frame #${frame} → Physical Addr: <code>${phys}</code><br/>
          <strong>Segmentation (Base=2000, Limit=1500):</strong> ${offset < 1500 ? `Valid → Physical ${2000 + offset}` : 'Segfault (Offset ≥ Limit)'}
        `;
      };
      document.getElementById('pg-calc').onclick = translate;
      translate();
    };
    draw();
  }

  function renderPageReplacement() {
    const body = document.getElementById('os-body');
    body.innerHTML = `
      <div class="card">
        <div class="control-row" style="margin-bottom:14px;align-items:flex-end;">
          <div class="control-group" style="flex:2;">
            <label>Reference String (comma-separated)</label>
            <input type="text" id="pr-ref" value="7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2" />
          </div>
          <div class="control-group">
            <label>Frames</label>
            <input type="number" id="pr-frames" value="3" min="1" max="7" />
          </div>
          <div class="control-group">
            <label>Algorithm</label>
            <select id="pr-algo">
              <option value="fifo">FIFO</option>
              <option value="lru">LRU (Least Recently Used)</option>
              <option value="opt">Optimal (Belady)</option>
            </select>
          </div>
          <button id="pr-run" class="btn btn-primary">Simulate</button>
        </div>
        <div id="pr-metrics" class="metrics-row" style="margin-bottom:14px;"></div>
        <div class="data-table-wrap"><table class="data-table" id="pr-table"></table></div>
      </div>
    `;

    const run = () => {
      const refs = document.getElementById('pr-ref').value.split(',').map(s => Number(s.trim())).filter(n => !Number.isNaN(n));
      const cap = Math.max(1, Math.min(7, Number(document.getElementById('pr-frames').value) || 3));
      const algo = document.getElementById('pr-algo').value;
      const frames = [];
      let faults = 0, hits = 0;
      const rows = [];

      refs.forEach((p, idx) => {
        const hit = frames.includes(p);
        if (hit) {
          hits++;
          if (algo === 'lru') {
            frames.splice(frames.indexOf(p), 1);
            frames.push(p);
          }
        } else {
          faults++;
          if (frames.length < cap) {
            frames.push(p);
          } else if (algo === 'fifo' || algo === 'lru') {
            frames.shift();
            frames.push(p);
          } else {
            let victimIdx = 0, farthest = -1;
            frames.forEach((f, fi) => {
              const nextUse = refs.slice(idx + 1).indexOf(f);
              if (nextUse === -1) { farthest = Infinity; victimIdx = fi; }
              else if (nextUse > farthest) { farthest = nextUse; victimIdx = fi; }
            });
            frames[victimIdx] = p;
          }
        }
        rows.push({ step: idx + 1, page: p, frames: [...frames], status: hit ? 'HIT' : 'FAULT' });
      });

      document.getElementById('pr-metrics').innerHTML = `
        <div class="metric-box"><div class="m-label">Page Faults</div><div class="m-val" style="color:var(--accent-rose);">${faults}</div></div>
        <div class="metric-box"><div class="m-label">Page Hits</div><div class="m-val" style="color:var(--accent-emerald);">${hits}</div></div>
        <div class="metric-box"><div class="m-label">Hit Ratio</div><div class="m-val">${Math.round((hits / Math.max(1, refs.length)) * 100)}%</div></div>
      `;

      document.getElementById('pr-table').innerHTML = `
        <thead><tr><th>Step</th><th>Page</th><th>Frames State</th><th>Status</th></tr></thead>
        <tbody>
          ${rows.map(r => `
            <tr>
              <td>${r.step}</td>
              <td><strong>${r.page}</strong></td>
              <td><code>[${r.frames.join(', ')}]</code></td>
              <td><span class="badge ${r.status === 'HIT' ? 'badge-emerald' : 'badge-rose'}">${r.status}</span></td>
            </tr>
          `).join('')}
        </tbody>
      `;
      lastSummary = `Page Replacement (${algo.toUpperCase()}): Faults=${faults}, Hits=${hits}`;
      storage.recordSimulation(`Page Replacement ${algo.toUpperCase()}`);
    };

    document.getElementById('pr-run').onclick = run;
    run();
  }

  function renderDeadlock() {
    const body = document.getElementById('os-body');
    const alloc = [[0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1], [0, 0, 2]];
    const max = [[7, 5, 3], [3, 2, 2], [9, 0, 2], [2, 2, 2], [4, 3, 3]];

    body.innerHTML = `
      <div class="card">
        <h3 style="margin-bottom:8px;">Banker's Algorithm (Deadlock Avoidance)</h3>
        <p style="font-size:0.84rem;color:var(--text-secondary);margin-bottom:12px;">Edit Available Resources (A, B, C) to test Safe vs Unsafe states across 5 processes.</p>
        <div class="control-row" style="max-width:420px;margin-bottom:14px;">
          <input type="number" id="bk-a" value="3" min="0" />
          <input type="number" id="bk-b" value="3" min="0" />
          <input type="number" id="bk-c" value="2" min="0" />
          <button id="bk-run" class="btn btn-primary btn-sm">Check Safety</button>
        </div>
        <div id="bk-result" class="explanation-box" style="margin-bottom:14px;"></div>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead><tr><th>Process</th><th>Allocation (A B C)</th><th>Max (A B C)</th><th>Need (Max - Alloc)</th></tr></thead>
            <tbody>
              ${alloc.map((a, i) => {
                const need = a.map((v, j) => max[i][j] - v);
                return `<tr><td><strong>P${i}</strong></td><td>${a.join(' ')}</td><td>${max[i].join(' ')}</td><td><code>${need.join(' ')}</code></td></tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    const check = () => {
      const work = [
        Number(document.getElementById('bk-a').value) || 0,
        Number(document.getElementById('bk-b').value) || 0,
        Number(document.getElementById('bk-c').value) || 0
      ];
      const need = alloc.map((a, i) => a.map((v, j) => max[i][j] - v));
      const finish = new Array(5).fill(false);
      const seq = [];

      let progress = true;
      while (progress) {
        progress = false;
        for (let i = 0; i < 5; i++) {
          if (!finish[i] && need[i].every((nVal, j) => nVal <= work[j])) {
            for (let j = 0; j < 3; j++) work[j] += alloc[i][j];
            finish[i] = true;
            seq.push(`P${i}`);
            progress = true;
          }
        }
      }

      const safe = finish.every(Boolean);
      const resEl = document.getElementById('bk-result');
      resEl.innerHTML = safe
        ? `<strong style="color:var(--accent-emerald);">SAFE STATE ✅</strong> — Safe Sequence: <code>${seq.join(' → ')}</code>`
        : `<strong style="color:var(--accent-rose);">UNSAFE STATE ⚠️</strong> — Potential Deadlock! Only [${seq.join(', ') || 'none'}] could finish.`;
      storage.recordSimulation("Banker's Algorithm");
    };

    document.getElementById('bk-run').onclick = check;
    check();
  }

  document.getElementById('os-tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;
    tab = btn.dataset.tab;
    document.querySelectorAll('#os-tabs .tab-btn').forEach(b => b.classList.toggle('active', b === btn));
    if (tab === 'cpu') renderCPU();
    else if (tab === 'process') renderProcessMgmt();
    else if (tab === 'memory') renderMemory();
    else if (tab === 'pagerepl') renderPageReplacement();
    else renderDeadlock();
  });

  document.getElementById('os-report-btn').onclick = () => {
    downloadReport('csverse-os-report.txt', 'Operating System Simulation', [
      { heading: 'Active Submodule', body: tab.toUpperCase() },
      { heading: 'Summary', body: lastSummary }
    ]);
  };

  renderCPU();
}
