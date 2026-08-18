/**
 * BotForge Telegram Command Generator
 */
const TelegramTool = {
  generateCommandHandler(config) {
    const cmd = (config.command || 'custom').toLowerCase().replace(/[^a-z0-9_]/g, '');
    const desc = config.description || 'Custom Telegram command';
    const lang = config.language || 'python';
    const adminOnly = config.adminOnly ? true : false;

    if (lang === 'python') {
      return `from aiogram import Router, types
from aiogram.filters import Command

router = Router()

@router.message(Command("${cmd}"))
async def handle_${cmd}(message: types.Message):
    ${adminOnly ? `
    # Check admin privileges
    member = await message.chat.get_member(message.from_user.id)
    if member.status not in ["administrator", "creator"]:
        await message.reply("⛔ This command is restricted to chat administrators.")
        return
` : ''}
    await message.reply(
        "⚡ <b>Command /${cmd} Executed!</b>\\n\\n"
        "${desc}"
    )
`;
    }

    // Node.js / Telegraf
    return `const { Composer } = require('telegraf');

const composer = new Composer();

composer.command('${cmd}', async (ctx) => {
  ${adminOnly ? `
  const chatMember = await ctx.getChatMember(ctx.from.id);
  if (!['administrator', 'creator'].includes(chatMember.status)) {
    return ctx.reply('⛔ This command is restricted to administrators.');
  }
  ` : ''}
  await ctx.reply('⚡ <b>/${cmd} executed:</b> ${desc}', { parse_mode: 'HTML' });
});

module.exports = composer;
`;
  }
};

window.TelegramTool = TelegramTool;
