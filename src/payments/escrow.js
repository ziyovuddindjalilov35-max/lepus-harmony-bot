// ═══════════════════════════════════════════════════════════════
// Lepus Harmony — Escrow Flow Controller
// ═══════════════════════════════════════════════════════════════

const TransactionModel = require('../models/transaction');
const RabbitModel = require('../models/rabbit');
const UserModel = require('../models/user');
const { TX_STATUS, LISTING_STATUS, EMOJI } = require('../config/constants');
const { formatPrice } = require('../utils/helpers');

/**
 * Escrow boshlash — xaridor to'lov qilgandan keyin mablag' muzlatiladi
 */
async function initiate(bot, buyerId, sellerId, rabbitId, amount) {
  const tx = await TransactionModel.createTransaction({
    buyerId,
    sellerId,
    rabbitId,
    amount,
  });

  // Sotuvchiga xabar
  try {
    await bot.telegram.sendMessage(
      sellerId,
      `${EMOJI.handshake} *Yangi buyurtma!*\n\n` +
      `Xaridor sizning e'loningizni sotib olmoqchi.\n` +
      `${EMOJI.money} Summa: *${formatPrice(amount)}*\n\n` +
      `Mablag' escrow da muzlatildi. Quyonni yetkazib bering va xaridor tasdiqlashini kuting.`,
      { parse_mode: 'Markdown' }
    );
  } catch (e) {
    console.error('Sotuvchiga xabar yuborib bo\'lmadi:', e.message);
  }

  return tx;
}

/**
 * Mablag'ni muzlatish (to'lovdan keyin)
 */
async function freezeFunds(txId) {
  return TransactionModel.updateStatus(txId, TX_STATUS.FROZEN);
}

/**
 * Xaridor yetkazilishni tasdiqlaydi — mablag' sotuvchiga o'tadi
 */
async function confirmDelivery(bot, txId) {
  const tx = await TransactionModel.findById(txId);
  if (!tx) throw new Error('Tranzaksiya topilmadi');

  await TransactionModel.updateStatus(txId, TX_STATUS.COMPLETED);
  await RabbitModel.updateStatus(tx.rabbitId, LISTING_STATUS.SOLD);
  await UserModel.incrementSalesCount(tx.sellerId);

  // Sotuvchiga xabar
  try {
    await bot.telegram.sendMessage(
      tx.sellerId,
      `${EMOJI.check} *To'lov tasdiqlandi!*\n\n` +
      `${formatPrice(tx.amount)} hisobingizga o'tkazildi.\n` +
      `Rahmat! ${EMOJI.heart}`,
      { parse_mode: 'Markdown' }
    );
  } catch (e) {
    console.error('Xabar yuborib bo\'lmadi:', e.message);
  }

  return tx;
}

/**
 * Tranzaksiyani bekor qilish — mablag' xaridorga qaytadi
 */
async function cancelTransaction(bot, txId) {
  const tx = await TransactionModel.findById(txId);
  if (!tx) throw new Error('Tranzaksiya topilmadi');

  await TransactionModel.updateStatus(txId, TX_STATUS.CANCELLED);

  // Xaridorga xabar
  try {
    await bot.telegram.sendMessage(
      tx.buyerId,
      `${EMOJI.warning} *Tranzaksiya bekor qilindi.*\n\n` +
      `${formatPrice(tx.amount)} hisobingizga qaytarildi.`,
      { parse_mode: 'Markdown' }
    );
  } catch (e) {
    console.error('Xabar yuborib bo\'lmadi:', e.message);
  }

  return tx;
}

module.exports = {
  initiate,
  freezeFunds,
  confirmDelivery,
  cancelTransaction,
};
