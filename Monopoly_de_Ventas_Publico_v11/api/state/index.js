const { app } = require('@azure/functions');
const { TableClient } = require('@azure/data-tables');

const TABLE_NAME = process.env.MONOPOLY_TABLE_NAME || 'MonopolyState';
const PARTITION_KEY = 'monopoly';
const ROW_KEY = 'global';

function principal(req) {
  const raw = req.headers.get('x-ms-client-principal');
  if (!raw) return null;
  try { return JSON.parse(Buffer.from(raw, 'base64').toString('utf8')); } catch { return null; }
}
function emailOf(p) {
  if (!p) return '';
  const claims = p.claims || [];
  const c = claims.find(x => /email|preferred_username|upn/i.test(x.typ || ''));
  return (c?.val || p.userDetails || '').toLowerCase();
}
function allowedEmail(email) {
  const domain = (process.env.ALLOWED_EMAIL_DOMAIN || 'istmocenter.com').toLowerCase();
  return email.endsWith('@' + domain);
}
async function client() {
  const cs = process.env.AZURE_STORAGE_CONNECTION_STRING;
  if (!cs) throw new Error('Falta AZURE_STORAGE_CONNECTION_STRING');
  const c = TableClient.fromConnectionString(cs, TABLE_NAME);
  await c.createTable().catch(()=>{});
  return c;
}

app.http('state', {
  methods: ['GET', 'PUT'],
  authLevel: 'anonymous',
  route: 'state',
  handler: async (req, ctx) => {
    const p = principal(req);
    const email = emailOf(p);
    if (!p || !allowedEmail(email)) return { status: 403, jsonBody: { error: 'Acceso restringido a cuentas corporativas.' } };
    const c = await client();
    if (req.method === 'GET') {
      try {
        const e = await c.getEntity(PARTITION_KEY, ROW_KEY);
        return { jsonBody: JSON.parse(e.payload || '{"projects":[],"finished":[]}') };
      } catch (err) {
        if (err.statusCode === 404) return { jsonBody: { projects: [], finished: [], activeProjectId: null } };
        throw err;
      }
    }
    const body = await req.json();
    const payload = JSON.stringify({ projects: Array.isArray(body.projects) ? body.projects : [], finished: Array.isArray(body.finished) ? body.finished : [], activeProjectId: body.activeProjectId || null });
    if (Buffer.byteLength(payload, 'utf8') > 900000) return { status: 413, jsonBody: { error: 'El historial del juego es demasiado grande.' } };
    await c.upsertEntity({ partitionKey: PARTITION_KEY, rowKey: ROW_KEY, payload, updatedBy: email, updatedAt: new Date().toISOString() }, 'Replace');
    return { jsonBody: { ok: true, updatedBy: email } };
  }
});
