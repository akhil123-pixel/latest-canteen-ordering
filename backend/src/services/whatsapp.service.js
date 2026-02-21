/**
 * WhatsApp service — sends order-ready notifications via Twilio WhatsApp
 * Exports: sendOrderReadyWhatsApp({ toPhone, tokenLabel, itemsText }) => { messageId }
 * Reads env: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_FROM
 */

function _ensureEnv() {
  const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_FROM } = process.env;
  if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_WHATSAPP_FROM) {
    throw new Error('Twilio environment variables missing. Required: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_FROM');
  }
  return { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_FROM };
}

let _client = null;
function _getClient() {
  if (_client) return _client;
  try {
    const twilio = require('twilio');
    const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN } = _ensureEnv();
    _client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
    return _client;
  } catch (err) {
    if (err.code === 'MODULE_NOT_FOUND') {
      throw new Error('Twilio SDK not installed. Run `npm install twilio` in the backend folder');
    }
    throw err;
  }
}

/**
 * Send a WhatsApp message notifying the student that their order is ready.
 * @param {Object} params
 * @param {string} params.toPhone - recipient phone in E.164 (e.g. +14155552671)
 * @param {string} params.tokenLabel - token/queue label to include in the message
 * @param {string} params.itemsText - textual list/summary of items
 * @returns {Promise<{messageId: string}>}
 */
async function sendOrderReadyWhatsApp({ toPhone, tokenLabel, itemsText }) {
  if (!toPhone) throw new Error('toPhone is required');
  if (!tokenLabel) throw new Error('tokenLabel is required');

  const { TWILIO_WHATSAPP_FROM } = _ensureEnv();
  const client = _getClient();

  const from = `whatsapp:${TWILIO_WHATSAPP_FROM}`;
  const to = `whatsapp:+91${toPhone}`;

  const bodyLines = [`Your order ${tokenLabel} is prepared and ready for collection.`];
  if (itemsText) bodyLines.push('', 'Items:', itemsText);
  const body = bodyLines.join('\n');

  try {
    const msg = await client.messages.create({ from, to, body });
    return { messageId: msg.sid };
  } catch (err) {
    // surface a clear error message for caller/logs
    throw new Error(`Failed to send WhatsApp message: ${err.message || err}`);
  }
}

module.exports = { sendOrderReadyWhatsApp };

