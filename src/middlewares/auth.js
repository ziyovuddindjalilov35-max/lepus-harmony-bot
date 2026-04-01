// ═══════════════════════════════════════════════════════════════
// Lepus Harmony — Auth Middleware
// ═══════════════════════════════════════════════════════════════

const UserModel = require('../models/user');

/**
 * Har bir so'rovda foydalanuvchini avto-ro'yxatdan o'tkazish
 * va ctx.state.user ga biriktirish
 */
function authMiddleware() {
  return async (ctx, next) => {
    try {
      const from = ctx.from;
      if (!from) return next();

      // Foydalanuvchini topish yoki yaratish
      const user = await UserModel.findOrCreate(from.id, {
        name: [from.first_name, from.last_name].filter(Boolean).join(' '),
        username: from.username || '',
      });

      // Ban qilingan foydalanuvchilarni bloklash
      if (user.isBanned) {
        return ctx.reply('⛔ Sizning hisobingiz bloklangan. Admin bilan bog\'laning.');
      }

      // Kontekstga biriktirish
      ctx.state.user = user;
    } catch (err) {
      console.error('Auth middleware xatosi:', err);
    }

    return next();
  };
}

module.exports = { authMiddleware };
