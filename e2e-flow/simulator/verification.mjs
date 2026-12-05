// E-mail de verificacao do simulator (spec 019, passo 1). Replica o que o Auth0 real faz:
//  - POST /api/v2/jobs/verification-email gera o link que o template de e-mail monta com os metadados do usuario:
//      {user_metadata.app_url_callback}?h={user_metadata.email_verify_hash}&u={ticket do Auth0}
//    (formato esperado pela tela /auth/verify-email do Admin e por @genovalv/server VerifyEmailUseCase);
//  - o link nao e enviado: fica guardado e e lido pelo teste em GET /__test/verification-link?email=;
//  - o ticket (/u/email-verification?ticket=) marca email_verified=true ao ser aberto (pagina de confirmacao do Auth0).
import { randomBytes } from 'node:crypto';

export function mountVerification(router, { meta, byId, byEmail }) {
  const links = new Map(); // email(lower) -> { link, ticket, userId }
  const tickets = new Map(); // ticket -> userId

  router.post('/api/v2/jobs/verification-email', (req, res) => {
    const { user_id: userId, client_id: clientId } = req.body ?? {};
    const user = byId(userId);
    if (!user || !clientId) return res.status(400).json({ message: 'user_id and client_id are required' });
    const { app_url_callback: callback, email_verify_hash: hash } = meta.get(user.id)?.user_metadata ?? {};
    if (!callback || !hash) return res.status(400).json({ message: 'user_metadata without app_url_callback/email_verify_hash' });
    const ticket = randomBytes(16).toString('hex');
    const ticketUrl = `https://${req.get('host')}/u/email-verification?ticket=${ticket}`;
    tickets.set(ticket, user.id);
    const link = `${callback}?h=${encodeURIComponent(hash)}&u=${encodeURIComponent(ticketUrl)}`;
    links.set(user.email.toLowerCase(), { link, ticket, ticketUrl, userId: user.id });
    res.status(201).json({ status: 'pending', id: ticket });
  });

  router.get('/u/email-verification', (req, res) => {
    const userId = tickets.get(String(req.query.ticket));
    if (!userId) return res.status(400).send('Invalid ticket');
    meta.set(userId, { ...meta.get(userId), email_verified: true });
    res.status(200).send('<main><h1>Email verified</h1></main>');
  });

  router.get('/__test/verification-link', (req, res) => {
    const entry = links.get(String(req.query.email ?? '').toLowerCase());
    if (!entry || !byEmail(req.query.email)) return res.status(404).json({ message: 'no verification e-mail for this user' });
    res.json(entry);
  });
}
