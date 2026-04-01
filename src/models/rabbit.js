// ═══════════════════════════════════════════════════════════════
// Lepus Harmony — Rabbit Listing Model
// ═══════════════════════════════════════════════════════════════

const { collection } = require('../config/database');
const { LISTING_STATUS, ITEMS_PER_PAGE } = require('../config/constants');
const { ObjectId } = require('mongodb');

const COLLECTION = 'rabbits';

/**
 * Yangi e'lon yaratish
 */
async function createListing(data) {
  const listing = {
    sellerId: data.sellerId,
    sellerName: data.sellerName || '',
    sellerUsername: data.sellerUsername || '',
    breed: data.breed,
    price: data.price,
    gender: data.gender,
    age: data.age || null, // oyda
    weight: data.weight || null, // kg da
    description: data.description || '',
    photoFileId: data.photoFileId || null,
    location: data.location || null,
    status: LISTING_STATUS.ACTIVE,
    boostedUntil: null,
    viewsCount: 0,
    contactsCount: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const result = await collection(COLLECTION).insertOne(listing);
  listing._id = result.insertedId;
  return listing;
}

/**
 * E'lonlarni filtrlash va olish
 */
async function findListings(filters = {}, page = 1) {
  const query = { status: LISTING_STATUS.ACTIVE };

  if (filters.breed) query.breed = filters.breed;
  if (filters.location) query.location = filters.location;
  if (filters.gender) query.gender = filters.gender;
  if (filters.minPrice || filters.maxPrice) {
    query.price = {};
    if (filters.minPrice) query.price.$gte = filters.minPrice;
    if (filters.maxPrice) query.price.$lte = filters.maxPrice;
  }
  if (filters.minAge || filters.maxAge) {
    query.age = {};
    if (filters.minAge) query.age.$gte = filters.minAge;
    if (filters.maxAge) query.age.$lte = filters.maxAge;
  }
  if (filters.minWeight || filters.maxWeight) {
    query.weight = {};
    if (filters.minWeight) query.weight.$gte = filters.minWeight;
    if (filters.maxWeight) query.weight.$lte = filters.maxWeight;
  }

  const skip = (page - 1) * ITEMS_PER_PAGE;

  // Boosted items go first
  const items = await collection(COLLECTION)
    .find(query)
    .sort({ boostedUntil: -1, createdAt: -1 })
    .skip(skip)
    .limit(ITEMS_PER_PAGE)
    .toArray();

  const total = await collection(COLLECTION).countDocuments(query);

  return {
    items,
    total,
    page,
    totalPages: Math.ceil(total / ITEMS_PER_PAGE),
  };
}

/**
 * Bitta e'lonni ID bo'yicha topish
 */
async function findById(id) {
  try {
    return await collection(COLLECTION).findOne({ _id: new ObjectId(id) });
  } catch (e) {
    return null;
  }
}

/**
 * Foydalanuvchi e'lonlarini topish
 */
async function findBySeller(sellerId, status = null) {
  const query = { sellerId };
  if (status) query.status = status;
  return collection(COLLECTION)
    .find(query)
    .sort({ createdAt: -1 })
    .toArray();
}

/**
 * E'lon statusini yangilash
 */
async function updateStatus(id, status) {
  try {
    return await collection(COLLECTION).updateOne(
      { _id: new ObjectId(id) },
      { $set: { status, updatedAt: new Date() } }
    );
  } catch (e) { return null; }
}

/**
 * E'lonni boost qilish (tepaga ko'tarish)
 */
async function boostListing(id, hours = 24) {
  const until = new Date();
  until.setHours(until.getHours() + hours);

  try {
    return await collection(COLLECTION).updateOne(
      { _id: new ObjectId(id) },
      { $set: { boostedUntil: until, updatedAt: new Date() } }
    );
  } catch (e) { return null; }
}

/**
 * Ko'rishlar sonini oshirish
 */
async function incrementViews(id) {
  try {
    return await collection(COLLECTION).updateOne(
      { _id: new ObjectId(id) },
      { $inc: { viewsCount: 1 } }
    );
  } catch (e) { return null; }
}

/**
 * Kontaktlar sonini oshirish
 */
async function incrementContacts(id) {
  try {
    return await collection(COLLECTION).updateOne(
      { _id: new ObjectId(id) },
      { $inc: { contactsCount: 1 } }
    );
  } catch (e) { return null; }
}

/**
 * E'lonni o'chirish (soft delete)
 */
async function deleteListing(id) {
  return updateStatus(id, LISTING_STATUS.DELETED);
}

/**
 * Zot bo'yicha statistika
 */
async function getBreedStats() {
  const items = await collection(COLLECTION).find({ status: LISTING_STATUS.ACTIVE }).toArray();
  const map = {};
  items.forEach(item => {
    if (!map[item.breed]) map[item.breed] = { _id: item.breed, count: 0, sumPrice: 0, minPrice: item.price, maxPrice: item.price };
    map[item.breed].count++;
    map[item.breed].sumPrice += item.price;
    if (item.price < map[item.breed].minPrice) map[item.breed].minPrice = item.price;
    if (item.price > map[item.breed].maxPrice) map[item.breed].maxPrice = item.price;
  });
  return Object.values(map).map(g => ({
    _id: g._id,
    count: g.count,
    minPrice: g.minPrice,
    maxPrice: g.maxPrice,
    avgPrice: g.sumPrice / g.count
  })).sort((a, b) => b.count - a.count);
}

/**
 * Viloyat bo'yicha statistika
 */
async function getRegionStats() {
  const items = await collection(COLLECTION).find({ status: LISTING_STATUS.ACTIVE }).toArray();
  const map = {};
  items.forEach(item => {
    if (!item.location) return;
    if (!map[item.location]) map[item.location] = { _id: item.location, count: 0, sumPrice: 0 };
    map[item.location].count++;
    map[item.location].sumPrice += item.price;
  });
  return Object.values(map).map(g => ({
    _id: g._id,
    count: g.count,
    avgPrice: g.sumPrice / g.count
  })).sort((a, b) => b.count - a.count);
}

module.exports = {
  createListing,
  findListings,
  findById,
  findBySeller,
  updateStatus,
  boostListing,
  incrementViews,
  incrementContacts,
  deleteListing,
  getBreedStats,
  getRegionStats,
};
