/**
 * BotForge Code Previewer & Syntax Highlighter
 * Fast, pure-client syntax renderer with line numbers, file tree navigation, and copy actions.
 */
const CodePreviewer = {
  /**
   * Simple, fast tokenizer for code preview syntax highlighting
   */
  highlight(code, language = 'javascript') {
    if (!code) return '';
    const safe = this.escapeHtml(code);

    if (language === 'javascript' || language === 'typescript') {
      return safe
        .replace(/(\/\/[^\n]*)/g, '<span class="hl-comment">$1</span>')
        .replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="hl-comment">$1</span>')
        .replace(/('(?:\\'|[^'\\])*'|"(?:\\"|[^"\\])*"|`(?:\\`|[^`\\])*`)/g, '<span class="hl-string">$1</span>')
        .replace(/\b(const|let|var|function|return|import|from|export|default|class|extends|async|await|if|else|switch|case|try|catch|finally|throw|new|this|typeof|interface|type)\b/g, '<span class="hl-keyword">$1</span>')
        .replace(/\b(true|false|null|undefined|NaN|process|require|console)\b/g, '<span class="hl-number">$1</span>')
        .replace(/\b([a-zA-Z_$][a-zA-Z0-9_$]*)(?=\s*\()/g, '<span class="hl-function">$1</span>');
    }

    if (language === 'python') {
      return safe
        .replace(/(#[^\n]*)/g, '<span class="hl-comment">$1</span>')
        .replace(/('(?:\\'|[^'\\])*'|"(?:\\"|[^"\\])*"|"""[\s\S]*?"""|'''[\s\S]*?''')/g, '<span class="hl-string">$1</span>')
        .replace(/\b(def|class|import|from|return|async|await|if|elif|else|for|while|try|except|finally|with|as|pass|raise|lambda|None|True|False|is|in|not|and|or)\b/g, '<span class="hl-keyword">$1</span>')
        .replace(/\b([a-zA-Z_][a-zA-Z0-9_]*)(?=\s*\()/g, '<span class="hl-function">$1</span>');
    }

    if (language === 'json') {
      return safe
        .replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, match => {
          if (/^"/.test(match)) {
            if (/:$/.test(match)) {
              return '<span class="hl-property">' + match + '</span>';
            }
            return '<span class="hl-string">' + match + '</span>';
          }
          if (/true|false/.test(match)) {
            return '<span class="hl-keyword">' + match + '</span>';
          }
          if (/null/.test(match)) {
            return '<span class="hl-comment">' + match + '</span>';
          }
          return '<span class="hl-number">' + match + '</span>';
        });
    }

    if (language === 'env') {
      return safe
        .replace(/(#[^\n]*)/g, '<span class="hl-comment">$1</span>')
        .replace(/^([A-Z0-9_]+)=/gm, '<span class="hl-keyword">$1</span>=')
        .replace(/=(.*)$/gm, '=<span class="hl-string">$1</span>');
    }

    return safe;
  },

  escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  },

  /**
   * Render file tree and active file in target container
   */
  renderEditor(containerId, files, defaultFile = null) {
    const container = document.getElementById(containerId);
    if (!container || !files || Object.keys(files).length === 0) return;

    const fileKeys = Object.keys(files);
    let activeKey = defaultFile && files[defaultFile] ? defaultFile : fileKeys[0];

    const getLang = (filename) => {
      if (filename.endsWith('.ts')) return 'typescript';
      if (filename.endsWith('.js')) return 'javascript';
      if (filename.endsWith('.py')) return 'python';
      if (filename.endsWith('.json')) return 'json';
      if (filename.endsWith('.env') || filename.includes('.env.')) return 'env';
      if (filename.endsWith('.md')) return 'markdown';
      return 'plaintext';
    };

    // Render skeleton
    container.innerHTML = `
      <div class="code-editor-panel">
        <div class="editor-toolbar">
          <div class="editor-tabs" id="${containerId}-tabs"></div>
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <button class="btn btn-ghost btn-sm" id="${containerId}-copy-btn">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
              Copy File
            </button>
            <button class="btn btn-secondary btn-sm" id="${containerId}-download-file-btn">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
              Download
            </button>
          </div>
        </div>
        <div class="editor-layout">
          <div class="file-tree-sidebar" id="${containerId}-tree"></div>
          <div class="editor-code-view">
            <div class="editor-line-numbers" id="${containerId}-linenums"></div>
            <pre class="editor-pre"><code id="${containerId}-code"></code></pre>
          </div>
        </div>
      </div>
    `;

    const updateView = (selectedKey) => {
      activeKey = selectedKey;
      const content = files[selectedKey] || '';
      const linesCount = content.split('\n').length;

      // Line numbers
      let linesHtml = '';
      for (let i = 1; i <= linesCount; i++) {
        linesHtml += `${i}<br/>`;
      }
      document.getElementById(`${containerId}-linenums`).innerHTML = linesHtml;

      // Code highlighting
      const lang = getLang(selectedKey);
      document.getElementById(`${containerId}-code`).innerHTML = this.highlight(content, lang);

      // Update Tabs
      const tabsContainer = document.getElementById(`${containerId}-tabs`);
      tabsContainer.innerHTML = fileKeys.slice(0, 6).map(key => `
        <button class="editor-tab ${key === activeKey ? 'active' : ''}" data-file="${key}">
          ${this.getFileIcon(key)}
          ${key.split('/').pop()}
        </button>
      `).join('');

      // Update Tree
      const treeContainer = document.getElementById(`${containerId}-tree`);
      treeContainer.innerHTML = this.buildTreeHtml(files, activeKey);

      // Attach file click listeners
      tabsContainer.querySelectorAll('.editor-tab').forEach(tab => {
        tab.addEventListener('click', () => updateView(tab.getAttribute('data-file')));
      });

      treeContainer.querySelectorAll('.tree-item').forEach(item => {
        item.addEventListener('click', () => updateView(item.getAttribute('data-file')));
      });
    };

    updateView(activeKey);

    // Copy action
    document.getElementById(`${containerId}-copy-btn`).addEventListener('click', () => {
      ClipboardUtil.copy(files[activeKey], `Copied ${activeKey.split('/').pop()} to clipboard!`);
    });

    // Download single file action
    document.getElementById(`${containerId}-download-file-btn`).addEventListener('click', () => {
      if (window.ExportManager) {
        window.ExportManager.downloadSingleFile(activeKey.split('/').pop(), files[activeKey]);
      }
    });
  },

  getFileIcon(filename) {
    if (filename.endsWith('.js')) return '<span style="color:#f7df1e">⚡</span>';
    if (filename.endsWith('.ts')) return '<span style="color:#3178c6">🔷</span>';
    if (filename.endsWith('.py')) return '<span style="color:#38bdf8">🐍</span>';
    if (filename.endsWith('.json')) return '<span style="color:#fbbf24">{}</span>';
    if (filename.includes('.env')) return '<span style="color:#a855f7">⚙</span>';
    if (filename.endsWith('.md')) return '<span style="color:#94a3b8">📝</span>';
    return '<span style="color:#94a3b8">📄</span>';
  },

  buildTreeHtml(files, activeKey) {
    const fileKeys = Object.keys(files);
    let html = '';

    fileKeys.forEach(path => {
      const isSelected = path === activeKey;
      const filename = path.split('/').pop();
      const folder = path.includes('/') ? path.substring(0, path.lastIndexOf('/')) : '';
      
      html += `
        <div class="tree-item ${isSelected ? 'active' : ''}" data-file="${path}">
          ${this.getFileIcon(filename)}
          <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${path}">
            ${folder ? `<span style="opacity:0.4; font-size:0.75rem;">${folder}/</span>` : ''}${filename}
          </span>
        </div>
      `;
    });

    return html;
  }
};

window.CodePreviewer = CodePreviewer;
