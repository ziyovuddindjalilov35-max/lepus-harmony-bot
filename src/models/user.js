// ═══════════════════════════════════════════════════════════════
// Lepus Harmony — User Model
// ═══════════════════════════════════════════════════════════════

const { collection } = require('../config/database');
const { nanoid } = require('../utils/helpers');

const COLLECTION = 'users';

/**
 * Foydalanuvchini yaratish yoki mavjudini qaytarish
 */
async function findOrCreate(telegramId, userData = {}) {
  const existing = await collection(COLLECTION).findOne({ telegramId });
  if (existing) return existing;

  const user = {
    telegramId,
    name: userData.name || '',
    username: userData.username || '',
    phone: null,
    role: 'user', // user | breeder | admin
    rating: 0,
    ratingCount: 0,
    location: null,
    subscription: 'free',
    referralCode: nanoid(8),
    referredBy: null,
    listingsCount: 0,
    salesCount: 0,
    isVerified: false,
    isBanned: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const result = await collection(COLLECTION).insertOne(user);
  user._id = result.insertedId;
  return user;
}

/**
 * Foydalanuvchini topish
 */
async function findByTelegramId(telegramId) {
  return collection(COLLECTION).findOne({ telegramId });
}

/**
 * Profilni yangilash
 */
async function updateProfile(telegramId, updates) {
  return collection(COLLECTION).updateOne(
    { telegramId },
    { $set: { ...updates, updatedAt: new Date() } }
  );
}

/**
 * Reyting yangilash
 */
async function updateRating(telegramId, newRating) {
  const user = await findByTelegramId(telegramId);
  if (!user) return null;

  const totalRating = user.rating * user.ratingCount + newRating;
  const newCount = user.ratingCount + 1;
  const avgRating = Math.round((totalRating / newCount) * 10) / 10;

  return collection(COLLECTION).updateOne(
    { telegramId },
    {
      $set: {
        rating: avgRating,
        ratingCount: newCount,
        updatedAt: new Date(),
      },
    }
  );
}

/**
 * Obuna turini yangilash
 */
async function setSubscription(telegramId, tier) {
  return collection(COLLECTION).updateOne(
    { telegramId },
    {
      $set: {
        subscription: tier,
        updatedAt: new Date(),
      },
    }
  );
}

/**
 * E'lon sonini oshirish
 */
async function incrementListingsCount(telegramId) {
  return collection(COLLECTION).updateOne(
    { telegramId },
    {
      $inc: { listingsCount: 1 },
      $set: { updatedAt: new Date() },
    }
  );
}

/**
 * Sotish sonini oshirish
 */
async function incrementSalesCount(telegramId) {
  return collection(COLLECTION).updateOne(
    { telegramId },
    {
      $inc: { salesCount: 1 },
      $set: { updatedAt: new Date() },
    }
  );
}

module.exports = {
  findOrCreate,
  findByTelegramId,
  updateProfile,
  updateRating,
  setSubscription,
  incrementListingsCount,
  incrementSalesCount,
};
