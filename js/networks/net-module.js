import { storage } from '../storage.js';
import { toast } from '../utils/dom.js';

export function renderNetworks(container) {
  let tab = 'osi';

  container.innerHTML = `
    <div class="module-header">
      <div class="module-title-wrap">
        <h1>🌐 Computer Networks Lab</h1>
        <p>Visualize OSI/TCP-IP encapsulation, TCP 3-way handshake, DNS &amp; HTTP lifecycles, IP subnetting, and packet routing.</p>
      </div>
    </div>

    <div class="tab-bar" id="net-tabs">
      <button class="tab-btn active" data-tab="osi">OSI &amp; TCP/IP</button>
      <button class="tab-btn" data-tab="tcp">TCP Handshake &amp; UDP</button>
      <button class="tab-btn" data-tab="dns">DNS &amp; HTTP</button>
      <button class="tab-btn" data-tab="subnet">IP Subnet Calculator</button>
      <button class="tab-btn" data-tab="routing">Packet Routing</button>
    </div>

    <div id="net-body"></div>
  `;

  function renderOSI() {
    const layers = [
      { n: 7, osi: 'Application', tcpip: 'Application', pdu: 'Data', proto: 'HTTP, DNS, SMTP' },
      { n: 6, osi: 'Presentation', tcpip: 'Application', pdu: 'Data (Encrypted)', proto: 'TLS/SSL, JPEG' },
      { n: 5, osi: 'Session', tcpip: 'Application', pdu: 'Data (Session)', proto: 'RPC, NetBIOS' },
      { n: 4, osi: 'Transport', tcpip: 'Transport', pdu: 'Segment / Datagram', proto: 'TCP, UDP' },
      { n: 3, osi: 'Network', tcpip: 'Internet', pdu: 'Packet (IP Header)', proto: 'IPv4, IPv6, ICMP' },
      { n: 2, osi: 'Data Link', tcpip: 'Network Access', pdu: 'Frame (MAC)', proto: 'Ethernet, Wi-Fi' },
      { n: 1, osi: 'Physical', tcpip: 'Network Access', pdu: 'Bits (010110...)', proto: 'Fiber, Copper, RF' }
    ];
    let activeLayer = 0;
    const body = document.getElementById('net-body');
    const draw = () => {
      body.innerHTML = `
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
            <h3>OSI 7-Layer vs TCP/IP Encapsulation</h3>
            <button id="osi-step" class="btn btn-primary btn-sm">⬇ Encapsulate Next Layer</button>
          </div>
          <div style="display:grid;gap:8px;">
            ${layers.map((l, idx) => `
              <div class="ds-cell ${idx === activeLayer ? 'active' : ''}" style="height:auto;padding:10px 14px;flex-direction:row;justify-content:space-between;">
                <span><strong>L${l.n} ${l.osi}</strong> <span style="color:var(--text-muted);font-size:0.78rem;">(${l.tcpip})</span></span>
                <span style="font-size:0.8rem;color:var(--accent-cyan);">${l.pdu} • ${l.proto}</span>
              </div>
            `).join('')}
          </div>
        </div>
      `;
      document.getElementById('osi-step').onclick = () => {
        activeLayer = (activeLayer + 1) % layers.length;
        storage.recordSimulation('OSI Encapsulation');
        draw();
      };
    };
    draw();
  }

  function renderTCP() {
    let step = 0;
    const steps = [
      { label: '1. Client → Server: SYN (seq=100)', desc: 'Client initiates connection with Synchronize flag and initial sequence number.' },
      { label: '2. Server → Client: SYN-ACK (seq=300, ack=101)', desc: 'Server acknowledges client SYN (ack=101) and sends its own SYN.' },
      { label: '3. Client → Server: ACK (ack=301) — ESTABLISHED ✅', desc: 'Client acknowledges server SYN. Full-duplex TCP connection is open!' }
    ];
    const body = document.getElementById('net-body');
    const draw = () => {
      body.innerHTML = `
        <div class="two-col">
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
              <h3>TCP 3-Way Handshake</h3>
              <button id="tcp-next" class="btn btn-primary btn-sm">Next Step →</button>
            </div>
            <div style="display:grid;gap:10px;margin-bottom:12px;">
              ${steps.map((s, i) => `
                <div class="ds-cell ${i <= step ? 'found' : ''}" style="height:auto;padding:10px;align-items:flex-start;">
                  <strong>${s.label}</strong>
                </div>
              `).join('')}
            </div>
            <div class="explanation-box">${steps[step].desc}</div>
          </div>
          <div class="card">
            <h3 style="margin-bottom:10px;">TCP vs UDP</h3>
            <table class="data-table">
              <thead><tr><th>Feature</th><th>TCP</th><th>UDP</th></tr></thead>
              <tbody>
                <tr><td>Connection</td><td>Connection-oriented</td><td>Connectionless</td></tr>
                <tr><td>Reliability</td><td>Guaranteed (ACK + Retransmit)</td><td>Best-effort</td></tr>
                <tr><td>Ordering</td><td>Ordered stream</td><td>Unordered</td></tr>
                <tr><td>Use Cases</td><td>HTTP, SSH, Email</td><td>Video, Gaming, DNS</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      `;
      document.getElementById('tcp-next').onclick = () => {
        step = (step + 1) % steps.length;
        storage.recordSimulation('TCP Handshake');
        draw();
      };
    };
    draw();
  }

  function renderDNS() {
    let stage = 0;
    const dnsFlow = [
      '1. Client checks Local Browser/OS Cache for `csverse.dev` → Miss.',
      '2. Recursive Resolver queries Root Nameserver (`.`) → Refers to `.dev` TLD.',
      '3. Resolver queries `.dev` TLD Server → Refers to Authoritative NS.',
      '4. Authoritative NS returns IP `104.21.48.10` → Client sends HTTP GET /index.html → 200 OK!'
    ];
    const body = document.getElementById('net-body');
    const draw = () => {
      body.innerHTML = `
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
            <h3>DNS Resolution &amp; HTTP Request-Response Lifecycle</h3>
            <button id="dns-next" class="btn btn-primary btn-sm">Trace Next Hop →</button>
          </div>
          <div class="ds-row" style="margin-bottom:16px;">
            ${['Client', 'Resolver', 'Root NS', 'TLD NS', 'Auth NS', 'Web Server'].map((n, i) => `
              <div class="ds-cell ${i <= stage + 1 ? 'active' : ''}">${n}</div>
            `).join('')}
          </div>
          <div class="explanation-box">${dnsFlow[stage]}</div>
        </div>
      `;
      document.getElementById('dns-next').onclick = () => {
        stage = (stage + 1) % dnsFlow.length;
        storage.recordSimulation('DNS & HTTP Trace');
        draw();
      };
    };
    draw();
  }

  function renderSubnet() {
    const body = document.getElementById('net-body');
    body.innerHTML = `
      <div class="card">
        <h3 style="margin-bottom:10px;">IPv4 Subnetting &amp; CIDR Calculator</h3>
        <div class="control-row" style="max-width:480px;margin-bottom:14px;">
          <input type="text" id="sub-ip" value="192.168.10.45" placeholder="IPv4 Address" />
          <input type="number" id="sub-cidr" value="24" min="1" max="30" />
          <button id="sub-calc" class="btn btn-primary btn-sm">Calculate</button>
        </div>
        <div id="sub-out" class="metrics-row"></div>
      </div>
    `;

    const calc = () => {
      const ipStr = document.getElementById('sub-ip').value.trim();
      const parts = ipStr.split('.').map(Number);
      const cidr = Math.max(1, Math.min(30, Number(document.getElementById('sub-cidr').value) || 24));
      if (parts.length !== 4 || parts.some(p => Number.isNaN(p) || p < 0 || p > 255)) {
        return toast('Invalid IPv4 address', 'error');
      }
      const ipInt = ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
      const mask = (0xffffffff << (32 - cidr)) >>> 0;
      const net = (ipInt & mask) >>> 0;
      const bcast = (net | (~mask >>> 0)) >>> 0;
      const toIp = (n) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
      const hosts = Math.pow(2, 32 - cidr) - 2;

      document.getElementById('sub-out').innerHTML = `
        <div class="metric-box"><div class="m-label">Network Address</div><div class="m-val">${toIp(net)}</div></div>
        <div class="metric-box"><div class="m-label">Broadcast Address</div><div class="m-val">${toIp(bcast)}</div></div>
        <div class="metric-box"><div class="m-label">Subnet Mask</div><div class="m-val">${toIp(mask)}</div></div>
        <div class="metric-box"><div class="m-label">Usable Hosts</div><div class="m-val">${hosts.toLocaleString()}</div></div>
        <div class="metric-box"><div class="m-label">First Host</div><div class="m-val">${toIp(net + 1)}</div></div>
        <div class="metric-box"><div class="m-label">Last Host</div><div class="m-val">${toIp(bcast - 1)}</div></div>
      `;
      storage.recordSimulation('IP Subnet Calculator');
    };
    document.getElementById('sub-calc').onclick = calc;
    calc();
  }

  function renderRouting() {
    let hop = 0;
    const path = ['Host A (10.0.1.5)', 'Router R1', 'Router R2', 'Router R3', 'Server B (172.16.4.10)'];
    const body = document.getElementById('net-body');
    const draw = () => {
      body.innerHTML = `
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
            <h3>Packet Routing Simulation (TTL Decrement &amp; Next-Hop)</h3>
            <button id="rt-step" class="btn btn-primary btn-sm">Forward Packet →</button>
          </div>
          <div class="ds-row" style="margin-bottom:14px;">
            ${path.map((p, i) => `<div class="ds-cell ${i === hop ? 'active' : i < hop ? 'found' : ''}">${p}</div>`).join('')}
          </div>
          <div class="explanation-box">Current Hop: <strong>${path[hop]}</strong> • Remaining TTL: <code>${64 - hop}</code></div>
        </div>
      `;
      document.getElementById('rt-step').onclick = () => {
        hop = (hop + 1) % path.length;
        storage.recordSimulation('Packet Routing');
        draw();
      };
    };
    draw();
  }

  document.getElementById('net-tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;
    tab = btn.dataset.tab;
    document.querySelectorAll('#net-tabs .tab-btn').forEach(b => b.classList.toggle('active', b === btn));
    if (tab === 'osi') renderOSI();
    else if (tab === 'tcp') renderTCP();
    else if (tab === 'dns') renderDNS();
    else if (tab === 'subnet') renderSubnet();
    else renderRouting();
  });

  renderOSI();
}
