const { json, getUser, fetchMessages } = require('../../lib/gmail');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return json(res, 405, { error: 'Método não permitido.' });
  try {
    const user = await getUser(req);
    if (!user) return json(res, 401, { error: 'Sessão inválida. Entre novamente.' });
    return json(res, 200, await fetchMessages(user.id, 30));
  } catch (e) { return json(res, 400, { error: e.message }); }
};
