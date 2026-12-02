import type { Auth0JwtClaims, IAuth0Gateway } from '@genovalv/core';

export async function evaluateEmailVerified(
  claims: Auth0JwtClaims,
  auth0: IAuth0Gateway,
  sub: string,
  accessToken: string,
): Promise<boolean> {
  let emailVerified = claims.email_verified === true;

  if (!emailVerified && auth0.getUserEmailVerified) {
    const fetched = await auth0.getUserEmailVerified(sub, accessToken);
    if (fetched !== null) emailVerified = fetched;
  }

  return emailVerified;
}
