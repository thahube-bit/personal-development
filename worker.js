import { onRequest } from './functions/api/workspace.js';

export default {
  fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/workspace') return onRequest({ request, env });
    return env.ASSETS.fetch(request);
  }
};
