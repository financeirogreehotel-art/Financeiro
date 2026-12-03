const { json, env, adminRequest, fetchMessages } = require('../../lib/gmail');
module.exports = async (req, res) => {
  const supplied = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!supplied || supplied !== env('CRON_SECRET')) return json(res, 401, { error: 'Não autorizado.' });
  try {
    const users = await adminRequest('gree_gmail_connections?select=user_id');
    let ok = 0, failed = 0;
    for (const row of (users || [])) {
      try {
        const result = await fetchMessages(row.user_id, 30);
        for (const m of result.messages) {
          await adminRequest('gree_gmail_messages?on_conflict=user_id%2Cgmail_message_id', {
            method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
            body: JSON.stringify({ user_id: row.user_id, gmail_message_id: m.id, thread_id: m.threadId, sender: m.sender, subject: m.subject, snippet: m.snippet, category: m.category, received_at: m.receivedAt || null, has_attachments: m.hasAttachments, attachments: m.attachments, checked_at: result.checkedAt })
          });
        }
        ok++;
      } catch (e) { failed++; }
    }
    return json(res, 200, { success: true, connectedAccounts: users.length, processed: ok, failed });
  } catch (e) { return json(res, 500, { error: e.message }); }
};
