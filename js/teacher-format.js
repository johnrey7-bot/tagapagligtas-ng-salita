// =====================================================================
// PAMANTAYANG FORMAT NG GURO — idagdag PAGKATAPOS ng dayN.js (Linggo 1–8)
// Pagkakasunod-sunod ng mga pagpipilian (multiple choice):
//   1) Kung IISANG SALITA ang lahat ng pagpipilian → ayon sa ALPABETO.
//   2) Kung may pagpipiliang HIGIT SA ISANG SALITA → mula PINAKAMAIKLI
//      hanggang PINAKAMAHABA.
//   Ang "Lahat ng nabanggit" / "Wala sa nabanggit" ay laging nasa huli.
//   Tama o Mali: laging "Tama" muna, saka "Mali" (hindi ayon sa alpabeto).
// Inaayos ang mga button sa screen (hindi binabago ang datos), kaya
// tama pa rin ang pagsusuri ng sagot. Muling nilalagyan ng A, B, C, D, at
// itinutugma ang "Susi sa Pagwawasto" sa mga titik na nakikita sa screen.
// =====================================================================
(function () {
  const stageBody = document.getElementById("stageBody");
  if (!stageBody) return;

  const LETTERS = "ABCDEFGH";
  const PINNED_LAST = /^(lahat ng (nabanggit|nabanggit sa itaas|sagot)|wala sa (nabanggit|itaas|mga nabanggit)|lahat ng ito|wala rito)\b/i;

  // Nakikitang teksto ng pagpipilian (walang titik A/B/C, emoji, bantas)
  function optText(btn) {
    const clone = btn.cloneNode(true);
    clone.querySelectorAll(".letter").forEach(l => l.remove());
    return (clone.textContent || "").replace(/\s+/g, " ").trim();
  }
  function plain(t) {
    return t.replace(/[\p{Extended_Pictographic}‍️]/gu, "")
            .replace(/[“”"'‘’.,!?;:()«»]/g, "")
            .replace(/\s+/g, " ").trim();
  }
  const words = (t) => (plain(t) ? plain(t).split(" ").length : 0);
  const collator = new Intl.Collator("fil", { sensitivity: "base", numeric: true });

  // Tama o Mali: hindi inaayos ayon sa alpabeto — laging "Tama" muna, saka "Mali"
  const TRUE_FALSE = [["tama", "mali"], ["totoo", "hindi totoo"]];
  function trueFalseOrder(items) {
    const keys = items.map(x => x.t.toLowerCase());
    const pair = TRUE_FALSE.find(p => keys.length === 2 && p.every(k => keys.includes(k)));
    return pair ? pair.map(k => items[keys.indexOf(k)].b) : null;
  }

  function sortedOrder(btns) {
    const items = btns.map((b, i) => ({ b, i, t: plain(optText(b)) }));
    const tf = trueFalseOrder(items);
    if (tf) return tf;
    const pinned = items.filter(x => PINNED_LAST.test(x.t));
    const rest = items.filter(x => !PINNED_LAST.test(x.t));
    const allSingle = rest.every(x => words(x.t) <= 1);
    rest.sort(allSingle
      ? (a, b) => collator.compare(a.t, b.t) || a.i - b.i
      : (a, b) => (a.t.length - b.t.length) || collator.compare(a.t, b.t) || a.i - b.i);
    return rest.concat(pinned).map(x => x.b);
  }

  function arrange(group) {
    if (group.dataset.tfSorted) return;
    const btns = [...group.children].filter(c => c.classList.contains("opt"));
    if (btns.length < 2) return;
    group.dataset.tfSorted = "1";
    // Huwag galawin kung nasagutan na (hal. bumalik sa himpilan)
    if (btns.some(b => /(^|\s)(right|wrong|selected)(\s|$)/.test(b.className) || b.disabled)) return;
    const original = btns.slice();
    const order = sortedOrder(btns);
    if (order.some((b, k) => b !== btns[k])) order.forEach(b => group.appendChild(b));
    // Muling lagyan ng titik ayon sa bagong pagkakasunod
    order.forEach((b, k) => { const l = b.querySelector(".letter"); if (l) l.textContent = LETTERS[k]; });

    // Pagsusulit: ang pagmamarka ay gumagamit ng orihinal na pagkakasunod
    // (item.querySelectorAll(".opt")[Q.ans]) — ibigay pa rin iyon.
    const item = group.closest(".quiz-item");
    if (item && !item._tfShim) {
      item._tfShim = true;
      const native = item.querySelectorAll.bind(item);
      item.querySelectorAll = (sel) => (sel === ".opt" ? original : native(sel));
      item._tfLetter = new Map(order.map((b, k) => [b, LETTERS[k]]));
    }
  }

  // "Ang tamang sagot ay B. …" → gamitin ang titik na nakikita sa screen
  function fixQuizFeedback(root) {
    root.querySelectorAll(".quiz-item").forEach(item => {
      const fb = item.querySelector(".feedback.bad");
      if (!fb || fb.dataset.tfFixed || !item._tfLetter) return;
      const right = [...item._tfLetter.keys()].find(b => b.classList.contains("right"));
      if (!right) return;
      const shown = item._tfLetter.get(right);
      const html = fb.innerHTML.replace(/(tamang sagot ay\s*<b>)\s*[A-H]\./i, `$1${shown}.`);
      fb.dataset.tfFixed = "1";
      if (html !== fb.innerHTML) fb.innerHTML = html;
    });
  }

  // "Susi sa Pagwawasto: 1-B, 2-C…" ay mula sa DLL (orihinal na ayos). Dahil
  // inayos muli ang mga pagpipilian, palitan ng titik NA NAKIKITA + sagot:
  // "1-C. Tauhan". Ang mga hindi titik (hal. "5-Anumang angkop", "1-takbo",
  // o S/B na hindi A–D na pagpipilian) ay hindi ginagalaw.
  function fixAnswerKey(root) {
    root.querySelectorAll(".result .sub-text").forEach(sub => {
      if (sub.dataset.tfKey || !/Susi sa Pagwawasto/i.test(sub.textContent)) return;
      const items = new Map();
      root.querySelectorAll(".quiz-item").forEach(it => {
        const n = parseInt((it.querySelector(".qn")?.textContent || "").trim(), 10);
        if (n) items.set(n, it);
      });
      sub.dataset.tfKey = "1";
      sub.innerHTML = sub.innerHTML.replace(/(\d+)-([A-H])(?=\s*(,|<|$|\s))/g, (m, n, letter) => {
        const it = items.get(parseInt(n, 10));
        const right = it && it.querySelector(".opts .opt.right");
        const shown = right && right.querySelector(".letter");
        if (!shown) return m;
        return `${n}-${shown.textContent}. ${optText(right)}`;
      });
    });
  }

  function scan(root) {
    root.querySelectorAll(".opts").forEach(arrange);
    fixQuizFeedback(root);
    fixAnswerKey(root);
  }
  new MutationObserver((muts) => {
    if (muts.some(m => m.addedNodes.length)) scan(stageBody);
  }).observe(stageBody, { childList: true, subtree: true });
  scan(stageBody);
})();
