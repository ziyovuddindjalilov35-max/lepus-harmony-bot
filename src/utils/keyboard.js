// ═══════════════════════════════════════════════════════════════
// Lepus Harmony — Keyboard Builder
// ═══════════════════════════════════════════════════════════════

const { Markup } = require('telegraf');
const { EMOJI, BREEDS, REGIONS, MAX_INLINE_BUTTONS_PER_ROW } = require('../config/constants');

/**
 * Asosiy menyu (inline keyboard)
 */
function mainMenu() {
  return Markup.inlineKeyboard([
    [Markup.button.callback(`${EMOJI.carrot} Quyon sotib olish`, 'menu_buy')],
    [Markup.button.callback(`${EMOJI.house} Quyon sotish`, 'menu_sell')],
    [Markup.button.callback(`${EMOJI.package} Mening e'lonlarim`, 'menu_my_listings')],
    [Markup.button.callback(`${EMOJI.chart} Bozor tahlili`, 'menu_analytics')],
    [Markup.button.callback(`${EMOJI.settings} Sozlamalar`, 'menu_settings')],
  ]);
}

/**
 * Filtr menyu (bozorga kirganida)
 */
function filterMenu() {
  return Markup.inlineKeyboard([
    [Markup.button.callback(`${EMOJI.rabbit} Zoti bo'yicha`, 'filter_breed')],
    [Markup.button.callback(`${EMOJI.pin} Viloyat bo'yicha`, 'filter_region')],
    [Markup.button.callback(`${EMOJI.money} Narxi bo'yicha`, 'filter_price')],
    [Markup.button.callback(`${EMOJI.sparkle} Barchasini ko'rish`, 'filter_all')],
    [backButton()],
  ]);
}

/**
 * Zotlar klaviaturasi
 */
function breedKeyboard() {
  const buttons = BREEDS.map(b => Markup.button.callback(b, `breed_${b}`));
  const rows = chunkArray(buttons, MAX_INLINE_BUTTONS_PER_ROW);
  rows.push([backButton('back_filter')]);
  return Markup.inlineKeyboard(rows);
}

/**
 * Sell uchun zotlar klaviaturasi (alohida prefiks)
 */
function sellBreedKeyboard() {
  const buttons = BREEDS.map(b => Markup.button.callback(b, `sell_breed_${b}`));
  const rows = chunkArray(buttons, MAX_INLINE_BUTTONS_PER_ROW);
  rows.push([backButton('back_main')]);
  return Markup.inlineKeyboard(rows);
}

/**
 * Viloyatlar klaviaturasi
 */
function regionKeyboard() {
  const buttons = REGIONS.map(r => Markup.button.callback(r, `region_${r}`));
  const rows = chunkArray(buttons, 2);
  rows.push([backButton('back_filter')]);
  return Markup.inlineKeyboard(rows);
}

/**
 * Sell uchun viloyatlar klaviaturasi (alohida prefiks)
 */
function sellRegionKeyboard() {
  const buttons = REGIONS.map(r => Markup.button.callback(r, `sell_region_${r}`));
  const rows = chunkArray(buttons, 2);
  rows.push([backButton('back_main')]);
  return Markup.inlineKeyboard(rows);
}

/**
 * Jins tanlash klaviaturasi
 */
function genderKeyboard() {
  return Markup.inlineKeyboard([
    [
      Markup.button.callback('♂️ Erkak', 'gender_male'),
      Markup.button.callback('♀️ Urg\'ochi', 'gender_female'),
    ],
    [backButton()],
  ]);
}

/**
 * Pagination tugmalari
 */
function paginationButtons(currentPage, totalPages, prefix = 'page') {
  const buttons = [];
  if (currentPage > 1) {
    buttons.push(Markup.button.callback(`${EMOJI.back} Oldingi`, `${prefix}_${currentPage - 1}`));
  }
  buttons.push(Markup.button.callback(`${currentPage}/${totalPages}`, 'noop'));
  if (currentPage < totalPages) {
    buttons.push(Markup.button.callback(`Keyingi ${EMOJI.forward}`, `${prefix}_${currentPage + 1}`));
  }
  return buttons;
}

/**
 * Orqaga tugmasi
 */
function backButton(action = 'back_main') {
  return Markup.button.callback(`${EMOJI.back} Orqaga`, action);
}

/**
 * Bosh sahifa tugmasi
 */
function homeButton() {
  return Markup.button.callback(`${EMOJI.house} Bosh sahifa`, 'back_main');
}

/**
 * Tasdiqlash / Bekor qilish tugmalari
 */
function confirmButtons(confirmAction, cancelAction = 'back_main') {
  return Markup.inlineKeyboard([
    [
      Markup.button.callback(`${EMOJI.check} Tasdiqlash`, confirmAction),
      Markup.button.callback(`${EMOJI.cross} Bekor qilish`, cancelAction),
    ],
  ]);
}

/**
 * E'lon detali tugmalari
 */
function listingDetailButtons(listingId, sellerId) {
  return Markup.inlineKeyboard([
    [Markup.button.callback(`${EMOJI.phone} Sotuvchi bilan bog'lanish`, `contact_${listingId}`)],
    [Markup.button.callback(`${EMOJI.handshake} Sotib olish`, `buy_${listingId}`)],
    [backButton('back_marketplace')],
  ]);
}

/**
 * Foydalanuvchi o'z e'loni uchun tugmalar
 */
function myListingButtons(listingId) {
  return Markup.inlineKeyboard([
    [
      Markup.button.callback(`${EMOJI.fire} TOPga chiqarish`, `boost_${listingId}`),
      Markup.button.callback(`${EMOJI.cross} O'chirish`, `delete_${listingId}`),
    ],
    [Markup.button.callback(`${EMOJI.check} Sotildi`, `sold_${listingId}`)],
    [backButton('back_my_listings')],
  ]);
}

/**
 * Narx filtri
 */
function priceFilterKeyboard() {
  return Markup.inlineKeyboard([
    [Markup.button.callback("100 000 gacha", 'price_0_100000')],
    [Markup.button.callback("100 000 — 300 000", 'price_100000_300000')],
    [Markup.button.callback("300 000 — 500 000", 'price_300000_500000')],
    [Markup.button.callback("500 000 — 1 000 000", 'price_500000_1000000')],
    [Markup.button.callback("1 000 000 dan yuqori", 'price_1000000_0')],
    [backButton('back_filter')],
  ]);
}

// ─── Helpers ───────────────────────────────────────────────────

function chunkArray(arr, size) {
  const chunks = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

module.exports = {
  mainMenu,
  filterMenu,
  breedKeyboard,
  sellBreedKeyboard,
  regionKeyboard,
  sellRegionKeyboard,
  genderKeyboard,
  paginationButtons,
  backButton,
  homeButton,
  confirmButtons,
  listingDetailButtons,
  myListingButtons,
  priceFilterKeyboard,
  chunkArray,
};
