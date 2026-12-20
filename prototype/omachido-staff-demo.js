// The made-up connection for the おまちどう staff screen (#33, B4). prototype/omachido/staff/ holds
// the real staff pages of おまちどう (受付状況 and スタッフログイン), copied unchanged from
// SawaiKoshi/omachi-do (see prototype/README.md). Their HTML loads this file before the real module
// assets/staff.mjs, inside the panel's iframe.
//
// The real staff screen works only on its own HTTPS address (https://staff.localhost): staff.mjs
// checks window.location before every request and otherwise stops at「スタッフ専用のHTTPS接続で
// 開いてください。」. A page cannot change its own location, and the tablet is opened from a file,
// GitHub Pages or a local server. But staff.mjs exports createStaffApp({document, fetchImpl, window}),
// which takes the window it works with, and omachi-do's own tests (tests/frontend/staff.test.mjs)
// start the real screen that way with a stand-in window. This file does the same:
//
// 1. Just before the module runs, it hides the body's data-staff-page, so the module's last lines
//    (which start the screen with the real window) do nothing. Parsing has ended then: the browser
//    sets readyState to "interactive" and only after that runs the module scripts.
// 2. On DOMContentLoaded it puts data-staff-page back and starts the same, already loaded module
//    with createStaffApp and a stand-in window: the address of the real "call・absent" synthetic lab
//    (https://staff.localhost:8445), a fetch answered by the open panel's made-up server
//    (omachido-store.js), sessionStorage in memory only, and an in-page lock in place of Web Locks.
//    Timers and events are the iframe's own, so removing the iframe stops everything.
//
// Nothing leaves the device: addresses the made-up server does not answer are refused, links and the
// login form never navigate, and a typed credential is only compared by the made-up server.
(() => {
  const server = () => { try { return window.parent !== window && window.parent.omachidoDemoData || null } catch { return null } };
  // Every call the page makes, for the checks in the README (address, method, time).
  const calls = [];
  window.omachidoDemo = {calls};
  const refuse = () => Promise.reject(new TypeError('The demo answers only the staff page and does not go outside.'));
  function fetchImpl(input, init = {}) {
    const raw = typeof input === 'string' ? input : String(input?.url ?? input);
    // Only paths on the page's own server ("/staff/receptions?view=active"), never a full address.
    const target = /^\/(?!\/)/.test(raw) ? raw.split('#')[0] : null;
    const method = (init.method || 'GET').toUpperCase();
    calls.push({path: target ?? raw, method, at: Date.now()});
    if (init.signal?.aborted) return Promise.reject(new DOMException('The request was stopped.', 'AbortError'));
    const headers = Object.fromEntries(new Headers(init.headers));
    const answer = target ? server()?.answer('staff', target, method, headers, init.body) : null;
    return answer ? Promise.resolve(new Response(answer.body, {status: answer.status, headers: answer.headers})) : refuse();
  }
  window.fetch = fetchImpl;

  // The real page moves between its two pages with location.replace and links ("/staff/",
  // "/staff/login"). The panel shows the other copied page instead.
  const go = path => {
    const page = /^\/staff\/login\/?$/.test(path) ? 'login' : /^\/staff\/?$/.test(path) ? 'index' : null;
    if (page) server()?.navigate(page);
  };
  document.addEventListener('click', e => {
    const link = e.target.closest?.('a[href]');
    if (!link) return;
    e.preventDefault();
    go(link.getAttribute('href'));
  }, true);
  // staff.mjs sends the login itself; the form's own action must never be followed.
  document.addEventListener('submit', e => e.preventDefault(), true);

  const memory = () => {
    const items = new Map();
    return {
      getItem: key => items.has(key) ? items.get(key) : null, setItem: (key, value) => { items.set(key, String(value)) },
      removeItem: key => { items.delete(key) }, clear: () => items.clear(), key: i => [...items.keys()][i] ?? null,
      get length() { return items.size }
    };
  };
  // One staff page per iframe, so a lock only needs to be exclusive within it. As in omachi-do's own
  // test harness (staff.test.mjs), the lock is granted at once, inside request(): the screen then
  // knows it holds the lock on its first drawing, instead of saying for up to one 5-second update
  // that another tab uses it.
  const held = new Set();
  const locks = {
    async request(name, options, callback) {
      if (typeof options === 'function') { callback = options; options = {} }
      if (held.has(name)) return options?.ifAvailable ? callback(null) : new Promise(() => {});
      held.add(name);
      try { return await callback({name, mode: options?.mode ?? 'exclusive'}) } finally { held.delete(name) }
    }
  };
  const uuid = typeof crypto.randomUUID === 'function' ? () => crypto.randomUUID() : () => {
    // Plain http on a local address (an iPhone on the same Wi-Fi) has no crypto.randomUUID.
    const b = crypto.getRandomValues(new Uint8Array(16));
    b[6] = b[6] & 0x0f | 0x40; b[8] = b[8] & 0x3f | 0x80;
    const h = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  };
  const origin = 'https://staff.localhost:8445';
  const env = {
    location: {protocol: 'https:', hostname: 'staff.localhost', port: '8445', host: 'staff.localhost:8445', origin,
      href: origin + '/staff/', replace: go},
    fetch: fetchImpl,
    setTimeout: (...args) => window.setTimeout(...args), clearTimeout: id => window.clearTimeout(id),
    AbortController: window.AbortController,
    addEventListener: (...args) => window.addEventListener(...args),
    removeEventListener: (...args) => window.removeEventListener(...args),
    sessionStorage: memory(), localStorage: memory(),
    navigator: {locks},
    crypto: {randomUUID: uuid, getRandomValues: array => crypto.getRandomValues(array)}
  };

  let page = null;
  document.addEventListener('readystatechange', () => {
    if (document.readyState !== 'interactive' || !document.body?.dataset.staffPage) return;
    page = document.body.dataset.staffPage;
    delete document.body.dataset.staffPage;
  });
  document.addEventListener('DOMContentLoaded', async () => {
    if (!page) return;
    document.body.dataset.staffPage = page;
    // The same address as the page's own module tag, so the module already loaded is reused.
    const {createStaffApp} = await import(new URL('assets/staff.mjs', document.baseURI).href);
    void createStaffApp({document, fetchImpl, window: env}).start();
  });
})();
