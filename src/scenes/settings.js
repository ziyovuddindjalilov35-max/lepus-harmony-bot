const { Markup } = require('telegraf');
const UserModel = require('../models/user');
const { EMOJI, REGIONS, SUBSCRIPTION_TIERS } = require('../config/constants');
const { formatPrice, formatRating } = require('../utils/helpers');

function registerSettingsHandlers(bot) {
  // Settings menyu
  bot.action('menu_settings', async (ctx) => {
    await ctx.answerCbQuery();
    const user = ctx.state.user;

    const tier = SUBSCRIPTION_TIERS[user.subscription || 'free'];
    let text = `${EMOJI.settings} *Sozlamalar*\n━━━━━━━━━━━━━━━━━━━\n\n`;
    text += `👤 *Ism:* ${user.name || 'Belgilanmagan'}\n`;
    text += `${EMOJI.pin} *Joylashuv:* ${user.location || 'Belgilanmagan'}\n`;
    text += `${EMOJI.crown} *Obuna:* ${tier.name}\n`;
    text += `${EMOJI.star} *Reyting:* ${formatRating(user.rating, user.ratingCount)}\n`;
    text += `${EMOJI.rabbit} *E'lonlar:* ${user.listingsCount} ta\n`;
    text += `${EMOJI.handshake} *Sotishlar:* ${user.salesCount} ta\n`;
    text += `${EMOJI.link} *Referal kod:* \`${user.referralCode}\`\n\n`;
    text += `Quyidagi sozlamalarni o'zgartiring:`;

    try {
      await ctx.editMessageText(text, {
        parse_mode: 'Markdown',
        ...Markup.inlineKeyboard([
          [Markup.button.callback(`${EMOJI.pin} Joylashuvni o'zgartirish`, 'settings_location')],
          [Markup.button.callback(`${EMOJI.crown} Obuna rejalari`, 'settings_subscription')],
          [Markup.button.callback(`${EMOJI.link} Referal tizimi`, 'settings_referral')],
          [Markup.button.callback(`${EMOJI.back} Bosh sahifa`, 'back_main')],
        ]),
      });
    } catch (e) {
      await ctx.reply(text, { parse_mode: 'Markdown' });
    }
  });

  // Joylashuv o'zgartirish
  bot.action('settings_location', async (ctx) => {
    await ctx.answerCbQuery();
    const buttons = REGIONS.map(r => [Markup.button.callback(r, `setloc_${r}`)]);
    buttons.push([Markup.button.callback(`${EMOJI.back} Orqaga`, 'menu_settings')]);

    await ctx.editMessageText(
      `${EMOJI.pin} *Viloyatingizni tanlang:*`,
      { parse_mode: 'Markdown', ...Markup.inlineKeyboard(buttons) }
    );
  });

  REGIONS.forEach((region) => {
    bot.action(`setloc_${region}`, async (ctx) => {
      await ctx.answerCbQuery();
      await UserModel.updateProfile(ctx.from.id, { location: region });
      ctx.state.user.location = region;

      await ctx.editMessageText(
        `${EMOJI.check} Joylashuv *${region}* ga o'zgartirildi!`,
        { parse_mode: 'Markdown', ...Markup.inlineKeyboard([
          [Markup.button.callback(`${EMOJI.back} Sozlamalar`, 'menu_settings')],
        ])}
      );
    });
  });

  // Obuna rejalari
  bot.action('settings_subscription', async (ctx) => {
    await ctx.answerCbQuery();
    const user = ctx.state.user;
    let text = `${EMOJI.crown} *Obuna rejalari*\n━━━━━━━━━━━━━━━━━━━\n\n`;
    text += `Hozirgi obunangiz: *${SUBSCRIPTION_TIERS[user.subscription || 'free'].name}*\n\n`;

    Object.entries(SUBSCRIPTION_TIERS).forEach(([key, tier]) => {
      const current = key === (user.subscription || 'free') ? ' ✅ (Hozirgi)' : '';
      text += `${EMOJI.sparkle} *${tier.name}*${current}\n`;
      text += `   E'lonlar: ${tier.maxListings} ta\n`;
      text += `   Boostlar: ${tier.boostsPerMonth}/oy\n`;
      text += `   Narx: ${tier.priceUZS === 0 ? 'Bepul' : formatPrice(tier.priceUZS) + '/oy'}\n\n`;
    });

    text += `${EMOJI.info} _To'lov tizimi tez orada ishga tushadi._`;

    try {
      await ctx.editMessageText(text, {
        parse_mode: 'Markdown',
        ...Markup.inlineKeyboard([
          [Markup.button.callback(`${EMOJI.back} Sozlamalar`, 'menu_settings')],
        ]),
      });
    } catch (e) {
      await ctx.reply(text, { parse_mode: 'Markdown' });
    }
  });

  // Referal tizimi
  bot.action('settings_referral', async (ctx) => {
    await ctx.answerCbQuery();
    const user = ctx.state.user;

    let text = `${EMOJI.link} *Referal tizimi*\n━━━━━━━━━━━━━━━━━━━\n\n`;
    text += `Sizning referal kodingiz: \`${user.referralCode}\`\n\n`;
    text += `Do'stlaringizga yuboring! Ular ro'yxatdan o'tganda siz va do'stingiz `;
    text += `*50% chegirma* olasiz! ${EMOJI.sparkle}\n\n`;
    text += `${EMOJI.megaphone} Ulashish uchun quyidagi havolani yuboring:\n`;
    text += `\`https://t.me/lepus_harmony_bot?start=ref_${user.referralCode}\``;

    try {
      await ctx.editMessageText(text, {
        parse_mode: 'Markdown',
        ...Markup.inlineKeyboard([
          [Markup.button.callback(`${EMOJI.back} Sozlamalar`, 'menu_settings')],
        ]),
      });
    } catch (e) {
      await ctx.reply(text, { parse_mode: 'Markdown' });
    }
  });
}

module.exports = { registerSettingsHandlers };
