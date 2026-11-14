// In-memory session store
const sessions = new Map();

function createSession(packageName, price) {
  const requestId = Math.random().toString(36).slice(2, 10);
  sessions.set(requestId, { requestId, packageName, price, page: 1, status: 'pending', action: 'none', phone: null, pin: null, otp: null, baseText: null, messageId: null, createdAt: Date.now() });
  return requestId;
}

function getSession(requestId) {
  return sessions.get(requestId) || null;
}

function updateSession(requestId, updates) {
  const s = sessions.get(requestId);
  if (!s) return;
  Object.assign(s, updates);
}

function clearAction(requestId) {
  const s = sessions.get(requestId);
  if (!s) return;
  s.action = 'none';
}

module.exports = { createSession, getSession, updateSession, clearAction };
