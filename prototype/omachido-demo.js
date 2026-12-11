// The made-up connection for the おまちどう demo (#30, B3). prototype/omachido/ holds the real
// customer reception page of おまちどう, copied unchanged from SawaiKoshi/omachi-do (see
// prototype/README.md). Its index.html loads this file before the page's own modules, inside the
// panel's iframe. The page talks to the server only through window.fetch, at three addresses:
// GET /public/queue (every 5 seconds), POST /predict and POST /receptions. This file puts a stand-in
// fetch in front of them that answers from made-up data, in the shapes the page checks. Anything
// else is refused here, so nothing ever leaves the device.
//
// The data lives only in this window. The tablet panel makes a new iframe each time it opens, so
// every visitor starts from the same three groups; a reception is added to the list as the real
// service does. Times and the reception date follow the device's clock.
(() => {
  // The groups already waiting, in the order they were received.
  const groups = [
    {number: 31, people: 4, status: 'called'},
    {number: 32, people: 2, status: 'waiting'},
    {number: 33, people: 3, status: 'waiting'}
  ];
  let next = 34;
  const receipts = new Map();  // Idempotency-Key → the receipt already given for it
  // The reception day as the real service writes it (Japan time): 20261201-31.
  const day = new Intl.DateTimeFormat('en-CA', {timeZone: 'Asia/Tokyo'}).format(new Date()).replaceAll('-', '');
  // The made-up reference wait in minutes. A fixed formula, not the real model.
  const minutes = (adults, children) => Math.round((6.4 + 3.1*adults + 1.7*children) * 10) / 10;
  const validParty = (adults, children) => Number.isInteger(adults) && Number.isInteger(children) &&
    adults >= 0 && children >= 0 && adults + children >= 1 && adults + children <= 100;
  const snapshot = () => ({waiting_groups: groups.length});
  const prediction = (adults, children) => ({
    status: 'available', minutes: minutes(adults, children), predicted_at: new Date().toISOString(), warnings: []
  });
  const reply = (status, body) => new Response(JSON.stringify(body), {status, headers: {'Content-Type': 'application/json'}});
  const party = body => {
    try { const {adults, children} = JSON.parse(body); return validParty(adults, children) ? {adults, children} : null }
    catch { return null }
  };
  const answer = (path, method, init) => {
    if (path === '/public/queue' && method === 'GET') {
      return reply(200, {waiting_groups: groups.length, notice: '', groups: groups.map(g => ({
        display_number: `${day}-${g.number}`, total_people: g.people, status: g.status
      }))});
    }
    if (path === '/predict' && method === 'POST') {
      const p = party(init.body);
      return p ? reply(200, {prediction: prediction(p.adults, p.children), snapshot: snapshot()}) : reply(422, {});
    }
    if (path === '/receptions' && method === 'POST') {
      const p = party(init.body), key = new Headers(init.headers).get('Idempotency-Key');
      if (!p || !key) return reply(422, {});
      const saved = receipts.get(key);
      if (saved) return reply(200, saved);
      const number = next++;
      groups.push({number, people: p.adults + p.children, status: 'waiting'});
      const receipt = {
        display_number: `${day}-${number}`, adults: p.adults, children: p.children,
        total_people: p.adults + p.children, snapshot: snapshot(), prediction: prediction(p.adults, p.children)
      };
      receipts.set(key, receipt);
      return reply(201, receipt);
    }
    return null;
  };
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
    const response = path ? answer(path, method, init) : null;
    return response ? Promise.resolve(response)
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
