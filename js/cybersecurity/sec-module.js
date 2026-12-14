import { storage } from '../storage.js';
import { escapeHtml } from '../utils/dom.js';

export function renderCybersecurity(container) {
  container.innerHTML = `
    <div class="module-header">
      <div class="module-title-wrap">
        <h1>🔐 Cybersecurity Fundamentals</h1>
        <p>Safe, locally executed demonstrations of classical ciphers, SHA-256 hashing, password strength, symmetric vs asymmetric crypto, and digital signatures.</p>
      </div>
    </div>

    <div class="two-col" style="margin-bottom:16px;">
      <div class="card">
        <h3 style="margin-bottom:10px;">Caesar &amp; Substitution Cipher</h3>
        <div class="control-group" style="margin-bottom:8px;">
          <label>Plaintext</label>
          <input type="text" id="sec-plain" value="HELLO CSVERSE" />
        </div>
        <div class="control-row" style="margin-bottom:10px;">
          <div class="control-group"><label>Shift Key</label><input type="number" id="sec-shift" value="3" min="1" max="25" /></div>
          <button id="sec-enc" class="btn btn-primary btn-sm" style="align-self:flex-end;">Encrypt / Decrypt</button>
        </div>
        <div id="sec-cipher-out" class="explanation-box"></div>
      </div>

      <div class="card">
        <h3 style="margin-bottom:10px;">SHA-256 Cryptographic Hashing</h3>
        <div class="control-group" style="margin-bottom:10px;">
          <label>Input Message (Notice the Avalanche Effect!)</label>
          <input type="text" id="sec-hash-in" value="csverse-2026" />
        </div>
        <div id="sec-hash-out" class="console-output" style="min-height:80px;word-break:break-all;"></div>
      </div>
    </div>

    <div class="two-col">
      <div class="card">
        <h3 style="margin-bottom:10px;">Password Strength &amp; Entropy Checker</h3>
        <div class="control-group" style="margin-bottom:10px;">
          <label>Test Password (evaluated locally only)</label>
          <input type="text" id="sec-pw" value="Tr0ub4dor&3!" />
        </div>
        <div id="sec-pw-out" class="explanation-box"></div>
      </div>

      <div class="card">
        <h3 style="margin-bottom:10px;">Asymmetric Crypto &amp; Digital Signature</h3>
        <p style="font-size:0.84rem;color:var(--text-secondary);margin-bottom:10px;">
          <strong>Symmetric (AES):</strong> Same key encrypts &amp; decrypts (fast).<br/>
          <strong>Asymmetric (RSA/ECC):</strong> Public key encrypts/verifies; Private key decrypts/signs.
        </p>
        <button id="sec-sign-btn" class="btn btn-secondary btn-sm">✍️ Sign &amp; Verify Message</button>
        <div id="sec-sign-out" class="explanation-box" style="margin-top:10px;">Click to simulate signing with Private Key and verifying with Public Key.</div>
      </div>
    </div>
  `;

  const runCaesar = () => {
    const text = document.getElementById('sec-plain').value.toUpperCase();
    const shift = ((Number(document.getElementById('sec-shift').value) || 3) % 26 + 26) % 26;
    const enc = text.replace(/[A-Z]/g, ch => String.fromCharCode(((ch.charCodeAt(0) - 65 + shift) % 26) + 65));
    const dec = enc.replace(/[A-Z]/g, ch => String.fromCharCode(((ch.charCodeAt(0) - 65 - shift + 26) % 26) + 65));
    document.getElementById('sec-cipher-out').innerHTML = `<strong>Encrypted:</strong> <code>${escapeHtml(enc)}</code><br/><strong>Decrypted:</strong> <code>${escapeHtml(dec)}</code>`;
    storage.recordSimulation('Caesar Cipher');
  };

  const runHash = async () => {
    const msg = document.getElementById('sec-hash-in').value;
    if (window.crypto?.subtle) {
      const buf = new TextEncoder().encode(msg);
      const digest = await crypto.subtle.digest('SHA-256', buf);
      const hex = Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
      document.getElementById('sec-hash-out').textContent = `SHA-256 (256-bit):\n${hex}`;
    } else {
      document.getElementById('sec-hash-out').textContent = 'WebCrypto unavailable in this context.';
    }
  };

  const checkPw = () => {
    const pw = document.getElementById('sec-pw').value;
    let pool = 0;
    if (/[a-z]/.test(pw)) pool += 26;
    if (/[A-Z]/.test(pw)) pool += 26;
    if (/[0-9]/.test(pw)) pool += 10;
    if (/[^a-zA-Z0-9]/.test(pw)) pool += 32;
    const entropy = Math.round(pw.length * Math.log2(Math.max(1, pool)));
    const rating = entropy < 35 ? 'Weak ❌' : entropy < 60 ? 'Moderate ⚠️' : 'Strong ✅';
    document.getElementById('sec-pw-out').innerHTML = `Strength: <strong>${rating}</strong> • Estimated Entropy: <code>${entropy} bits</code>`;
  };

  document.getElementById('sec-enc').onclick = runCaesar;
  document.getElementById('sec-hash-in').oninput = runHash;
  document.getElementById('sec-pw').oninput = checkPw;
  document.getElementById('sec-sign-btn').onclick = () => {
    const sig = Math.random().toString(16).slice(2, 14).toUpperCase();
    document.getElementById('sec-sign-out').innerHTML = `Signed hash with <code>Private_Key_A</code> → Signature <code>0x${sig}</code> → Verified with <code>Public_Key_A</code> ✅ (Integrity &amp; Non-repudiation confirmed).`;
    storage.recordSimulation('Digital Signature');
  };

  runCaesar();
  runHash();
  checkPw();
}
