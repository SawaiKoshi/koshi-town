// The おまちどう demo on PISOLA's reception tablet (#30, B3). Everything the panel needs lives in this
// one file: its markup, its look, the made-up data and the made-up calculation. walk.js only opens it
// with omachido.open(onClose); index.html holds an empty <dialog id="omachido">.
//
// The screens follow the customer reception of おまちどう (SawaiKoshi/omachi-do, public) as of commit
// 54dd5d1 (2026-12-04): web/index.html, web/static/reception.mjs, reception.css and
// prediction-preview.mjs. The wording and colours are taken from there; the code is written anew.
// Only what the real screens have is shown. Nothing here talks to a server, an API or analytics,
// nothing is stored on the device, and nothing changes with time: the clock is fixed at 12:10 and
// the queue is a fixed made-up one. How to bring this up to date is in prototype/README.md.
const omachido = (() => {
  // --- Made-up data. None of it comes from the real service.
  const data = {
    date: '2026/12/01',     // shown on queue numbers ("…受付") and the receipt
    clock: '12:10',         // when the made-up prediction was "fetched"
    updated: '12:10:00',    // the queue's "最終更新"
    // The groups already waiting, in the order they were received.
    queue: [
      {number: 31, people: 4, status: 'called'},
      {number: 32, people: 2, status: 'waiting'},
      {number: 33, people: 3, status: 'waiting'},
      {number: 34, people: 2, status: 'waiting'}
    ],
    nextNumber: 35
  };
  // The made-up reference wait in minutes for a party. A fixed formula, not the real model.
  const predict = (adults, children) => Math.round((6.4 + 3.1*adults + 1.7*children) * 10) / 10;
  const validParty = (adults, children) => Number.isInteger(adults) && Number.isInteger(children) &&
    adults >= 0 && children >= 0 && adults + children >= 1 && adults + children <= 100;
  const statusLabels = {waiting: '受付待機中', called: '呼出中', absent: '不在'};

  // --- Look. The real screen's colours and sizes (its base size is 18px), rebuilt for a panel.
  const css = `
#omachido[open] { display: flex; flex-direction: column }
#omachido {
  width: min(1180px, calc(100% - 16px)); height: min(900px, calc(100dvh - 16px)); max-width: none; max-height: none;
  padding: 0; overflow: hidden; border: 0; border-radius: 16px; color: #27352e; background: #f4f3ec;
  font: 18px/1.5 "Hiragino Kaku Gothic ProN", "Yu Gothic", "Meiryo", sans-serif
}
#omachido::backdrop { background: #1e231db3 }
#omachido * { box-sizing: border-box }
#omachido [hidden] { display: none !important }
#omachido h2, #omachido h3, #omachido h4 { margin: 0; font-size: 21.6px; line-height: 1.5 }
#omachido button, #omachido input { font: inherit }
#omachido button { min-width: 44px; min-height: 64px; border-radius: 12px; font-weight: 700; cursor: pointer; touch-action: manipulation }
#omachido button:disabled { cursor: default; color: #536256; border-color: #a7b3a5; background: #e8ece5 }
#omachido :focus-visible { outline: 4px solid #b26513; outline-offset: 3px }
.om-demo { display: flex; align-items: center; gap: 8px 12px; padding: 6px 8px 6px 16px; color: #fff; background: #27352e; font-size: 16px; font-weight: 700 }
.om-demo-text { flex: 1 }
.om-demo-text span { display: inline-block; white-space: nowrap }
#omachido .om-demo button { min-height: 44px; padding: 4px 14px; border: 1px solid #ffffff88; color: #fff; background: transparent; font-size: 16px }
.om-scroll { flex: 1; overflow-y: auto; overscroll-behavior: contain }
.om-brand { display: flex; align-items: center; gap: 12px; min-height: 76px; padding: 12px 24px; font-size: 26px; font-weight: 700; letter-spacing: .06em }
.om-mark { display: grid; place-items: center; width: 46px; height: 46px; flex-shrink: 0; color: #fff; background: #285b46; border-radius: 50% }
.om-caption { margin-left: auto; font-size: 18px; font-weight: 400; letter-spacing: normal }
.om-main { padding: 0 20px }
.om-panel { padding: 24px; background: #fff; border: 1px solid #dedfd5; border-radius: 20px }
.om-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap }
.om-primary { width: 100%; padding: 16px 20px; border: 2px solid #285b46; color: #fff; background: #285b46; font-size: 21.6px }
.om-secondary { padding: 10px 16px; border: 1px solid #879984; color: #285b46; background: #fff; font-size: 18px }
.om-help, .om-caution, .om-updated { margin: 8px 0 16px; color: #536256; font-size: 18px }
.om-caution { margin: 4px 0 }
.om-updated { margin: 0 }
.om-message { margin: 0 0 8px; padding: 12px; color: #8e271d; background: #fff1ec; border: 1px solid #cf9186; border-radius: 10px }
.om-dashboard { display: grid; grid-template-columns: minmax(0, 1fr); gap: 20px }
.om-hero { display: flex; flex-direction: column; gap: 16px; min-width: 0 }
.om-prediction h3, .om-entry-prediction h3 { font-size: 19.8px; font-weight: 700 }
.om-value { color: #285b46; font-weight: 700; font-variant-numeric: tabular-nums; overflow-wrap: anywhere }
.om-prediction .om-value { margin: 4px 0 8px; font-size: clamp(72px, 8vw, 100px); line-height: 1.1; letter-spacing: -.04em }
.om-tools { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 12px }
.om-switch { display: flex; gap: 10px }
#omachido .om-switch button { min-height: 44px; padding: 6px 12px; border: 1px solid #879984; color: #285b46; background: #fff; font-size: 18px }
#omachido .om-switch button[aria-pressed=true] { border: 2px solid #285b46; background: #e8f0e5 }
.om-notes { margin: 8px 0 0; color: #536256; font-size: 18px }
.om-notes summary { min-height: 44px; padding: 8px 0; font-weight: 700; cursor: pointer }
.om-notes p { margin: 8px 0 }
.om-overview { padding-top: 12px; border-top: 1px solid #dbe2d5 }
.om-total { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 4px 12px; margin: 0; font-size: 20.7px; font-weight: 700 }
.om-total > span { white-space: nowrap; font-size: 25.2px }
.om-total strong { color: #285b46; font-size: 63.9px; line-height: 1.1; font-variant-numeric: tabular-nums }
.om-overview .om-help { margin: 4px 0 0 }
.om-start { margin-top: auto }
#omachido .om-start-button { min-height: 88px; padding: 10px 16px; font-size: 32.4px; line-height: 1.3 }
.om-button-help { display: block; margin-top: 4px; font-size: 18px; font-weight: 400 }
.om-notice { margin: 0; font-size: 18px }
.om-side { display: flex; flex-direction: column; gap: 16px; min-width: 0 }
.om-queue { display: flex; flex-direction: column; min-width: 0 }
.om-queue-head, .om-receipt-head { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px }
.om-receipt-head { justify-content: space-between; flex-wrap: nowrap }
.om-order { padding: 2px 10px; color: #536256; background: #f1f4ed; border-radius: 6px; font-size: 18px }
.om-queue .om-updated { margin-top: 8px }
.om-queue-scroll { overflow-y: auto; overscroll-behavior: contain }
.om-status { padding: 12px; border: 1px solid #cbd8c6; border-radius: 12px; background: #f0f5ec }
.om-status h4 { display: flex; align-items: center; gap: 8px; font-size: 19.8px }
.om-status .om-help { margin: 4px 0 8px }
.om-dot { width: 12px; height: 12px; flex-shrink: 0; border-radius: 50%; background: #285b46 }
.om-list { margin: 0; padding: 0; list-style: none }
.om-columns, .om-row { display: grid; grid-template-columns: minmax(0, 1fr) 54px 94px; align-items: center; gap: 10px }
.om-columns { padding: 12px 8px; border-bottom: 2px solid #cbd8c6; color: #536256; font-size: 18px }
.om-columns > :last-child { text-align: center }
.om-row { padding: 12px 8px; border-bottom: 1px solid #e1e4d9; border-radius: 6px }
.om-status .om-row { padding: 8px 0; border-bottom: 0 }
.om-number { min-width: 0; font-size: 21.6px; font-weight: 700 }
.om-digits { display: block; color: #285b46; font-size: 32.4px; line-height: 1.2; font-variant-numeric: tabular-nums }
.om-status .om-digits { font-size: 28.8px }
.om-date { display: block; color: #536256; font-size: 18px; font-weight: 400 }
.om-people-cell { white-space: nowrap; font-weight: 700 }
.om-state { padding: 4px 6px; border-radius: 6px; background: #edf1e9; font-size: 18px; text-align: center }
.om-row.om-recent { background: #fff5d9; box-shadow: inset 4px 0 #b26513 }
.om-recent-label { grid-column: 1 / -1; color: #795015; font-size: 18px; font-weight: 700 }
.om-receipt { padding: 12px; border: 2px solid #7d9e72; background: #fbfdf8 }
#omachido .om-receipt-head button { min-height: 44px; padding: 6px 10px; flex-shrink: 0 }
.om-receipt-summary { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px 16px; margin-top: 8px }
.om-receipt-summary p { min-width: 0; margin: 0 }
.om-receipt-summary strong { display: block; color: #285b46; font-size: 26.1px; line-height: 1.3; overflow-wrap: anywhere }
.om-entry { max-width: 960px; margin: auto; padding: 24px }
.om-entry-head { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; margin-bottom: 20px }
.om-entry-head h2 { font-size: clamp(28.8px, 3.6vw, 36px); line-height: 1.4 }
.om-form { display: grid; gap: 16px }
.om-people { display: grid; grid-template-columns: 1fr 1fr; gap: 24px }
.om-person { min-width: 0; padding: 20px 16px; background: #f6f7f2; border: 1px solid #e1e4d9; border-radius: 14px }
.om-person label { display: block; margin-bottom: 14px; text-align: center; font-size: 19.8px; font-weight: 700 }
.om-stepper { display: flex; align-items: center; justify-content: center; gap: 10px }
#omachido .om-stepper button { min-width: 64px; padding: 0; border: 1px solid #879984; color: #285b46; background: #fff; font-size: 32.4px }
#omachido .om-stepper input {
  width: 84px; height: 64px; border: 1px solid #879984; border-radius: 10px; color: #27352e; background: #fff;
  text-align: center; font-size: 32.4px; font-weight: 700; appearance: textfield; -moz-appearance: textfield
}
#omachido .om-stepper input::-webkit-inner-spin-button, #omachido .om-stepper input::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0 }
.om-sum { display: flex; align-items: baseline; justify-content: center; gap: 12px; margin-top: 16px; font-weight: 700 }
.om-sum output { font-size: 39.6px }
.om-center { text-align: center }
.om-entry-prediction { min-width: 0; padding: 16px; border: 1px solid #cbd8c6; border-radius: 12px; background: #f5f8f0 }
.om-entry-prediction .om-value { margin: 4px 0; font-size: 24.3px }
.om-entry-prediction[data-state=available] .om-value { font-size: 36px }
.om-guidance { margin-top: 12px; text-align: center }
.om-footer { padding: 12px 20px; color: #536256; font-size: 18px; text-align: center }
/* The real screen's wide layout: two columns, and the party entry beside its prediction. */
@media (min-width: 960px) and (min-height: 700px) {
  .om-dashboard { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) }
  .om-hero { padding: 20px 24px; gap: 8px }
  .om-total strong { font-size: 55.8px }
  .om-queue { padding: 20px }
  .om-entry { padding: 20px }
  .om-entry-head { margin-bottom: 12px }
  .om-form { grid-template-columns: minmax(0, .86fr) minmax(0, 1.14fr); gap: 16px 20px; align-items: start }
  .om-people { grid-template-columns: 1fr; gap: 12px }
  .om-person { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding: 12px }
  .om-person label { margin: 0 }
  .om-sum { margin-top: 8px }
  .om-actions { grid-column: 1 / -1 }
  /* Demo only: the list on the right makes the left card taller than a laptop window (1280×800),
     which would push the start button just below the edge. It stays in view at the bottom of the
     window until the card's own bottom scrolls up to meet it. */
  .om-start { position: sticky; bottom: 12px; z-index: 2 }
}
/* The real screen's narrow layout: the start button stays at the bottom while the rest scrolls. */
@media (max-width: 959px), (max-height: 699px) {
  .om-start { position: sticky; bottom: 0; z-index: 2; margin: 0 -24px -24px; padding: 10px 20px; background: #f4f3ec; border-top: 1px solid #cbd8c6 }
  .om-queue-scroll { max-height: 60svh }
}
/* Demo only, not in the real screen: a short landscape window (a phone on its side) puts the
   waiting screen in two columns. The start button stays pinned at the bottom of the left column as
   in the narrow layout, and the bands, the wait and the gaps are tightened so the wait and the start
   button both show as soon as the panel opens; the rest scrolls above the button. */
@media (min-width: 700px) and (max-height: 699px) and (orientation: landscape) {
  .om-dashboard { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 12px }
  .om-demo { padding-top: 2px; padding-bottom: 2px }
  .om-brand { min-height: 52px; padding: 6px 20px; font-size: 21.6px }
  .om-mark { width: 38px; height: 38px }
  .om-hero { padding: 16px 20px; gap: 8px }
  .om-prediction .om-value { margin: 0 0 4px; font-size: 56px }
  .om-start { margin: 0 -20px -16px; padding: 8px 16px }
  #omachido .om-start-button { min-height: 64px; padding: 6px 12px; font-size: 24px }
}
@media (max-width: 600px) {
  .om-main { padding: 0 12px }
  .om-brand { gap: 8px; padding: 12px 16px; font-size: 21.6px }
  .om-mark { width: 42px; height: 42px }
  .om-panel { padding: 20px 16px }
  .om-prediction .om-value { font-size: clamp(63px, 16vw, 90px) }
  .om-total { font-size: 19.8px }
  .om-start { margin: 0 -16px -20px; padding: 10px 12px }
  .om-people { grid-template-columns: 1fr; gap: 16px }
  .om-person { padding: 16px 12px }
  .om-entry { padding: 24px 16px }
  .om-person label { margin-bottom: 10px }
  .om-columns, .om-row { grid-template-columns: minmax(0, 1fr) 44px 84px; gap: 8px; padding-left: 4px; padding-right: 4px }
  .om-state { padding: 4px }
  .om-receipt-head { flex-wrap: wrap }
}`;

  // --- Markup: the waiting screen (home), the party entry (entry) and the receipt notice.
  // Plain divs stand for the real page's header and footer: the town's own header and footer rules
  // (fixed, dark green) would otherwise apply to them.
  const notes = raw => `<details class="om-notes"><summary>参考待ち時間について</summary>
      <p>人数や受付時刻などをもとにした参考値です。今の待ち組数や席の空き状況を含めた予測ではありません。分表示は1分単位で切り上げています。</p>
      <p class="om-help" data-out="${raw}" hidden></p></details>`;
  const person = (key, label) => `<div class="om-person"><label for="omachido-${key}">${label}の人数</label>
      <div class="om-stepper">
        <button type="button" data-person="${key}" data-delta="-1" aria-label="${label}を1人減らす">−</button>
        <input id="omachido-${key}" type="number" inputmode="numeric" min="0" max="100" step="1" aria-describedby="omachido-people-help">
        <button type="button" data-person="${key}" data-delta="1" aria-label="${label}を1人増やす">＋</button>
      </div></div>`;
  const markup = `
<div class="om-demo"><span class="om-demo-text"><span>デモ版（開発中）・</span><span>架空のデータ</span></span><button type="button" data-close>✕ 閉じる</button></div>
<div class="om-scroll">
  <div class="om-brand"><span class="om-mark" aria-hidden="true">お</span><span id="omachido-title">おまちどう</span><span class="om-caption">ご来店受付</span></div>
  <div class="om-main">
    <section data-view="home" class="om-dashboard">
      <div class="om-panel om-hero">
        <h2 class="om-hidden">待ち時間の目安</h2>
        <section class="om-prediction">
          <h3 data-out="home-label"></h3>
          <p class="om-value" data-out="home-value" role="status" aria-live="polite"></p>
          <p class="om-caution">待ち組数や空席を含まない目安です。</p>
          <div class="om-tools">
            <div class="om-switch" role="group" aria-label="参考にする大人の人数">
              <button type="button" data-home-adults="2">大人2名</button><button type="button" data-home-adults="4">大人4名</button>
            </div>
            <p class="om-updated">${data.clock}取得</p>
          </div>
          ${notes('home-raw')}
        </section>
        <div class="om-overview">
          <p class="om-total">現在の待ち組数 <span><strong data-out="count"></strong> 組</span></p>
          <p class="om-help">呼出中・不在のお客様も含みます。</p>
        </div>
        <div class="om-start"><button type="button" class="om-primary om-start-button" data-go="entry">受付する<span aria-hidden="true"> →</span><span class="om-button-help">次の画面で人数を選んでください</span></button></div>
        <p class="om-notice">人数や席の空き状況により、<strong>ご案内順が前後する場合があります。</strong></p>
      </div>
      <div class="om-side">
        <section class="om-panel om-receipt" data-receipt aria-live="polite" hidden>
          <div class="om-receipt-head"><h3 tabindex="-1" data-receipt-title>受付完了</h3><button type="button" class="om-secondary" data-receipt-close>通知を閉じる</button></div>
          <div class="om-receipt-summary">
            <p>受付番号 <strong data-out="receipt-number"></strong></p>
            <p>受付人数 <strong data-out="receipt-people"></strong></p>
          </div>
        </section>
        <section class="om-panel om-queue">
          <div class="om-queue-head"><h3>受付済みのお客様</h3><span class="om-order">受付順</span></div>
          <p class="om-updated">最終更新：${data.updated}</p>
          <p class="om-help">番号と受付日をあわせてご確認ください。</p>
          <div class="om-queue-scroll" tabindex="0" role="region" aria-label="受付済みの番号と人数">
            <section class="om-status" data-panel="called" hidden><h4><span class="om-dot" aria-hidden="true"></span>呼出中の番号</h4>
              <p class="om-help">スタッフのご案内をご確認ください。</p><ul class="om-list" data-list="called"></ul></section>
            <div class="om-columns" aria-hidden="true"><span>受付番号</span><span>人数</span><span>状態</span></div>
            <ol class="om-list" data-list="queue" aria-label="受付順の待ち一覧"></ol>
          </div>
        </section>
      </div>
    </section>
    <section data-view="entry" class="om-panel om-entry" hidden>
      <div class="om-entry-head"><button type="button" class="om-secondary" data-go="home">← 待ち状況に戻る</button><h2 tabindex="-1" data-entry-title>何名様でお越しですか？</h2></div>
      <form class="om-form" novalidate autocomplete="off">
        <div class="om-party">
          <div class="om-people">${person('adults', '大人')}${person('children', '子供')}</div>
          <div class="om-sum">合計 <output data-out="total" aria-live="polite"></output> 人</div>
          <p id="omachido-people-help" class="om-help om-center">合計1〜100人で受け付けます。</p>
        </div>
        <section class="om-entry-prediction" data-entry-prediction>
          <h3 data-out="entry-label"></h3>
          <p class="om-value" data-out="entry-value" role="status" aria-live="polite"></p>
          <p class="om-caution">待ち組数や空席を含まない目安です。</p>
          <p class="om-updated" data-out="entry-updated"></p>
          ${notes('entry-raw')}
        </section>
        <div class="om-actions">
          <p class="om-message" data-out="message" role="alert" hidden></p>
          <button type="submit" class="om-primary" data-submit>この人数で受付する</button>
        </div>
      </form>
      <div class="om-guidance"><p class="om-notice">ご案内順が前後する場合があります。</p></div>
    </section>
  </div>
  <div class="om-footer">お困りの際はスタッフにお声がけください。</div>
</div>`;

  const dialog = document.querySelector('#omachido');
  // Without <dialog> (iOS before 15.4) the tablet simply stays closed.
  const available = !!dialog && typeof dialog.showModal === 'function';
  let onClose = null, reset = () => {}, quietUntil = 0;
  if (available) {
    const style = document.createElement('style');
    style.textContent = css;
    document.head.append(style);
    dialog.innerHTML = markup;
    const $ = s => dialog.querySelector(s);
    const out = (name, value) => { $(`[data-out="${name}"]`).textContent = value };
    const inputs = {adults: $('#omachido-adults'), children: $('#omachido-children')};
    const count = input => input.value.trim() === '' ? NaN : Number(input.value);
    let state;
    const showPrediction = (prefix, minutes, label) => {
      out(`${prefix}-label`, label);
      out(`${prefix}-value`, minutes === null ? '人数を選ぶと目安が表示されます' : `約${Math.ceil(minutes)}分`);
      const raw = $(`[data-out="${prefix}-raw"]`);
      raw.textContent = minutes === null ? '' : `予測値：${minutes}分。大きな分表示は1分単位で切り上げています。`;
      raw.hidden = minutes === null;
    };
    const row = (group, recent) => {
      const item = document.createElement('li');
      item.className = 'om-row' + (recent ? ' om-recent' : '');
      item.innerHTML = `<span class="om-number"><span class="om-digits">${group.number}番</span><span class="om-date">${data.date}受付</span></span>` +
        `<span class="om-people-cell">${group.people}人</span><span class="om-state">${statusLabels[group.status]}</span>` +
        (recent ? '<span class="om-recent-label">新しい受付</span>' : '');
      return item;
    };
    function renderHome() {
      showPrediction('home', predict(state.homeAdults, 0), `大人${state.homeAdults}名の場合のAI参考待ち時間`);
      for (const b of dialog.querySelectorAll('[data-home-adults]')) {
        b.setAttribute('aria-pressed', String(Number(b.dataset.homeAdults) === state.homeAdults));
      }
      out('count', String(state.queue.length));
      $('[data-list="queue"]').replaceChildren(...state.queue.map(g => row(g, state.recent.includes(g.number))));
      const called = state.queue.filter(g => g.status === 'called');
      $('[data-list="called"]').replaceChildren(...called.map(g => row(g, false)));
      $('[data-panel="called"]').hidden = called.length === 0;
    }
    function renderEntry() {
      const adults = count(inputs.adults), children = count(inputs.children), valid = validParty(adults, children);
      out('total', Number.isInteger(adults) && Number.isInteger(children) ? String(adults + children) : '—');
      for (const b of dialog.querySelectorAll('[data-person]')) {
        const input = inputs[b.dataset.person], n = count(input);
        // An emptied count's "＋" stays usable and starts again from one person.
        b.disabled = b.dataset.delta === '-1' ? !(n > 0)
          : input.value.trim() !== '' && !(adults === 0 && children === 0) && (!valid || adults + children >= 100);
      }
      $('[data-submit]').disabled = !valid;
      const message = $('[data-out="message"]');
      message.textContent = valid ? '' : '大人・子供それぞれ0以上の整数で、合計1〜100人にしてください。';
      message.hidden = valid;
      $('[data-entry-prediction]').dataset.state = valid ? 'available' : 'idle';
      showPrediction('entry', valid ? predict(adults, children) : null,
        valid ? `大人${adults}名・子供${children}名のAI参考待ち時間` : 'この人数でのAI参考待ち時間');
      out('entry-updated', valid ? `${data.clock}取得` : '');
    }
    function show(view) {
      $('[data-view="home"]').hidden = view !== 'home';
      $('[data-view="entry"]').hidden = view !== 'entry';
      inputs.adults.value = '1'; inputs.children.value = '0';
      if (view === 'home') renderHome(); else renderEntry();
      $('.om-scroll').scrollTop = 0;
    }
    reset = () => {
      state = {homeAdults: 2, queue: data.queue.map(g => ({...g})), next: data.nextNumber, recent: []};
      $('[data-receipt]').hidden = true;
      for (const d of dialog.querySelectorAll('details')) d.open = false;
      show('home');
    };
    for (const b of dialog.querySelectorAll('[data-home-adults]')) {
      b.onclick = () => { state.homeAdults = Number(b.dataset.homeAdults); renderHome() };
    }
    $('[data-go="entry"]').onclick = () => { show('entry'); $('[data-entry-title]').focus() };
    $('[data-go="home"]').onclick = () => { show('home'); $('[data-go="entry"]').focus() };
    for (const b of dialog.querySelectorAll('[data-person]')) {
      b.onclick = () => {
        const input = inputs[b.dataset.person], n = count(input);
        input.value = String(Math.min(100, Math.max(0, (Number.isInteger(n) ? n : 0) + Number(b.dataset.delta))));
        renderEntry();
      };
    }
    for (const input of Object.values(inputs)) input.oninput = renderEntry;
    $('.om-form').onsubmit = e => {
      e.preventDefault();
      const adults = count(inputs.adults), children = count(inputs.children);
      if (!validParty(adults, children)) return;
      const group = {number: state.next++, people: adults + children, status: 'waiting'};
      state.queue.push(group);
      state.recent = [group.number];
      out('receipt-number', `${data.date} · ${group.number}番`);
      out('receipt-people', `${group.people}人`);
      const receipt = $('[data-receipt]');
      receipt.hidden = false;
      show('home');
      // In one column the notice sits below the wait and the count: scroll it into view, clear of
      // the start button pinned at the bottom, so the number just received can be read.
      const box = $('.om-scroll'), start = $('.om-start');
      const pinned = getComputedStyle(start).position === 'sticky' ? start.offsetHeight : 0;
      const top = receipt.getBoundingClientRect().top - box.getBoundingClientRect().top;
      if (top < 0 || top + receipt.offsetHeight > box.clientHeight - pinned) box.scrollTop += top - 8;
      $('[data-receipt-title]').focus({preventScroll: true});
    };
    $('[data-receipt-close]').onclick = () => { $('[data-receipt]').hidden = true; $('[data-go="entry"]').focus() };
    for (const b of dialog.querySelectorAll('[data-close]')) b.onclick = () => dialog.close();
    // A tap on the tablet opens the panel on pointerup; the same tap's click follows and would land
    // on whatever now lies under the finger. Clicks in the first moments after opening are dropped.
    dialog.addEventListener('click', e => {
      if (performance.now() < quietUntil) { e.preventDefault(); e.stopPropagation() }
    }, true);
    // Closing puts the panel back to its first state for the next visitor.
    dialog.addEventListener('close', () => {
      reset();
      const done = onClose;
      onClose = null;
      done?.();
    });
    reset();
  }
  function open(closed) {
    if (!available || dialog.open) return false;
    reset();
    onClose = closed;
    quietUntil = performance.now() + 400;
    dialog.showModal();
    return true;
  }
  return {available, open, isOpen: () => !!dialog?.open, predict, data};
})();
