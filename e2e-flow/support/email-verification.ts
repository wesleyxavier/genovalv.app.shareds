import { ADMIN_URL } from '../data';
import type { Auth0Simulator, VerificationEmail } from './auth0-simulator';
import type { Db } from './db';
import { newGuid } from './helpers';

const ADMIN_CLIENT_ID = 'genova-admin-test-client';

/**
 * CONTORNO (gap G8): o Admin develop nao pede o e-mail de verificacao do admin criado no /setup (so do master, via
 * send-company-to-erp, que depende da ERP API). Este fixture executa o que o Admin faria (spec 022): grava
 * `email_verify_hash` (GUID, 24h) em `admin.users`, grava `app_url_callback`/`email_verify_hash` no `user_metadata`
 * do Auth0 e pede o job `verification-email`. A partir dai o simulator, a tela /auth/verify-email e o
 * `POST /api/auth/verify-email` do Admin sao os reais.
 */
export class EmailVerification {
  constructor(
    private readonly db: Db,
    private readonly simulator: Auth0Simulator,
  ) {}

  async requestFor(email: string): Promise<VerificationEmail & { auth0Id: string }> {
    const hash = newGuid();
    const where = `lower(email) = lower('${email}')`;
    const auth0Id = this.db.query(`select auth0_id from admin.users where ${where}`);
    this.db.query(
      `update admin.users set email_verified = false, email_verify_hash = '${hash}',
         email_verify_expires_at = now() + interval '24 hours' where ${where}`,
    );
    await this.simulator.patchUserMetadata(auth0Id, { app_url_callback: `${ADMIN_URL}/auth/verify-email`, email_verify_hash: hash });
    await this.simulator.requestVerificationEmail(auth0Id, ADMIN_CLIENT_ID);
    return { ...(await this.simulator.verificationEmail(email)), auth0Id };
  }

  isVerifiedInAdminDb(email: string): boolean {
    return this.db.count('admin.users', `lower(email) = lower('${email}') and email_verified and email_verify_hash is null`) === 1;
  }
}
