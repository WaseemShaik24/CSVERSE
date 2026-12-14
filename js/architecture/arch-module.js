import { storage } from '../storage.js';

export function renderArchitecture(container) {
  let stageIdx = 0;
  const fdeStages = [
    { stage: 'FETCH', pc: '0x0040', ir: 'ADD R1, R2, R3', mar: '0x0040', mdr: '0x02431020', desc: 'Control Unit copies PC (0x0040) to MAR, fetches instruction from RAM/L1 Cache into MDR & IR, and increments PC.' },
    { stage: 'DECODE', pc: '0x0044', ir: 'ADD R1, R2, R3', mar: '0x0040', mdr: '0x02431020', desc: 'Control Unit decodes opcode ADD and identifies source registers R2, R3 and destination R1.' },
    { stage: 'EXECUTE', pc: '0x0044', ir: 'ADD R1, R2, R3', mar: '0x0040', mdr: 'R1 ← 14 + 28 = 42', desc: 'ALU performs addition (14 + 28 = 42), updates status flags (Zero=0, Carry=0), and writes result to R1.' }
  ];

  container.innerHTML = `
    <div class="module-header">
      <div class="module-title-wrap">
        <h1>🔌 Computer Architecture Lab</h1>
        <p>Inspect CPU/ALU/CU/Registers/Cache/RAM, step through Fetch-Decode-Execute, pipelining, and binary arithmetic.</p>
      </div>
    </div>

    <div class="two-col" style="margin-bottom:16px;">
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3>Fetch-Decode-Execute Cycle</h3>
          <button id="arch-step" class="btn btn-primary btn-sm">Next Cycle Step →</button>
        </div>
        <div id="arch-cpu-view"></div>
      </div>

      <div class="card">
        <h3 style="margin-bottom:10px;">5-Stage Instruction Pipeline</h3>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead><tr><th>Instr</th><th>T1</th><th>T2</th><th>T3</th><th>T4</th><th>T5</th><th>T6</th></tr></thead>
            <tbody>
              <tr><td>I1 (ADD)</td><td>IF</td><td>ID</td><td>EX</td><td>MEM</td><td>WB</td><td>—</td></tr>
              <tr><td>I2 (SUB)</td><td>—</td><td>IF</td><td>ID</td><td>EX</td><td>MEM</td><td>WB</td></tr>
              <tr><td>I3 (LW)</td><td>—</td><td>—</td><td>IF</td><td>ID</td><td>EX</td><td>MEM</td></tr>
            </tbody>
          </table>
        </div>
        <p style="font-size:0.8rem;color:var(--text-secondary);margin-top:10px;">Pipelining overlaps Fetch (IF), Decode (ID), Execute (EX), Memory (MEM), and Write-Back (WB) to approach 1 instruction/cycle throughput.</p>
      </div>
    </div>

    <div class="two-col">
      <div class="card">
        <h3 style="margin-bottom:10px;">Number System Converter</h3>
        <div class="control-group" style="margin-bottom:10px;">
          <label>Decimal Integer (0 – 65535)</label>
          <input type="number" id="num-dec" value="42" min="0" max="65535" />
        </div>
        <div id="num-out" class="metrics-row"></div>
      </div>

      <div class="card">
        <h3 style="margin-bottom:10px;">ALU Binary Arithmetic</h3>
        <div class="control-row" style="margin-bottom:10px;">
          <input type="number" id="alu-a" value="14" />
          <select id="alu-op"><option value="+">ADD (+)</option><option value="-">SUB (-)</option><option value="&">AND (&amp;)</option><option value="|">OR (|)</option><option value="^">XOR (^)</option></select>
          <input type="number" id="alu-b" value="28" />
        </div>
        <div id="alu-out" class="explanation-box"></div>
      </div>
    </div>
  `;

  function drawCPU() {
    const s = fdeStages[stageIdx];
    document.getElementById('arch-cpu-view').innerHTML = `
      <div class="metrics-row" style="margin-bottom:12px;">
        <div class="metric-box"><div class="m-label">Stage</div><div class="m-val">${s.stage}</div></div>
        <div class="metric-box"><div class="m-label">PC</div><div class="m-val">${s.pc}</div></div>
        <div class="metric-box"><div class="m-label">IR</div><div class="m-val" style="font-size:0.85rem;">${s.ir}</div></div>
        <div class="metric-box"><div class="m-label">MAR / MDR</div><div class="m-val" style="font-size:0.82rem;">${s.mar} / ${s.mdr}</div></div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
        <span class="badge badge-cyan">Registers (R1-R31)</span>
        <span class="badge badge-violet">L1 Cache (64 KB)</span>
        <span class="badge badge-emerald">RAM (16 GB)</span>
        <span class="badge badge-amber">ROM (BIOS)</span>
      </div>
      <div class="explanation-box">${s.desc}</div>
    `;
  }

  function updateNums() {
    const n = Math.max(0, Math.min(65535, Math.floor(Number(document.getElementById('num-dec').value) || 0)));
    document.getElementById('num-out').innerHTML = `
      <div class="metric-box"><div class="m-label">Binary (Base 2)</div><div class="m-val" style="font-size:0.9rem;">${n.toString(2).padStart(8, '0')}</div></div>
      <div class="metric-box"><div class="m-label">Octal (Base 8)</div><div class="m-val">${n.toString(8)}</div></div>
      <div class="metric-box"><div class="m-label">Hex (Base 16)</div><div class="m-val">0x${n.toString(16).toUpperCase()}</div></div>
    `;
  }

  function updateALU() {
    const a = Number(document.getElementById('alu-a').value) || 0;
    const b = Number(document.getElementById('alu-b').value) || 0;
    const op = document.getElementById('alu-op').value;
    const res = op === '+' ? a + b : op === '-' ? a - b : op === '&' ? (a & b) : op === '|' ? (a | b) : (a ^ b);
    document.getElementById('alu-out').innerHTML = `
      <code>${a.toString(2).padStart(8, '0')}</code> (${a}) ${op} <code>${b.toString(2).padStart(8, '0')}</code> (${b}) = <strong>${res}</strong> (<code>${(res >>> 0).toString(2).slice(-8).padStart(8, '0')}</code>)
    `;
  }

  document.getElementById('arch-step').onclick = () => {
    stageIdx = (stageIdx + 1) % fdeStages.length;
    storage.recordSimulation('CPU FDE Cycle');
    drawCPU();
  };
  document.getElementById('num-dec').oninput = updateNums;
  document.getElementById('alu-a').oninput = updateALU;
  document.getElementById('alu-b').oninput = updateALU;
  document.getElementById('alu-op').onchange = updateALU;

  drawCPU();
  updateNums();
  updateALU();
}
