// The wait-time demo on PISOLA's reception tablet (#30, B3): a trial of おまちどう that runs on
// made-up data only. Nothing here talks to a server, an API or analytics; the clock is fixed.
// walk.js opens it with omachido.open(onClose); the panel is the <dialog id="omachido"> in index.html.
const omachido = (() => {
  // Made-up shop data. "now" is a fixed time, never the device's clock. Each entry of freeIn is one
  // table and the minutes until it is expected to be free; a table seats a group again 45 minutes
  // after it is given to one.
  const data = {
    now: 12*60 + 10,
    meal: 45,
    tables: [
      {fits: 2, booth: false, freeIn: [6, 14, 23, 37]},
      {fits: 4, booth: false, freeIn: [9, 26, 41]},
      {fits: 6, booth: true, freeIn: [18, 44]}
    ],
    // The groups already waiting, in order: party size and seat wish ('any' or 'booth').
    waiting: [{people: 2, seat: 'any'}, {people: 4, seat: 'any'}, {people: 2, seat: 'booth'}]
  };
  const minPeople = 1, maxPeople = 6;
  // Minutes until a group of this size and wish is seated: the waiting groups take, in order, the
  // earliest table that suits them, then this group takes the earliest one left.
  function predict(people, seat) {
    const slots = data.tables.flatMap(t => t.freeIn.map(at => ({fits: t.fits, booth: t.booth, at})));
    const earliest = group => slots
      .filter(s => s.fits >= group.people && (group.seat === 'any' || s.booth))
      .reduce((best, s) => !best || s.at < best.at ? s : best, null);
    for (const group of data.waiting) {
      const slot = earliest(group);
      if (slot) slot.at += data.meal;
    }
    const mine = earliest({people, seat});
    const minutes = mine ? mine.at : 0;
    const round5 = m => Math.round(m/5)*5;
    const about = round5(minutes);
    return {minutes, about, low: Math.max(0, about-5), high: about+5,
      at: round5(data.now + minutes), ahead: data.waiting.length};
  }
  const clock = m => `${Math.floor(m/60) % 24}:${String(m % 60).padStart(2, '0')}`;

  const dialog = document.querySelector('#omachido');
  // Without <dialog> (iOS before 15.4) the tablet simply stays closed.
  const available = !!dialog && typeof dialog.showModal === 'function';
  const state = {people: 2, seat: 'any'};
  let onClose = null, reset = () => {};
  if (available) {
    const $ = s => dialog.querySelector(s);
    const show = view => {
      $('[data-view=form]').hidden = view !== 'form';
      $('[data-view=done]').hidden = view !== 'done';
    };
    const render = () => {
      const p = predict(state.people, state.seat);
      $('#omachido-people').textContent = `${state.people} 名`;
      $('[data-step="-1"]').disabled = state.people <= minPeople;
      $('[data-step="1"]').disabled = state.people >= maxPeople;
      for (const b of dialog.querySelectorAll('[data-seat]')) {
        b.setAttribute('aria-pressed', String(b.dataset.seat === state.seat));
      }
      $('#omachido-wait').textContent = `約 ${p.about} 分`;
      $('#omachido-range').textContent = `（${p.low}〜${p.high}分）`;
      $('#omachido-at').textContent = `${clock(p.at)}ごろ`;
      $('#omachido-ahead').textContent = `${p.ahead}組`;
    };
    for (const b of dialog.querySelectorAll('[data-step]')) {
      b.onclick = () => {
        state.people = Math.min(maxPeople, Math.max(minPeople, state.people + Number(b.dataset.step)));
        render();
      };
    }
    for (const b of dialog.querySelectorAll('[data-seat]')) b.onclick = () => { state.seat = b.dataset.seat; render() };
    $('#omachido-accept').onclick = () => { show('done'); $('#omachido-back').focus() };
    for (const b of dialog.querySelectorAll('[data-close]')) b.onclick = () => dialog.close();
    dialog.addEventListener('close', () => {
      const done = onClose;
      onClose = null;
      done?.();
    });
    reset = () => { show('form'); render() };
  }
  function open(closed) {
    if (!available || dialog.open) return false;
    reset();
    onClose = closed;
    dialog.showModal();
    return true;
  }
  return {available, open, isOpen: () => !!dialog?.open, predict, data};
})();
