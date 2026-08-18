/**
 * BotForge Visual Discord Embed Designer
 * Features real-time Discord UI simulation, live JSON export, and discord.js code generation.
 */
const EmbedBuilderTool = {
  state: {
    authorName: 'BotForge Systems',
    authorIcon: 'https://cdn.discordapp.com/embed/avatars/0.png',
    title: '🚀 BotForge Embed Message',
    titleUrl: '',
    description: 'Design beautiful, rich Discord embeds with interactive buttons, real-time live preview, and instant code generation.',
    color: '#38bdf8',
    fields: [
      { name: '⚡ Latency', value: '18ms', inline: true },
      { name: '🌐 Servers', value: '42 Active', inline: true },
      { name: '🛡️ Status', value: 'Operational', inline: true },
      { name: '📌 Description', value: 'Embeds support up to 25 fields and rich markdown formatting.', inline: false }
    ],
    thumbnail: '',
    image: '',
    footerText: 'BotForge Developer Toolkit • Today at 12:00 PM',
    footerIcon: '',
    showTimestamp: true
  },

  init() {
    this.renderForm();
    this.updatePreview();
  },

  renderForm() {
    const container = document.getElementById('embed-form-container');
    if (!container) return;

    container.innerHTML = `
      <div class="form-group">
        <label class="form-label">Embed Color</label>
        <div style="display: flex; gap: 0.75rem; align-items: center;">
          <input type="color" id="embed-color" class="form-input" style="width: 50px; height: 38px; padding: 2px; cursor: pointer;" value="${this.state.color}">
          <input type="text" id="embed-color-hex" class="form-input" style="font-family: var(--font-mono); width: 120px;" value="${this.state.color}">
          <div style="display: flex; gap: 0.35rem;">
            <button class="btn btn-sm btn-ghost preset-color" data-color="#5865f2" style="background:#5865f2; color:#fff; width:24px; height:24px; border-radius:4px; padding:0;"></button>
            <button class="btn btn-sm btn-ghost preset-color" data-color="#38bdf8" style="background:#38bdf8; color:#fff; width:24px; height:24px; border-radius:4px; padding:0;"></button>
            <button class="btn btn-sm btn-ghost preset-color" data-color="#10b981" style="background:#10b981; color:#fff; width:24px; height:24px; border-radius:4px; padding:0;"></button>
            <button class="btn btn-sm btn-ghost preset-color" data-color="#f59e0b" style="background:#f59e0b; color:#fff; width:24px; height:24px; border-radius:4px; padding:0;"></button>
            <button class="btn btn-sm btn-ghost preset-color" data-color="#f43f5e" style="background:#f43f5e; color:#fff; width:24px; height:24px; border-radius:4px; padding:0;"></button>
          </div>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
        <div class="form-group">
          <label class="form-label">Author Name</label>
          <input type="text" id="embed-author" class="form-input" placeholder="e.g. Server Logs" value="${this.state.authorName}">
        </div>
        <div class="form-group">
          <label class="form-label">Author Icon URL</label>
          <input type="text" id="embed-author-icon" class="form-input" placeholder="https://..." value="${this.state.authorIcon}">
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Embed Title</label>
        <input type="text" id="embed-title" class="form-input" placeholder="Enter title" value="${this.state.title}">
      </div>

      <div class="form-group">
        <label class="form-label">Description (Markdown Supported)</label>
        <textarea id="embed-desc" class="form-textarea" rows="3">${this.state.description}</textarea>
      </div>

      <!-- Fields Section -->
      <div style="margin: 1.25rem 0;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.5rem;">
          <label class="form-label" style="margin:0;">Embed Fields (${this.state.fields.length}/25)</label>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-add-field">+ Add Field</button>
        </div>
        <div id="embed-fields-list" style="display: flex; flex-direction: column; gap: 0.6rem;"></div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
        <div class="form-group">
          <label class="form-label">Thumbnail URL</label>
          <input type="text" id="embed-thumb" class="form-input" placeholder="https://..." value="${this.state.thumbnail}">
        </div>
        <div class="form-group">
          <label class="form-label">Main Image URL</label>
          <input type="text" id="embed-image" class="form-input" placeholder="https://..." value="${this.state.image}">
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
        <div class="form-group">
          <label class="form-label">Footer Text</label>
          <input type="text" id="embed-footer" class="form-input" placeholder="Footer caption" value="${this.state.footerText}">
        </div>
        <div class="form-group" style="display:flex; align-items:flex-end;">
          <label class="form-checkbox-label" style="margin-bottom: 0.75rem;">
            <input type="checkbox" id="embed-timestamp" class="form-checkbox" ${this.state.showTimestamp ? 'checked' : ''}>
            Include Current Timestamp
          </label>
        </div>
      </div>
    `;

    this.renderFieldsInputs();
    this.bindFormEvents();
  },

  renderFieldsInputs() {
    const list = document.getElementById('embed-fields-list');
    if (!list) return;

    list.innerHTML = this.state.fields.map((f, i) => `
      <div style="background: var(--bg-tertiary); border: 1px solid var(--border-card); border-radius: var(--radius-md); padding: 0.75rem; display: flex; gap: 0.6rem; align-items: center;">
        <input type="text" class="form-input field-input-name" data-idx="${i}" placeholder="Field Name" value="${f.name}" style="flex: 1;">
        <input type="text" class="form-input field-input-value" data-idx="${i}" placeholder="Field Value" value="${f.value}" style="flex: 1.5;">
        <label class="form-checkbox-label" style="font-size: 0.78rem; white-space: nowrap;">
          <input type="checkbox" class="form-checkbox field-input-inline" data-idx="${i}" ${f.inline ? 'checked' : ''}> Inline
        </label>
        <button type="button" class="btn btn-ghost btn-sm btn-delete-field" data-idx="${i}" style="color: #f43f5e;">✕</button>
      </div>
    `).join('');

    list.querySelectorAll('.field-input-name').forEach(inp => {
      inp.addEventListener('input', (e) => {
        this.state.fields[e.target.dataset.idx].name = e.target.value;
        this.updatePreview();
      });
    });

    list.querySelectorAll('.field-input-value').forEach(inp => {
      inp.addEventListener('input', (e) => {
        this.state.fields[e.target.dataset.idx].value = e.target.value;
        this.updatePreview();
      });
    });

    list.querySelectorAll('.field-input-inline').forEach(inp => {
      inp.addEventListener('change', (e) => {
        this.state.fields[e.target.dataset.idx].inline = e.target.checked;
        this.updatePreview();
      });
    });

    list.querySelectorAll('.btn-delete-field').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.state.fields.splice(e.target.dataset.idx, 1);
        this.renderFieldsInputs();
        this.updatePreview();
      });
    });
  },

  bindFormEvents() {
    const bindInput = (id, key) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', (e) => {
          this.state[key] = e.target.value;
          this.updatePreview();
        });
      }
    };

    bindInput('embed-author', 'authorName');
    bindInput('embed-author-icon', 'authorIcon');
    bindInput('embed-title', 'title');
    bindInput('embed-desc', 'description');
    bindInput('embed-thumb', 'thumbnail');
    bindInput('embed-image', 'image');
    bindInput('embed-footer', 'footerText');

    const colorPicker = document.getElementById('embed-color');
    const colorHex = document.getElementById('embed-color-hex');
    if (colorPicker && colorHex) {
      colorPicker.addEventListener('input', (e) => {
        colorHex.value = e.target.value;
        this.state.color = e.target.value;
        this.updatePreview();
      });
      colorHex.addEventListener('input', (e) => {
        colorPicker.value = e.target.value;
        this.state.color = e.target.value;
        this.updatePreview();
      });
    }

    document.querySelectorAll('.preset-color').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const c = e.target.dataset.color;
        if (c && colorPicker && colorHex) {
          colorPicker.value = c;
          colorHex.value = c;
          this.state.color = c;
          this.updatePreview();
        }
      });
    });

    const addFieldBtn = document.getElementById('btn-add-field');
    if (addFieldBtn) {
      addFieldBtn.addEventListener('click', () => {
        if (this.state.fields.length >= 25) {
          if (window.App) window.App.showToast('Maximum 25 fields reached.', 'error');
          return;
        }
        this.state.fields.push({ name: 'New Field', value: 'Value', inline: true });
        this.renderFieldsInputs();
        this.updatePreview();
      });
    }

    const timestampCheck = document.getElementById('embed-timestamp');
    if (timestampCheck) {
      timestampCheck.addEventListener('change', (e) => {
        this.state.showTimestamp = e.target.checked;
        this.updatePreview();
      });
    }
  },

  updatePreview() {
    const previewContainer = document.getElementById('discord-embed-preview');
    if (!previewContainer) return;

    // Render Discord message simulator
    let fieldsHtml = '';
    if (this.state.fields.length > 0) {
      fieldsHtml = `<div class="embed-fields-grid">` + this.state.fields.map(f => `
        <div class="embed-field ${f.inline ? '' : 'full-width'}">
          <div class="field-name">${this.escapeHtml(f.name)}</div>
          <div class="field-value">${this.escapeHtml(f.value)}</div>
        </div>
      `).join('') + `</div>`;
    }

    previewContainer.innerHTML = `
      <div class="discord-message">
        <div class="discord-avatar">BF</div>
        <div class="discord-content">
          <div class="discord-author-row">
            <span class="discord-author-name">BotForge Assistant</span>
            <span class="discord-bot-tag">BOT</span>
            <span class="discord-timestamp">Today at 12:00 PM</span>
          </div>
          <div class="discord-embed" style="border-left-color: ${this.state.color};">
            ${this.state.authorName ? `
              <div class="embed-author">
                ${this.state.authorIcon ? `<img src="${this.state.authorIcon}" class="embed-author-icon" onerror="this.style.display='none'">` : ''}
                <span>${this.escapeHtml(this.state.authorName)}</span>
              </div>
            ` : ''}
            
            ${this.state.title ? `<div class="embed-title">${this.escapeHtml(this.state.title)}</div>` : ''}
            ${this.state.description ? `<div class="embed-desc">${this.escapeHtml(this.state.description)}</div>` : ''}
            
            ${fieldsHtml}

            ${this.state.image ? `<div class="embed-image-wrap"><img src="${this.state.image}" onerror="this.style.display='none'"></div>` : ''}

            ${(this.state.footerText || this.state.showTimestamp) ? `
              <div class="embed-footer">
                ${this.state.footerText ? `<span>${this.escapeHtml(this.state.footerText)}</span>` : ''}
                ${(this.state.footerText && this.state.showTimestamp) ? `<span>•</span>` : ''}
                ${this.state.showTimestamp ? `<span>Today at 12:00 PM</span>` : ''}
              </div>
            ` : ''}
          </div>
        </div>
      </div>
    `;

    // Update generated Code Tab & JSON Tab
    this.updateGeneratedSnippets();
  },

  updateGeneratedSnippets() {
    const codeEl = document.getElementById('embed-code-snippet');
    const jsonEl = document.getElementById('embed-json-snippet');

    const djsCode = `const { EmbedBuilder } = require('discord.js');

const embed = new EmbedBuilder()
  .setColor('${this.state.color}')
  ${this.state.title ? `.setTitle('${this.state.title}')` : ''}
  ${this.state.description ? `.setDescription(\`${this.state.description}\`)` : ''}
  ${this.state.authorName ? `.setAuthor({ name: '${this.state.authorName}'${this.state.authorIcon ? `, iconURL: '${this.state.authorIcon}'` : ''} })` : ''}
  ${this.state.thumbnail ? `.setThumbnail('${this.state.thumbnail}')` : ''}
  ${this.state.image ? `.setImage('${this.state.image}')` : ''}
  ${this.state.fields.length > 0 ? `.addFields(\n${this.state.fields.map(f => `    { name: '${f.name}', value: '${f.value}', inline: ${f.inline ? 'true' : 'false'} }`).join(',\n')}\n  )` : ''}
  ${this.state.footerText ? `.setFooter({ text: '${this.state.footerText}' })` : ''}
  ${this.state.showTimestamp ? `.setTimestamp()` : ''};

await interaction.reply({ embeds: [embed] });`;

    const jsonObj = {
      title: this.state.title,
      description: this.state.description,
      color: parseInt(this.state.color.replace('#', ''), 16),
      author: this.state.authorName ? { name: this.state.authorName, icon_url: this.state.authorIcon } : undefined,
      fields: this.state.fields,
      footer: this.state.footerText ? { text: this.state.footerText } : undefined,
      timestamp: this.state.showTimestamp ? new Date().toISOString() : undefined
    };

    if (codeEl) codeEl.innerHTML = CodePreviewer.highlight(djsCode, 'javascript');
    if (jsonEl) jsonEl.innerHTML = CodePreviewer.highlight(JSON.stringify(jsonObj, null, 2), 'json');
  },

  escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
};

window.EmbedBuilderTool = EmbedBuilderTool;
