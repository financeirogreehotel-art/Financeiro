const { json, env, adminRequest, fetchMessages } = require('../../lib/gmail');
module.exports = async (req, res) => {
  const supplied = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!supplied || supplied !== env('CRON_SECRET')) return json(res, 401, { error: 'Não autorizado.' });
  try {
    const users = await adminRequest('gree_gmail_connections?select=user_id');
    let ok = 0, failed = 0;
    for (const row of (users || [])) {
      try {
        const result = await fetchMessages(row.user_id, 50);
        const existing = await adminRequest(`gree_gmail_messages?user_id=eq.${encodeURIComponent(row.user_id)}&select=gmail_message_id,review_status`);
        const known = new Map((existing || []).map(x => [x.gmail_message_id, x.review_status]));
        for (const m of result.messages) {
          const payload = { user_id: row.user_id, gmail_message_id: m.id, thread_id: m.threadId, sender: m.sender, subject: m.subject, snippet: m.snippet, body_text: m.bodyText, category: m.category, extracted_data: m.extraction?.data || {}, missing_fields: [...(m.extraction?.requiredMissing || []), ...(m.extraction?.recommendedMissing || [])], received_at: m.receivedAt || null, has_attachments: m.hasAttachments, attachments: m.attachments, checked_at: result.checkedAt };
          // Nunca sobrescrever um status de revisão já escolhido pelo usuário.
          if (!known.has(m.id)) payload.review_status = m.status || 'Para revisar';
          await adminRequest('gree_gmail_messages?on_conflict=user_id%2Cgmail_message_id', {
            method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify(payload)
          });
        }
        ok++;
      } catch (e) { failed++; }
    }
    return json(res, 200, { success: true, connectedAccounts: users.length, processed: ok, failed });
  } catch (e) { return json(res, 500, { error: e.message }); }
};
