// ═══════════════════════════════════════════════════════════════
// Lepus Harmony — MongoDB Atlas Data Store
// ═══════════════════════════════════════════════════════════════

const { MongoClient } = require('mongodb');

let client;
const db = {};

/**
 * MongoDB Bulutli Bazasiga Ulanish
 */
async function connect() {
  const MONGODB_URI = process.env.MONGODB_URI;
  if (!MONGODB_URI || MONGODB_URI === 'your_mongodb_connection_string_here') {
    throw new Error('❌ MONGODB_URI .env faylida ko\'rsatilmagan! Baza topilmadi.');
  }

  client = new MongoClient(MONGODB_URI);
  await client.connect();
  const database = client.db();

  db.users = database.collection('users');
  db.rabbits = database.collection('rabbits');
  db.transactions = database.collection('transactions');

  console.log('✅ MongoDB Atlas (Bulutli Baza) ga muvaffaqiyatli ulandi! Render uchun uxlamaydigan rejim.');
  return db;
}

/**
 * Barcha kolleksiyalarni qaytarish
 */
function getDb() {
  return db;
}

/**
 * Kolleksiya bo'yicha ishlash funksiyasi
 */
function collection(name) {
  if (!db[name]) throw new Error(`Collection ${name} is invalid.`);
  return db[name];
}

/**
 * Indexlarni yaratish
 */
async function createIndexes() {
  // Users: telegramId unique
  await collection('users').createIndex({ telegramId: 1 }, { unique: true });
  
  // Rabbits: sellerId
  await collection('rabbits').createIndex({ sellerId: 1 });

  // Transactions: buyerId, sellerId
  await collection('transactions').createIndex({ buyerId: 1 });
  await collection('transactions').createIndex({ sellerId: 1 });

  console.log('✅ Baza indekslari (MongoDB formatida) yaratildi');
}

/**
 * Ulanishni yopish
 */
async function disconnect() {
  if (client) {
    await client.close();
    console.log('MongoDB ulanishi yopildi');
  }
}

module.exports = { connect, getDb, collection, createIndexes, disconnect };
