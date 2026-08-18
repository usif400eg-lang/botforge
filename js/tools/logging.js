/**
 * BotForge Audit Logging System Builder
 */
const LoggingTool = {
  events: {
    messageDelete: true,
    messageUpdate: true,
    guildMemberAdd: true,
    guildMemberRemove: true,
    roleCreate: true,
    channelCreate: true,
    voiceStateUpdate: false
  },

  init() {
    this.bindEvents();
    this.updateCode();
  },

  bindEvents() {
    const bind = (id, key) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('change', () => {
          this.events[key] = el.checked;
          this.updateCode();
        });
      }
    };

    bind('log-evt-msg-del', 'messageDelete');
    bind('log-evt-msg-edit', 'messageUpdate');
    bind('log-evt-join', 'guildMemberAdd');
    bind('log-evt-leave', 'guildMemberRemove');
    bind('log-evt-role', 'roleCreate');
    bind('log-evt-voice', 'voiceStateUpdate');
  },

  updateCode() {
    const codeEl = document.getElementById('logging-code-preview');
    if (!codeEl) return;

    const code = `/**
 * BotForge Audit Logging Dispatcher
 */
const { EmbedBuilder, Events } = require('discord.js');

module.exports = {
  name: 'auditLogger',
  setup(client, logChannelId) {
    const getLogChannel = (guild) => guild.channels.cache.get(logChannelId || process.env.LOG_CHANNEL_ID);

    ${this.events.messageDelete ? `
    // Message Delete Logger
    client.on(Events.MessageDelete, async (message) => {
      if (!message.guild || message.author?.bot) return;
      const logChannel = getLogChannel(message.guild);
      if (!logChannel) return;

      const embed = new EmbedBuilder()
        .setTitle('🗑️ Message Deleted')
        .setColor(0xf43f5e)
        .addFields(
          { name: 'Author', value: message.author ? \`\${message.author.tag} (\${message.author.id})\` : 'Unknown', inline: true },
          { name: 'Channel', value: \`<#\${message.channel.id}>\`, inline: true },
          { name: 'Content', value: message.content ? message.content.slice(0, 1024) : '*No text content*' }
        )
        .setTimestamp();

      await logChannel.send({ embeds: [embed] }).catch(console.error);
    });` : ''}

    ${this.events.messageUpdate ? `
    // Message Edit Logger
    client.on(Events.MessageUpdate, async (oldMsg, newMsg) => {
      if (!newMsg.guild || newMsg.author?.bot || oldMsg.content === newMsg.content) return;
      const logChannel = getLogChannel(newMsg.guild);
      if (!logChannel) return;

      const embed = new EmbedBuilder()
        .setTitle('✏️ Message Edited')
        .setColor(0x38bdf8)
        .addFields(
          { name: 'Author', value: \`\${newMsg.author.tag}\`, inline: true },
          { name: 'Channel', value: \`<#\${newMsg.channel.id}>\`, inline: true },
          { name: 'Before', value: oldMsg.content ? oldMsg.content.slice(0, 500) : '*Empty*' },
          { name: 'After', value: newMsg.content ? newMsg.content.slice(0, 500) : '*Empty*' }
        )
        .setTimestamp();

      await logChannel.send({ embeds: [embed] }).catch(console.error);
    });` : ''}
  }
};`;

    codeEl.innerHTML = CodePreviewer.highlight(code, 'javascript');
  }
};

window.LoggingTool = LoggingTool;
