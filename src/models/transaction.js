// ═══════════════════════════════════════════════════════════════
// Lepus Harmony — Transaction Model
// ═══════════════════════════════════════════════════════════════

const { collection } = require('../config/database');
const { TX_STATUS } = require('../config/constants');
const { ObjectId } = require('mongodb');

const COLLECTION = 'transactions';

/**
 * Yangi tranzaksiya yaratish
 */
async function createTransaction(data) {
  const tx = {
    buyerId: data.buyerId,
    sellerId: data.sellerId,
    rabbitId: data.rabbitId,
    amount: data.amount,
    status: TX_STATUS.PENDING,
    paymentMethod: data.paymentMethod || null, // click | payme
    paymentId: null,
    createdAt: new Date(),
    frozenAt: null,
    completedAt: null,
    cancelledAt: null,
  };

  const result = await collection(COLLECTION).insertOne(tx);
  tx._id = result.insertedId;
  return tx;
}

/**
 * Tranzaksiya statusini yangilash
 */
async function updateStatus(id, status) {
  const updates = { status, updatedAt: new Date() };
  
  if (status === TX_STATUS.FROZEN) updates.frozenAt = new Date();
  if (status === TX_STATUS.COMPLETED) updates.completedAt = new Date();
  if (status === TX_STATUS.CANCELLED) updates.cancelledAt = new Date();

  try {
    return await collection(COLLECTION).updateOne(
      { _id: new ObjectId(id) },
      { $set: updates }
    );
  } catch(e) { return null; }
}

/**
 * Tranzaksiyani topish
 */
async function findById(id) {
  try {
    return await collection(COLLECTION).findOne({ _id: new ObjectId(id) });
  } catch(e) { return null; }
}

/**
 * Foydalanuvchi tranzaksiyalari
 */
async function getByUser(telegramId) {
  return collection(COLLECTION)
    .find({
      $or: [{ buyerId: telegramId }, { sellerId: telegramId }],
    })
    .sort({ createdAt: -1 })
    .limit(20)
    .toArray();
}

module.exports = {
  createTransaction,
  updateStatus,
  findById,
  getByUser,
};
