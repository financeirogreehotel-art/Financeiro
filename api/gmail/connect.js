const { json, env, getUser, signState } = require('../../lib/gmail');
const crypto = require('crypto');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return json(res, 405, { error: 'Método não permitido.' });
  try {
    const user = await getUser(req);
    if (!user) return json(res, 401, { error: 'Sessão inválida. Entre novamente no Gree Hotel Finance.' });
    const state = signState({ uid: user.id, exp: Date.now() + 10 * 60 * 1000, nonce: crypto.randomBytes(16).toString('hex') });
    const params = new URLSearchParams({ client_id: env('GOOGLE_CLIENT_ID'), redirect_uri: env('GOOGLE_REDIRECT_URI'), response_type: 'code', scope: 'https://www.googleapis.com/auth/gmail.readonly', access_type: 'offline', prompt: 'consent', include_granted_scopes: 'true', state });
    return json(res, 200, { url: `https://accounts.google.com/o/oauth2/v2/auth?${params}` });
  } catch (e) { return json(res, 500, { error: e.message }); }
};
