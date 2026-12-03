const { verifyState, saveConnection, env } = require('../../lib/gmail');
module.exports = async (req, res) => {
  if (req.method !== 'GET') return res.status(405).send('Método não permitido.');
  try {
    if (req.query.error) throw new Error(`Google não autorizou a conexão: ${req.query.error}`);
    const state = verifyState(req.query.state);
    if (!req.query.code) throw new Error('Código de autorização não recebido.');
    const body = new URLSearchParams({ code: req.query.code, client_id: env('GOOGLE_CLIENT_ID'), client_secret: env('GOOGLE_CLIENT_SECRET'), redirect_uri: env('GOOGLE_REDIRECT_URI'), grant_type: 'authorization_code' });
    const tokenR = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
    const token = await tokenR.json();
    if (!tokenR.ok || !token.refresh_token) throw new Error(`Google OAuth: ${token.error_description || token.error || 'não retornou refresh token. Tente conectar novamente.'}`);
    const profileR = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/profile', { headers: { Authorization: `Bearer ${token.access_token}` } });
    const profile = await profileR.json();
    await saveConnection(state.uid, token.refresh_token, profile.emailAddress || '');
    res.status(302).setHeader('Location', '/?gmail=connected').end();
  } catch (e) {
    res.status(302).setHeader('Location', `/?gmail_error=${encodeURIComponent(e.message).slice(0, 500)}`).end();
  }
};
