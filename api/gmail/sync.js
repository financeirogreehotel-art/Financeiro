const { json, getUser, fetchMessages, adminRequest } = require('../../lib/gmail');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return json(res, 405, { error: 'Método não permitido.' });
  try {
    const user = await getUser(req);
    if (!user) return json(res, 401, { error: 'Sessão inválida. Entre novamente.' });
    const result = await fetchMessages(user.id, 50);
    const saved = await adminRequest(`gree_gmail_messages?user_id=eq.${encodeURIComponent(user.id)}&select=gmail_message_id,review_status,extracted_data,missing_fields`);
    const byId = new Map((saved || []).map(x => [x.gmail_message_id, x]));
    result.messages = result.messages.map(m => {
      const old = byId.get(m.id);
      return old ? { ...m, status: old.review_status || m.status, extraction: old.extracted_data || m.extraction, missingFields: old.missing_fields || null } : m;
    });
    return json(res, 200, result);
  } catch (e) { return json(res, 400, { error: e.message }); }
};
