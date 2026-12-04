const { getUser, fetchAttachment } = require('../../lib/gmail');
module.exports = async (req, res) => {
  if (req.method !== 'GET') return res.status(405).send('Método não permitido.');
  try {
    const user = await getUser(req);
    if (!user) return res.status(401).send('Sessão inválida.');
    const { messageId, attachmentId, filename, mimeType } = req.query || {};
    if (!messageId || !attachmentId) return res.status(400).send('Anexo inválido.');
    const data = await fetchAttachment(user.id, messageId, attachmentId);
    const safeName = String(filename || 'anexo').replace(/[\\r\\n"\\\\]/g, '_');
    res.setHeader('Content-Type', mimeType || 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(data);
  } catch (e) { return res.status(400).send(e.message || 'Falha ao baixar anexo.'); }
};
