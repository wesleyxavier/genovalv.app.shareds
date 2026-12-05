import type { APIRequestContext } from '@playwright/test';

const BASE = `https://127.0.0.1:${process.env.E2E_SIM_PORT ?? '4400'}`;

export interface VerificationEmail {
  link: string;
  ticketUrl: string;
  userId: string;
}

/** Management API do Auth0 simulator (porta publicada em loopback) + endpoint de teste `/__test/*`. */
export class Auth0Simulator {
  constructor(private readonly request: APIRequestContext) {}

  async createUser(user: { email: string; password: string; name: string }): Promise<void> {
    const res = await this.request.post(`${BASE}/api/v2/users`, { data: { ...user, email_verified: true } });
    if (!res.ok()) throw new Error(`simulator: criar usuario falhou (${res.status()})`);
  }

  async patchUserMetadata(auth0Id: string, userMetadata: Record<string, string>): Promise<void> {
    const res = await this.request.patch(`${BASE}/api/v2/users/${encodeURIComponent(auth0Id)}`, { data: { user_metadata: userMetadata } });
    if (!res.ok()) throw new Error(`simulator: patch metadata falhou (${res.status()})`);
  }

  /** Mesmo pedido que o Admin faz ao Auth0 (Management API) para enviar o e-mail de verificacao. */
  async requestVerificationEmail(auth0Id: string, clientId: string): Promise<void> {
    const res = await this.request.post(`${BASE}/api/v2/jobs/verification-email`, { data: { user_id: auth0Id, client_id: clientId } });
    if (!res.ok()) throw new Error(`simulator: job verification-email falhou (${res.status()})`);
  }

  /** "Caixa de entrada" do simulator: o link que o e-mail teria. */
  async verificationEmail(email: string): Promise<VerificationEmail> {
    const res = await this.request.get(`${BASE}/__test/verification-link`, { params: { email } });
    if (!res.ok()) throw new Error(`simulator: sem e-mail de verificacao para ${email} (${res.status()})`);
    return (await res.json()) as VerificationEmail;
  }

  async isEmailVerified(auth0Id: string): Promise<boolean> {
    const res = await this.request.get(`${BASE}/api/v2/users/${encodeURIComponent(auth0Id)}`);
    return ((await res.json()) as { email_verified?: boolean }).email_verified === true;
  }

  /** Abre o ticket do Auth0 (a pagina de confirmacao que o Auth0 real mostraria). */
  async openTicket(ticketUrl: string): Promise<void> {
    const ticket = new URL(ticketUrl).searchParams.get('ticket') ?? '';
    const res = await this.request.get(`${BASE}/u/email-verification`, { params: { ticket } });
    if (!res.ok()) throw new Error(`simulator: ticket invalido (${res.status()})`);
  }
}
