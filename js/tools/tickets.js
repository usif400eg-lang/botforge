/**
 * BotForge Ticket System Builder
 */
const TicketTool = {
  config: {
    categoryName: 'Tickets',
    supportRole: 'Support Staff',
    panelTitle: '📩 Open a Support Ticket',
    panelDesc: 'Click the button below to connect with a staff member in a private ticket channel.',
    namingFormat: 'ticket-{username}',
    saveTranscript: true,
    requireCloseConfirm: true
  },

  init() {
    this.bindEvents();
    this.updateCode();
  },

  bindEvents() {
    const bind = (id, key, isBool = false) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', () => {
          this.config[key] = isBool ? el.checked : el.value;
          this.updateCode();
        });
      }
    };

    bind('ticket-cfg-cat', 'categoryName');
    bind('ticket-cfg-role', 'supportRole');
    bind('ticket-cfg-title', 'panelTitle');
    bind('ticket-cfg-desc', 'panelDesc');
    bind('ticket-cfg-naming', 'namingFormat');
    bind('ticket-cfg-transcript', 'saveTranscript', true);
    bind('ticket-cfg-confirm', 'requireCloseConfirm', true);
  },

  updateCode() {
    const codeEl = document.getElementById('tickets-code-preview');
    if (!codeEl) return;

    const code = `/**
 * BotForge Support Ticket Handler
 */
const { ChannelType, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
  async createTicket(interaction) {
    const guild = interaction.guild;
    const user = interaction.user;

    // 1. Find or create ticket category
    let category = guild.channels.cache.find(c => c.name === '${this.config.categoryName}' && c.type === ChannelType.GuildCategory);
    if (!category) {
      category = await guild.channels.create({
        name: '${this.config.categoryName}',
        type: ChannelType.GuildCategory
      });
    }

    // 2. Find support role
    const supportRole = guild.roles.cache.find(r => r.name === '${this.config.supportRole}');

    // 3. Create private channel
    const channelName = '${this.config.namingFormat}'.replace('{username}', user.username.toLowerCase());
    const channel = await guild.channels.create({
      name: channelName,
      type: ChannelType.GuildText,
      parent: category.id,
      permissionOverwrites: [
        {
          id: guild.id,
          deny: [PermissionFlagsBits.ViewChannel]
        },
        {
          id: user.id,
          allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.AttachFiles]
        },
        ...(supportRole ? [{
          id: supportRole.id,
          allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages]
        }] : [])
      ]
    });

    const embed = new EmbedBuilder()
      .setTitle('🎫 Ticket Opened')
      .setDescription(\`Welcome <@\${user.id}>! A member of the **${this.config.supportRole}** team will assist you shortly.\`)
      .setColor(0x38bdf8)
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('btn_close_ticket')
        .setLabel('Close Ticket')
        .setEmoji('🔒')
        .setStyle(ButtonStyle.Danger)
    );

    await channel.send({ content: \`<@\${user.id}>\`, embeds: [embed], components: [row] });
    await interaction.reply({ content: \`✅ Your ticket has been created: <#\${channel.id}>\`, ephemeral: true });
  }
};`;

    codeEl.innerHTML = CodePreviewer.highlight(code, 'javascript');
  }
};

window.TicketTool = TicketTool;
