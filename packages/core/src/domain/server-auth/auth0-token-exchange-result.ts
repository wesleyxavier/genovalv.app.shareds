export type Auth0TokenExchangeResult =
  | { ok: true; idToken: string; accessToken?: string; refreshToken?: string; expiresIn?: number }
  | { ok: false; status: number; errorBody: string };
