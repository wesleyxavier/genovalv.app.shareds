// Auth0 simulator local (spec 019). Sem rede externa; usuarios/segredos apenas de teste.
// Estende o simulator com os endpoints que os apps usam e o pacote nao implementa (G3):
// /dbconnections/signup, Management API (/api/v2/users, jobs, tickets) e grant password-realm.
import { simulation } from '@simulacrum/auth0-simulator';
import { randomBytes } from 'node:crypto';

const port = Number(process.env.SIM_PORT ?? 4400);
const meta = new Map(); // userId -> { email_verified, app_metadata, user_metadata }
process.genovaMeta = meta; // lido pela rule rules/post-login.js (a sandbox compartilha `process`)
const PASSWORD_REALM = 'http://auth0.com/oauth/grant-type/password-realm';

function extendRouter(router, sim) {
  const users = () => sim.schema.users.selectTableAsList(sim.store.getState());
  const byEmail = (email) => users().find((u) => u.email?.toLowerCase() === String(email).toLowerCase());
  const byId = (id) => users().find((u) => u.id === String(id).replace(/^auth0\|/, ''));
  const addUser = ({ email, name, password, email_verified = false, app_metadata = {}, user_metadata = {} }) => {
    const id = randomBytes(12).toString('hex');
    const user = { id, email, name: name ?? email, password, picture: 'https://localhost/avatar.png' };
    sim.store.dispatch(sim.actions.batchUpdater([sim.schema.users.add({ [id]: user })]));
    meta.set(id, { email_verified, app_metadata, user_metadata });
    return user;
  };

  router.post('/oauth/token', (req, _res, next) => {
    if (req.body?.grant_type === PASSWORD_REALM) req.body = { ...req.body, grant_type: 'password' };
    next();
  });
  router.post('/dbconnections/signup', (req, res) => {
    const { email, password, name } = req.body ?? {};
    if (byEmail(email)) return res.status(400).json({ code: 'invalid_signup', description: 'user exists' });
    const u = addUser({ email, name, password });
    res.status(200).json({ _id: u.id, email, email_verified: false });
  });
  router.post('/api/v2/users', (req, res) => {
    const b = req.body ?? {};
    if (byEmail(b.email)) return res.status(409).json({ message: 'The user already exists.' });
    const u = addUser(b);
    res.status(201).json({ user_id: `auth0|${u.id}`, email: u.email });
  });
  router.get('/api/v2/users/:id', (req, res) => {
    const u = byId(req.params.id);
    if (!u) return res.status(404).json({ message: 'not found' });
    res.json({ user_id: `auth0|${u.id}`, email: u.email, ...meta.get(u.id) });
  });
  router.patch('/api/v2/users/:id', (req, res) => {
    const u = byId(req.params.id);
    if (!u) return res.status(404).json({ message: 'not found' });
    const m = meta.get(u.id) ?? {};
    const b = req.body ?? {}; // Auth0 faz merge de app_metadata/user_metadata (nivel das chaves)
    meta.set(u.id, { ...m, ...b, app_metadata: { ...m.app_metadata, ...b.app_metadata }, user_metadata: { ...m.user_metadata, ...b.user_metadata } });
    res.json({ user_id: `auth0|${u.id}` });
  });
  router.post('/api/v2/jobs/verification-email', (_req, res) => res.status(201).json({ status: 'pending' }));
  router.post('/api/v2/tickets/password-change', (_req, res) => res.json({ ticket: `https://localhost/ticket/${randomBytes(6).toString('hex')}` }));
}

const app = simulation({ options: { port, scope: 'openid profile email offline_access', rulesDirectory: 'rules' }, extend: { extendRouter } });
await app.listen(port);
console.log(`auth0-simulator ouvindo em https://0.0.0.0:${port}`);
