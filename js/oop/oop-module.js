import { storage } from '../storage.js';
import { escapeHtml } from '../utils/dom.js';

export function renderOOP(container) {
  let activeConcept = 'inheritance';
  let balance = 1000;

  const CONCEPTS = {
    classes: {
      title: 'Classes, Objects & Constructors',
      desc: 'A Class is a blueprint; Objects are runtime instances initialized by a Constructor.',
      code: `class Vehicle {\n  constructor(brand, speed) {\n    this.brand = brand;\n    this.speed = speed;\n  }\n  describe() { return \`\${this.brand} @ \${this.speed} km/h\`; }\n}\nconst car = new Vehicle("Tesla", 250);`
    },
    inheritance: {
      title: 'Inheritance & Method Overriding',
      desc: 'Subclasses inherit properties/methods from a Parent class and can override behaviors.',
      code: `class Animal {\n  speak() { return "Generic sound"; }\n}\nclass Dog extends Animal {\n  speak() { return "Woof! (Overridden)"; }\n}`
    },
    polymorphism: {
      title: 'Polymorphism (Dynamic Dispatch)',
      desc: 'One interface (`speak()`), multiple concrete implementations resolved at runtime.',
      code: `const animals = [new Dog(), new Cat(), new RobotDog()];\nanimals.forEach(a => console.log(a.speak()));`
    },
    encapsulation: {
      title: 'Encapsulation (Private State)',
      desc: 'Hide internal fields (`#balance`) and expose controlled getter/setter methods.',
      code: `class BankAccount {\n  #balance = 1000;\n  deposit(amt) { if (amt > 0) this.#balance += amt; }\n  getBalance() { return this.#balance; }\n}`
    },
    abstraction: {
      title: 'Abstraction & Interfaces',
      desc: 'Expose essential operations (`pay()`) while hiding implementation details.',
      code: `// Interface Contract: PaymentProcessor { pay(amount) }\nclass CardProcessor { pay(a) { return \`Paid \$\${a} via Card\`; } }\nclass UPIProcessor  { pay(a) { return \`Paid \$\${a} via UPI\`; } }`
    }
  };

  container.innerHTML = `
    <div class="module-header">
      <div class="module-title-wrap">
        <h1>🧬 Object-Oriented Programming (OOP)</h1>
        <p>Explore classes, inheritance, polymorphism, encapsulation, abstraction, and object relationship diagrams.</p>
      </div>
    </div>

    <div class="tab-bar" id="oop-tabs">
      ${Object.entries(CONCEPTS).map(([k, v]) => `<button class="tab-btn ${k === activeConcept ? 'active' : ''}" data-c="${k}">${v.title.split('&')[0].trim()}</button>`).join('')}
    </div>

    <div class="two-col">
      <div class="card">
        <h3 id="oop-title"></h3>
        <p id="oop-desc" style="color:var(--text-secondary);font-size:0.88rem;margin:6px 0 12px;"></p>
        <pre id="oop-code" class="console-output" style="color:#93c5fd;"></pre>
        <div id="oop-interactive" style="margin-top:14px;"></div>
      </div>

      <div class="card">
        <h3 style="margin-bottom:10px;">Object Relationship Diagram</h3>
        <div class="viz-stage" style="min-height:300px;">
          <svg viewBox="0 0 460 280" style="width:100%;height:auto;">
            <rect x="145" y="18" width="170" height="64" rx="10" fill="#0f172a" stroke="#38bdf8" stroke-width="2" />
            <text x="230" y="44" text-anchor="middle" fill="#38bdf8" font-weight="700" font-size="13">«base» Animal</text>
            <text x="230" y="64" text-anchor="middle" fill="#94a3b8" font-size="11">+ speak(): String</text>

            <line x1="120" y1="145" x2="205" y2="82" stroke="#94a3b8" stroke-width="2" />
            <line x1="340" y1="145" x2="255" y2="82" stroke="#94a3b8" stroke-width="2" />

            <rect x="35" y="145" width="165" height="68" rx="10" fill="#0f172a" stroke="#10b981" stroke-width="2" />
            <text x="117" y="172" text-anchor="middle" fill="#10b981" font-weight="700" font-size="13">Dog extends Animal</text>
            <text x="117" y="194" text-anchor="middle" fill="#e2e8f0" font-size="11">+ speak() → "Woof!"</text>

            <rect x="260" y="145" width="165" height="68" rx="10" fill="#0f172a" stroke="#8b5cf6" stroke-width="2" />
            <text x="342" y="172" text-anchor="middle" fill="#a78bfa" font-weight="700" font-size="13">Cat extends Animal</text>
            <text x="342" y="194" text-anchor="middle" fill="#e2e8f0" font-size="11">+ speak() → "Meow!"</text>
          </svg>
        </div>
      </div>
    </div>
  `;

  function renderActive() {
    const c = CONCEPTS[activeConcept];
    document.getElementById('oop-title').textContent = c.title;
    document.getElementById('oop-desc').textContent = c.desc;
    document.getElementById('oop-code').textContent = c.code;
    const inter = document.getElementById('oop-interactive');

    if (activeConcept === 'encapsulation') {
      inter.innerHTML = `
        <div class="control-row">
          <input type="number" id="oop-amt" value="250" />
          <button id="oop-dep" class="btn btn-primary btn-sm">deposit()</button>
          <button id="oop-wdr" class="btn btn-danger btn-sm">withdraw()</button>
        </div>
        <div id="oop-bal-out" class="explanation-box" style="margin-top:10px;">#balance = \$${balance} (accessible only via getter)</div>
      `;
      document.getElementById('oop-dep').onclick = () => {
        const a = Number(document.getElementById('oop-amt').value) || 0;
        if (a > 0) balance += a;
        document.getElementById('oop-bal-out').textContent = `#balance = \$${balance}`;
        storage.recordSimulation('OOP Encapsulation');
      };
      document.getElementById('oop-wdr').onclick = () => {
        const a = Number(document.getElementById('oop-amt').value) || 0;
        if (a > 0 && a <= balance) balance -= a;
        document.getElementById('oop-bal-out').textContent = a > balance ? 'Rejected: Insufficient funds!' : `#balance = \$${balance}`;
      };
    } else {
      inter.innerHTML = `
        <div class="control-row">
          <select id="oop-inst">
            <option value="Animal">new Animal()</option>
            <option value="Dog" selected>new Dog()</option>
            <option value="Cat">new Cat()</option>
          </select>
          <button id="oop-call" class="btn btn-primary btn-sm">Invoke .speak()</button>
        </div>
        <div id="oop-call-out" class="explanation-box" style="margin-top:10px;">Click Invoke to test runtime method dispatch.</div>
      `;
      document.getElementById('oop-call').onclick = () => {
        const t = document.getElementById('oop-inst').value;
        const map = { Animal: 'Generic sound', Dog: 'Woof! (Dog::speak)', Cat: 'Meow! (Cat::speak)' };
        document.getElementById('oop-call-out').textContent = `Runtime Dispatch [${escapeHtml(t)}.speak()] → "${map[t]}"`;
        storage.recordSimulation('OOP Polymorphism');
      };
    }
  }

  document.getElementById('oop-tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;
    activeConcept = btn.dataset.c;
    document.querySelectorAll('#oop-tabs .tab-btn').forEach(b => b.classList.toggle('active', b === btn));
    renderActive();
  });

  renderActive();
}
