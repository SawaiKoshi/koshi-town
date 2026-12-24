// The おまちどう demo on PISOLA's reception tablet (#30 B3, #33 B4): the frame around the real screens.
// walk.js only opens it with omachido.open(onClose); index.html holds an empty <dialog id="omachido">.
//
// The band of the frame has three tabs:
// - お客様の受付: the real customer reception page of おまちどう (prototype/omachido/), as in B3.
// - スタッフ画面: the real staff page of おまちどう (prototype/omachido/staff/). It starts signed in;
//   after ログアウト the real login page opens, and the band shows the made-up credential.
// - 開発の過程: lists from the public omachi-do repository (omachido-history.js, written by
//   review/omachido_history.py): ADRs, design notes, PRs, open issues, as they are written there.
// The real pages are copied unchanged (where they come from and how to update them are in
// prototype/README.md). They run in an iframe, and their requests are answered by a made-up server
// (omachido-store.js) that both pages share, so nothing leaves the device and a group the staff calls
// shows as called on the customer page. This frame adds only what the real pages do not have: the band
// saying it is a demo with made-up data, the tabs and the close button.
//
// Each opening makes a new made-up server and the first tab's iframe; switching tabs replaces the
// iframe, and closing removes it and the server. Every visitor starts from the first state, and
// nothing of the pages (their 5-second updates, their timers) runs while the panel is closed or while
// another tab is shown. The single-file review (review/walk.html) cannot load modules from files, so
// build_walk.py puts the pages into window.omachidoPage and window.omachidoStaffPages and the iframe
// shows those instead.
const omachido = (() => {
  const css = `
#omachido[open] { display: flex; flex-direction: column }
#omachido {
  width: min(1180px, calc(100% - 16px)); height: min(900px, calc(100dvh - 16px)); max-width: none; max-height: none;
  padding: 0; overflow: hidden; border: 0; border-radius: 16px; background: #f4f3ec
}
#omachido::backdrop { background: #1e231db3 }
.om-demo {
  display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; padding: 6px 8px 6px 16px; color: #fff; background: #27352e;
  font: 700 16px/1.5 "Hiragino Kaku Gothic ProN", "Yu Gothic", "Meiryo", sans-serif
}
.om-demo-text { flex: 1 }
.om-demo-text span { display: inline-block; white-space: nowrap }
.om-tabs { display: flex; gap: 4px }
#omachido .om-demo button {
  min-width: 44px; min-height: 44px; padding: 4px 14px; border: 1px solid #ffffff88; border-radius: 12px;
  color: #fff; background: transparent; font: inherit; cursor: pointer; touch-action: manipulation
}
#omachido .om-tabs button { padding: 4px 10px; font-size: 15px; white-space: nowrap }
#omachido .om-tabs button[aria-pressed="true"] { color: #27352e; background: #f4f3ec; border-color: #f4f3ec }
#omachido .om-demo button:focus-visible { outline: 4px solid #e0a15a; outline-offset: 2px }
.om-cred { flex-basis: 100%; margin: 0; font-weight: 400; font-size: 15px }
.om-cred code { padding: 0 6px; border-radius: 4px; color: #27352e; background: #f4f3ec; font: 700 15px/1.5 ui-monospace, Menlo, Consolas, monospace }
@media (max-width: 760px) {
  .om-demo { padding-left: 12px }
  .om-tabs { order: 3; flex-basis: 100% }
  #omachido .om-tabs button { flex: 1; padding: 4px 2px }
  .om-cred { order: 4 }
}
.om-frame { flex: 1; width: 100%; min-height: 0; border: 0; display: block; background: #f4f3ec }
.om-history {
  flex: 1; min-height: 0; overflow: auto; padding: 12px 20px 32px; color: #27352e;
  font: 400 15px/1.6 "Hiragino Kaku Gothic ProN", "Yu Gothic", "Meiryo", sans-serif; overscroll-behavior: contain
}
.om-history h2 { margin: 20px 0 6px; font-size: 17px }
.om-history ul { margin: 0; padding: 0; list-style: none }
.om-history li { padding: 6px 0; border-bottom: 1px solid #27352e22 }
.om-history a { color: #1d5c4a; font-weight: 700; overflow-wrap: anywhere }
.om-history small { display: block; color: #4a5650; font-size: 13px }
.om-history .om-source { margin: 0; font-size: 13px }
.om-history .om-counts { display: flex; flex-wrap: wrap; gap: 8px }
.om-history .om-counts li { flex: 1 1 130px; padding: 8px 12px; border: 1px solid #27352e33; border-radius: 10px }
.om-history .om-counts strong { font-size: 22px }`;

  const dialog = document.querySelector('#omachido');
  // Without <dialog> (iOS before 15.4) the panel never opens; walk.js then shows a note instead (#36).
  const available = !!dialog && typeof dialog.showModal === 'function';
  const TABS = [['customer', 'お客様の受付'], ['staff', 'スタッフ画面'], ['history', '開発の過程']];
  let onClose = null, content = null, tab = null, staffPage = 'index';
  // The real customer page keeps an unfinished reception in sessionStorage under this key, so a
  // reload can send the same one again. The tablet starts every visitor afresh: the key is dropped
  // before each customer page and after each closing (the page in the panel is the only one using it).
  const PENDING_KEY = 'omachi.pending-reception.v1';
  const forgetPending = () => { try { sessionStorage.removeItem(PENDING_KEY) } catch { /* no storage */ } };

  function frame(page, file, title) {
    const made = document.createElement('iframe');
    made.className = 'om-frame';
    made.title = title;
    if (typeof page === 'string') made.srcdoc = page;
    else made.src = file;
    // Esc inside a page closes the panel too, as Esc outside it does, unless the page used it
    // itself (the staff page closes its menu or detail with Esc). Listened on the page's window, so
    // it is heard after the page's own listeners on its document, whenever those were added.
    made.addEventListener('load', () => {
      try {
        made.contentWindow.addEventListener('keydown', e => { if (e.key === 'Escape' && !e.defaultPrevented) dialog.close() });
      } catch { /* not reachable: Esc still works once focus is back on the band */ }
    });
    return made;
  }

  // 開発の過程: only the texts and numbers of omachido-history.js, each with its source link.
  function history() {
    const data = window.omachidoHistory;
    const panel = document.createElement('section');
    panel.className = 'om-history';
    panel.setAttribute('aria-label', '開発の過程');
    const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e };
    const link = (text, url) => { const a = el('a', text); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a };
    if (!data) { panel.append(el('p', '開発の過程の一覧を読み込めませんでした。')); return panel }
    const source = el('p', '出典：', 'om-source');
    source.append(link(`${data.repo}（公開）`, data.url), ` · ${data.commit.slice(0, 7)}（${data.committed}）`);
    panel.append(source);
    const list = (heading, items, render, cls) => {
      panel.append(el('h2', heading));
      const ul = el('ul', '', cls);
      for (const item of items) { const li = el('li'); render(li, item); ul.append(li) }
      panel.append(ul);
    };
    const c = data.counts;
    list('数字', [['コミット', c.commits], ['ADR', c.adrs], ['設計メモ', c.design], ['マージ済みの PR', c.merged]], (li, [name, n]) => {
      li.append(link(name, n.url), el('br'), el('strong', String(n.value)), '件');
    }, 'om-counts');
    list('設計の判断（ADR）', data.adrs, (li, a) => {
      li.append(link(`${a.number} ${a.title}`, a.url));
      li.append(el('small', [a.date && `${a.date_label} ${a.date}`, a.status && `状態：${a.status}`].filter(Boolean).join(' · ')));
    });
    list('設計メモ（docs/design）', data.design, (li, d) => { li.append(link(d.title, d.url), el('small', d.path)) });
    const pr = (li, p) => { li.append(link(`#${p.number} ${p.title}`, p.url), el('small', `マージ ${p.merged}（UTC）`)) };
    list('おまちどう本体の PR', data.product_prs, pr);
    list('AI チームの運用の PR', data.team_prs, pr);
    list(`進行中（${data.fetched} に開いている PR・Issue）`, data.open, (li, o) => { li.append(link(`${o.kind} #${o.number} ${o.title}`, o.url)) });
    return panel;
  }

  function show(name) {
    content?.remove();
    tab = name;
    for (const button of dialog.querySelectorAll('[data-tab]')) button.setAttribute('aria-pressed', String(button.dataset.tab === name));
    dialog.querySelector('.om-cred').hidden = !(name === 'staff' && staffPage === 'login');
    if (name === 'customer') {
      forgetPending();
      content = frame(window.omachidoPage, 'omachido/index.html', 'おまちどう ご来店受付（デモ版・架空のデータ）');
    } else if (name === 'staff') {
      content = frame(window.omachidoStaffPages?.[staffPage], `omachido/staff/${staffPage}.html`,
        `おまちどう ${staffPage === 'login' ? 'スタッフログイン' : 'スタッフ画面'}（デモ版・架空のデータ）`);
    } else content = history();
    dialog.append(content);
    return content;
  }

  if (available) {
    const style = document.createElement('style');
    style.textContent = css;
    document.head.append(style);
    dialog.innerHTML = `<div class="om-demo"><span class="om-demo-text"><span>デモ版（開発中）・</span><span>架空のデータ</span></span>`
      + `<div class="om-tabs" role="group" aria-label="画面の切り替え">`
      + TABS.map(([name, label]) => `<button type="button" data-tab="${name}" aria-pressed="false">${label}</button>`).join('')
      + `</div><button type="button" data-close>✕ 閉じる</button>`
      + `<p class="om-cred" hidden>デモ用の架空の認証情報：<code>${omachidoStore.token}</code>（本物ではありません）</p></div>`;
    dialog.querySelector('[data-close]').onclick = () => dialog.close();
    for (const button of dialog.querySelectorAll('[data-tab]')) button.onclick = () => { if (button.dataset.tab !== tab) show(button.dataset.tab) };
    dialog.addEventListener('close', () => {
      content?.remove();
      content = null; tab = null;
      window.omachidoDemoData = null;
      forgetPending();
      const done = onClose;
      onClose = null;
      done?.();
    });
  }
  function open(closed) {
    if (!available || dialog.open) return false;
    staffPage = 'index';
    // The staff page moves between its two pages (ログアウト, ログイン) through the made-up server.
    // Deferred, so the iframe asking for it is not removed while its own script is running.
    window.omachidoDemoData = omachidoStore.create({navigate: page => setTimeout(() => {
      staffPage = page;
      if (tab === 'staff' && dialog.open) show('staff');
    })});
    const shown = show('customer');
    // A tap on the tablet opens the panel on pointerup; the same tap's click follows and would land
    // on whatever now lies under the finger. The page takes no taps in its first moments.
    shown.style.pointerEvents = 'none';
    setTimeout(() => { shown.style.pointerEvents = '' }, 400);
    onClose = closed;
    dialog.showModal();
    return true;
  }
  return {available, open, isOpen: () => !!dialog?.open};
})();
