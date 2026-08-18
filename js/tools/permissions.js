/**
 * BotForge Permission Calculator & Middleware Generator
 */
const PermissionsTool = {
  discordPermissions: [
    { name: 'Administrator', flag: 'Administrator', bit: 8n, danger: true },
    { name: 'Manage Server', flag: 'ManageGuild', bit: 32n },
    { name: 'Manage Roles', flag: 'ManageRoles', bit: 268435456n },
    { name: 'Manage Channels', flag: 'ManageChannels', bit: 16n },
    { name: 'Kick Members', flag: 'KickMembers', bit: 2n },
    { name: 'Ban Members', flag: 'BanMembers', bit: 4n, danger: true },
    { name: 'Moderate Members (Timeout)', flag: 'ModerateMembers', bit: 1099511627776n },
    { name: 'Manage Messages', flag: 'ManageMessages', bit: 8192n },
    { name: 'View Audit Log', flag: 'ViewAuditLog', bit: 128n },
    { name: 'Send Messages', flag: 'SendMessages', bit: 2048n, checked: true },
    { name: 'Embed Links', flag: 'EmbedLinks', bit: 16384n, checked: true },
    { name: 'Attach Files', flag: 'AttachFiles', bit: 32768n, checked: true },
    { name: 'Use Slash Commands', flag: 'UseApplicationCommands', bit: 2147483648n, checked: true }
  ],

  selectedDiscord: new Set(['SendMessages', 'EmbedLinks', 'AttachFiles', 'UseApplicationCommands']),

  init() {
    this.renderDiscordList();
    this.bindEvents();
    this.updateCalculation();
  },

  renderDiscordList() {
    const container = document.getElementById('discord-perm-checklist');
    if (!container) return;

    container.innerHTML = this.discordPermissions.map(p => `
      <label class="form-checkbox-label" style="background: var(--bg-tertiary); padding: 0.65rem 0.85rem; border-radius: var(--radius-md); border: 1px solid var(--border-card);">
        <input type="checkbox" class="form-checkbox perm-check-input" data-flag="${p.flag}" ${this.selectedDiscord.has(p.flag) ? 'checked' : ''}>
        <span style="${p.danger ? 'color: #fda4af; font-weight:600;' : ''}">${p.name}</span>
      </label>
    `).join('');

    container.querySelectorAll('.perm-check-input').forEach(inp => {
      inp.addEventListener('change', (e) => {
        const flag = e.target.dataset.flag;
        if (e.target.checked) {
          this.selectedDiscord.add(flag);
        } else {
          this.selectedDiscord.delete(flag);
        }
        this.updateCalculation();
      });
    });
  },

  bindEvents() {
    const clientIdInp = document.getElementById('perm-client-id');
    if (clientIdInp) {
      clientIdInp.addEventListener('input', () => this.updateCalculation());
    }

    const selectAllBtn = document.getElementById('btn-perm-select-all');
    if (selectAllBtn) {
      selectAllBtn.onclick = () => {
        this.discordPermissions.forEach(p => this.selectedDiscord.add(p.flag));
        this.renderDiscordList();
        this.updateCalculation();
      };
    }

    const clearAllBtn = document.getElementById('btn-perm-clear-all');
    if (clearAllBtn) {
      clearAllBtn.onclick = () => {
        this.selectedDiscord.clear();
        this.renderDiscordList();
        this.updateCalculation();
      };
    }
  },

  updateCalculation() {
    let bitfield = 0n;
    this.discordPermissions.forEach(p => {
      if (this.selectedDiscord.has(p.flag)) {
        bitfield |= p.bit;
      }
    });

    const bitfieldStr = bitfield.toString();
    const bitfieldEl = document.getElementById('perm-bitfield-val');
    if (bitfieldEl) bitfieldEl.textContent = bitfieldStr;

    // Generate OAuth2 Invite URL
    const clientIdInp = document.getElementById('perm-client-id');
    const clientId = clientIdInp && clientIdInp.value.trim() ? clientIdInp.value.trim() : 'YOUR_CLIENT_ID';
    const inviteUrl = `https://discord.com/oauth2/authorize?client_id=${clientId}&permissions=${bitfieldStr}&scope=bot%20applications.commands`;

    const inviteInp = document.getElementById('perm-invite-url');
    if (inviteInp) inviteInp.value = inviteUrl;

    // Generate Code Snippet
    const codeEl = document.getElementById('perm-code-snippet');
    if (codeEl) {
      const flagsArray = Array.from(this.selectedDiscord).map(f => `PermissionFlagsBits.${f}`);
      const code = `const { PermissionFlagsBits } = require('discord.js');

// Bot Permission Bitfield: ${bitfieldStr}
const requiredPermissions = [
${flagsArray.map(f => `  ${f}`).join(',\n')}
];

// Check permissions in command or handler
function hasRequiredPermissions(member) {
  return member.permissions.has(requiredPermissions);
}`;
      codeEl.innerHTML = CodePreviewer.highlight(code, 'javascript');
    }
  }
};

window.PermissionsTool = PermissionsTool;
