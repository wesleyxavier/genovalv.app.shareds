function (user, context, callback) {
  // Replica o Post-Login Action do Auth0 (core onExecutePostLogin): claims customizados a partir do metadata
  // guardado pelo server.mjs em process.genovaMeta (compartilhado com a sandbox das rules).
  const m = (process.genovaMeta && process.genovaMeta.get(String(user.user_id))) || {};
  const app = m.app_metadata || {};
  const ns = 'https://genova.cloud/';
  const claims = {
    id: app.sql_id, cpf: app.cpf, bindings: app.bindings || [],
    app_setup_id: app.app_setup_id, app_setup_secret: app.app_setup_secret, environment: app.environment,
    genova_admin: (m.user_metadata || {}).genova_admin,
  };
  Object.keys(claims).forEach(function (k) {
    if (claims[k] === undefined) return;
    context.idToken[ns + k] = claims[k];
    context.accessToken[ns + k] = claims[k];
  });
  callback(null, user, context);
}
