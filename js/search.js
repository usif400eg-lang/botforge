/**
 * BotForge Global Search Module (Ctrl + K Command Palette)
 */
const SearchEngine = {
  searchIndex: [],
  modalEl: null,
  inputEl: null,
  resultsEl: null,
  selectedIndex: 0,
  currentMatches: [],

  init() {
    this.buildIndex();
    this.setupDOM();
    this.setupListeners();
  },

  buildIndex() {
    this.searchIndex = [
      // AI
      { title: 'AI Bot Architect (توليد بوت بالذكاء الاصطناعي)', category: 'AI', route: 'ai', subtab: 'tab-ai-bot', desc: 'Generate complete bot architectures from text prompts' },
      { title: 'AI Command Synthesizer (توليد أوامر بالذكاء)', category: 'AI', route: 'ai', subtab: 'tab-ai-cmd', desc: 'Generate custom Discord and Telegram command code using AI' },
      { title: 'AI Code Fixer & Debugger (إصلاح وتحديث الأكواد)', category: 'AI', route: 'ai', subtab: 'tab-ai-fix', desc: 'Fix bugs and modernize bot code to discord.js v14 & aiogram 3' },

      // Navigation
      { title: 'Project Builder (8-Step Wizard)', category: 'Navigation', route: 'builder', desc: 'Design bot architecture, choose framework, and generate code' },
      { title: 'Dashboard', category: 'Navigation', route: 'dashboard', desc: 'Overview of projects, metrics, and quick actions' },
      { title: 'Discord Slash Command Builder', category: 'Tools', route: 'commands', subtab: 'discord-cmd', desc: 'Create slash commands with options and permissions' },
      { title: 'Telegram Command Builder', category: 'Tools', route: 'commands', subtab: 'telegram-cmd', desc: 'Create Telegram bot handlers and reply logic' },
      { title: 'Embed Message Designer', category: 'Components', route: 'components', subtab: 'embeds', desc: 'Visual Discord embed builder with live simulator' },
      { title: 'Interactive Button Builder', category: 'Components', route: 'components', subtab: 'buttons', desc: 'Design Discord action rows and button components' },
      { title: 'Select Menu Builder', category: 'Components', route: 'components', subtab: 'selects', desc: 'Design Discord dropdown select menus' },
      { title: 'Moderation System Architect', category: 'Systems', route: 'systems', subtab: 'moderation', desc: 'Configure ban, kick, warn, timeout, and mod logs' },
      { title: 'Ticket System Architect', category: 'Systems', route: 'systems', subtab: 'tickets', desc: 'Configure support tickets, panels, and transcripts' },
      { title: 'Welcome & Auto Role System', category: 'Systems', route: 'systems', subtab: 'welcome', desc: 'Automate member onboarding and card greetings' },
      { title: 'Audit Logging System', category: 'Systems', route: 'systems', subtab: 'logging', desc: 'Track message deletes, edits, and member changes' },
      { title: 'Permission Bitfield Calculator', category: 'Tools', route: 'tools', subtab: 'permissions', desc: 'Calculate Discord permissions bitfields & Telegram rights' },
      { title: 'Database Schema Builder', category: 'Tools', route: 'tools', subtab: 'database', desc: 'Generate SQLite, Postgres, and MongoDB schemas' },
      { title: 'Environment Config (.env.example)', category: 'Tools', route: 'tools', subtab: 'env', desc: 'Generate environment variable configurations' },
      { title: 'Documentation & Guides', category: 'Docs', route: 'docs', desc: 'Tutorials for discord.js v14, aiogram 3, and deployment' },
      
      // Templates
      { title: 'Template: Discord Moderation Bot', category: 'Templates', route: 'templates', templateId: 'discord-moderation', desc: 'Complete moderation starter with SQLite and audit logging' },
      { title: 'Template: Discord Ticket Bot', category: 'Templates', route: 'templates', templateId: 'discord-ticket', desc: 'Interactive support ticketing with buttons and transcripts' },
      { title: 'Template: Discord Utility Bot (TypeScript)', category: 'Templates', route: 'templates', templateId: 'discord-utility', desc: 'Type-safe multi-purpose starter with userinfo and latency' },
      { title: 'Template: Discord Community Bot', category: 'Templates', route: 'templates', templateId: 'discord-community', desc: 'Polls, giveaways, suggestions, and auto-roles' },
      { title: 'Template: Discord Minecraft Bot', category: 'Templates', route: 'templates', templateId: 'discord-minecraft', desc: 'Live Minecraft server status, player counts, and skins' },
      { title: 'Template: Telegram Management Bot (Python)', category: 'Templates', route: 'templates', templateId: 'telegram-management', desc: 'Async group admin bot with aiogram 3' },
      { title: 'Template: Telegram Utility Bot (Python)', category: 'Templates', route: 'templates', templateId: 'telegram-utility', desc: 'Fast utility bot with inline keyboards' },
      { title: 'Template: Telegram Automation Bot (Node.js)', category: 'Templates', route: 'templates', templateId: 'telegram-automation', desc: 'Telegraf starter with broadcast and wizard scenes' }
    ];
  },

  setupDOM() {
    this.modalEl = document.getElementById('search-modal');
    this.inputEl = document.getElementById('search-input');
    this.resultsEl = document.getElementById('search-results');
  },

  setupListeners() {
    // Keyboard shortcut Ctrl+K or Cmd+K
    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        this.open();
      } else if (e.key === 'Escape' && this.isOpen()) {
        this.close();
      }
    });

    // Trigger button in header
    const searchTrigger = document.getElementById('search-trigger-btn');
    if (searchTrigger) {
      searchTrigger.addEventListener('click', () => this.open());
    }

    if (this.inputEl) {
      this.inputEl.addEventListener('input', (e) => this.handleSearch(e.target.value));
      this.inputEl.addEventListener('keydown', (e) => this.handleKeydown(e));
    }

    if (this.modalEl) {
      this.modalEl.addEventListener('click', (e) => {
        if (e.target === this.modalEl) {
          this.close();
        }
      });
    }
  },

  isOpen() {
    return this.modalEl && this.modalEl.classList.contains('active');
  },

  open() {
    if (!this.modalEl) return;
    this.modalEl.classList.add('active');
    if (this.inputEl) {
      this.inputEl.value = '';
      this.inputEl.focus();
    }
    this.handleSearch('');
  },

  close() {
    if (!this.modalEl) return;
    this.modalEl.classList.remove('active');
  },

  handleSearch(query) {
    const q = query.trim().toLowerCase();
    if (!q) {
      this.currentMatches = this.searchIndex.slice(0, 8);
    } else {
      this.currentMatches = this.searchIndex.filter(item => {
        return item.title.toLowerCase().includes(q) ||
               item.desc.toLowerCase().includes(q) ||
               item.category.toLowerCase().includes(q);
      });
    }
    this.selectedIndex = 0;
    this.renderResults();
  },

  renderResults() {
    if (!this.resultsEl) return;
    if (this.currentMatches.length === 0) {
      this.resultsEl.innerHTML = `
        <div style="padding: 1.5rem; text-align: center; color: var(--text-muted);">
          No matching tools, commands or templates found for that query.
        </div>
      `;
      return;
    }

    let html = '';
    this.currentMatches.forEach((item, idx) => {
      const isSelected = idx === this.selectedIndex;
      html += `
        <div class="search-result-item ${isSelected ? 'selected' : ''}" data-index="${idx}">
          <div>
            <div class="search-result-title">${item.title}</div>
            <div style="font-size: 0.78rem; color: var(--text-muted); margin-top: 2px;">${item.desc}</div>
          </div>
          <span class="badge ${item.category === 'Templates' ? 'badge-purple' : 'badge-primary'}">${item.category}</span>
        </div>
      `;
    });

    this.resultsEl.innerHTML = html;

    // Attach click listeners to result rows
    this.resultsEl.querySelectorAll('.search-result-item').forEach(el => {
      el.addEventListener('click', () => {
        const idx = parseInt(el.getAttribute('data-index'), 10);
        this.selectItem(idx);
      });
    });
  },

  handleKeydown(e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (this.currentMatches.length > 0) {
        this.selectedIndex = (this.selectedIndex + 1) % this.currentMatches.length;
        this.renderResults();
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (this.currentMatches.length > 0) {
        this.selectedIndex = (this.selectedIndex - 1 + this.currentMatches.length) % this.currentMatches.length;
        this.renderResults();
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (this.currentMatches.length > 0) {
        this.selectItem(this.selectedIndex);
      }
    }
  },

  selectItem(index) {
    const item = this.currentMatches[index];
    if (!item) return;

    this.close();

    if (item.route) {
      AppRouter.navigate(item.route);

      // Handle subtabs if present
      if (item.subtab) {
        setTimeout(() => {
          const tabBtn = document.querySelector(`[data-tab-target="${item.subtab}"]`);
          if (tabBtn) tabBtn.click();
        }, 50);
      }

      // Handle template selection
      if (item.templateId && window.TemplateManager) {
        setTimeout(() => {
          window.TemplateManager.selectTemplate(item.templateId);
        }, 50);
      }
    }
  }
};

window.SearchEngine = SearchEngine;
