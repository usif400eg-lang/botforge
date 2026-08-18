/**
 * BotForge Visual Discord Buttons & Select Menus Builder
 */
const ComponentBuilderTool = {
  buttons: [
    { label: 'Accept Ticket', style: 'Primary', emoji: '✅', customId: 'btn_ticket_accept', disabled: false },
    { label: 'Decline', style: 'Danger', emoji: '❌', customId: 'btn_ticket_decline', disabled: false },
    { label: 'Documentation', style: 'Link', url: 'https://docs.botforge.dev', emoji: '🔗', disabled: false }
  ],

  selectMenu: {
    customId: 'select_support_category',
    placeholder: 'Choose a support topic...',
    minValues: 1,
    maxValues: 1,
    options: [
      { label: 'General Help', value: 'opt_general', description: 'Ask general server questions', emoji: '💬' },
      { label: 'Report a Bug', value: 'opt_bug', description: 'Report an issue or error', emoji: '🐛' },
      { label: 'Billing & Subscriptions', value: 'opt_billing', description: 'Assistance with payments', emoji: '💳' }
    ]
  },

  init() {
    this.renderButtonsForm();
    this.renderSelectForm();
    this.updatePreview();
  },

  renderButtonsForm() {
    const container = document.getElementById('buttons-form-list');
    if (!container) return;

    container.innerHTML = this.buttons.map((btn, i) => `
      <div style="background: var(--bg-tertiary); border: 1px solid var(--border-card); border-radius: var(--radius-md); padding: 1rem; margin-bottom: 0.75rem;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem; align-items: center;">
          <span style="font-weight: 700; font-size: 0.88rem;">Button #${i + 1}</span>
          <button class="btn btn-ghost btn-sm btn-del-btn" data-idx="${i}" style="color: #f43f5e;">Delete</button>
        </div>
        <div style="display: grid; grid-template-columns: 1.2fr 1fr 0.8fr; gap: 0.6rem;">
          <input type="text" class="form-input btn-inp-label" data-idx="${i}" placeholder="Label" value="${btn.label}">
          <select class="form-select btn-inp-style" data-idx="${i}">
            <option value="Primary" ${btn.style === 'Primary' ? 'selected' : ''}>Primary (Blurple)</option>
            <option value="Secondary" ${btn.style === 'Secondary' ? 'selected' : ''}>Secondary (Grey)</option>
            <option value="Success" ${btn.style === 'Success' ? 'selected' : ''}>Success (Green)</option>
            <option value="Danger" ${btn.style === 'Danger' ? 'selected' : ''}>Danger (Red)</option>
            <option value="Link" ${btn.style === 'Link' ? 'selected' : ''}>Link (URL)</option>
          </select>
          <input type="text" class="form-input btn-inp-emoji" data-idx="${i}" placeholder="Emoji" value="${btn.emoji || ''}">
        </div>
        <div style="margin-top: 0.6rem; display: flex; gap: 0.75rem; align-items: center;">
          <input type="text" class="form-input btn-inp-id" data-idx="${i}" placeholder="${btn.style === 'Link' ? 'https://...' : 'custom_id'}" value="${btn.style === 'Link' ? (btn.url || '') : btn.customId}" style="flex: 1;">
          <label class="form-checkbox-label" style="font-size: 0.8rem; white-space: nowrap;">
            <input type="checkbox" class="form-checkbox btn-inp-disabled" data-idx="${i}" ${btn.disabled ? 'checked' : ''}> Disabled
          </label>
        </div>
      </div>
    `).join('');

    this.bindButtonEvents();
  },

  bindButtonEvents() {
    const list = document.getElementById('buttons-form-list');
    if (!list) return;

    list.querySelectorAll('.btn-inp-label').forEach(el => {
      el.addEventListener('input', e => {
        this.buttons[e.target.dataset.idx].label = e.target.value;
        this.updatePreview();
      });
    });

    list.querySelectorAll('.btn-inp-style').forEach(el => {
      el.addEventListener('change', e => {
        this.buttons[e.target.dataset.idx].style = e.target.value;
        this.renderButtonsForm();
        this.updatePreview();
      });
    });

    list.querySelectorAll('.btn-inp-emoji').forEach(el => {
      el.addEventListener('input', e => {
        this.buttons[e.target.dataset.idx].emoji = e.target.value;
        this.updatePreview();
      });
    });

    list.querySelectorAll('.btn-inp-id').forEach(el => {
      el.addEventListener('input', e => {
        const idx = e.target.dataset.idx;
        if (this.buttons[idx].style === 'Link') {
          this.buttons[idx].url = e.target.value;
        } else {
          this.buttons[idx].customId = e.target.value;
        }
        this.updatePreview();
      });
    });

    list.querySelectorAll('.btn-inp-disabled').forEach(el => {
      el.addEventListener('change', e => {
        this.buttons[e.target.dataset.idx].disabled = e.target.checked;
        this.updatePreview();
      });
    });

    list.querySelectorAll('.btn-del-btn').forEach(el => {
      el.addEventListener('click', e => {
        this.buttons.splice(e.target.dataset.idx, 1);
        this.renderButtonsForm();
        this.updatePreview();
      });
    });

    const addBtn = document.getElementById('btn-add-action-btn');
    if (addBtn) {
      addBtn.onclick = () => {
        if (this.buttons.length >= 5) {
          if (window.App) window.App.showToast('Max 5 buttons per ActionRow.', 'error');
          return;
        }
        this.buttons.push({ label: 'New Button', style: 'Primary', emoji: '✨', customId: 'btn_' + Date.now(), disabled: false });
        this.renderButtonsForm();
        this.updatePreview();
      };
    }
  },

  renderSelectForm() {
    const container = document.getElementById('select-options-list');
    if (!container) return;

    container.innerHTML = this.selectMenu.options.map((opt, i) => `
      <div style="background: var(--bg-tertiary); border: 1px solid var(--border-card); border-radius: var(--radius-md); padding: 0.75rem; margin-bottom: 0.5rem;">
        <div style="display: flex; gap: 0.5rem; align-items: center;">
          <input type="text" class="form-input opt-inp-label" data-idx="${i}" placeholder="Option Label" value="${opt.label}" style="flex:1;">
          <input type="text" class="form-input opt-inp-val" data-idx="${i}" placeholder="value_id" value="${opt.value}" style="flex:1;">
          <input type="text" class="form-input opt-inp-emoji" data-idx="${i}" placeholder="Emoji" value="${opt.emoji || ''}" style="width: 60px;">
          <button class="btn btn-ghost btn-sm btn-del-opt" data-idx="${i}" style="color: #f43f5e;">✕</button>
        </div>
      </div>
    `).join('');

    container.querySelectorAll('.opt-inp-label').forEach(el => {
      el.addEventListener('input', e => {
        this.selectMenu.options[e.target.dataset.idx].label = e.target.value;
        this.updatePreview();
      });
    });

    container.querySelectorAll('.btn-del-opt').forEach(el => {
      el.addEventListener('click', e => {
        this.selectMenu.options.splice(e.target.dataset.idx, 1);
        this.renderSelectForm();
        this.updatePreview();
      });
    });

    const addOptBtn = document.getElementById('btn-add-select-opt');
    if (addOptBtn) {
      addOptBtn.onclick = () => {
        this.selectMenu.options.push({ label: 'New Option', value: 'opt_' + Date.now(), emoji: '📌', description: '' });
        this.renderSelectForm();
        this.updatePreview();
      };
    }
  },

  updatePreview() {
    const previewBox = document.getElementById('discord-components-preview');
    if (!previewBox) return;

    const styleMap = {
      'Primary': 'discord-btn-primary',
      'Secondary': 'discord-btn-secondary',
      'Success': 'discord-btn-success',
      'Danger': 'discord-btn-danger',
      'Link': 'discord-btn-link'
    };

    const buttonsHtml = this.buttons.map(b => `
      <button class="discord-btn ${styleMap[b.style] || 'discord-btn-primary'}" ${b.disabled ? 'disabled' : ''}>
        ${b.emoji ? `<span>${b.emoji}</span>` : ''}
        <span>${b.label}</span>
      </button>
    `).join('');

    const selectHtml = `
      <div class="discord-select-menu">
        <span>${this.selectMenu.placeholder || 'Select an option...'}</span>
        <span>▼</span>
      </div>
    `;

    previewBox.innerHTML = `
      <div class="discord-message">
        <div class="discord-avatar">BF</div>
        <div class="discord-content">
          <div class="discord-author-row">
            <span class="discord-author-name">BotForge Action Row</span>
            <span class="discord-bot-tag">BOT</span>
          </div>
          <div class="discord-text-content">Please select an action or choose an option from the menu below:</div>
          <div class="discord-action-row">${buttonsHtml}</div>
          ${this.selectMenu.options.length > 0 ? selectHtml : ''}
        </div>
      </div>
    `;

    this.updateCode();
  },

  updateCode() {
    const codeEl = document.getElementById('components-code-snippet');
    if (!codeEl) return;

    const code = `const { ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder, StringSelectMenuOptionBuilder } = require('discord.js');

// 1. Button Action Row
const buttonRow = new ActionRowBuilder().addComponents(
${this.buttons.map(b => `  new ButtonBuilder()
    .setLabel('${b.label}')
    ${b.emoji ? `.setEmoji('${b.emoji}')` : ''}
    .setStyle(ButtonStyle.${b.style})
    ${b.style === 'Link' ? `.setURL('${b.url || 'https://botforge.dev'}')` : `.setCustomId('${b.customId}')`}
    ${b.disabled ? '.setDisabled(true)' : ''}`).join(',\n')}
);

// 2. Select Menu Row
const selectMenu = new StringSelectMenuBuilder()
  .setCustomId('${this.selectMenu.customId}')
  .setPlaceholder('${this.selectMenu.placeholder}')
  .addOptions(
${this.selectMenu.options.map(opt => `    new StringSelectMenuOptionBuilder()
      .setLabel('${opt.label}')
      .setValue('${opt.value}')
      ${opt.emoji ? `.setEmoji('${opt.emoji}')` : ''}`).join(',\n')}
  );

const selectRow = new ActionRowBuilder().addComponents(selectMenu);

await interaction.reply({
  content: 'Please interact with the components below:',
  components: [buttonRow, selectRow]
});`;

    codeEl.innerHTML = CodePreviewer.highlight(code, 'javascript');
  }
};

window.ComponentBuilderTool = ComponentBuilderTool;
