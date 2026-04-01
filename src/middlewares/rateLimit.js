// ═══════════════════════════════════════════════════════════════
// Lepus Harmony — Rate Limiter Middleware
// ═══════════════════════════════════════════════════════════════

const userRequests = new Map();

const WINDOW_MS = 1000; // 1 sekund
const MAX_REQUESTS = 3; // 1 sekundda 3 ta so'rov

/**
 * Oddiy rate limiter — spam oldini olish
 */
function rateLimitMiddleware() {
  return async (ctx, next) => {
    const userId = ctx.from?.id;
    if (!userId) return next();

    const now = Date.now();
    const userHistory = userRequests.get(userId) || [];

    // Eskirganlarni tozalash
    const recent = userHistory.filter(t => now - t < WINDOW_MS);

    if (recent.length >= MAX_REQUESTS) {
      // Jimgina e'tiborsiz qoldirish
      return;
    }

    recent.push(now);
    userRequests.set(userId, recent);

    // Xotirani tozalash (har 5 daqiqada)
    if (Math.random() < 0.01) {
      for (const [uid, history] of userRequests.entries()) {
        const valid = history.filter(t => now - t < WINDOW_MS);
        if (valid.length === 0) userRequests.delete(uid);
        else userRequests.set(uid, valid);
      }
    }

    return next();
  };
}

module.exports = { rateLimitMiddleware };
