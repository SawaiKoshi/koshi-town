// The made-up connection for the おまちどう customer screen (#30 B3, #33 B4). prototype/omachido/
// holds the real customer reception page of おまちどう, copied unchanged from SawaiKoshi/omachi-do
// (see prototype/README.md). Its index.html loads this file before the page's own modules, inside
// the panel's iframe. The page talks to the server only through window.fetch, at three addresses:
// GET /public/queue (every 5 seconds), POST /predict and POST /receptions. This file puts a stand-in
// fetch in front of them. The answers come from the made-up server of the open panel
// (omachido-store.js, window.omachidoDemoData in the page around the iframe), which the staff
// screen shares. Anything else is refused here, so nothing ever leaves the device.
(() => {
  // The open panel's made-up server, or null (the panel closed, or the page was opened on its own).
  const server = () => { try { return window.parent !== window && window.parent.omachidoDemoData || null } catch { return null } };
  // Every call the page makes, for the checks in the README (address, method, time).
  const calls = [];
  window.omachidoDemo = {calls};
  window.fetch = (input, init = {}) => {
    // The page asks only for paths on its own server ("/public/queue"). Those are answered here
    // as they are, without resolving them against the page's address (an srcdoc or file:// page
    // has no server to resolve against). Anything else, a full address included, is refused.
    const raw = typeof input === 'string' ? input : String(input?.url ?? input);
    const path = /^\/(?!\/)/.test(raw) ? raw.split(/[?#]/)[0] : null;
    const method = (init.method || 'GET').toUpperCase();
    calls.push({path: path ?? raw, method, at: Date.now()});
    if (init.signal?.aborted) return Promise.reject(new DOMException('The request was stopped.', 'AbortError'));
    const headers = Object.fromEntries(new Headers(init.headers));
    const answer = path ? server()?.answer('customer', path, method, headers, init.body) : null;
    return answer ? Promise.resolve(new Response(answer.body, {status: answer.status, headers: answer.headers}))
      : Promise.reject(new TypeError('The demo answers only the reception page and does not go outside.'));
  };
  // A page opened over plain http on a local address (an iPhone on the same Wi-Fi) is not a secure
  // context and has no crypto.randomUUID, which the page uses for its reception key.
  if (typeof crypto.randomUUID !== 'function') {
    crypto.randomUUID = () => {
      const b = crypto.getRandomValues(new Uint8Array(16));
      b[6] = b[6] & 0x0f | 0x40; b[8] = b[8] & 0x3f | 0x80;
      const h = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
      return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
    };
  }
})();
