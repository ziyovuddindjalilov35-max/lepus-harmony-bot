// ═══════════════════════════════════════════════════════════════
// Lepus Harmony — Helper Utilities
// ═══════════════════════════════════════════════════════════════

/**
 * Oddiy nanoid generatori (tashqi paketga muhtoj emas)
 */
function nanoid(length = 8) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Narxni formatlash: 150000 → "150 000 so'm"
 */
function formatPrice(price) {
  if (!price && price !== 0) return 'Kelishiladi';
  return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + " so'm";
}

/**
 * Yoshni hisoblash (oy hisobida)
 */
function formatAge(months) {
  if (!months) return 'Noma\'lum';
  if (months < 1) return '1 oydan kichik';
  if (months === 1) return '1 oy';
  if (months < 12) return `${months} oy`;
  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;
  if (remainingMonths === 0) return `${years} yil`;
  return `${years} yil ${remainingMonths} oy`;
}

/**
 * Og'irlikni formatlash
 */
function formatWeight(kg) {
  if (!kg) return 'Noma\'lum';
  return `${kg} kg`;
}

/**
 * Quyon kartochkasi matni
 */
function rabbitCard(rabbit, index = null) {
  const { EMOJI } = require('../config/constants');
  
  const prefix = index !== null ? `${index + 1}. ` : '';
  const boost = rabbit.boostedUntil && new Date(rabbit.boostedUntil) > new Date()
    ? ` ${EMOJI.fire} TOP` : '';

  let text = `${prefix}${EMOJI.rabbit} **${rabbit.breed}**${boost}\n`;
  text += `${EMOJI.money} ${formatPrice(rabbit.price)}\n`;
  
  if (rabbit.gender) {
    const genderText = rabbit.gender === 'male' ? '♂️ Erkak' : '♀️ Urg\'ochi';
    text += `${genderText}\n`;
  }
  if (rabbit.age) text += `${EMOJI.clock} ${formatAge(rabbit.age)}\n`;
  if (rabbit.weight) text += `${EMOJI.weight} ${formatWeight(rabbit.weight)}\n`;
  if (rabbit.location) text += `${EMOJI.pin} ${rabbit.location}\n`;
  
  return text;
}

/**
 * Reyting yulduzchalarini ko'rsatish
 */
function formatRating(rating, count) {
  if (!count) return 'Hali baholanmagan';
  const stars = '⭐'.repeat(Math.round(rating));
  return `${stars} ${rating}/5 (${count} ta baho)`;
}

/**
 * Matnni qisqartirish
 */
function truncate(text, maxLength = 100) {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
}

module.exports = {
  nanoid,
  formatPrice,
  formatAge,
  formatWeight,
  rabbitCard,
  formatRating,
  truncate,
};
