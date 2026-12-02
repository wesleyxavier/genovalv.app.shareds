export interface IEmailVerificationRepository {
  findByHash(hash: string): Promise<{ userId: string; expiresAt: Date | null } | null>;
  markVerified(userId: string, hash: string): Promise<boolean>;
  issueNewHash(userId: string, hash: string, expiresAt: Date): Promise<void>;
}
