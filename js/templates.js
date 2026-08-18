/**
 * BotForge Template Library View Controller
 */
const TemplateManager = {
  templates: [],
  activeFilter: 'all',

  async init() {
    try {
      const res = await fetch('data/templates.json');
      this.templates = await res.json();
    } catch (e) {
      console.warn('Using fallback templates data');
      this.templates = [];
    }

    this.bindEvents();
    this.render();
  },

  bindEvents() {
    document.querySelectorAll('.template-filter-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.template-filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.activeFilter = btn.dataset.filter;
        this.render();
      });
    });
  },

  render() {
    const container = document.getElementById('templates-grid');
    if (!container) return;

    const filtered = this.templates.filter(t => {
      if (this.activeFilter === 'all') return true;
      return t.platform === this.activeFilter;
    });

    if (filtered.length === 0) {
      container.innerHTML = `<div class="empty-state">No templates found for this filter.</div>`;
      return;
    }

    container.innerHTML = filtered.map(t => `
      <div class="card" style="display: flex; flex-direction: column; justify-content: space-between;">
        <div>
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.85rem;">
            <span class="badge ${t.platform === 'discord' ? 'badge-discord' : 'badge-telegram'}">
              ${t.platform === 'discord' ? 'Discord' : 'Telegram'}
            </span>
            <span class="badge badge-purple">${t.badge || t.framework}</span>
          </div>

          <h3 style="font-size: 1.2rem; margin-bottom: 0.4rem;">${t.name}</h3>
          <p style="font-size: 0.86rem; color: var(--text-secondary); line-height: 1.45; margin-bottom: 1rem;">
            ${t.description}
          </p>

          <div style="display: flex; flex-wrap: wrap; gap: 0.35rem; margin-bottom: 1.25rem;">
            <span class="badge" style="font-size: 0.7rem; font-family: var(--font-mono);">${t.language}</span>
            <span class="badge" style="font-size: 0.7rem; font-family: var(--font-mono);">${t.database || 'sqlite'}</span>
            ${(t.features || []).slice(0, 3).map(f => `<span class="badge" style="font-size: 0.7rem;">${f.replace(/^[a-z]+_/, '')}</span>`).join('')}
            ${(t.features || []).length > 3 ? `<span class="badge" style="font-size: 0.7rem;">+${t.features.length - 3}</span>` : ''}
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; border-top: 1px solid var(--border-subtle); padding-top: 1rem;">
          <button class="btn btn-secondary btn-sm btn-use-template" data-id="${t.id}">
            Load in Builder
          </button>
          <button class="btn btn-primary btn-sm btn-quick-export" data-id="${t.id}">
            ⚡ Quick Export
          </button>
        </div>
      </div>
    `).join('');

    // Bind template card actions
    container.querySelectorAll('.btn-use-template').forEach(btn => {
      btn.addEventListener('click', () => {
        this.selectTemplate(btn.dataset.id);
      });
    });

    container.querySelectorAll('.btn-quick-export').forEach(btn => {
      btn.addEventListener('click', () => {
        const t = this.templates.find(item => item.id === btn.dataset.id);
        if (t && window.CodeGenerator && window.ExportManager) {
          const files = CodeGenerator.generateProject(t);
          ExportManager.exportProjectZip(t.name, files);
        }
      });
    });
  },

  selectTemplate(templateId) {
    const t = this.templates.find(item => item.id === templateId);
    if (!t) return;

    if (window.ProjectWizard) {
      ProjectWizard.loadTemplateIntoWizard(t);
      AppRouter.navigate('builder');
      if (window.App) window.App.showToast(`Loaded template "${t.name}" into Project Builder`, 'success');
    }
  }
};

window.TemplateManager = TemplateManager;
