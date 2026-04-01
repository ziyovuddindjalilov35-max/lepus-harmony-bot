// ═══════════════════════════════════════════════════════════════
// Lepus Harmony — Sell Scene (E'lon berish wizard)
// ═══════════════════════════════════════════════════════════════

const { Markup } = require('telegraf');
const RabbitModel = require('../models/rabbit');
const UserModel = require('../models/user');
const { EMOJI, BREEDS, REGIONS, SUBSCRIPTION_TIERS } = require('../config/constants');
const { formatPrice } = require('../utils/helpers');
const { sellBreedKeyboard, sellRegionKeyboard, genderKeyboard, confirmButtons, mainMenu } = require('../utils/keyboard');

// Wizard holatlari
const wizardStates = new Map();

function getWizard(userId) {
  if (!wizardStates.has(userId)) {
    wizardStates.set(userId, { step: null, data: {} });
  }
  return wizardStates.get(userId);
}

function clearWizard(userId) {
  wizardStates.delete(userId);
}

/**
 * Sotish handlerlari
 */
function registerSellHandlers(bot) {
  // ─── Sotish menyusiga kirish ──────────────────────────────────
  bot.action('menu_sell', async (ctx) => {
    await ctx.answerCbQuery();
    const user = ctx.state.user;

    // Listing limit tekshirish
    const tier = SUBSCRIPTION_TIERS[user.subscription || 'free'];
    if (user.listingsCount >= tier.maxListings) {
      const limitText =
        `${EMOJI.warning} *E'lon limiti tugadi!*\n\n` +
        `Sizning "${tier.name}" obunangiz ${tier.maxListings} ta e'longa ruxsat beradi.\n` +
        `Hozirda ${user.listingsCount} ta faol e'loningiz bor.\n\n` +
        `${EMOJI.rocket} Ko'proq e'lon berish uchun obunangizni yangilang!`;

      try {
        await ctx.editMessageText(limitText, {
          parse_mode: 'Markdown',
          ...Markup.inlineKeyboard([
            [Markup.button.callback(`${EMOJI.crown} Obunani yangilash`, 'menu_settings')],
            [Markup.button.callback(`${EMOJI.back} Orqaga`, 'back_main')],
          ]),
        });
      } catch (e) {
        await ctx.reply(limitText, { parse_mode: 'Markdown' });
      }
      return;
    }

    // Wizard boshlash
    const wizard = getWizard(ctx.from.id);
    wizard.step = 'breed';
    wizard.data = {};

    const text =
      `${EMOJI.house} *Yangi e'lon yaratish*\n\n` +
      `Qadamma-qadam e'lon yaratamiz.\n\n` +
      `${EMOJI.rabbit} *1-qadam:* Quyon zotini tanlang:`;

    try {
      await ctx.editMessageText(text, {
        parse_mode: 'Markdown',
        ...sellBreedKeyboard(),
      });
    } catch (e) {
      await ctx.reply(text, {
        parse_mode: 'Markdown',
        ...sellBreedKeyboard(),
      });
    }
  });

  // ─── 1-qadam: Zot tanlash (sotish uchun) ─────────────────────
  BREEDS.forEach((breed) => {
    bot.action(`sell_breed_${breed}`, async (ctx) => {
      await ctx.answerCbQuery();
      const wizard = getWizard(ctx.from.id);
      wizard.data.breed = breed;
      wizard.step = 'gender';

      await ctx.editMessageText(
        `${EMOJI.check} Zot: *${breed}*\n\n` +
        `👤 *2-qadam:* Jinsini tanlang:`,
        { parse_mode: 'Markdown', ...genderKeyboard() }
      );
    });
  });

  // Breed tanlash handler'ini sell uchun ham ulash
  // (breedKeyboard da breed_ prefiksi ishlatilgan, sell uchun)
  // Bu marketplace dagi breed bilan conflict bo'lmasligi uchun,
  // wizardda bo'lsa sell flow sifatida ko'ramiz

  // ─── 2-qadam: Jins tanlash ───────────────────────────────────
  bot.action(/^gender_(male|female)$/, async (ctx) => {
    const wizard = getWizard(ctx.from.id);
    if (wizard.step !== 'gender') return ctx.answerCbQuery();
    await ctx.answerCbQuery();

    wizard.data.gender = ctx.match[1];
    wizard.step = 'price';

    const genderText = ctx.match[1] === 'male' ? '♂️ Erkak' : '♀️ Urg\'ochi';

    await ctx.editMessageText(
      `${EMOJI.check} Jinsi: *${genderText}*\n\n` +
      `${EMOJI.money} *3-qadam:* Narxni kiriting (so'mda):\n\n` +
      `Masalan: \`150000\` yoki \`1500000\`\n` +
      `Kelishiladi deb yozish ham mumkin.`,
      { parse_mode: 'Markdown' }
    );
  });

  // ─── 3-qadam: Narx kiritish (matn orqali) ───────────────────
  // Matn handler - faqat wizard da price bosqichida ishlaydi
  bot.on('text', async (ctx, next) => {
    const wizard = getWizard(ctx.from.id);

    if (wizard.step === 'price') {
      const input = ctx.message.text.trim();
      let price = null;

      if (input.toLowerCase() === 'kelishiladi') {
        price = 0;
      } else {
        price = parseInt(input.replace(/\s/g, ''));
        if (isNaN(price) || price < 0) {
          return ctx.reply(
            `${EMOJI.warning} Noto'g'ri narx! Raqam kiriting yoki "Kelishiladi" deb yozing.\n` +
            `Masalan: \`150000\``,
            { parse_mode: 'Markdown' }
          );
        }
      }

      wizard.data.price = price;
      wizard.step = 'age';

      await ctx.reply(
        `${EMOJI.check} Narx: *${price === 0 ? 'Kelishiladi' : formatPrice(price)}*\n\n` +
        `${EMOJI.clock} *4-qadam:* Yoshini kiriting (oyda):\n\n` +
        `Masalan: \`3\` (3 oylik) yoki \`12\` (1 yillik)\n` +
        `O'tkazib yuborish uchun "skip" yozing.`,
        { parse_mode: 'Markdown' }
      );
      return;
    }

    if (wizard.step === 'age') {
      const input = ctx.message.text.trim();

      if (input.toLowerCase() === 'skip') {
        wizard.data.age = null;
      } else {
        const age = parseInt(input);
        if (isNaN(age) || age < 0 || age > 120) {
          return ctx.reply(`${EMOJI.warning} Noto'g'ri yosh! 0-120 oralig'ida raqam kiriting yoki "skip" yozing.`);
        }
        wizard.data.age = age;
      }

      wizard.step = 'weight';

      await ctx.reply(
        `${EMOJI.check} Yosh: *${wizard.data.age ? wizard.data.age + ' oy' : 'Ko\'rsatilmagan'}*\n\n` +
        `${EMOJI.weight} *5-qadam:* Vaznini kiriting (kg):\n\n` +
        `Masalan: \`2.5\` yoki \`4\`\n` +
        `O'tkazib yuborish uchun "skip" yozing.`,
        { parse_mode: 'Markdown' }
      );
      return;
    }

    if (wizard.step === 'weight') {
      const input = ctx.message.text.trim();

      if (input.toLowerCase() === 'skip') {
        wizard.data.weight = null;
      } else {
        const weight = parseFloat(input);
        if (isNaN(weight) || weight <= 0 || weight > 30) {
          return ctx.reply(`${EMOJI.warning} Noto'g'ri vazn! 0-30 kg oralig'ida kiriting yoki "skip" yozing.`);
        }
        wizard.data.weight = weight;
      }

      wizard.step = 'location';

      await ctx.reply(
        `${EMOJI.check} Vazn: *${wizard.data.weight ? wizard.data.weight + ' kg' : 'Ko\'rsatilmagan'}*\n\n` +
        `${EMOJI.pin} *6-qadam:* Viloyatni tanlang:`,
        { parse_mode: 'Markdown', ...sellRegionKeyboard() }
      );
      return;
    }

    if (wizard.step === 'description') {
      const input = ctx.message.text.trim();

      if (input.toLowerCase() === 'skip') {
        wizard.data.description = '';
      } else {
        if (input.length > 500) {
          return ctx.reply(`${EMOJI.warning} Izoh 500 ta belgidan oshmasin. Hozir: ${input.length}`);
        }
        wizard.data.description = input;
      }

      wizard.step = 'photo';

      await ctx.reply(
        `${EMOJI.check} Izoh: *${wizard.data.description || 'Yo\'q'}*\n\n` +
        `${EMOJI.camera} *8-qadam:* Quyon suratini yuboring:\n\n` +
        `O'tkazib yuborish uchun "skip" yozing.`,
        { parse_mode: 'Markdown' }
      );
      return;
    }

    if (wizard.step === 'photo') {
      if (ctx.message.text.trim().toLowerCase() === 'skip') {
        wizard.data.photoFileId = null;
        wizard.step = 'preview';
        await showPreview(ctx, wizard);
        return;
      }
    }

    // Boshqa holda keyingi handlerga o'tish
    return next();
  });

  // ─── 6-qadam: Viloyat tanlash (sell uchun) ────────────────────
  REGIONS.forEach((region) => {
    bot.action(`sell_region_${region}`, async (ctx) => {
      const wizard = getWizard(ctx.from.id);
      if (wizard.step !== 'location') return ctx.answerCbQuery();
      await ctx.answerCbQuery();

      wizard.data.location = region;
      wizard.step = 'description';

      await ctx.editMessageText(
        `${EMOJI.check} Viloyat: *${region}*\n\n` +
        `📝 *7-qadam:* Qo'shimcha izoh yozing:\n\n` +
        `Masalan: "Sog'lom, emlangan, 2 ta bor"\n` +
        `O'tkazib yuborish uchun "skip" yozing.`,
        { parse_mode: 'Markdown' }
      );
    });
  });

  // ─── 8-qadam: Foto yuklash ───────────────────────────────────
  bot.on('photo', async (ctx, next) => {
    const wizard = getWizard(ctx.from.id);
    if (wizard.step !== 'photo') return next();

    // Eng katta o'lchamdagi foto
    const photo = ctx.message.photo[ctx.message.photo.length - 1];
    wizard.data.photoFileId = photo.file_id;
    wizard.step = 'preview';

    await showPreview(ctx, wizard);
  });

  // ─── Preview ─────────────────────────────────────────────────
  async function showPreview(ctx, wizard) {
    const d = wizard.data;
    const genderText = d.gender === 'male' ? '♂️ Erkak' : '♀️ Urg\'ochi';

    let text =
      `${EMOJI.sparkle} *E'lon ko'rib chiqish*\n` +
      `━━━━━━━━━━━━━━━━━━━\n\n` +
      `${EMOJI.rabbit} *Zoti:* ${d.breed}\n` +
      `${EMOJI.money} *Narxi:* ${d.price === 0 ? 'Kelishiladi' : formatPrice(d.price)}\n` +
      `👤 *Jinsi:* ${genderText}\n`;

    if (d.age) text += `${EMOJI.clock} *Yoshi:* ${d.age} oy\n`;
    if (d.weight) text += `${EMOJI.weight} *Vazni:* ${d.weight} kg\n`;
    if (d.location) text += `${EMOJI.pin} *Joylashuv:* ${d.location}\n`;
    if (d.description) text += `\n📝 ${d.description}\n`;
    if (d.photoFileId) text += `\n${EMOJI.camera} Surat: ✅ Yuklangan\n`;

    text += `\n━━━━━━━━━━━━━━━━━━━\n`;
    text += `${EMOJI.check} Hammasi to'g'rimi? Tasdiqlang yoki bekor qiling.`;

    const keyboard = Markup.inlineKeyboard([
      [
        Markup.button.callback(`${EMOJI.check} E'lon berish`, 'confirm_publish'),
        Markup.button.callback(`${EMOJI.cross} Bekor qilish`, 'cancel_publish'),
      ],
    ]);

    if (d.photoFileId) {
      await ctx.replyWithPhoto(d.photoFileId, {
        caption: text,
        parse_mode: 'Markdown',
        ...keyboard,
      });
    } else {
      await ctx.reply(text, {
        parse_mode: 'Markdown',
        ...keyboard,
      });
    }
  }

  // ─── E'lonni tasdiqlash va chop etish ─────────────────────────
  bot.action('confirm_publish', async (ctx) => {
    await ctx.answerCbQuery();
    const wizard = getWizard(ctx.from.id);

    if (!wizard.data.breed) {
      return ctx.reply(`${EMOJI.warning} Xatolik. Qaytadan boshlang.`, mainMenu());
    }

    try {
      const listing = await RabbitModel.createListing({
        sellerId: ctx.from.id,
        sellerName: ctx.state.user?.name || ctx.from.first_name,
        sellerUsername: ctx.from.username || '',
        ...wizard.data,
      });

      await UserModel.incrementListingsCount(ctx.from.id);

      const successText =
        `${EMOJI.check}${EMOJI.sparkle} *E'lon muvaffaqiyatli joylashtirildi!*\n\n` +
        `Sizning e'loningiz bozorda ko'rinadi.\n` +
        `${EMOJI.fire} E'lonni TEPAga chiqarish uchun "Mening e'lonlarim" bo'limiga o'ting.\n\n` +
        `ID: \`${listing._id}\``;

      try {
        await ctx.editMessageText(successText, {
          parse_mode: 'Markdown',
          ...mainMenu(),
        });
      } catch (e) {
        await ctx.reply(successText, {
          parse_mode: 'Markdown',
          ...mainMenu(),
        });
      }
    } catch (err) {
      console.error('Publish xatosi:', err);
      await ctx.reply(`${EMOJI.warning} Xatolik yuz berdi. Qaytadan urinib ko'ring.`);
    }

    clearWizard(ctx.from.id);
  });

  // ─── Bekor qilish ────────────────────────────────────────────
  bot.action('cancel_publish', async (ctx) => {
    await ctx.answerCbQuery();
    clearWizard(ctx.from.id);

    try {
      await ctx.editMessageText(
        `${EMOJI.cross} E'lon bekor qilindi.`,
        { parse_mode: 'Markdown', ...mainMenu() }
      );
    } catch (e) {
      await ctx.reply(`${EMOJI.cross} E'lon bekor qilindi.`, mainMenu());
    }
  });
}

module.exports = { registerSellHandlers };
