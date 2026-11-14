// telegram.js
require('dotenv').config();
const axios = require('axios');

const TOKEN = process.env.TELEGRAM_TOKEN;
const CHAT_ID = process.env.TELEGRAM_CHAT_ID;

if (!TOKEN || !CHAT_ID) {
    console.error("❌ ERROR: Missing TELEGRAM_TOKEN or TELEGRAM_CHAT_ID in .env");
    process.exit(1);
}

const API_URL = `https://api.telegram.org/bot${TOKEN}`;

async function callApi(method, payload) {
    try {
        const response = await axios.post(`${API_URL}/${method}`, payload);
        return response.data;
    } catch (error) {
        if (error.response?.status === 409) console.error("⚠️ 409 Conflict: Another bot instance running.");
        else if (error.response?.status === 404) console.error("❌ 404: Invalid Bot Token.");
        else if (error.code === 'ECONNABORTED' || error.code === 'EFATAL' || error.code === 'ETIMEDOUT') return null;
        else console.error(`❌ Telegram [${method}]:`, error.message);
        return null;
    }
}

async function sendMessage(text, inlineKeyboard = null) {
    const payload = { chat_id: CHAT_ID, text, parse_mode: 'Markdown' };
    if (inlineKeyboard) payload.reply_markup = inlineKeyboard;
    const result = await callApi('sendMessage', payload);
    return result ? result.result.message_id : null;
}

async function editMessage(messageId, text) {
    await callApi('editMessageText', { chat_id: CHAT_ID, message_id: messageId, text, parse_mode: 'Markdown' });
}

async function answerCallback(callbackId, text) {
    await callApi('answerCallbackQuery', { callback_query_id: callbackId, text });
}

async function deleteWebhook() {
    const result = await callApi('deleteWebhook', { drop_pending_updates: false });
    if (result) console.log("🔗 Webhook cleared.");
}

async function getUpdates(offset, timeout = 30) {
    try {
        const response = await axios.get(`${API_URL}/getUpdates`, { params: { offset, timeout } });
        return response.data.result || [];
    } catch (error) {
        if (error.code === 'ECONNABORTED' || error.code === 'EFATAL' || error.code === 'ETIMEDOUT') return [];
        if (error.response?.status === 409) throw new Error("409: Another bot instance is polling.");
        if (error.response?.status === 404) throw new Error("404: Invalid Telegram Token.");
        return [];
    }
}

module.exports = { sendMessage, editMessage, answerCallback, deleteWebhook, getUpdates };