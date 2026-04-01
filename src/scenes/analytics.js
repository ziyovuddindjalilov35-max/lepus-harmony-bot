const { Markup } = require('telegraf');
const RabbitModel = require('../models/rabbit');
const { EMOJI } = require('../config/constants');
const { formatPrice } = require('../utils/helpers');

function registerAnalyticsHandlers(bot) {
  bot.action('menu_analytics', async (ctx) => {
    await ctx.answerCbQuery();
    try {
      const breedStats = await RabbitModel.getBreedStats();
      const regionStats = await RabbitModel.getRegionStats();
      const totalListings = breedStats.reduce((sum, b) => sum + b.count, 0);

      let text = `${EMOJI.chart} *Bozor tahlili*\n━━━━━━━━━━━━━━━━━━━\n\n`;
      text += `${EMOJI.rabbit} Jami faol e'lonlar: *${totalListings}* ta\n\n`;

      if (breedStats.length > 0) {
        text += `${EMOJI.trophy} *Eng mashhur zotlar:*\n\n`;
        breedStats.slice(0, 8).forEach((stat, i) => {
          const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`;
          text += `${medal} *${stat._id || 'Nomalum'}* — ${stat.count} ta\n`;
          text += `   ${EMOJI.money} O'rtacha: ${formatPrice(Math.round(stat.avgPrice))}\n\n`;
        });
      } else {
        text += `${EMOJI.info} Hali e'lonlar yo'q.\n\n`;
      }

      if (regionStats.length > 0) {
        text += `${EMOJI.pin} *Viloyatlar:*\n\n`;
        regionStats.slice(0, 8).forEach((stat) => {
          text += `📍 *${stat._id || 'Nomalum'}* — ${stat.count} ta\n`;
        });
      }

      try {
        await ctx.editMessageText(text, {
          parse_mode: 'Markdown',
          ...Markup.inlineKeyboard([
            [Markup.button.callback('🔄 Yangilash', 'menu_analytics')],
            [Markup.button.callback(`${EMOJI.back} Bosh sahifa`, 'back_main')],
          ]),
        });
      } catch (e) {
        await ctx.reply(text, {
          parse_mode: 'Markdown',
          ...Markup.inlineKeyboard([
            [Markup.button.callback('🔄 Yangilash', 'menu_analytics')],
            [Markup.button.callback(`${EMOJI.back} Bosh sahifa`, 'back_main')],
          ]),
        });
      }
    } catch (err) {
      console.error('Analytics xatosi:', err);
      await ctx.reply(`${EMOJI.warning} Statistikani yuklashda xatolik.`);
    }
  });
}

module.exports = { registerAnalyticsHandlers };
