// ═══════════════════════════════════════════════════════════════
// Lepus Harmony — Click API v2 Placeholder
// ═══════════════════════════════════════════════════════════════

/**
 * Click to'lov tizimi uchun placeholder modul
 * Haqiqiy integratsiya uchun Click.uz dan merchant hisobni ro'yxatdan o'tkazing
 */

/**
 * To'lov yaratish (placeholder)
 */
async function createPayment(amount, orderId, returnUrl) {
  console.log(`[CLICK STUB] To'lov yaratish: ${amount} so'm, order: ${orderId}`);
  
  // Haqiqiy Click API da bu URL qaytaradi
  return {
    success: true,
    paymentUrl: `https://my.click.uz/services/pay?service_id=0&merchant_id=0&amount=${amount}&transaction_param=${orderId}&return_url=${returnUrl}`,
    orderId,
  };
}

/**
 * To'lov statusini tekshirish (placeholder)
 */
async function checkStatus(orderId) {
  console.log(`[CLICK STUB] Status tekshirish: ${orderId}`);

  return {
    status: 'completed', // pending | completed | cancelled | error
    orderId,
    amount: 0,
  };
}

/**
 * Click Prepare webhook handler (placeholder)
 */
function handlePrepare(req) {
  console.log('[CLICK STUB] Prepare webhook:', req);
  return { click_trans_id: req.click_trans_id, merchant_trans_id: req.merchant_trans_id, error: 0 };
}

/**
 * Click Complete webhook handler (placeholder)
 */
function handleComplete(req) {
  console.log('[CLICK STUB] Complete webhook:', req);
  return { click_trans_id: req.click_trans_id, merchant_trans_id: req.merchant_trans_id, error: 0 };
}

module.exports = {
  createPayment,
  checkStatus,
  handlePrepare,
  handleComplete,
};
