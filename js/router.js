/**
 * BotForge Hash Router
 * Handles seamless client-side page switching without page reloads.
 */
const AppRouter = {
  routes: {
    'dashboard': 'view-dashboard',
    'builder': 'view-builder',
    'ai': 'view-ai',
    'commands': 'view-commands',
    'components': 'view-components',
    'systems': 'view-systems',
    'templates': 'view-templates',
    'tools': 'view-tools',
    'docs': 'view-docs'
  },

  defaultRoute: 'dashboard',

  init() {
    window.addEventListener('hashchange', () => this.handleRoute());
    this.handleRoute();
  },

  handleRoute() {
    let hash = window.location.hash.replace(/^#\/?/, '').trim();
    if (!hash || !this.routes[hash]) {
      hash = this.defaultRoute;
    }

    // Hide all view sections
    document.querySelectorAll('.view-section').forEach(section => {
      section.classList.remove('active');
    });

    // Show target section
    const targetId = this.routes[hash];
    const targetSection = document.getElementById(targetId);
    if (targetSection) {
      targetSection.classList.add('active');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Update active nav link
    document.querySelectorAll('.nav-link').forEach(link => {
      const linkHash = link.getAttribute('href') ? link.getAttribute('href').replace(/^#\/?/, '').trim() : '';
      if (linkHash === hash) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    // Close mobile menu if open
    const navMenu = document.getElementById('nav-menu');
    if (navMenu) {
      navMenu.classList.remove('open');
    }

    // Trigger route-specific hooks
    if (window.App && window.App.onRouteChanged) {
      window.App.onRouteChanged(hash);
    }
  },

  navigate(route) {
    window.location.hash = '#' + route;
  }
};

window.AppRouter = AppRouter;
