// ═══════════════════════════════════════════════════════════════
//  🐇 Lepus Harmony — Quyon Savdo Marketplace Bot
//  O'zbekiston uchun Telegram bot
// ═══════════════════════════════════════════════════════════════

require('dotenv').config();
const { Telegraf } = require('telegraf');
const database = require('./config/database');
const express = require('express');

// Middlewares
const { authMiddleware } = require('./middlewares/auth');
const { rateLimitMiddleware } = require('./middlewares/rateLimit');

// Scene Handlers
const { registerStartHandlers } = require('./scenes/start');
const { registerMarketplaceHandlers } = require('./scenes/marketplace');
const { registerSellHandlers } = require('./scenes/sell');
const { registerMyListingsHandlers } = require('./scenes/myListings');
const { registerAnalyticsHandlers } = require('./scenes/analytics');
const { registerSettingsHandlers } = require('./scenes/settings');

// ─── Bot Token tekshirish ──────────────────────────────────────
const BOT_TOKEN = process.env.BOT_TOKEN;
if (!BOT_TOKEN || BOT_TOKEN === 'your_bot_token_here') {
  console.error('❌ BOT_TOKEN topilmadi!');
  console.error('   .env faylini yarating va BOT_TOKEN ni kiriting.');
  console.error('   Namuna: .env.example faylini ko\'ring.');
  process.exit(1);
}

// ─── Bot yaratish ──────────────────────────────────────────────
const bot = new Telegraf(BOT_TOKEN);

// ─── Web Server (Render Web Service uchun port ochish) ────────
const app = express();
app.get('/', (req, res) => res.send('🐇 Lepus Harmony Bot ishlamoqda! (Render)'));
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🌍 Render uchun Web qism ishga tushdi: Port ${PORT}`);
});

// ─── Middlewarelarni ro'yxatdan o'tkazish ──────────────────────
bot.use(rateLimitMiddleware());
bot.use(authMiddleware());

// ─── Sahnalarni ro'yxatdan o'tkazish ──────────────────────────
registerStartHandlers(bot);
registerMarketplaceHandlers(bot);
registerSellHandlers(bot);
registerMyListingsHandlers(bot);
registerAnalyticsHandlers(bot);
registerSettingsHandlers(bot);

// ─── Xatolarni ushlash ────────────────────────────────────────
bot.catch((err, ctx) => {
  console.error(`❌ Bot xatosi [${ctx.updateType}]:`, err);
  try {
    ctx.reply('⚠️ Xatolik yuz berdi. Iltimos, /start buyrug\'ini qaytadan yuboring.');
  } catch (e) {
    // ignore
  }
});

// ─── Botni ishga tushirish ─────────────────────────────────────
async function launch() {
  try {
    // MongoDB ulanish
    await database.connect();
    await database.createIndexes();

    // Botni ishga tushirish
    await bot.launch();
    
    console.log('');
    console.log('═══════════════════════════════════════════');
    console.log('  🐇 Lepus Harmony Bot ishga tushdi!');
    console.log('═══════════════════════════════════════════');
    console.log('');
    console.log('  Bot tayyor va xabarlarni kutmoqda...');
    console.log('  To\'xtatish uchun: Ctrl+C');
    console.log('');
  } catch (err) {
    console.error('❌ Botni ishga tushirishda xatolik:', err.message);
    
    if (err.message.includes('ETELEGRAM') || err.message.includes('401')) {
      console.error('   BOT_TOKEN noto\'g\'ri! @BotFather dan yangi token oling.');
    }
    if (err.message.includes('ECONNREFUSED') || err.message.includes('MongoServerError')) {
      console.error('   MongoDB ga ulanib bo\'lmadi!');
      console.error('   MongoDB ishga tushganini tekshiring yoki MONGODB_URI ni to\'g\'rilang.');
    }
    
    process.exit(1);
  }
}

// ─── Graceful Shutdown ─────────────────────────────────────────
process.once('SIGINT', async () => {
  console.log('\n🛑 Bot to\'xtatilmoqda...');
  bot.stop('SIGINT');
  await database.disconnect();
  process.exit(0);
});

process.once('SIGTERM', async () => {
  console.log('\n🛑 Bot to\'xtatilmoqda...');
  bot.stop('SIGTERM');
  await database.disconnect();
  process.exit(0);
});

// ─── Launch! ───────────────────────────────────────────────────
launch();
