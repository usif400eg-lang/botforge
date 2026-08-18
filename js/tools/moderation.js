/**
 * BotForge Moderation System Architect
 */
const ModerationTool = {
  config: {
    logChannel: 'mod-logs',
    autoMuteThreshold: 3,
    autoBanThreshold: 5,
    filterInvites: true,
    filterSpam: true,
    dmUserOnPunish: true
  },

  init() {
    this.bindEvents();
    this.updateCode();
  },

  bindEvents() {
    const bind = (id, key, isBool = false) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('change', () => {
          this.config[key] = isBool ? el.checked : el.value;
          this.updateCode();
        });
      }
    };

    bind('mod-cfg-log-chan', 'logChannel');
    bind('mod-cfg-warn-mute', 'autoMuteThreshold');
    bind('mod-cfg-warn-ban', 'autoBanThreshold');
    bind('mod-cfg-filter-invites', 'filterInvites', true);
    bind('mod-cfg-filter-spam', 'filterSpam', true);
    bind('mod-cfg-dm-user', 'dmUserOnPunish', true);
  },

  updateCode() {
    const codeEl = document.getElementById('moderation-code-preview');
    if (!codeEl) return;

    const code = `/**
 * BotForge Moderation System Handler
 */
const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../database/db');

module.exports = {
  config: ${JSON.stringify(this.config, null, 2)},

  async logAction(guild, action, targetUser, moderator, reason) {
    const logChannel = guild.channels.cache.find(c => c.name === this.config.logChannel);
    if (!logChannel) return;

    const embed = new EmbedBuilder()
      .setTitle(\`🛡️ Moderation Log: \${action}\`)
      .setColor(action === 'BAN' ? 0xf43f5e : 0xf59e0b)
      .addFields(
        { name: 'Target User', value: \`\${targetUser.tag} (\${targetUser.id})\`, inline: true },
        { name: 'Moderator', value: \`\${moderator.tag}\`, inline: true },
        { name: 'Reason', value: reason || 'No reason provided' }
      )
      .setTimestamp();

    await logChannel.send({ embeds: [embed] });
  },

  async handleAutoPunish(guild, targetUser, moderator) {
    const warnings = db.prepare('SELECT COUNT(*) as count FROM warnings WHERE guild_id = ? AND user_id = ?')
      .get(guild.id, targetUser.id);

    const warnCount = warnings ? warnings.count : 0;

    if (warnCount >= ${this.config.autoBanThreshold}) {
      const member = guild.members.cache.get(targetUser.id);
      if (member && member.bannable) {
        await member.ban({ reason: 'Automated ban: exceeded warning limit' });
        await this.logAction(guild, 'AUTO-BAN', targetUser, moderator, 'Exceeded warning threshold');
      }
    }
  }
};`;

    codeEl.innerHTML = CodePreviewer.highlight(code, 'javascript');
  }
};

window.ModerationTool = ModerationTool;
