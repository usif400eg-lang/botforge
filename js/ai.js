/**
 * BotForge AI Assistant & Intelligent Bot Architect
 * Supports OpenAI, Anthropic Claude (3.5 Sonnet / 3.5 Haiku / Opus), OpenRouter, and Custom Cloud Providers.
 */
const AIAssistant = {
  STORAGE_KEY_KEY: 'botforge_ai_api_key',
  STORAGE_PROVIDER_KEY: 'botforge_ai_provider',
  STORAGE_MODEL_KEY: 'botforge_ai_model',
  STORAGE_BASE_URL: 'botforge_ai_base_url',

  providerDefaults: {
    openai: {
      baseUrl: 'https://api.openai.com/v1',
      defaultModel: 'gpt-4o-mini',
      models: [
        { id: 'gpt-4o-mini', name: 'GPT-4o Mini (سريع وموصى به)' },
        { id: 'gpt-4o', name: 'GPT-4o (أعلى ذكاء ودقة)' },
        { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo' }
      ]
    },
    anthropic: {
      baseUrl: 'https://api.anthropic.com/v1',
      defaultModel: 'claude-3-5-sonnet-20241022',
      models: [
        { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet (الأفضل في البرمجة والأكواد ⭐)' },
        { id: 'claude-3-5-haiku-20241022', name: 'Claude 3.5 Haiku (فائق السرعة وخفيف)' },
        { id: 'claude-3-opus-20240229', name: 'Claude 3 Opus (عميق التحليل)' }
      ]
    },
    openrouter: {
      baseUrl: 'https://openrouter.ai/api/v1',
      defaultModel: 'anthropic/claude-3.5-sonnet',
      models: [
        { id: 'anthropic/claude-3.5-sonnet', name: 'Claude 3.5 Sonnet (via OpenRouter)' },
        { id: 'anthropic/claude-3.5-haiku', name: 'Claude 3.5 Haiku (via OpenRouter)' },
        { id: 'openai/gpt-4o', name: 'GPT-4o (via OpenRouter)' },
        { id: 'deepseek/deepseek-chat', name: 'DeepSeek V3 (via OpenRouter)' },
        { id: 'meta-llama/llama-3.3-70b-instruct', name: 'Llama 3.3 70B (via OpenRouter)' }
      ]
    },
    custom: {
      baseUrl: 'https://api.openai.com/v1',
      defaultModel: 'custom-model',
      models: [
        { id: 'custom-model', name: 'Custom Model' }
      ]
    }
  },

  init() {
    this.setupDefaults();
    this.bindEvents();
    this.updateStatusBadge();
  },

  setupDefaults() {
    if (!localStorage.getItem(this.STORAGE_PROVIDER_KEY)) {
      localStorage.setItem(this.STORAGE_PROVIDER_KEY, 'openai');
    }
    if (!localStorage.getItem(this.STORAGE_MODEL_KEY)) {
      localStorage.setItem(this.STORAGE_MODEL_KEY, 'gpt-4o-mini');
    }
  },

  getProvider() {
    return localStorage.getItem(this.STORAGE_PROVIDER_KEY) || 'openai';
  },

  setProvider(provider) {
    localStorage.setItem(this.STORAGE_PROVIDER_KEY, provider);
  },

  getApiKey() {
    return localStorage.getItem(this.STORAGE_KEY_KEY) || '';
  },

  setApiKey(key) {
    localStorage.setItem(this.STORAGE_KEY_KEY, key.trim());
    this.updateStatusBadge();
  },

  getModel() {
    return localStorage.getItem(this.STORAGE_MODEL_KEY) || 'gpt-4o-mini';
  },

  setModel(model) {
    localStorage.setItem(this.STORAGE_MODEL_KEY, model.trim());
  },

  getBaseUrl() {
    const p = this.getProvider();
    return localStorage.getItem(this.STORAGE_BASE_URL) || this.providerDefaults[p]?.baseUrl || 'https://api.openai.com/v1';
  },

  setBaseUrl(url) {
    localStorage.setItem(this.STORAGE_BASE_URL, url.trim());
  },

  bindEvents() {
    // AI Settings Modal
    const openSettingsBtn = document.getElementById('btn-ai-settings');
    const settingsModal = document.getElementById('ai-settings-modal');
    const closeSettingsBtn = document.getElementById('btn-close-ai-settings');
    const saveSettingsBtn = document.getElementById('btn-save-ai-settings');
    const testKeyBtn = document.getElementById('btn-test-ai-key');
    const providerSelect = document.getElementById('ai-provider-select');

    if (providerSelect) {
      providerSelect.addEventListener('change', () => {
        this.onProviderChange(providerSelect.value);
      });
    }

    if (openSettingsBtn && settingsModal) {
      openSettingsBtn.onclick = () => {
        const keyInp = document.getElementById('ai-api-key-input');
        const urlInp = document.getElementById('ai-base-url-input');

        if (providerSelect) providerSelect.value = this.getProvider();
        this.populateModelsDropdown(this.getProvider(), this.getModel());
        
        if (keyInp) keyInp.value = this.getApiKey();
        if (urlInp) urlInp.value = this.getBaseUrl();

        settingsModal.classList.add('active');
      };
    }

    if (closeSettingsBtn && settingsModal) {
      closeSettingsBtn.onclick = () => settingsModal.classList.remove('active');
    }

    if (saveSettingsBtn) {
      saveSettingsBtn.onclick = () => {
        const keyInp = document.getElementById('ai-api-key-input');
        const modelInp = document.getElementById('ai-model-select');
        const urlInp = document.getElementById('ai-base-url-input');
        const pVal = providerSelect ? providerSelect.value : 'openai';

        this.setProvider(pVal);
        if (keyInp) this.setApiKey(keyInp.value);
        if (modelInp) this.setModel(modelInp.value);
        if (urlInp) this.setBaseUrl(urlInp.value);

        settingsModal?.classList.remove('active');
        this.updateStatusBadge();
        if (window.App) window.App.showToast(`تم حفظ إعدادات ${pVal.toUpperCase()} والنموذج بنجاح!`, 'success');
      };
    }

    if (testKeyBtn) {
      testKeyBtn.onclick = async () => {
        const keyInp = document.getElementById('ai-api-key-input');
        const testKey = keyInp ? keyInp.value.trim() : this.getApiKey();
        const pVal = providerSelect ? providerSelect.value : this.getProvider();

        if (!testKey) {
          if (window.App) window.App.showToast('يرجى إدخال مفتاح API أولاً.', 'error');
          return;
        }

        testKeyBtn.textContent = 'جاري التحقق...';
        testKeyBtn.disabled = true;

        try {
          if (pVal === 'anthropic') {
            // Test Anthropic Messages API
            const res = await fetch('https://api.anthropic.com/v1/messages', {
              method: 'POST',
              headers: {
                'x-api-key': testKey,
                'anthropic-version': '2023-06-01',
                'anthropic-dangerous-direct-browser-access': 'true',
                'content-type': 'application/json'
              },
              body: JSON.stringify({
                model: 'claude-3-5-haiku-20241022',
                max_tokens: 10,
                messages: [{ role: 'user', content: 'hi' }]
              })
            });

            if (res.ok) {
              if (window.App) window.App.showToast('✅ الاتصال بنماذج Anthropic Claude ناجح 100%!', 'success');
            } else {
              const err = await res.json().catch(() => ({}));
              if (window.App) window.App.showToast(`❌ خطأ Claude: ${err.error?.message || res.statusText}`, 'error');
            }
          } else {
            // Test OpenAI / OpenRouter / Custom
            const baseUrl = document.getElementById('ai-base-url-input')?.value.trim() || this.getBaseUrl();
            const res = await fetch(`${baseUrl}/models`, {
              headers: { 'Authorization': `Bearer ${testKey}` }
            });

            if (res.ok) {
              if (window.App) window.App.showToast('✅ الاتصال ناجح! التوكن شغال تماماً.', 'success');
            } else {
              const err = await res.json().catch(() => ({}));
              if (window.App) window.App.showToast(`❌ فشل الاتصال: ${err.error?.message || res.statusText}`, 'error');
            }
          }
        } catch (e) {
          if (window.App) window.App.showToast(`❌ خطأ في الاتصال: ${e.message}`, 'error');
        } finally {
          testKeyBtn.textContent = 'فحص المفتاح';
          testKeyBtn.disabled = false;
        }
      };
    }

    // AI Generate Bot Prompt Button
    const generateBotBtn = document.getElementById('btn-ai-generate-bot');
    if (generateBotBtn) {
      generateBotBtn.onclick = () => this.handleGenerateBotPrompt();
    }

    // AI Generate Command Prompt Button
    const generateCmdBtn = document.getElementById('btn-ai-generate-cmd');
    if (generateCmdBtn) {
      generateCmdBtn.onclick = () => this.handleGenerateCommandPrompt();
    }

    // AI Refactor / Fix Code Button
    const fixCodeBtn = document.getElementById('btn-ai-fix-code');
    if (fixCodeBtn) {
      fixCodeBtn.onclick = () => this.handleFixCodePrompt();
    }
  },

  onProviderChange(provider) {
    const config = this.providerDefaults[provider] || this.providerDefaults.openai;
    const urlInp = document.getElementById('ai-base-url-input');
    if (urlInp) {
      urlInp.value = config.baseUrl;
    }
    this.populateModelsDropdown(provider, config.defaultModel);
  },

  populateModelsDropdown(provider, selectedModel) {
    const modelSelect = document.getElementById('ai-model-select');
    if (!modelSelect) return;

    const config = this.providerDefaults[provider] || this.providerDefaults.openai;
    modelSelect.innerHTML = config.models.map(m => `
      <option value="${m.id}" ${m.id === selectedModel ? 'selected' : ''}>${m.name}</option>
    `).join('');
  },

  updateStatusBadge() {
    const badge = document.getElementById('ai-status-badge');
    if (!badge) return;
    const hasKey = !!this.getApiKey();
    const model = this.getModel();
    const shortModel = model.includes('claude') ? 'Claude' : (model.includes('gpt-4o') ? 'GPT-4o' : 'AI');

    if (hasKey) {
      badge.textContent = `✨ ${shortModel} متصل`;
      badge.className = 'badge badge-purple';
    } else {
      badge.textContent = 'AI غير مهيأ';
      badge.className = 'badge badge-amber';
    }
  },

  /**
   * Universal API Dispatcher (Supports Anthropic Claude direct format & OpenAI chat format)
   */
  async callAPI(systemPrompt, userPrompt, temperature = 0.4) {
    const key = this.getApiKey();
    if (!key) {
      if (window.App) {
        window.App.showToast('يرجى إدخال مفتاح الذكاء الاصطناعي (API Key) في الإعدادات أولاً.', 'error');
      }
      document.getElementById('btn-ai-settings')?.click();
      throw new Error('API key missing');
    }

    const provider = this.getProvider();
    const model = this.getModel();

    // 1. Anthropic Claude Direct API Call
    if (provider === 'anthropic') {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'x-api-key': key,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          model: model,
          max_tokens: 4096,
          system: systemPrompt,
          messages: [
            { role: 'user', content: userPrompt }
          ],
          temperature: temperature
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        const msg = errData.error?.message || `Claude HTTP ${response.status}: ${response.statusText}`;
        throw new Error(msg);
      }

      const data = await response.json();
      return data.content?.[0]?.text || '';
    }

    // 2. OpenAI / OpenRouter / Custom Compatible API Call
    const baseUrl = this.getBaseUrl().replace(/\/$/, '');
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${key}`
      },
      body: JSON.stringify({
        model: model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: temperature
      })
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      const msg = errData.error?.message || `HTTP ${response.status}: ${response.statusText}`;
      throw new Error(msg);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || '';
  },

  /**
   * Prompt to full Bot Architecture generator
   */
  async handleGenerateBotPrompt() {
    const input = document.getElementById('ai-bot-prompt-input');
    const outputArea = document.getElementById('ai-bot-response');
    const generateBtn = document.getElementById('btn-ai-generate-bot');

    const promptText = input ? input.value.trim() : '';
    if (!promptText) {
      if (window.App) window.App.showToast('يرجى كتابة فكرة أو وصف البوت المطلوب.', 'error');
      return;
    }

    generateBtn.disabled = true;
    generateBtn.innerHTML = `<span>⏳</span> جاري التحليل والبناء بواسطة ${this.getModel()}...`;
    if (outputArea) {
      outputArea.style.display = 'block';
      outputArea.innerHTML = `<div style="color:var(--text-muted); font-family:var(--font-mono); padding:1rem;">🤖 جاري التفكير وتصميم هيكل البوت وقواعد البيانات والملفات...</div>`;
    }

    const systemPrompt = `You are the BotForge AI Architect, an expert developer for Discord and Telegram bots.
The user will provide a bot idea in Arabic or English.
You MUST output a valid JSON object only (no markdown backticks around the json if possible, or standard json) with the following structure:
{
  "name": "Bot Name",
  "platform": "discord" or "telegram",
  "language": "javascript" or "typescript" or "python",
  "framework": "discordjs" or "discordjs-ts" or "disnake" or "aiogram" or "telegraf",
  "database": "sqlite" or "postgres" or "mongodb" or "json",
  "features": ["mod_ban", "mod_warn", "supp_tickets", "mgmt_welcome", "util_ping", ...],
  "architecture_summary": "Short 2-line explanation in Arabic of what was designed",
  "recommended_commands": ["/command1", "/command2"]
}`;

    try {
      const result = await this.callAPI(systemPrompt, promptText);
      
      // Clean result if surrounded with ```json ... ```
      let cleaned = result.trim();
      if (cleaned.startsWith('```')) {
        cleaned = cleaned.replace(/^```[a-z]*\n/, '').replace(/\n```$/, '');
      }

      const parsedConfig = JSON.parse(cleaned);

      if (outputArea) {
        outputArea.innerHTML = `
          <div style="background:var(--bg-tertiary); border:1px solid var(--border-card); border-radius:var(--radius-md); padding:1.25rem;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.75rem;">
              <h4 style="color:var(--primary);">${parsedConfig.name} (${parsedConfig.platform.toUpperCase()})</h4>
              <span class="badge badge-purple">${parsedConfig.framework}</span>
            </div>
            <p style="font-size:0.9rem; color:var(--text-secondary); margin-bottom:1rem;">${parsedConfig.architecture_summary}</p>
            
            <div style="display:flex; flex-wrap:wrap; gap:0.4rem; margin-bottom:1.25rem;">
              <span class="badge badge-primary">اللغة: ${parsedConfig.language}</span>
              <span class="badge badge-emerald">قاعدة البيانات: ${parsedConfig.database}</span>
              <span class="badge">المميزات: ${parsedConfig.features.length} ميزة</span>
            </div>

            <button class="btn btn-primary btn-sm" id="btn-load-ai-to-builder">
              ⚡ تطبيق هذا المشروع في Project Builder وتوليد الكود فوراً
            </button>
          </div>
        `;

        document.getElementById('btn-load-ai-to-builder').onclick = () => {
          if (window.ProjectWizard) {
            ProjectWizard.loadTemplateIntoWizard(parsedConfig);
            AppRouter.navigate('builder');
            if (window.App) window.App.showToast(`تم تحميل "${parsedConfig.name}" في Project Builder!`, 'success');
          }
        };
      }

      if (window.App) window.App.showToast('تم تصميم البوت بنجاح بواسطة الذكاء الاصطناعي!', 'success');
    } catch (e) {
      console.error(e);
      if (outputArea) {
        outputArea.innerHTML = `<div style="color:#f43f5e; padding:1rem;">❌ حدث خطأ: ${e.message}</div>`;
      }
      if (window.App) window.App.showToast(`خطأ في التوليد: ${e.message}`, 'error');
    } finally {
      generateBtn.disabled = false;
      generateBtn.innerHTML = `<span>✨</span> توليد هيكل البوت بالذكاء الاصطناعي`;
    }
  },

  /**
   * Prompt to Command Code Generator
   */
  async handleGenerateCommandPrompt() {
    const input = document.getElementById('ai-cmd-prompt-input');
    const langSelect = document.getElementById('ai-cmd-lang-select');
    const outputCode = document.getElementById('ai-cmd-response-code');
    const generateBtn = document.getElementById('btn-ai-generate-cmd');

    const promptText = input ? input.value.trim() : '';
    if (!promptText) {
      if (window.App) window.App.showToast('يرجى كتابة وظيفة الأمر المطلوب.', 'error');
      return;
    }

    const lang = langSelect ? langSelect.value : 'discordjs';
    generateBtn.disabled = true;
    generateBtn.innerHTML = `<span>⏳</span> جاري كتابة كود الأمر بواسطة ${this.getModel()}...`;

    const systemPrompt = `You are BotForge AI. Write a complete, production-ready, clean bot command file for: ${lang}.
Return ONLY the raw executable code without markdown explanations or preamble. Include proper imports, slash command builder / router, error handling, and rich embeds.`;

    try {
      const code = await this.callAPI(systemPrompt, promptText);
      let cleanCode = code.trim();
      if (cleanCode.startsWith('```')) {
        cleanCode = cleanCode.replace(/^```[a-z]*\n/, '').replace(/\n```$/, '');
      }

      if (outputCode) {
        const langMode = lang.includes('python') ? 'python' : (lang.includes('typescript') ? 'typescript' : 'javascript');
        outputCode.innerHTML = CodePreviewer.highlight(cleanCode, langMode);
        document.getElementById('ai-cmd-result-box').style.display = 'block';

        const copyBtn = document.getElementById('btn-copy-ai-cmd');
        if (copyBtn) {
          copyBtn.onclick = () => ClipboardUtil.copy(cleanCode, 'تم نسخ كود الأمر!');
        }
      }

      if (window.App) window.App.showToast('تم إنشاء كود الأمر بنجاح!', 'success');
    } catch (e) {
      if (window.App) window.App.showToast(`خطأ: ${e.message}`, 'error');
    } finally {
      generateBtn.disabled = false;
      generateBtn.innerHTML = `<span>⚡</span> توليد كود الأمر الآن`;
    }
  },

  /**
   * Code Fixer / Refactor
   */
  async handleFixCodePrompt() {
    const input = document.getElementById('ai-fix-input');
    const errorInput = document.getElementById('ai-fix-error-input');
    const outputBox = document.getElementById('ai-fix-output');
    const btn = document.getElementById('btn-ai-fix-code');

    const code = input ? input.value.trim() : '';
    const err = errorInput ? errorInput.value.trim() : '';

    if (!code) {
      if (window.App) window.App.showToast('يرجى لصق الكود الذي تريد فحصه.', 'error');
      return;
    }

    btn.disabled = true;
    btn.innerHTML = `<span>⏳</span> جاري فحص وإصلاح الكود بواسطة ${this.getModel()}...`;

    const systemPrompt = `You are BotForge AI Code Debugger. Fix errors, modernize to discord.js v14 or aiogram 3.x, and return the fixed code followed by a brief bullet-point summary in Arabic explaining what was fixed.`;
    const userPrompt = `Code:\n${code}\n\nError/Notes:\n${err || 'Fix and optimize this bot code.'}`;

    try {
      const fixed = await this.callAPI(systemPrompt, userPrompt);
      if (outputBox) {
        outputBox.style.display = 'block';
        outputBox.innerHTML = `<div style="background:#090e17; border:1px solid var(--border-card); border-radius:var(--radius-md); padding:1rem; white-space:pre-wrap; font-family:var(--font-mono); font-size:0.85rem; max-height:400px; overflow-y:auto;">${this.escapeHtml(fixed)}</div>`;
      }
      if (window.App) window.App.showToast('تم فحص الكود بنجاح!', 'success');
    } catch (e) {
      if (window.App) window.App.showToast(`خطأ: ${e.message}`, 'error');
    } finally {
      btn.disabled = false;
      btn.innerHTML = `<span>🔧</span> فحص وإصلاح الكود بالذكاء الاصطناعي`;
    }
  },

  escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
};

window.AIAssistant = AIAssistant;
