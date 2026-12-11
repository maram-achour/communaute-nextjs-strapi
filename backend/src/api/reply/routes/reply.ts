export default {
  routes: [
    { method: 'POST', path: '/discussions/:slug/replies', handler: 'reply.create', config: { policies: ['global::is-authenticated'] } },
  ],
};
