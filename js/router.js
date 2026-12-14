export class Router {
  constructor(routes, onRouteChange) {
    this.routes = routes;
    this.onRouteChange = onRouteChange;
    this.currentCleanup = null;
    window.addEventListener('hashchange', () => this.resolve());
  }

  navigate(path) {
    const clean = path.startsWith('/') ? path : `/${path}`;
    if (location.hash === `#${clean}`) {
      this.resolve();
    } else {
      location.hash = `#${clean}`;
    }
  }

  resolve() {
    const raw = location.hash.replace(/^#/, '') || '/home';
    const [basePath, subPath] = raw.split('/').filter(Boolean);
    const routeKey = `/${basePath || 'home'}`;
    const handler = this.routes[routeKey] || this.routes['/home'];

    if (typeof this.currentCleanup === 'function') {
      try {
        this.currentCleanup();
      } catch {
        // Ignore cleanup errors
      }
      this.currentCleanup = null;
    }

    const viewport = document.getElementById('main-viewport');
    viewport.innerHTML = '';
    viewport.classList.remove('fade-in');
    void viewport.offsetWidth;
    viewport.classList.add('fade-in');

    const cleanup = handler(viewport, { routeKey, subPath, fullRoute: raw });
    if (typeof cleanup === 'function') {
      this.currentCleanup = cleanup;
    }

    this.onRouteChange(routeKey, subPath);
  }
}
