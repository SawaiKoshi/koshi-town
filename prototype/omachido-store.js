// The made-up おまちどう server behind PISOLA's reception tablet (#30 B3, #33 B4).
// The tablet shows two real screens of おまちどう, copied unchanged into prototype/omachido/: the
// customer reception page and the staff page. Each runs in an iframe whose window.fetch is replaced
// (omachido-demo.js, omachido-staff-demo.js). Those stand-ins answer from the data made here, so
// nothing leaves the device and both screens see the same made-up groups: when the staff calls a
// group, the customer list shows it as called, as the real service does.
//
// omachido.js makes one of these each time the panel opens (window.omachidoDemoData) and drops it
// when the panel closes, so every visitor starts from the same groups. Nothing is stored anywhere.
// The shapes follow what the real pages check (reception.mjs validQueue, prediction-preview.mjs
// validResult, staff.mjs validSession/validRow/validMetadata, staff-operation-contract.mjs) and the
// real server (omachi-do staff_read_store.py, staff_operation.py, reception_schema.py).
const omachidoStore = (() => {
  // Every request either screen made, across openings: {screen, path, method, at}. For the checks.
  const calls = [];
  // The made-up shared staff credential, shown in the panel's band while the login page is open.
  // It is compared inside this file and then forgotten; the typed text is never kept.
  const token = 'omachi-demo';
  const uuid = () => {
    const b = crypto.getRandomValues(new Uint8Array(16));
    b[6] = b[6] & 0x0f | 0x40; b[8] = b[8] & 0x3f | 0x80;
    const h = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  };
  // Which actions a status allows, in the real server's order (ACTION_TARGETS filtered by
  // ALLOWED_TRANSITIONS). Seat corrections are off, so seated rows allow nothing.
  const TARGETS = {call: 'called', absent: 'absent', return: 'waiting', seat: 'seated', cancel: 'cancelled'};
  const TRANSITIONS = {
    waiting: ['called', 'seated', 'cancelled'], called: ['absent', 'seated', 'cancelled'],
    absent: ['waiting', 'called', 'seated', 'cancelled'], seated: [], cancelled: []
  };
  const allowed = status => Object.keys(TARGETS).filter(action => TRANSITIONS[status].includes(TARGETS[action]));
  const ACTIVE = ['waiting', 'called', 'absent'];
  // The staff side is the real "call・absent" synthetic lab (port 8445): its responses carry these.
  const LAB = {'X-Omachi-Preview': 'synthetic', 'X-Omachi-Preview-Actions': 'call,absent'};

  function create({navigate = () => {}} = {}) {
    const MIN = 60_000, opened = Date.now();
    const iso = ms => new Date(ms).toISOString();
    // The reception day as the real service writes it (Japan time): 20261201-31.
    const day = new Intl.DateTimeFormat('en-CA', {timeZone: 'Asia/Tokyo'}).format(new Date()).replaceAll('-', '');
    // The made-up reference wait in minutes. A fixed formula, not the real model.
    const minutes = (adults, children) => Math.round((6.4 + 3.1*adults + 1.7*children) * 10) / 10;
    const database = uuid(), epoch = uuid();
    // The staff screen starts signed in; ログアウト ends this session and the login page follows.
    let changes = 0, nextEvent = 10, next = 34, session = {csrf: uuid()};
    const receipts = new Map();   // customer Idempotency-Key → the receipt already given for it
    const operations = new Map(); // staff operation_id → the operation receipt already given for it
    const groups = [];            // every reception, in reception order
    const sizeBand = people => people <= 2 ? '1-2' : people <= 4 ? '3-4' : '5+';
    function add(number, adults, children, receivedAt) {
      const ahead = groups.filter(g => ACTIVE.includes(g.status));
      const bands = {'1-2': 0, '3-4': 0, '5+': 0};
      for (const g of ahead) bands[sizeBand(g.adults + g.children)]++;
      const group = {
        id: uuid(), number, adults, children, received_at: iso(receivedAt), status: 'waiting', revision: 0,
        called_at: null, seated_at: null, event: null,
        snapshot: {captured_at: iso(receivedAt), source: 'demo', waiting_groups: ahead.length, ahead_groups: ahead.length,
          ahead_same_size_groups: bands[sizeBand(adults + children)], party_size_groups: bands},
        prediction: {status: 'available', minutes: minutes(adults, children), model_version: 'demo-formula',
          predicted_at: iso(receivedAt), warnings: []}
      };
      groups.push(group);
      return group;
    }
    const call = (g, at) => { g.status = 'called'; g.called_at = iso(at); g.revision++ };
    const seat = (g, at) => { g.status = 'seated'; g.seated_at = iso(at); g.revision++; g.event = nextEvent++ };
    // Two groups already shown in (the staff's 案内済み list only), then the three the customer
    // screen has shown since B3: 31 called, 32 and 33 waiting.
    const ago = m => opened - m*MIN;
    const g29 = add(29, 2, 0, ago(72)), g30 = add(30, 1, 1, ago(58));
    call(g29, ago(50)); seat(g29, ago(46)); call(g30, ago(20)); seat(g30, ago(15));
    const g31 = add(31, 3, 1, ago(40));
    add(32, 2, 0, ago(31)); add(33, 2, 1, ago(22));
    call(g31, ago(3));

    const active = () => groups.filter(g => ACTIVE.includes(g.status));
    const display = g => `${day}-${g.number}`;
    const wait = g => g.seated_at === null ? null : (Date.parse(g.seated_at) - Date.parse(g.received_at)) / MIN;
    // A staff list row (staff_read_store.py _row).
    const row = g => ({
      id: g.id, display_number: display(g), reception_order: g.number, received_at: g.received_at,
      adults: g.adults, children: g.children, total_people: g.adults + g.children, status: g.status,
      called_at: g.called_at, seated_at: g.seated_at, cancelled_at: null, actual_wait_minutes: wait(g),
      revision: g.revision, allowed_actions: allowed(g.status),
      valid_seating_event: g.event === null ? null : {event_id: g.event, from_status: 'called', to_status: 'seated',
        occurred_at: g.seated_at, correctable: false}
    });
    // The reception inside an operation receipt (staff_operation.py RECEIPT_FIELDS).
    const receiptReception = g => ({
      id: g.id, display_number: display(g), reception_order: g.number, received_at: g.received_at,
      adults: g.adults, children: g.children, total_people: g.adults + g.children, status: g.status,
      called_at: g.called_at, seated_at: g.seated_at, cancelled_at: null, actual_wait_minutes: wait(g),
      snapshot: g.snapshot, prediction: g.prediction
    });
    const metadata = () => ({
      schema_version: 2, database_id: database, write_epoch: epoch, staff_write_mode: 'revision_required',
      write_enabled: true, seat_corrections_enabled: false, disabled_reason: null, view_version: `demo-${changes}`
    });
    const reply = (status, body, headers = {}) => ({status, body: JSON.stringify(body), headers: {'Content-Type': 'application/json', ...headers}});
    const parse = body => { try { return JSON.parse(body) } catch { return null } };
    const validParty = (adults, children) => Number.isInteger(adults) && Number.isInteger(children) &&
      adults >= 0 && children >= 0 && adults + children >= 1 && adults + children <= 100;

    // The customer reception page: GET /public/queue, POST /predict, POST /receptions.
    function customer(path, method, headers, body) {
      const prediction = (adults, children) => ({
        status: 'available', minutes: minutes(adults, children), predicted_at: iso(Date.now()), warnings: []
      });
      const snapshot = () => ({waiting_groups: active().length});
      if (path === '/public/queue' && method === 'GET') {
        const list = active();
        return reply(200, {waiting_groups: list.length, notice: '', groups: list.map(g => ({
          display_number: display(g), total_people: g.adults + g.children, status: g.status
        }))});
      }
      const party = parse(body);
      const ok = party && validParty(party.adults, party.children);
      if (path === '/predict' && method === 'POST') {
        return ok ? reply(200, {prediction: prediction(party.adults, party.children), snapshot: snapshot()}) : reply(422, {});
      }
      if (path === '/receptions' && method === 'POST') {
        const key = headers['idempotency-key'];
        if (!ok || !key) return reply(422, {});
        const saved = receipts.get(key);
        if (saved) return reply(200, saved);
        const g = add(next++, party.adults, party.children, Date.now());
        changes++;
        const receipt = {
          display_number: display(g), adults: g.adults, children: g.children, total_people: g.adults + g.children,
          snapshot: snapshot(), prediction: prediction(g.adults, g.children)
        };
        receipts.set(key, receipt);
        return reply(201, receipt);
      }
      return null;
    }

    // The staff page, as the real 8445 lab answers it.
    function staff(target, method, headers, body) {
      const [path, query = ''] = target.split('?');
      const lab = (status, value) => reply(status, value, LAB);
      const denied = () => lab(401, {detail: 'Staff authentication is required.'});
      const sessionBody = () => ({authenticated: true, csrf_token: session.csrf, expires_in_seconds: 3600, idle_timeout_seconds: 900});
      if (path === '/staff/session') {
        if (method === 'GET') return session ? lab(200, sessionBody()) : denied();
        if (method === 'POST') {
          // Compared here and dropped: the typed text is not kept, logged or stored.
          if (headers['x-staff-token'] !== token) return denied();
          session = {csrf: uuid()};
          return lab(200, sessionBody());
        }
        if (method === 'DELETE') {
          if (!session || headers['x-csrf-token'] !== session.csrf) return denied();
          session = null;
          return lab(200, {authenticated: false});
        }
        return null;
      }
      if (!path.startsWith('/staff/')) return null;
      if (!session) return denied();
      if (path === '/staff/receptions' && method === 'GET') {
        const view = new URLSearchParams(query).get('view');
        if (!['active', 'recently_seated'].includes(view)) return lab(422, {detail: 'Invalid staff list bounds.'});
        const since = Date.now() - 24*60*MIN;
        const rows = view === 'active' ? active()
          : groups.filter(g => g.status === 'seated' && Date.parse(g.seated_at) >= since).sort((a, b) => b.event - a.event);
        return lab(200, {metadata: metadata(), view, as_of: iso(Date.now()), receptions: rows.map(row),
          has_more: false, next_cursor: null});
      }
      const context = /^\/staff\/receptions\/([0-9a-f-]{36})\/operation-context$/.exec(path);
      if (context && method === 'GET') {
        const g = groups.find(item => item.id === context[1]);
        return g ? lab(200, {metadata: metadata(), reception: row(g)}) : lab(404, {detail: 'Reception not found.'});
      }
      const operate = /^\/staff\/receptions\/([0-9a-f-]{36})\/operations$/.exec(path);
      if (operate && method === 'POST') {
        if (headers['x-csrf-token'] !== session.csrf) return denied();
        const request = parse(body);
        if (!request || typeof request.operation_id !== 'string') return lab(422, {detail: 'Invalid operation.'});
        const saved = operations.get(request.operation_id);
        if (saved) return lab(saved.response_status, saved);
        // This lab accepts only call and absent, as the real 8445 lab does.
        if (!['call', 'absent'].includes(request.action)) return lab(422, {detail: 'Unsupported staff action.'});
        const g = groups.find(item => item.id === operate[1]);
        const receipt = {operation_id: request.operation_id, reception_id: operate[1], action: request.action,
          outcome: 'rejected', response_status: 409, recorded_at: iso(Date.now()), resulting_revision: null,
          reception: null, error: null};
        const reject = (code, detail) => Object.assign(receipt,
          {response_status: code === 'reception_not_found' ? 404 : 409, error: {code, detail}});
        const to = TARGETS[request.action];
        if (!g) reject('reception_not_found', 'Reception not found.');
        else if (request.write_epoch !== epoch) reject('write_epoch_conflict', 'The write epoch changed.');
        else if (request.expected_revision !== g.revision) reject('revision_conflict', 'The reception changed.');
        else if (g.status !== to && !TRANSITIONS[g.status].includes(to)) reject('state_conflict', 'The current state does not allow this action.');
        else {
          const changed = g.status !== to;
          if (changed) {
            if (request.action === 'call') call(g, Date.now());
            else { g.status = 'absent'; g.revision++ }
            changes++;
          }
          Object.assign(receipt, {outcome: changed ? 'state_changed' : 'no_change', response_status: 200,
            resulting_revision: g.revision, reception: receiptReception(g)});
        }
        operations.set(request.operation_id, receipt);
        return lab(receipt.response_status, receipt);
      }
      const lookup = /^\/staff\/operations\/([0-9a-f-]{36})$/.exec(path);
      if (lookup && method === 'GET') {
        const saved = operations.get(lookup[1]);
        return saved ? lab(200, saved) : lab(404, {detail: 'Operation not found.'});
      }
      return null;
    }

    // screen: 'customer' or 'staff'. Returns {status, body, headers}, or null for an address the
    // made-up server does not answer (the stand-in then fails the request without going outside).
    function answer(screen, target, method, headers, body) {
      calls.push({screen, path: target, method, at: Date.now()});
      return screen === 'customer' ? customer(target.split('?')[0], method, headers, body)
        : screen === 'staff' ? staff(target, method, headers, body) : null;
    }
    return {answer, navigate};
  }
  return {create, calls, token};
})();
