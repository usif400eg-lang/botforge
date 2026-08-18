/**
 * BotForge Unified Command Builder View Controller
 */
const CommandsView = {
  activePlatform: 'discord',

  discordCmd: {
    name: 'userinfo',
    description: 'Displays detailed user account and server member metadata',
    language: 'javascript',
    permission: 'SendMessages',
    ephemeral: false
  },

  telegramCmd: {
    command: 'profile',
    description: 'Fetch Telegram user statistics and group rank',
    language: 'python',
    adminOnly: false
  },

  init() {
    this.bindEvents();
    this.updateDiscordCode();
    this.updateTelegramCode();
  },

  bindEvents() {
    // Discord Form Inputs
    const dName = document.getElementById('cmd-d-name');
    const dDesc = document.getElementById('cmd-d-desc');
    const dLang = document.getElementById('cmd-d-lang');
    const dPerm = document.getElementById('cmd-d-perm');
    const dEphem = document.getElementById('cmd-d-ephemeral');

    const updateD = () => {
      if (dName) this.discordCmd.name = dName.value;
      if (dDesc) this.discordCmd.description = dDesc.value;
      if (dLang) this.discordCmd.language = dLang.value;
      if (dPerm) this.discordCmd.permission = dPerm.value;
      if (dEphem) this.discordCmd.ephemeral = dEphem.checked;
      this.updateDiscordCode();
    };

    [dName, dDesc, dLang, dPerm, dEphem].forEach(el => {
      if (el) el.addEventListener('input', updateD);
    });

    // Telegram Form Inputs
    const tgCmd = document.getElementById('cmd-tg-name');
    const tgDesc = document.getElementById('cmd-tg-desc');
    const tgLang = document.getElementById('cmd-tg-lang');
    const tgAdmin = document.getElementById('cmd-tg-admin');

    const updateTg = () => {
      if (tgCmd) this.telegramCmd.command = tgCmd.value;
      if (tgDesc) this.telegramCmd.description = tgDesc.value;
      if (tgLang) this.telegramCmd.language = tgLang.value;
      if (tgAdmin) this.telegramCmd.adminOnly = tgAdmin.checked;
      this.updateTelegramCode();
    };

    [tgCmd, tgDesc, tgLang, tgAdmin].forEach(el => {
      if (el) el.addEventListener('input', updateTg);
    });

    // Copy buttons
    const copyD = document.getElementById('btn-copy-d-cmd');
    if (copyD) {
      copyD.addEventListener('click', () => {
        const code = DiscordTool.generateSlashCode(this.discordCmd);
        ClipboardUtil.copy(code, 'Discord command copied!');
      });
    }

    const copyTg = document.getElementById('btn-copy-tg-cmd');
    if (copyTg) {
      copyTg.addEventListener('click', () => {
        const code = TelegramTool.generateCommandHandler(this.telegramCmd);
        ClipboardUtil.copy(code, 'Telegram command handler copied!');
      });
    }
  },

  updateDiscordCode() {
    const codeEl = document.getElementById('d-cmd-code-preview');
    if (codeEl) {
      const code = DiscordTool.generateSlashCode(this.discordCmd);
      codeEl.innerHTML = CodePreviewer.highlight(code, this.discordCmd.language);
    }
  },

  updateTelegramCode() {
    const codeEl = document.getElementById('tg-cmd-code-preview');
    if (codeEl) {
      const code = TelegramTool.generateCommandHandler(this.telegramCmd);
      codeEl.innerHTML = CodePreviewer.highlight(code, this.telegramCmd.language);
    }
  }
};

window.CommandsView = CommandsView;
