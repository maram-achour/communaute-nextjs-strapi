export default {
  routes: [
    { method: 'GET', path: '/discussions', handler: 'discussion.find', config: {} },
    { method: 'GET', path: '/discussions/:slug', handler: 'discussion.findOne', config: {} },
    { method: 'POST', path: '/discussions', handler: 'discussion.create', config: { policies: ['global::is-authenticated'] } },
  ],
};
