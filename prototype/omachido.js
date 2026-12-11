// The おまちどう demo on PISOLA's reception tablet (#30, B3): the frame around the real screen.
// walk.js only opens it with omachido.open(onClose); index.html holds an empty <dialog id="omachido">.
//
// The screen itself is the real customer reception page of おまちどう, copied unchanged into
// prototype/omachido/ (where it comes from and how to update it are in prototype/README.md). It
// runs in an iframe, and omachido-demo.js answers its requests with made-up data, so nothing leaves
// the device. This frame adds only what the real screen does not have: the band saying it is a demo
// with made-up data, and the close button.
//
// Each opening makes a new iframe and closing removes it. Every visitor starts from the first
// state, and nothing of the page (its 5-second queue update, its timers) runs while the panel is
// closed. The single-file review (review/walk.html) cannot load modules from files, so
// build_walk.py puts the whole page into window.omachidoPage and the iframe shows that instead.
const omachido = (() => {
  const css = `
#omachido[open] { display: flex; flex-direction: column }
#omachido {
  width: min(1180px, calc(100% - 16px)); height: min(900px, calc(100dvh - 16px)); max-width: none; max-height: none;
  padding: 0; overflow: hidden; border: 0; border-radius: 16px; background: #f4f3ec
}
#omachido::backdrop { background: #1e231db3 }
.om-demo {
  display: flex; align-items: center; gap: 8px 12px; padding: 6px 8px 6px 16px; color: #fff; background: #27352e;
  font: 700 16px/1.5 "Hiragino Kaku Gothic ProN", "Yu Gothic", "Meiryo", sans-serif
}
.om-demo-text { flex: 1 }
.om-demo-text span { display: inline-block; white-space: nowrap }
#omachido .om-demo button {
  min-width: 44px; min-height: 44px; padding: 4px 14px; border: 1px solid #ffffff88; border-radius: 12px;
  color: #fff; background: transparent; font: inherit; cursor: pointer; touch-action: manipulation
}
#omachido .om-demo button:focus-visible { outline: 4px solid #e0a15a; outline-offset: 2px }
.om-frame { flex: 1; width: 100%; min-height: 0; border: 0; display: block; background: #f4f3ec }`;

  const dialog = document.querySelector('#omachido');
  // Without <dialog> (iOS before 15.4) the tablet simply stays closed.
  const available = !!dialog && typeof dialog.showModal === 'function';
  let onClose = null, frame = null;
  // The real page keeps an unfinished reception in sessionStorage under this key, so a reload
  // can send the same one again. The tablet starts every visitor afresh: the key is dropped before
  // each opening and after each closing (the page in the panel is the only one that uses it).
  const PENDING_KEY = 'omachi.pending-reception.v1';
  const forgetPending = () => { try { sessionStorage.removeItem(PENDING_KEY) } catch { /* no storage */ } };
  function load() {
    forgetPending();
    frame = document.createElement('iframe');
    frame.className = 'om-frame';
    frame.title = 'おまちどう ご来店受付（デモ版・架空のデータ）';
    if (typeof window.omachidoPage === 'string') frame.srcdoc = window.omachidoPage;
    else frame.src = 'omachido/index.html';
    // A tap on the tablet opens the panel on pointerup; the same tap's click follows and would land
    // on whatever now lies under the finger. The page takes no taps in its first moments.
    const opened = frame;
    opened.style.pointerEvents = 'none';
    setTimeout(() => { opened.style.pointerEvents = '' }, 400);
    // Esc inside the page closes the panel too, as Esc outside it does.
    opened.addEventListener('load', () => {
      try {
        opened.contentDocument.addEventListener('keydown', e => { if (e.key === 'Escape') dialog.close() });
      } catch { /* not reachable: Esc still works once focus is back on the band */ }
    });
    dialog.append(opened);
  }
  if (available) {
    const style = document.createElement('style');
    style.textContent = css;
    document.head.append(style);
    dialog.innerHTML = `<div class="om-demo"><span class="om-demo-text"><span>デモ版（開発中）・</span><span>架空のデータ</span></span><button type="button" data-close>✕ 閉じる</button></div>`;
    dialog.querySelector('[data-close]').onclick = () => dialog.close();
    dialog.addEventListener('close', () => {
      frame?.remove();
      frame = null;
      forgetPending();
      const done = onClose;
      onClose = null;
      done?.();
    });
  }
  function open(closed) {
    if (!available || dialog.open) return false;
    load();
    onClose = closed;
    dialog.showModal();
    return true;
  }
  return {available, open, isOpen: () => !!dialog?.open};
})();
