export interface IResendCounter {
  tryConsume(userId: string, now: Date): Promise<boolean>;
}
