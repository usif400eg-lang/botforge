/**
 * BotForge Main Application Orchestrator
 */
const App = {
  async init() {
    console.log('🚀 [BotForge] Initializing developer platform...');

    this.initTheme();
    this.seedSampleProjectsIfEmpty();

    // Initialize core subsystems
    AppRouter.init();
    SearchEngine.init();
    if (window.AIAssistant) {
      // Pre-seed API key if not yet set in LocalStorage
      if (!AIAssistant.getApiKey()) {
        AIAssistant.setApiKey('sk-ayTPE0QIbkYUh68eg8UyEGXS8NbRhwpopjnoZTqhFqkgqMGU');
      }
      AIAssistant.init();
    }
    await TemplateManager.init();
    await ProjectWizard.init();

    // Initialize interactive tool modules
    if (window.EmbedBuilderTool) EmbedBuilderTool.init();
    if (window.ComponentBuilderTool) ComponentBuilderTool.init();
    if (window.CommandsView) CommandsView.init();
    if (window.PermissionsTool) PermissionsTool.init();
    if (window.ModerationTool) ModerationTool.init();
    if (window.TicketTool) TicketTool.init();
    if (window.LoggingTool) LoggingTool.init();
    if (window.DatabaseTool) DatabaseTool.init();

    this.setupGlobalUI();
    this.renderDashboard();
    this.startHeroTerminalSimulation();

    console.log('✅ [BotForge] Platform ready.');
  },

  initTheme() {
    const saved = StorageManager.getTheme();
    document.documentElement.setAttribute('data-theme', saved);
    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
      themeBtn.textContent = saved === 'light' ? '🌙' : '☀️';
      themeBtn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'dark';
        const next = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        StorageManager.setTheme(next);
        themeBtn.textContent = next === 'light' ? '🌙' : '☀️';
      });
    }
  },

  setupGlobalUI() {
    // Mobile Drawer Toggle
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const navMenu = document.getElementById('nav-menu');
    if (mobileBtn && navMenu) {
      mobileBtn.addEventListener('click', () => {
        navMenu.classList.toggle('open');
      });
    }

    // Sub-Tabs Handler across any view
    document.querySelectorAll('.sub-tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const parent = btn.closest('.sub-tabs-bar');
        if (!parent) return;

        parent.querySelectorAll('.sub-tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const targetId = btn.dataset.tabTarget;
        const groupContainer = parent.parentElement;
        if (groupContainer) {
          groupContainer.querySelectorAll('.sub-tab-content').forEach(pane => {
            pane.style.display = pane.id === targetId ? 'block' : 'none';
          });
        }
      });
    });

    // Import Modal triggers
    const importBtn = document.getElementById('btn-dashboard-import');
    const importModal = document.getElementById('import-config-modal');
    const closeImportBtn = document.getElementById('btn-close-import-modal');
    const submitImportBtn = document.getElementById('btn-submit-import');

    if (importBtn && importModal) {
      importBtn.onclick = () => importModal.classList.add('active');
    }
    if (closeImportBtn && importModal) {
      closeImportBtn.onclick = () => importModal.classList.remove('active');
    }
    if (submitImportBtn) {
      submitImportBtn.onclick = () => this.handleConfigImport();
    }
  },

  seedSampleProjectsIfEmpty() {
    const existing = StorageManager.getAllProjects();
    if (existing.length === 0) {
      StorageManager.saveProject({
        id: 'proj_default_sentinel',
        name: 'Aegis Moderation Bot',
        platform: 'discord',
        language: 'javascript',
        framework: 'discordjs',
        database: 'sqlite',
        features: ['mod_ban', 'mod_kick', 'mod_warn', 'mgmt_logging', 'util_ping'],
        createdAt: new Date().toISOString()
      });
    }
  },

  renderDashboard() {
    const projects = StorageManager.getAllProjects();
    const templatesCount = TemplateManager.templates.length || 8;

    // Stat counters
    const pCountEl = document.getElementById('stat-projects-count');
    const tCountEl = document.getElementById('stat-templates-count');
    if (pCountEl) pCountEl.textContent = String(projects.length).padStart(2, '0');
    if (tCountEl) tCountEl.textContent = String(templatesCount).padStart(2, '0');

    // Recent projects list
    const projListEl = document.getElementById('dashboard-recent-projects');
    if (!projListEl) return;

    if (projects.length === 0) {
      projListEl.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📁</div>
          <p>No saved projects yet. Launch the Project Builder to create your first bot!</p>
        </div>
      `;
      return;
    }

    projListEl.innerHTML = projects.map(p => `
      <div class="card" style="margin-bottom: 0.85rem; display: flex; align-items: center; justify-content: space-between; padding: 1.1rem 1.35rem;">
        <div>
          <div style="display: flex; align-items: center; gap: 0.6rem; margin-bottom: 0.25rem;">
            <span class="badge ${p.platform === 'discord' ? 'badge-discord' : 'badge-telegram'}">
              ${p.platform === 'discord' ? 'Discord' : 'Telegram'}
            </span>
            <span style="font-weight: 700; font-size: 1.05rem; color: var(--text-primary);">${p.name}</span>
          </div>
          <div style="font-size: 0.8rem; color: var(--text-muted);">
            Framework: <b>${p.framework}</b> • Features: <b>${(p.features || []).length}</b> • Saved ${new Date(p.updatedAt || p.createdAt).toLocaleDateString()}
          </div>
        </div>
        <div style="display: flex; gap: 0.5rem;">
          <button class="btn btn-secondary btn-sm btn-open-project" data-id="${p.id}">
            Edit
          </button>
          <button class="btn btn-ghost btn-sm btn-del-project" data-id="${p.id}" style="color: #f43f5e;">
            ✕
          </button>
        </div>
      </div>
    `).join('');

    projListEl.querySelectorAll('.btn-open-project').forEach(btn => {
      btn.onclick = () => {
        const p = StorageManager.getProjectById(btn.dataset.id);
        if (p) {
          ProjectWizard.loadTemplateIntoWizard(p);
          AppRouter.navigate('builder');
        }
      };
    });

    projListEl.querySelectorAll('.btn-del-project').forEach(btn => {
      btn.onclick = () => {
        StorageManager.deleteProject(btn.dataset.id);
        this.renderDashboard();
        this.showToast('Project deleted from storage.', 'info');
      };
    });
  },

  handleConfigImport() {
    const textarea = document.getElementById('import-json-textarea');
    if (!textarea || !textarea.value.trim()) {
      this.showToast('Please paste a valid JSON configuration.', 'error');
      return;
    }

    try {
      const parsed = JSON.parse(textarea.value.trim());
      if (!parsed.platform || !parsed.name) {
        throw new Error('Config missing required "platform" or "name" fields.');
      }

      parsed.id = 'proj_' + Date.now();
      StorageManager.saveProject(parsed);
      ProjectWizard.loadTemplateIntoWizard(parsed);

      document.getElementById('import-config-modal')?.classList.remove('active');
      this.renderDashboard();
      this.showToast(`Imported configuration for "${parsed.name}"!`, 'success');
      AppRouter.navigate('builder');
    } catch (err) {
      this.showToast('Invalid JSON config: ' + err.message, 'error');
    }
  },

  startHeroTerminalSimulation() {
    const lines = [
      { prompt: '>', cmd: 'botforge init my-awesome-bot --platform discord', cls: 'term-cmd' },
      { prompt: '✓', cmd: 'Selected template: Discord Moderation & Ticket Suite', cls: 'term-success' },
      { prompt: '⚡', cmd: 'Configuring discord.js v14 + SQLite relational store...', cls: 'term-accent' },
      { prompt: '🛡️', cmd: 'Injecting Slash Commands (/ban, /kick, /ticket-panel, /ping)...', cls: 'term-cyan' },
      { prompt: '📦', cmd: 'Generating package.json, handlers, and .env.example', cls: 'term-muted' },
      { prompt: '✨', cmd: 'Build completed successfully in 12ms. Ready to ship!', cls: 'term-success' }
    ];

    const termBody = document.getElementById('hero-terminal-body');
    if (!termBody) return;

    let step = 0;
    termBody.innerHTML = '';

    const addNextLine = () => {
      if (step < lines.length) {
        const line = lines[step];
        const lineEl = document.createElement('div');
        lineEl.className = 'terminal-line animate-fade';
        lineEl.innerHTML = `
          <span class="term-prompt">${line.prompt}</span>
          <span class="${line.cls}">${line.cmd}</span>
        `;
        termBody.appendChild(lineEl);
        step++;
        setTimeout(addNextLine, 800);
      } else {
        // Add flashing cursor
        const cursorLine = document.createElement('div');
        cursorLine.className = 'terminal-line';
        cursorLine.innerHTML = `<span class="term-prompt">&gt;</span> <span class="term-cursor"></span>`;
        termBody.appendChild(cursorLine);
      }
    };

    setTimeout(addNextLine, 300);
  },

  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = 'ℹ️';
    if (type === 'success') icon = '✅';
    if (type === 'error') icon = '❌';

    toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('toast-out');
      setTimeout(() => toast.remove(), 250);
    }, 3200);
  },

  onRouteChanged(route) {
    if (route === 'dashboard') {
      this.renderDashboard();
    }
  }
};

window.App = App;

// Bootstrap on DOM loaded
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
