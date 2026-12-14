import { Router } from './router.js';
import { storage } from './storage.js';
import { MODULES_CATALOG, SEARCHABLE_ITEMS } from './catalog.js';
import { escapeHtml, toast } from './utils/dom.js';
import { renderHome, renderConceptMap } from './home/dashboard.js';
import { renderDataStructures } from './data-structures/ds-module.js';
import { renderAlgorithms } from './algorithms/algo-module.js';
import { renderOperatingSystems } from './operating-systems/os-module.js';
import { renderDBMS } from './databases/dbms-module.js';
import { renderNetworks } from './networks/net-module.js';
import { renderOOP } from './oop/oop-module.js';
import { renderCompiler } from './compiler/compiler-module.js';
import { renderSoftwareEng } from './software-eng/se-module.js';
import { renderArchitecture } from './architecture/arch-module.js';
import { renderCybersecurity } from './cybersecurity/sec-module.js';
import { renderPlayground } from './playground/playground.js';
import { renderInterview } from './interview/interview.js';
import { renderAnalytics } from './analytics/analytics.js';

const ROUTE_TITLES = {
  '/home': 'Landing & Overview',
  '/concept-map': 'Concept Map',
  '/analytics': 'Learning Analytics',
  '/data-structures': 'Data Structures',
  '/algorithms': 'Algorithms Lab',
  '/operating-systems': 'Operating Systems',
  '/dbms': 'DBMS & SQL',
  '/networks': 'Computer Networks',
  '/oop': 'Object-Oriented Programming',
  '/compiler': 'Compiler Design',
  '/software-eng': 'Software Engineering',
  '/architecture': 'Computer Architecture',
  '/cybersecurity': 'Cybersecurity',
  '/playground': 'Code Playground',
  '/interview': 'Interview Prep Center'
};

const routes = {
  '/home': renderHome,
  '/concept-map': renderConceptMap,
  '/analytics': renderAnalytics,
  '/data-structures': renderDataStructures,
  '/algorithms': renderAlgorithms,
  '/operating-systems': renderOperatingSystems,
  '/dbms': renderDBMS,
  '/networks': renderNetworks,
  '/oop': renderOOP,
  '/compiler': renderCompiler,
  '/software-eng': renderSoftwareEng,
  '/architecture': renderArchitecture,
  '/cybersecurity': renderCybersecurity,
  '/playground': renderPlayground,
  '/interview': renderInterview
};

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const icon = document.getElementById('theme-icon');
  if (icon) icon.textContent = theme === 'dark' ? '🌙' : '☀️';
}

function updateMasteryUI() {
  const pct = Math.min(100, Math.round((storage.state.completedModules.length / MODULES_CATALOG.length) * 100));
  const pctEl = document.getElementById('sidebar-mastery-pct');
  const barEl = document.getElementById('sidebar-mastery-bar');
  const streakEl = document.getElementById('topbar-streak');
  if (pctEl) pctEl.textContent = `${pct}%`;
  if (barEl) barEl.style.width = `${pct}%`;
  if (streakEl) streakEl.textContent = `${storage.state.streakDays}d`;
}

function updateBookmarkIcon(routeKey) {
  const btn = document.getElementById('bookmark-current-btn');
  if (!btn) return;
  btn.classList.toggle('active', storage.isBookmarked(routeKey));
}

function initApp() {
  applyTheme(storage.getTheme());
  updateMasteryUI();

  const router = new Router(routes, (routeKey) => {
    const title = ROUTE_TITLES[routeKey] || 'CSVERSE';
    const crumb = document.getElementById('crumb-current');
    if (crumb) crumb.textContent = title;

    document.querySelectorAll('.nav-item').forEach(link => {
      link.classList.toggle('active', link.dataset.route === routeKey);
    });

    if (routeKey !== '/home') {
      const mod = MODULES_CATALOG.find(m => m.route === routeKey);
      storage.recordConcept(routeKey, title, routeKey);
      if (mod) storage.markModuleCompleted(mod.id);
    }

    updateMasteryUI();
    updateBookmarkIcon(routeKey);

    // Close mobile sidebar on navigate
    document.getElementById('sidebar')?.classList.remove('open');
  });

  // Theme Toggle
  document.getElementById('theme-toggle-btn')?.addEventListener('click', () => {
    const next = storage.getTheme() === 'dark' ? 'light' : 'dark';
    storage.setTheme(next);
    applyTheme(next);
  });

  // Mobile Sidebar
  document.getElementById('sidebar-toggle-btn')?.addEventListener('click', () => {
    document.getElementById('sidebar')?.classList.add('open');
  });
  document.getElementById('sidebar-close-btn')?.addEventListener('click', () => {
    document.getElementById('sidebar')?.classList.remove('open');
  });

  // Bookmark & Share
  document.getElementById('bookmark-current-btn')?.addEventListener('click', () => {
    const routeKey = `/${(location.hash.replace(/^#/, '') || '/home').split('/').filter(Boolean)[0] || 'home'}`;
    const title = ROUTE_TITLES[routeKey] || 'CSVERSE';
    const added = storage.toggleBookmark(routeKey, title);
    updateBookmarkIcon(routeKey);
    toast(added ? `Bookmarked "${title}"` : `Removed bookmark for "${title}"`, 'success');
  });

  document.getElementById('share-route-btn')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      toast('Shareable concept link copied to clipboard!', 'success');
    } catch {
      toast('Copy the URL from your browser address bar to share.', 'info');
    }
  });

  // Global Search Modal
  const searchModal = document.getElementById('search-modal');
  const searchInput = document.getElementById('global-search-input');
  const catFilter = document.getElementById('search-category-filter');
  const diffFilter = document.getElementById('search-difficulty-filter');
  const resultsList = document.getElementById('search-results-list');

  function renderSearchResults() {
    const q = (searchInput.value || '').trim().toLowerCase();
    const cat = catFilter.value;
    const diff = diffFilter.value;

    const matches = SEARCHABLE_ITEMS.filter(item => {
      const catOk = cat === 'all' || item.category === cat;
      const diffOk = diff === 'all' || item.difficulty === diff;
      const qOk = !q || item.title.toLowerCase().includes(q) || item.keywords.toLowerCase().includes(q);
      return catOk && diffOk && qOk;
    }).slice(0, 20);

    if (!matches.length) {
      resultsList.innerHTML = `<div style="padding:20px;text-align:center;color:var(--text-muted);">No matching concepts found.</div>`;
      return;
    }

    resultsList.innerHTML = matches.map(m => `
      <div class="search-result-item" data-route="${escapeHtml(m.route)}" tabindex="0">
        <div>
          <div style="font-weight:600;font-size:0.9rem;">${escapeHtml(m.title)}</div>
          <div style="font-size:0.75rem;color:var(--text-muted);">${escapeHtml(m.categoryLabel)}</div>
        </div>
        <span class="badge badge-cyan">${escapeHtml(m.difficulty)}</span>
      </div>
    `).join('');

    resultsList.querySelectorAll('.search-result-item').forEach(el => {
      const go = () => {
        searchModal.classList.add('hidden');
        router.navigate(el.dataset.route);
      };
      el.addEventListener('click', go);
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    });
  }

  function openSearch() {
    searchModal.classList.remove('hidden');
    searchInput.value = '';
    renderSearchResults();
    setTimeout(() => searchInput.focus(), 30);
  }

  document.getElementById('open-search-btn')?.addEventListener('click', openSearch);
  document.getElementById('close-search-btn')?.addEventListener('click', () => searchModal.classList.add('hidden'));
  searchModal?.addEventListener('click', (e) => { if (e.target === searchModal) searchModal.classList.add('hidden'); });
  searchInput?.addEventListener('input', renderSearchResults);
  catFilter?.addEventListener('change', renderSearchResults);
  diffFilter?.addEventListener('change', renderSearchResults);

  // Generic Modal (Shortcuts & Onboarding)
  const genericModal = document.getElementById('generic-modal');
  const genericContent = document.getElementById('generic-modal-content');
  genericModal?.addEventListener('click', (e) => { if (e.target === genericModal) genericModal.classList.add('hidden'); });

  function showShortcutsModal() {
    genericContent.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <h3>⌨️ Keyboard Shortcuts</h3>
        <button id="close-gen-modal" class="btn btn-ghost btn-xs">Close</button>
      </div>
      <div style="display:grid;gap:10px;font-size:0.88rem;">
        <div style="display:flex;justify-content:space-between;"><span>Open Global Search</span><kbd>Ctrl + K</kbd></div>
        <div style="display:flex;justify-content:space-between;"><span>Go to Home Dashboard</span><kbd>Alt + H</kbd></div>
        <div style="display:flex;justify-content:space-between;"><span>Open Code Playground</span><kbd>Alt + P</kbd></div>
        <div style="display:flex;justify-content:space-between;"><span>Open Interview Center</span><kbd>Alt + I</kbd></div>
        <div style="display:flex;justify-content:space-between;"><span>Show Shortcuts</span><kbd>?</kbd></div>
        <div style="display:flex;justify-content:space-between;"><span>Close Modals</span><kbd>Esc</kbd></div>
      </div>
    `;
    genericModal.classList.remove('hidden');
    document.getElementById('close-gen-modal')?.addEventListener('click', () => genericModal.classList.add('hidden'));
  }

  function showOnboardingModal() {
    genericContent.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h3>✨ Welcome to CSVERSE</h3>
        <button id="close-gen-modal" class="btn btn-ghost btn-xs">Skip</button>
      </div>
      <p style="color:var(--text-secondary);font-size:0.9rem;margin-bottom:14px;">
        CSVERSE is an interactive Computer Science simulation universe built with pure HTML5, CSS3, and ES6+ JavaScript.
      </p>
      <ol style="padding-left:20px;display:grid;gap:8px;font-size:0.88rem;color:var(--text-primary);margin-bottom:18px;">
        <li><strong>Simulate Everything:</strong> Step through Data Structures, Sorting, CPU Scheduling, SQL, TCP Handshakes, Compilers, and CPU Pipelines.</li>
        <li><strong>Experiment Freely:</strong> Enter custom inputs, compare algorithms in Race Mode, and download simulation reports.</li>
        <li><strong>Practice &amp; Track:</strong> Use the Sandboxed JS Playground and Interview Prep Center—your progress persists locally.</li>
      </ol>
      <button id="start-tour-btn" class="btn btn-primary full-width">Start Exploring CSVERSE</button>
    `;
    genericModal.classList.remove('hidden');
    const done = () => {
      storage.setOnboardingSeen();
      genericModal.classList.add('hidden');
    };
    document.getElementById('close-gen-modal')?.addEventListener('click', done);
    document.getElementById('start-tour-btn')?.addEventListener('click', done);
  }

  document.getElementById('shortcuts-btn')?.addEventListener('click', showShortcutsModal);
  document.getElementById('onboarding-btn')?.addEventListener('click', showOnboardingModal);

  if (!storage.state.onboardingSeen) {
    setTimeout(showOnboardingModal, 450);
  }

  // Global Keyboard Shortcuts
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearch();
    } else if (e.key === 'Escape') {
      searchModal.classList.add('hidden');
      genericModal.classList.add('hidden');
    } else if (e.key === '?' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
      showShortcutsModal();
    } else if (e.altKey && e.key.toLowerCase() === 'h') {
      router.navigate('/home');
    } else if (e.altKey && e.key.toLowerCase() === 'p') {
      router.navigate('/playground');
    } else if (e.altKey && e.key.toLowerCase() === 'i') {
      router.navigate('/interview');
    }
  });

  // Track active learning seconds every 15s
  setInterval(() => {
    if (!document.hidden) {
      storage.addSeconds(15);
    }
  }, 15000);

  router.resolve();
}

document.addEventListener('DOMContentLoaded', initApp);
