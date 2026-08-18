/**
 * BotForge Multi-Step Project Builder (8-Step Wizard)
 */
const ProjectWizard = {
  currentStep: 1,
  totalSteps: 8,

  state: {
    id: 'proj_' + Date.now(),
    name: 'Aegis Sentinel',
    platform: 'discord',
    language: 'javascript',
    framework: 'discordjs',
    database: 'sqlite',
    prefix: '!',
    features: ['mod_ban', 'mod_kick', 'mod_warn', 'mgmt_logging', 'util_ping', 'supp_tickets'],
    generatedFiles: {}
  },

  featuresCatalog: [],

  async init() {
    try {
      const res = await fetch('data/features.json');
      this.featuresCatalog = await res.json();
    } catch (e) {
      this.featuresCatalog = [];
    }

    this.bindEvents();
    this.renderStep(1);
    this.renderFeaturesStep();
  },

  bindEvents() {
    // Step navigation buttons
    const nextBtn = document.getElementById('btn-wizard-next');
    const prevBtn = document.getElementById('btn-wizard-prev');

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (this.currentStep < this.totalSteps) {
          this.goToStep(this.currentStep + 1);
        }
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (this.currentStep > 1) {
          this.goToStep(this.currentStep - 1);
        }
      });
    }

    // Direct step item clicks in sidebar
    document.querySelectorAll('.wizard-step-item').forEach(el => {
      el.addEventListener('click', () => {
        const stepNum = parseInt(el.dataset.step, 10);
        this.goToStep(stepNum);
      });
    });

    // Step 1: Platform Selection
    document.querySelectorAll('.platform-select-card').forEach(card => {
      card.addEventListener('click', () => {
        document.querySelectorAll('.platform-select-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        this.state.platform = card.dataset.platform;
        this.onPlatformChange();
      });
    });

    // Step 2: Language Selection
    document.querySelectorAll('.lang-select-card').forEach(card => {
      card.addEventListener('click', () => {
        document.querySelectorAll('.lang-select-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        this.state.language = card.dataset.language;
        this.onLanguageChange();
      });
    });

    // Step 3: Framework Selection
    document.querySelectorAll('.fw-select-card').forEach(card => {
      card.addEventListener('click', () => {
        document.querySelectorAll('.fw-select-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        this.state.framework = card.dataset.framework;
      });
    });

    // Step 4: Name input
    const nameInput = document.getElementById('wizard-proj-name');
    if (nameInput) {
      nameInput.addEventListener('input', (e) => {
        this.state.name = e.target.value || 'BotForge Bot';
      });
    }

    // Step 6: Database Selection
    document.querySelectorAll('.db-choice-card').forEach(card => {
      card.addEventListener('click', () => {
        document.querySelectorAll('.db-choice-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        this.state.database = card.dataset.db;
      });
    });

    // Action buttons in Step 8
    const saveProjectBtn = document.getElementById('btn-save-project');
    if (saveProjectBtn) {
      saveProjectBtn.addEventListener('click', () => {
        StorageManager.saveProject(this.state);
        if (window.App) window.App.showToast(`Saved "${this.state.name}" to your workspace!`, 'success');
      });
    }

    const exportZipBtn = document.getElementById('btn-export-zip');
    if (exportZipBtn) {
      exportZipBtn.addEventListener('click', () => {
        ExportManager.exportProjectZip(this.state.name, this.state.generatedFiles);
      });
    }

    const exportJsonBtn = document.getElementById('btn-export-json');
    if (exportJsonBtn) {
      exportJsonBtn.addEventListener('click', () => {
        ExportManager.exportProjectConfig(this.state);
      });
    }
  },

  onPlatformChange() {
    const isDiscord = this.state.platform === 'discord';

    // Toggle compatible languages
    const tsCard = document.querySelector('.lang-select-card[data-language="typescript"]');
    if (tsCard) tsCard.style.display = isDiscord ? 'flex' : 'none';

    // Auto adjust language & framework defaults
    if (!isDiscord && this.state.language === 'typescript') {
      this.state.language = 'python';
      document.querySelector('.lang-select-card[data-language="python"]')?.classList.add('selected');
      tsCard?.classList.remove('selected');
    }

    this.onLanguageChange();
    this.renderFeaturesStep();
  },

  onLanguageChange() {
    // Hide/show compatible frameworks
    document.querySelectorAll('.fw-select-card').forEach(card => {
      const p = card.dataset.platform;
      const l = card.dataset.language;
      const matches = p === this.state.platform && l === this.state.language;
      card.style.display = matches ? 'flex' : 'none';
      if (matches && !card.classList.contains('selected')) {
        document.querySelectorAll('.fw-select-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        this.state.framework = card.dataset.framework;
      }
    });
  },

  renderFeaturesStep() {
    const container = document.getElementById('wizard-features-container');
    if (!container || !this.featuresCatalog || this.featuresCatalog.length === 0) return;

    container.innerHTML = this.featuresCatalog.map(cat => {
      const compatibleItems = cat.items.filter(item => item.platforms.includes(this.state.platform));
      if (compatibleItems.length === 0) return '';

      return `
        <div class="features-category-block">
          <div class="category-title">
            <span>${cat.category}</span>
          </div>
          <div class="features-grid">
            ${compatibleItems.map(item => {
              const isChecked = this.state.features.includes(item.id);
              return `
                <div class="feature-checkbox-card ${isChecked ? 'checked' : ''}" data-fid="${item.id}">
                  <input type="checkbox" class="form-checkbox feature-item-chk" ${isChecked ? 'checked' : ''} style="margin-top: 3px;">
                  <div class="feature-info">
                    <h5>${item.name}</h5>
                    <p>${item.desc}</p>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('.feature-checkbox-card').forEach(card => {
      card.addEventListener('click', (e) => {
        const fid = card.dataset.fid;
        const chk = card.querySelector('input[type="checkbox"]');
        if (e.target !== chk) chk.checked = !chk.checked;

        if (chk.checked) {
          card.classList.add('checked');
          if (!this.state.features.includes(fid)) this.state.features.push(fid);
        } else {
          card.classList.remove('checked');
          this.state.features = this.state.features.filter(id => id !== fid);
        }
      });
    });
  },

  goToStep(stepNum) {
    this.currentStep = stepNum;
    this.renderStep(stepNum);

    if (stepNum === 7) {
      this.updateStructurePreview();
    }

    if (stepNum === 8) {
      this.generateFinalFiles();
    }
  },

  renderStep(stepNum) {
    document.querySelectorAll('.wizard-card-step').forEach(s => s.classList.remove('active'));
    const targetStep = document.getElementById(`step-card-${stepNum}`);
    if (targetStep) targetStep.classList.add('active');

    document.querySelectorAll('.wizard-step-item').forEach(item => {
      const num = parseInt(item.dataset.step, 10);
      item.classList.remove('active', 'completed');
      if (num === stepNum) item.classList.add('active');
      else if (num < stepNum) item.classList.add('completed');
    });

    const prevBtn = document.getElementById('btn-wizard-prev');
    const nextBtn = document.getElementById('btn-wizard-next');

    if (prevBtn) prevBtn.style.visibility = stepNum === 1 ? 'hidden' : 'visible';
    if (nextBtn) {
      if (stepNum === this.totalSteps) {
        nextBtn.style.display = 'none';
      } else {
        nextBtn.style.display = 'inline-flex';
        nextBtn.innerHTML = stepNum === 7 ? 'Generate Project ⚡' : 'Next Step →';
      }
    }
  },

  updateStructurePreview() {
    const previewEl = document.getElementById('wizard-structure-preview');
    if (!previewEl) return;

    const files = CodeGenerator.generateProject(this.state);
    const fileList = Object.keys(files);

    previewEl.innerHTML = `
      <div style="font-family: var(--font-mono); font-size: 0.88rem; line-height: 1.8; color: var(--text-secondary);">
        <div style="color: var(--primary); font-weight: 700; margin-bottom: 0.5rem;">📁 ${this.state.name}/</div>
        ${fileList.map(f => `<div style="padding-left: 1.5rem;">📄 ${f}</div>`).join('')}
      </div>
    `;
  },

  generateFinalFiles() {
    this.state.generatedFiles = CodeGenerator.generateProject(this.state);
    CodePreviewer.renderEditor('wizard-code-editor-container', this.state.generatedFiles);
  },

  loadTemplateIntoWizard(template) {
    this.state.name = template.name;
    this.state.platform = template.platform;
    this.state.language = template.language;
    this.state.framework = template.framework;
    this.state.database = template.database || 'sqlite';
    this.state.features = [...(template.features || [])];

    // Sync UI elements
    const nameInp = document.getElementById('wizard-proj-name');
    if (nameInp) nameInp.value = this.state.name;

    document.querySelectorAll('.platform-select-card').forEach(c => {
      c.classList.toggle('selected', c.dataset.platform === this.state.platform);
    });

    this.onPlatformChange();

    document.querySelectorAll('.lang-select-card').forEach(c => {
      c.classList.toggle('selected', c.dataset.language === this.state.language);
    });

    document.querySelectorAll('.db-choice-card').forEach(c => {
      c.classList.toggle('selected', c.dataset.db === this.state.database);
    });

    this.renderFeaturesStep();
    this.goToStep(1);
  }
};

window.ProjectWizard = ProjectWizard;
