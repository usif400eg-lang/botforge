/**
 * BotForge Discord Slash Command Generator
 */
const DiscordTool = {
  generateSlashCode(config) {
    const name = (config.name || 'custom-command').toLowerCase().replace(/[^a-z0-9_-]/g, '');
    const desc = config.description || 'Custom command created with BotForge';
    const lang = config.language || 'javascript';
    const ephemeral = config.ephemeral ? 'true' : 'false';
    const permission = config.permission || 'SendMessages';

    if (lang === 'typescript') {
      return `import { SlashCommandBuilder, ChatInputCommandInteraction, PermissionFlagsBits, EmbedBuilder } from 'discord.js';
import { Command } from '../../types';

export const command: Command = {
  data: new SlashCommandBuilder()
    .setName('${name}')
    .setDescription('${desc}')
    .setDefaultMemberPermissions(PermissionFlagsBits.${permission}),
  async execute(interaction: ChatInputCommandInteraction) {
    const embed = new EmbedBuilder()
      .setTitle('⚡ Command Executed')
      .setDescription('Successfully executed **/${name}**.')
      .setColor(0x38bdf8)
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: ${ephemeral} });
  }
};
`;
    }

    if (lang === 'python') {
      return `import disnake
from disnake.ext import commands

class ${name.charAt(0).toUpperCase() + name.slice(1)}Command(commands.Cog):
    def __init__(self, bot: commands.Bot):
        self.bot = bot

    @commands.slash_command(
        name="${name}",
        description="${desc}"
    )
    async def ${name}(self, inter: disnake.ApplicationCommandInteraction):
        embed = disnake.Embed(
            title="⚡ Command Executed",
            description="Successfully executed **/${name}**.",
            color=disnake.Color.blurple()
        )
        await inter.response.send_message(embed=embed, ephemeral=${ephemeral === 'true' ? 'True' : 'False'})

def setup(bot: commands.Bot):
    bot.add_cog(${name.charAt(0).toUpperCase() + name.slice(1)}Command(bot))
`;
    }

    // Default: JavaScript
    return `const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('${name}')
    .setDescription('${desc}')
    .setDefaultMemberPermissions(PermissionFlagsBits.${permission}),
  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setTitle('⚡ Command Executed')
      .setDescription('Successfully executed **/${name}**.')
      .setColor(0x38bdf8)
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: ${ephemeral} });
  }
};
`;
  }
};

window.DiscordTool = DiscordTool;
