// ═══════════════════════════════════════════════════════════════
// Lepus Harmony — Start Scene (Bosh sahifa)
// ═══════════════════════════════════════════════════════════════

const { EMOJI } = require('../config/constants');
const { mainMenu } = require('../utils/keyboard');
const { formatRating } = require('../utils/helpers');

/**
 * /start komandasi va bosh sahifa
 */
function registerStartHandlers(bot) {
  // ─── /start komandasi ────────────────────────────────────────
  bot.start(async (ctx) => {
    const user = ctx.state.user;
    const name = user?.name || ctx.from.first_name || 'Do\'st';

    const welcomeText =
      `${EMOJI.rabbit}${EMOJI.sparkle} *Lepus Harmony ga xush kelibsiz!*\n\n` +
      `Salom, *${name}*! ${EMOJI.heart}\n\n` +
      `Bu yerda siz:\n` +
      `${EMOJI.carrot} Quyon sotib olishingiz\n` +
      `${EMOJI.house} Quyon sotishingiz\n` +
      `${EMOJI.chart} Bozor narxlarini tahlil qilishingiz\n` +
      `${EMOJI.shield} Ishonchli sotuvchilarni topishingiz mumkin\n\n` +
      `─────────────────────────\n` +
      `${EMOJI.rocket} *Quyidagi tugmalardan birini tanlang:*`;

    await ctx.reply(welcomeText, {
      parse_mode: 'Markdown',
      ...mainMenu(),
    });
  });

  // ─── Bosh sahifaga qaytish ────────────────────────────────────
  bot.action('back_main', async (ctx) => {
    await ctx.answerCbQuery();
    const user = ctx.state.user;
    const name = user?.name || ctx.from.first_name || 'Do\'st';

    const menuText =
      `${EMOJI.rabbit} *Lepus Harmony — Bosh sahifa*\n\n` +
      `Salom, *${name}*! ${EMOJI.sparkle}\n\n` +
      `${EMOJI.rocket} *Quyidagi tugmalardan birini tanlang:*`;

    try {
      await ctx.editMessageText(menuText, {
        parse_mode: 'Markdown',
        ...mainMenu(),
      });
    } catch (e) {
      await ctx.reply(menuText, {
        parse_mode: 'Markdown',
        ...mainMenu(),
      });
    }
  });

  // ─── /help komandasi ─────────────────────────────────────────
  bot.help(async (ctx) => {
    const helpText =
      `${EMOJI.info} *Yordam — Lepus Harmony*\n\n` +
      `*Asosiy buyruqlar:*\n` +
      `/start — Botni qayta ishga tushirish\n` +
      `/help — Yordam\n\n` +
      `*Qanday ishlaydi?*\n\n` +
      `1️⃣ *Sotib olish:* "${EMOJI.carrot} Quyon sotib olish" tugmasini bosing, ` +
      `zot, viloyat yoki narx bo'yicha filtrlang.\n\n` +
      `2️⃣ *Sotish:* "${EMOJI.house} Quyon sotish" tugmasini bosing va ` +
      `qadamma-qadam e'lon yarating.\n\n` +
      `3️⃣ *Bozor tahlili:* Narxlar, eng mashhur zotlar va viloyatlar statistikasini ko'ring.\n\n` +
      `4️⃣ *Sozlamalar:* Profilingizni tahrirlang, joylashuvingizni belgilang.\n\n` +
      `─────────────────────────\n` +
      `${EMOJI.shield} Savol va takliflar uchun: @lepus_support`;

    await ctx.reply(helpText, {
      parse_mode: 'Markdown',
      ...mainMenu(),
    });
  });

  // ─── Noop handler (pagination info tugmasi) ───────────────────
  bot.action('noop', async (ctx) => {
    await ctx.answerCbQuery();
  });
}

module.exports = { registerStartHandlers };
