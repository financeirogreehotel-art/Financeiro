const crypto = require('crypto');

function json(res, status, data) {
  res.status(status).setHeader('Content-Type', 'application/json; charset=utf-8').send(JSON.stringify(data));
}
function env(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Variável de ambiente ausente: ${name}`);
  return value;
}
function supaHeaders(extra = {}) {
  const key = env('SUPABASE_SERVICE_ROLE_KEY');
  return { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', ...extra };
}
async function getUser(req) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!token) return null;
  const r = await fetch(`${env('SUPABASE_URL')}/auth/v1/user`, {
    headers: { apikey: env('SUPABASE_ANON_KEY'), Authorization: `Bearer ${token}` }
  });
  if (!r.ok) return null;
  return await r.json();
}
function encryptionKey() {
  const key = Buffer.from(env('GMAIL_TOKEN_ENCRYPTION_KEY'), 'hex');
  if (key.length !== 32) throw new Error('GMAIL_TOKEN_ENCRYPTION_KEY precisa ter 64 caracteres hexadecimais (32 bytes).');
  return key;
}
function encrypt(text) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', encryptionKey(), iv);
  const data = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  return [iv.toString('hex'), cipher.getAuthTag().toString('hex'), data.toString('hex')].join(':');
}
function decrypt(value) {
  const [ivHex, tagHex, dataHex] = String(value).split(':');
  const decipher = crypto.createDecipheriv('aes-256-gcm', encryptionKey(), Buffer.from(ivHex, 'hex'));
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
  return Buffer.concat([decipher.update(Buffer.from(dataHex, 'hex')), decipher.final()]).toString('utf8');
}
function signState(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', env('GMAIL_STATE_SECRET')).update(body).digest('base64url');
  return `${body}.${sig}`;
}
function verifyState(state) {
  const [body, sig] = String(state || '').split('.');
  if (!body || !sig) throw new Error('Estado OAuth inválido.');
  const expected = crypto.createHmac('sha256', env('GMAIL_STATE_SECRET')).update(body).digest();
  const actual = Buffer.from(sig, 'base64url');
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) throw new Error('Assinatura OAuth inválida.');
  const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  if (!payload.uid || payload.exp < Date.now()) throw new Error('A autorização expirou. Volte ao sistema e conecte novamente.');
  return payload;
}
async function adminRequest(path, options = {}) {
  const r = await fetch(`${env('SUPABASE_URL')}/rest/v1/${path}`, { ...options, headers: supaHeaders(options.headers || {}) });
  const body = await r.text();
  if (!r.ok) throw new Error(`Supabase: ${r.status} ${body}`);
  return body ? JSON.parse(body) : null;
}
async function saveConnection(userId, refreshToken, email) {
  await adminRequest('gree_gmail_connections?on_conflict=user_id', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ user_id: userId, encrypted_refresh_token: encrypt(refreshToken), gmail_email: email || null, updated_at: new Date().toISOString() })
  });
}
async function getConnection(userId) {
  const rows = await adminRequest(`gree_gmail_connections?user_id=eq.${encodeURIComponent(userId)}&select=user_id,encrypted_refresh_token,gmail_email`);
  return rows && rows[0] ? rows[0] : null;
}
async function googleAccessToken(refreshToken) {
  const body = new URLSearchParams({ client_id: env('GOOGLE_CLIENT_ID'), client_secret: env('GOOGLE_CLIENT_SECRET'), refresh_token: refreshToken, grant_type: 'refresh_token' });
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
  const data = await r.json();
  if (!r.ok || !data.access_token) throw new Error(`Google OAuth: ${data.error_description || data.error || 'não foi possível renovar o acesso'}`);
  return data.access_token;
}
function header(headers, name) { return (headers || []).find(h => h.name.toLowerCase() === name.toLowerCase())?.value || ''; }
function classify(subject, snippet) {
  const s = `${subject} ${snippet}`.toLowerCase();
  if (/medi[cç][aã]o|medicao/.test(s)) return 'Medição';
  if (/nota fiscal|nf-e|nfs-e|danfe/.test(s)) return 'Nota fiscal';
  if (/comprovante|pagamento|pix|transfer[eê]ncia/.test(s)) return 'Comprovante';
  if (/faturamento|fatura|hospedagem|voucher|reserva|cvc|trend/.test(s)) return 'Faturamento';
  return 'Outros';
}
function flattenParts(part, out = []) {
  if (!part) return out;
  if (part.filename && part.body && part.body.attachmentId) out.push({ filename: part.filename, mimeType: part.mimeType || '', attachmentId: part.body.attachmentId });
  (part.parts || []).forEach(p => flattenParts(p, out));
  return out;
}
async function fetchMessages(userId, limit = 30) {
  const connection = await getConnection(userId);
  if (!connection) throw new Error('Gmail ainda não está conectado para esta conta.');
  const access = await googleAccessToken(decrypt(connection.encrypted_refresh_token));
  const base = 'https://gmail.googleapis.com/gmail/v1/users/me';
  const listR = await fetch(`${base}/messages?maxResults=${limit}&q=${encodeURIComponent('in:inbox newer_than:30d')}`, { headers: { Authorization: `Bearer ${access}` } });
  const list = await listR.json();
  if (!listR.ok) throw new Error(`Gmail: ${list.error?.message || 'falha ao listar mensagens'}`);
  const messages = [];
  for (const item of (list.messages || [])) {
    const r = await fetch(`${base}/messages/${item.id}?format=full`, { headers: { Authorization: `Bearer ${access}` } });
    const m = await r.json();
    if (!r.ok) continue;
    const headers = m.payload?.headers || [];
    const sender = header(headers, 'From');
    const subject = header(headers, 'Subject') || '(Sem assunto)';
    const dateRaw = header(headers, 'Date');
    const date = dateRaw ? new Date(dateRaw) : null;
    const attachments = flattenParts(m.payload);
    messages.push({ id: m.id, threadId: m.threadId, sender, subject, snippet: m.snippet || '', category: classify(subject, m.snippet || ''), receivedAt: date && !isNaN(date) ? date.toLocaleString('pt-BR') : '', hasAttachments: attachments.length > 0, attachments: attachments.map(a => ({ filename: a.filename, mimeType: a.mimeType })), status: 'Para analisar', company: sender.replace(/<.*?>/g, '').replace(/"/g, '').trim() || 'Remetente não identificado' });
  }
  return { messages, gmailEmail: connection.gmail_email || null, checkedAt: new Date().toISOString() };
}
module.exports = { json, env, getUser, signState, verifyState, saveConnection, fetchMessages, adminRequest, getConnection };
