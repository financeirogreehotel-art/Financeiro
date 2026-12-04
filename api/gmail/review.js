const { json, getUser, adminRequest } = require('../../lib/gmail');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return json(res, 405, { error: 'Método não permitido.' });
  try {
    const user = await getUser(req);
    if (!user) return json(res, 401, { error: 'Sessão inválida. Entre novamente.' });
    const { messageId, status, extractedData, missingFields } = req.body || {};
    const allowed = ['Falta informação', 'Pronto para revisar', 'Em revisão', 'Faturamento cadastrado'];
    if (!messageId || !allowed.includes(status)) return json(res, 400, { error: 'Dados de revisão inválidos.' });
    await adminRequest('gree_gmail_messages?on_conflict=user_id%2Cgmail_message_id', {
      method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ user_id: user.id, gmail_message_id: String(messageId), review_status: status, extracted_data: extractedData || {}, missing_fields: Array.isArray(missingFields) ? missingFields : [], reviewed_at: new Date().toISOString() })
    });
    return json(res, 200, { success: true, status });
  } catch (e) { return json(res, 400, { error: e.message }); }
};
