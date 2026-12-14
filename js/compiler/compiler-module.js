import { storage } from '../storage.js';
import { escapeHtml } from '../utils/dom.js';

export function renderCompiler(container) {
  container.innerHTML = `
    <div class="module-header">
      <div class="module-title-wrap">
        <h1>⚙️ Compiler Design Lab</h1>
        <p>Live Lexical Analysis, Recursive-Descent AST Parsing, Symbol Table, and Three-Address Intermediate Code Generation.</p>
      </div>
    </div>

    <div class="card" style="margin-bottom:16px;">
      <div class="control-row" style="align-items:flex-end;">
        <div class="control-group" style="flex:3;">
          <label>Arithmetic Assignment Expression</label>
          <input type="text" id="comp-expr" value="result = a + b * 10 - (c / 2)" />
        </div>
        <button id="comp-run" class="btn btn-primary">⚙️ Compile Expression</button>
      </div>
    </div>

    <div class="two-col" style="margin-bottom:16px;">
      <div class="card">
        <h3 style="font-size:1rem;margin-bottom:10px;">1. Lexical Analysis (Tokens)</h3>
        <div id="comp-tokens" style="display:flex;flex-wrap:wrap;gap:6px;"></div>
      </div>
      <div class="card">
        <h3 style="font-size:1rem;margin-bottom:10px;">2. Symbol Table</h3>
        <div id="comp-sym" class="data-table-wrap"></div>
      </div>
    </div>

    <div class="two-col">
      <div class="card">
        <h3 style="font-size:1rem;margin-bottom:10px;">3. Abstract Syntax Tree (AST)</h3>
        <div id="comp-ast" class="viz-stage" style="min-height:260px;"></div>
      </div>
      <div class="card">
        <h3 style="font-size:1rem;margin-bottom:10px;">4. Three-Address Code (TAC)</h3>
        <pre id="comp-tac" class="console-output" style="min-height:260px;"></pre>
      </div>
    </div>
  `;

  function tokenize(src) {
    const tokens = [];
    let i = 0;
    while (i < src.length) {
      const ch = src[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (/[a-zA-Z_]/.test(ch)) {
        let id = '';
        while (i < src.length && /[a-zA-Z0-9_]/.test(src[i])) id += src[i++];
        tokens.push({ type: 'IDENT', value: id });
      } else if (/[0-9]/.test(ch)) {
        let num = '';
        while (i < src.length && /[0-9.]/.test(src[i])) num += src[i++];
        tokens.push({ type: 'NUMBER', value: num });
      } else if ('+-*/=()'.includes(ch)) {
        tokens.push({ type: ch === '=' ? 'ASSIGN' : (ch === '(' || ch === ')') ? 'PAREN' : 'OP', value: ch });
        i++;
      } else {
        throw new Error(`Unexpected character '${ch}' at position ${i}`);
      }
    }
    return tokens;
  }

  function parse(tokens) {
    let pos = 0;
    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];

    function parseFactor() {
      const t = peek();
      if (!t) throw new Error('Unexpected end of expression');
      if (t.value === '(') {
        consume();
        const node = parseExpr();
        if (!peek() || peek().value !== ')') throw new Error('Missing closing parenthesis');
        consume();
        return node;
      }
      if (t.type === 'IDENT' || t.type === 'NUMBER') {
        consume();
        return { label: t.value, kind: t.type, left: null, right: null };
      }
      throw new Error(`Unexpected token '${t.value}'`);
    }

    function parseTerm() {
      let node = parseFactor();
      while (peek() && (peek().value === '*' || peek().value === '/')) {
        const op = consume().value;
        node = { label: op, kind: 'OP', left: node, right: parseFactor() };
      }
      return node;
    }

    function parseExpr() {
      let node = parseTerm();
      while (peek() && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        node = { label: op, kind: 'OP', left: node, right: parseTerm() };
      }
      return node;
    }

    if (tokens.length >= 2 && tokens[0].type === 'IDENT' && tokens[1].type === 'ASSIGN') {
      const lhs = consume();
      consume(); // '='
      return { label: '=', kind: 'ASSIGN', left: { label: lhs.value, kind: 'IDENT', left: null, right: null }, right: parseExpr() };
    }
    return parseExpr();
  }

  function generateTAC(ast) {
    let tempCount = 1;
    const lines = [];
    function emit(node) {
      if (!node.left && !node.right) return node.label;
      if (node.label === '=') {
        const rhs = emit(node.right);
        lines.push(`${node.left.label} = ${rhs}`);
        return node.left.label;
      }
      const l = emit(node.left);
      const r = emit(node.right);
      const t = `t${tempCount++}`;
      lines.push(`${t} = ${l} ${node.label} ${r}`);
      return t;
    }
    emit(ast);
    return lines;
  }

  function renderAstSvg(root) {
    const nodes = [], edges = [];
    function layout(n, x, y, dx) {
      if (!n) return;
      nodes.push({ label: n.label, x, y, kind: n.kind });
      if (n.left) { edges.push([x, y, x - dx, y + 54]); layout(n.left, x - dx, y + 54, Math.max(26, dx * 0.56)); }
      if (n.right) { edges.push([x, y, x + dx, y + 54]); layout(n.right, x + dx, y + 54, Math.max(26, dx * 0.56)); }
    }
    layout(root, 240, 30, 95);
    return `
      <svg viewBox="0 0 480 260" style="width:100%;height:auto;">
        ${edges.map(([x1, y1, x2, y2]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="rgba(148,163,184,0.5)" stroke-width="2"/>`).join('')}
        ${nodes.map(n => `
          <circle cx="${n.x}" cy="${n.y}" r="18" fill="${n.kind === 'OP' || n.kind === 'ASSIGN' ? '#3b82f6' : '#0f172a'}" stroke="#38bdf8" stroke-width="2" />
          <text x="${n.x}" y="${n.y + 4}" text-anchor="middle" fill="#fff" font-size="11" font-weight="700" font-family="JetBrains Mono">${escapeHtml(n.label)}</text>
        `).join('')}
      </svg>
    `;
  }

  function compile() {
    const src = document.getElementById('comp-expr').value;
    try {
      const tokens = tokenize(src);
      document.getElementById('comp-tokens').innerHTML = tokens.map(t =>
        `<span class="badge badge-cyan">${t.type}: <strong>${escapeHtml(t.value)}</strong></span>`
      ).join('');

      const idents = [...new Set(tokens.filter(t => t.type === 'IDENT').map(t => t.value))];
      document.getElementById('comp-sym').innerHTML = `
        <table class="data-table">
          <thead><tr><th>Identifier</th><th>Type</th><th>Scope</th></tr></thead>
          <tbody>${idents.map((id, i) => `<tr><td><code>${escapeHtml(id)}</code></td><td>float/int</td><td>${i === 0 && src.includes('=') ? 'L-Value' : 'R-Value'}</td></tr>`).join('')}</tbody>
        </table>
      `;

      const ast = parse(tokens);
      document.getElementById('comp-ast').innerHTML = renderAstSvg(ast);
      document.getElementById('comp-tac').textContent = generateTAC(ast).join('\n');
      storage.recordSimulation('Compiler AST & TAC');
    } catch (err) {
      document.getElementById('comp-tac').textContent = `Syntax/Lex Error: ${err.message}`;
    }
  }

  document.getElementById('comp-run').onclick = compile;
  compile();
}
