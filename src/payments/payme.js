// ═══════════════════════════════════════════════════════════════
// Lepus Harmony — Payme Business API Placeholder
// ═══════════════════════════════════════════════════════════════

/**
 * Payme to'lov tizimi uchun placeholder modul
 * Haqiqiy integratsiya uchun Paycom.uz dan merchant hisobni ro'yxatdan o'tkazing
 */

/**
 * Tranzaksiya yaratish (placeholder)
 */
async function createTransaction(amount, orderId) {
  console.log(`[PAYME STUB] Tranzaksiya yaratish: ${amount} so'm, order: ${orderId}`);

  return {
    success: true,
    transactionId: `payme_${Date.now()}`,
    orderId,
  };
}

/**
 * Tranzaksiyani bajarish (placeholder)
 */
async function performTransaction(transactionId) {
  console.log(`[PAYME STUB] Tranzaksiya bajarish: ${transactionId}`);

  return {
    success: true,
    transactionId,
    performedAt: new Date(),
  };
}

/**
 * JSON-RPC callback handler (placeholder)
 */
function handleJsonRpc(method, params) {
  console.log(`[PAYME STUB] JSON-RPC: ${method}`, params);

  switch (method) {
    case 'CheckPerformTransaction':
      return { result: { allow: true } };
    case 'CreateTransaction':
      return { result: { create_time: Date.now(), transaction: params.id, state: 1 } };
    case 'PerformTransaction':
      return { result: { transaction: params.id, perform_time: Date.now(), state: 2 } };
    case 'CancelTransaction':
      return { result: { transaction: params.id, cancel_time: Date.now(), state: -1 } };
    case 'CheckTransaction':
      return { result: { create_time: Date.now(), perform_time: Date.now(), state: 2 } };
    default:
      return { error: { code: -32601, message: 'Method not found' } };
  }
}

module.exports = {
  createTransaction,
  performTransaction,
  handleJsonRpc,
};
