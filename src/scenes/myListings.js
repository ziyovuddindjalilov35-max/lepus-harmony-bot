// ═══════════════════════════════════════════════════════════════
// Lepus Harmony — My Listings Scene (Mening e'lonlarim)
// ═══════════════════════════════════════════════════════════════

const { Markup } = require('telegraf');
const RabbitModel = require('../models/rabbit');
const { EMOJI, LISTING_STATUS, BOOST_PRICE_UZS, BOOST_DURATION_HOURS } = require('../config/constants');
const { formatPrice, rabbitCard } = require('../utils/helpers');
const { myListingButtons, mainMenu } = require('../utils/keyboard');

/**
 * Mening e'lonlarim handlerlari
 */
function registerMyListingsHandlers(bot) {
  // ─── Mening e'lonlarimga kirish ───────────────────────────────
  bot.action('menu_my_listings', async (ctx) => {
    await ctx.answerCbQuery();
    await showMyListings(ctx);
  });

  bot.action('back_my_listings', async (ctx) => {
    await ctx.answerCbQuery();
    await showMyListings(ctx);
  });

  // ─── E'lonlarni ko'rsatish ────────────────────────────────────
  async function showMyListings(ctx) {
    try {
      const listings = await RabbitModel.findBySeller(ctx.from.id);
      const active = listings.filter(l => l.status === LISTING_STATUS.ACTIVE);
      const sold = listings.filter(l => l.status === LISTING_STATUS.SOLD);

      if (listings.length === 0) {
        const emptyText =
          `${EMOJI.package} *Mening e'lonlarim*\n\n` +
          `Sizda hali e'lon yo'q.\n` +
          `${EMOJI.house} Yangi e'lon berish uchun "Quyon sotish" tugmasini bosing.`;

        try {
          await ctx.editMessageText(emptyText, {
            parse_mode: 'Markdown',
            ...Markup.inlineKeyboard([
              [Markup.button.callback(`${EMOJI.house} Quyon sotish`, 'menu_sell')],
              [Markup.button.callback(`${EMOJI.back} Bosh sahifa`, 'back_main')],
            ]),
          });
        } catch (e) {
          await ctx.reply(emptyText, {
            parse_mode: 'Markdown',
            ...Markup.inlineKeyboard([
              [Markup.button.callback(`${EMOJI.house} Quyon sotish`, 'menu_sell')],
              [Markup.button.callback(`${EMOJI.back} Bosh sahifa`, 'back_main')],
            ]),
          });
        }
        return;
      }

      let text =
        `${EMOJI.package} *Mening e'lonlarim*\n` +
        `━━━━━━━━━━━━━━━━━━━\n\n` +
        `${EMOJI.check} Faol: ${active.length} ta\n` +
        `${EMOJI.handshake} Sotilgan: ${sold.length} ta\n\n`;

      if (active.length > 0) {
        text += `*Faol e'lonlar:*\n\n`;
        active.forEach((rabbit, i) => {
          const boost = rabbit.boostedUntil && new Date(rabbit.boostedUntil) > new Date()
            ? ` ${EMOJI.fire} TOP` : '';
          text += `${i + 1}. ${EMOJI.rabbit} *${rabbit.breed}*${boost}\n`;
          text += `   ${EMOJI.money} ${formatPrice(rabbit.price)} | 👁 ${rabbit.viewsCount} ko'rish\n\n`;
        });
      }

      const buttons = active.slice(0, 10).map((rabbit, i) => [
        Markup.button.callback(
          `${i + 1}. ${rabbit.breed} — Boshqarish`,
          `manage_${rabbit._id}`
        ),
      ]);

      buttons.push([Markup.button.callback(`${EMOJI.house} Yangi e'lon`, 'menu_sell')]);
      buttons.push([Markup.button.callback(`${EMOJI.back} Bosh sahifa`, 'back_main')]);

      try {
        await ctx.editMessageText(text, {
          parse_mode: 'Markdown',
          ...Markup.inlineKeyboard(buttons),
        });
      } catch (e) {
        await ctx.reply(text, {
          parse_mode: 'Markdown',
          ...Markup.inlineKeyboard(buttons),
        });
      }
    } catch (err) {
      console.error('My listings xatosi:', err);
      await ctx.reply(`${EMOJI.warning} Xatolik yuz berdi.`);
    }
  }

  // ─── E'lonni boshqarish ──────────────────────────────────────
  bot.action(/^manage_(.+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const listingId = ctx.match[1];

    try {
      const rabbit = await RabbitModel.findById(listingId);
      if (!rabbit || rabbit.sellerId !== ctx.from.id) {
        return ctx.reply(`${EMOJI.warning} E'lon topilmadi.`);
      }

      const boost = rabbit.boostedUntil && new Date(rabbit.boostedUntil) > new Date()
        ? `${EMOJI.fire} TOP (${new Date(rabbit.boostedUntil).toLocaleString('uz')})` : 'Yo\'q';

      let text =
        `${EMOJI.rabbit} *${rabbit.breed}*\n` +
        `━━━━━━━━━━━━━━━━━━━\n\n` +
        `${EMOJI.money} Narx: ${formatPrice(rabbit.price)}\n` +
        `👁 Ko'rishlar: ${rabbit.viewsCount}\n` +
        `${EMOJI.phone} Kontaktlar: ${rabbit.contactsCount}\n` +
        `${EMOJI.fire} Boost: ${boost}\n` +
        `📅 Yaratilgan: ${rabbit.createdAt.toLocaleDateString('uz')}\n\n` +
        `Nima qilmoqchisiz?`;

      await ctx.editMessageText(text, {
        parse_mode: 'Markdown',
        ...myListingButtons(listingId),
      });
    } catch (err) {
      console.error('Manage xatosi:', err);
    }
  });

  // ─── Boost (TEPAga chiqarish) ────────────────────────────────
  bot.action(/^boost_(.+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const listingId = ctx.match[1];

    try {
      await RabbitModel.boostListing(listingId, BOOST_DURATION_HOURS);

      await ctx.editMessageText(
        `${EMOJI.fire}${EMOJI.rocket} *E'lon TEPAga chiqarildi!*\n\n` +
        `Sizning e'loningiz ${BOOST_DURATION_HOURS} soat davomida bozor tepasida turadi.\n` +
        `${EMOJI.money} Narx: ${formatPrice(BOOST_PRICE_UZS)} (hozircha bepul)`,
        { parse_mode: 'Markdown', ...Markup.inlineKeyboard([
          [Markup.button.callback(`${EMOJI.back} Orqaga`, 'back_my_listings')],
        ])}
      );
    } catch (err) {
      console.error('Boost xatosi:', err);
    }
  });

  // ─── Sotildi deb belgilash ────────────────────────────────────
  bot.action(/^sold_(.+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const listingId = ctx.match[1];

    try {
      await RabbitModel.updateStatus(listingId, LISTING_STATUS.SOLD);

      await ctx.editMessageText(
        `${EMOJI.handshake} *E'lon "Sotildi" deb belgilandi!*\n\n` +
        `Tabriklaymiz! ${EMOJI.sparkle}`,
        { parse_mode: 'Markdown', ...Markup.inlineKeyboard([
          [Markup.button.callback(`${EMOJI.back} Mening e'lonlarim`, 'back_my_listings')],
          [Markup.button.callback(`${EMOJI.house} Bosh sahifa`, 'back_main')],
        ])}
      );
    } catch (err) {
      console.error('Sold xatosi:', err);
    }
  });

  // ─── O'chirish ────────────────────────────────────────────────
  bot.action(/^delete_(.+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const listingId = ctx.match[1];

    try {
      await RabbitModel.deleteListing(listingId);

      await ctx.editMessageText(
        `${EMOJI.cross} *E'lon o'chirildi.*`,
        { parse_mode: 'Markdown', ...Markup.inlineKeyboard([
          [Markup.button.callback(`${EMOJI.back} Mening e'lonlarim`, 'back_my_listings')],
          [Markup.button.callback(`${EMOJI.house} Bosh sahifa`, 'back_main')],
        ])}
      );
    } catch (err) {
      console.error('Delete xatosi:', err);
    }
  });
}

module.exports = { registerMyListingsHandlers };
