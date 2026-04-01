// ═══════════════════════════════════════════════════════════════
// Lepus Harmony — Marketplace Scene (Sotib olish)
// ═══════════════════════════════════════════════════════════════

const { Markup } = require('telegraf');
const RabbitModel = require('../models/rabbit');
const UserModel = require('../models/user');
const { EMOJI, BREEDS, REGIONS } = require('../config/constants');
const { rabbitCard, formatPrice, formatRating } = require('../utils/helpers');
const {
  filterMenu,
  breedKeyboard,
  regionKeyboard,
  priceFilterKeyboard,
  paginationButtons,
  backButton,
  listingDetailButtons,
} = require('../utils/keyboard');

// Sessiya ma'lumotlarini saqlash (in-memory)
const userSessions = new Map();

function getSession(userId) {
  if (!userSessions.has(userId)) {
    userSessions.set(userId, { filters: {}, page: 1 });
  }
  return userSessions.get(userId);
}

/**
 * Marketplace handlerlari
 */
function registerMarketplaceHandlers(bot) {
  // ─── Bozorga kirish ───────────────────────────────────────────
  bot.action('menu_buy', async (ctx) => {
    await ctx.answerCbQuery();
    const session = getSession(ctx.from.id);
    session.filters = {};
    session.page = 1;

    const text =
      `${EMOJI.carrot} *Quyon bozori*\n\n` +
      `Quyidagi filtrlardan foydalanib quyonlarni toping:\n\n` +
      `${EMOJI.rabbit} Zoti bo'yicha — masalan: Kaliforniya, Rex\n` +
      `${EMOJI.pin} Viloyat bo'yicha — joylashuvingizga yaqin\n` +
      `${EMOJI.money} Narxi bo'yicha — byudjetingizga mos\n\n` +
      `Yoki barcha faol e'lonlarni ko'ring.`;

    try {
      await ctx.editMessageText(text, {
        parse_mode: 'Markdown',
        ...filterMenu(),
      });
    } catch (e) {
      await ctx.reply(text, {
        parse_mode: 'Markdown',
        ...filterMenu(),
      });
    }
  });

  // ─── Filtr menyusiga qaytish ──────────────────────────────────
  bot.action('back_filter', async (ctx) => {
    await ctx.answerCbQuery();
    const text =
      `${EMOJI.carrot} *Quyon bozori — Filtrlar*\n\n` +
      `Quyidagi filtrlardan birini tanlang:`;

    try {
      await ctx.editMessageText(text, {
        parse_mode: 'Markdown',
        ...filterMenu(),
      });
    } catch (e) {
      await ctx.reply(text, {
        parse_mode: 'Markdown',
        ...filterMenu(),
      });
    }
  });

  // ─── Zot bo'yicha filtr ──────────────────────────────────────
  bot.action('filter_breed', async (ctx) => {
    await ctx.answerCbQuery();
    await ctx.editMessageText(
      `${EMOJI.rabbit} *Zotni tanlang:*`,
      { parse_mode: 'Markdown', ...breedKeyboard() }
    );
  });

  // Zot tanlanganda
  BREEDS.forEach((breed) => {
    bot.action(`breed_${breed}`, async (ctx) => {
      await ctx.answerCbQuery();
      const session = getSession(ctx.from.id);
      session.filters = { breed };
      session.page = 1;
      await showListings(ctx, session);
    });
  });

  // ─── Viloyat bo'yicha filtr ──────────────────────────────────
  bot.action('filter_region', async (ctx) => {
    await ctx.answerCbQuery();
    await ctx.editMessageText(
      `${EMOJI.pin} *Viloyatni tanlang:*`,
      { parse_mode: 'Markdown', ...regionKeyboard() }
    );
  });

  // Viloyat tanlanganda
  REGIONS.forEach((region) => {
    bot.action(`region_${region}`, async (ctx) => {
      await ctx.answerCbQuery();
      const session = getSession(ctx.from.id);
      session.filters = { location: region };
      session.page = 1;
      await showListings(ctx, session);
    });
  });

  // ─── Narx bo'yicha filtr ────────────────────────────────────
  bot.action('filter_price', async (ctx) => {
    await ctx.answerCbQuery();
    await ctx.editMessageText(
      `${EMOJI.money} *Narx oralig'ini tanlang:*`,
      { parse_mode: 'Markdown', ...priceFilterKeyboard() }
    );
  });

  // Narx oralig'i tanlanganda
  bot.action(/^price_(\d+)_(\d+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const minPrice = parseInt(ctx.match[1]);
    const maxPrice = parseInt(ctx.match[2]);

    const session = getSession(ctx.from.id);
    session.filters = {};
    if (minPrice > 0) session.filters.minPrice = minPrice;
    if (maxPrice > 0) session.filters.maxPrice = maxPrice;
    session.page = 1;
    await showListings(ctx, session);
  });

  // ─── Barchasini ko'rish ──────────────────────────────────────
  bot.action('filter_all', async (ctx) => {
    await ctx.answerCbQuery();
    const session = getSession(ctx.from.id);
    session.filters = {};
    session.page = 1;
    await showListings(ctx, session);
  });

  // ─── Sahifalash ──────────────────────────────────────────────
  bot.action(/^page_(\d+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const page = parseInt(ctx.match[1]);
    const session = getSession(ctx.from.id);
    session.page = page;
    await showListings(ctx, session);
  });

  // ─── Bozorga qaytish ─────────────────────────────────────────
  bot.action('back_marketplace', async (ctx) => {
    await ctx.answerCbQuery();
    const session = getSession(ctx.from.id);
    await showListings(ctx, session);
  });

  // ─── E'lon detali ────────────────────────────────────────────
  bot.action(/^detail_(.+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const listingId = ctx.match[1];

    try {
      const rabbit = await RabbitModel.findById(listingId);
      if (!rabbit) {
        return ctx.answerCbQuery('E\'lon topilmadi', { show_alert: true });
      }

      await RabbitModel.incrementViews(listingId);

      // Sotuvchi ma'lumotlari
      const seller = await UserModel.findByTelegramId(rabbit.sellerId);
      const sellerRating = seller ? formatRating(seller.rating, seller.ratingCount) : 'Noma\'lum';
      const verified = seller?.isVerified ? ` ${EMOJI.shield} Tasdiqlangan` : '';

      let text =
        `${EMOJI.rabbit} *${rabbit.breed}*\n` +
        `━━━━━━━━━━━━━━━━━━━\n\n` +
        `${EMOJI.money} *Narxi:* ${formatPrice(rabbit.price)}\n`;

      if (rabbit.gender) {
        const g = rabbit.gender === 'male' ? '♂️ Erkak' : '♀️ Urg\'ochi';
        text += `👤 *Jinsi:* ${g}\n`;
      }
      if (rabbit.age) text += `${EMOJI.clock} *Yoshi:* ${rabbit.age} oy\n`;
      if (rabbit.weight) text += `${EMOJI.weight} *Vazni:* ${rabbit.weight} kg\n`;
      if (rabbit.location) text += `${EMOJI.pin} *Joylashuv:* ${rabbit.location}\n`;
      if (rabbit.description) text += `\n📝 ${rabbit.description}\n`;

      text += `\n━━━━━━━━━━━━━━━━━━━\n`;
      text += `${EMOJI.crown} *Sotuvchi:* ${rabbit.sellerName || 'Noma\'lum'}${verified}\n`;
      text += `${EMOJI.star} ${sellerRating}\n`;
      text += `👁 Ko'rishlar: ${rabbit.viewsCount + 1}`;

      if (rabbit.photoFileId) {
        await ctx.replyWithPhoto(rabbit.photoFileId, {
          caption: text,
          parse_mode: 'Markdown',
          ...listingDetailButtons(listingId, rabbit.sellerId),
        });
      } else {
        try {
          await ctx.editMessageText(text, {
            parse_mode: 'Markdown',
            ...listingDetailButtons(listingId, rabbit.sellerId),
          });
        } catch (e) {
          await ctx.reply(text, {
            parse_mode: 'Markdown',
            ...listingDetailButtons(listingId, rabbit.sellerId),
          });
        }
      }
    } catch (err) {
      console.error('Detail xatosi:', err);
      await ctx.reply(`${EMOJI.warning} Xatolik yuz berdi. Qaytadan urinib ko'ring.`);
    }
  });

  // ─── Sotuvchi bilan bog'lanish ────────────────────────────────
  bot.action(/^contact_(.+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const listingId = ctx.match[1];

    try {
      const rabbit = await RabbitModel.findById(listingId);
      if (!rabbit) return;

      await RabbitModel.incrementContacts(listingId);

      let contactText = `${EMOJI.phone} *Sotuvchi bilan bog'lanish*\n\n`;
      contactText += `${EMOJI.crown} *Sotuvchi:* ${rabbit.sellerName || 'Noma\'lum'}\n`;

      if (rabbit.sellerUsername) {
        contactText += `${EMOJI.link} Telegram: @${rabbit.sellerUsername}\n`;
        contactText += `\n[Yozish uchun bosing](https://t.me/${rabbit.sellerUsername})`;
      } else {
        contactText += `\n${EMOJI.info} Sotuvchi username'ini ko'rsatmagan.\n`;
        contactText += `Iltimos, bot orqali xabar yuboring.`;
      }

      await ctx.reply(contactText, { parse_mode: 'Markdown' });
    } catch (err) {
      console.error('Contact xatosi:', err);
    }
  });
}

/**
 * E'lonlarni ko'rsatish
 */
async function showListings(ctx, session) {
  try {
    const result = await RabbitModel.findListings(session.filters, session.page);

    if (result.total === 0) {
      const noResultText =
        `${EMOJI.rabbit} *Natija topilmadi*\n\n` +
        `Hozircha bu filtr bo'yicha e'lon yo'q.\n` +
        `Boshqa filtr bilan urinib ko'ring.`;

      try {
        await ctx.editMessageText(noResultText, {
          parse_mode: 'Markdown',
          ...Markup.inlineKeyboard([
            [Markup.button.callback(`${EMOJI.back} Filtrlarga qaytish`, 'back_filter')],
            [Markup.button.callback(`${EMOJI.house} Bosh sahifa`, 'back_main')],
          ]),
        });
      } catch (e) {
        await ctx.reply(noResultText, {
          parse_mode: 'Markdown',
          ...Markup.inlineKeyboard([
            [Markup.button.callback(`${EMOJI.back} Filtrlarga qaytish`, 'back_filter')],
            [Markup.button.callback(`${EMOJI.house} Bosh sahifa`, 'back_main')],
          ]),
        });
      }
      return;
    }

    // Filtr sarlavhasi
    let filterInfo = '';
    if (session.filters.breed) filterInfo = `Zoti: ${session.filters.breed}`;
    else if (session.filters.location) filterInfo = `Viloyat: ${session.filters.location}`;
    else if (session.filters.minPrice || session.filters.maxPrice) {
      const min = session.filters.minPrice ? formatPrice(session.filters.minPrice) : '0';
      const max = session.filters.maxPrice ? formatPrice(session.filters.maxPrice) : '∞';
      filterInfo = `Narx: ${min} — ${max}`;
    }
    else filterInfo = 'Barcha e\'lonlar';

    let text = `${EMOJI.carrot} *Quyon bozori*\n`;
    text += `📋 ${filterInfo} (${result.total} ta)\n`;
    text += `━━━━━━━━━━━━━━━━━━━\n\n`;

    result.items.forEach((rabbit, i) => {
      text += rabbitCard(rabbit, i) + '\n';
    });

    // Tugmalar: har bir quyon uchun detail + pagination
    const buttons = result.items.map((rabbit, i) => [
      Markup.button.callback(
        `${i + 1}. ${rabbit.breed} — ${formatPrice(rabbit.price)}`,
        `detail_${rabbit._id}`
      ),
    ]);

    // Pagination
    if (result.totalPages > 1) {
      buttons.push(paginationButtons(result.page, result.totalPages));
    }

    buttons.push([Markup.button.callback(`${EMOJI.back} Filtrlarga qaytish`, 'back_filter')]);
    buttons.push([Markup.button.callback(`${EMOJI.house} Bosh sahifa`, 'back_main')]);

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
    console.error('Listings xatosi:', err);
    await ctx.reply(`${EMOJI.warning} Xatolik yuz berdi. Qaytadan urinib ko'ring.`);
  }
}

module.exports = { registerMarketplaceHandlers };
