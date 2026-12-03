import { onRequest } from './functions/api/workspace.js';

import { notifyHabits } from './push.js';

export default {
  fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/workspace') return onRequest({ request, env });
    return env.ASSETS.fetch(request);
  },
  scheduled(event, env, ctx) {
    ctx.waitUntil(notifyHabits(env.DB,event.scheduledTime));
  }
};
