// =====================================================================
// LINGGO 5 · ARAW 1 — "Ang Pagmamahal sa Kapuwa" (Parabula)
// DLL Filipino 3, Unang Markahan — Unang Sesyon
// Disenyo: Daan ng mga Himpilan + guide dock (Guro Zorro, fox), term2-bg.
// Mas nakatuon sa ARALIN; tap lamang ang mga laro. Bawat himpilan ay may
// "Bakit natin ito ginagawa?" para malinaw sa bata ang layunin.
//   0  Isagawa: balik-aral sa pangatnig + larawan ng responsibilidad ng bata
//   1  Ilahad ang layunin: word association "pagmamahal" (kaugnay/kasalungat)
//   2  Linangin ang talasalitaan: Tugma-Salita (akyat-baba, harapan-likuran,
//      mataas-mababa, isinama-iniwan, nakaligtas-napahamak) + sitwasyon
//   3  Ihanda sa pagbasa: karanasan, ano ang parabula, pamantayan sa pagbasa
//   4  Pagbasa: modelo ng guro sa unang talata, saka isahan/pangkatan/lahatan/tahimik
//   5  Talakayan "Kabahagi Ako": 5 mahahalagang tanong ng DLL
//   6  Palalimin: pagbubuod (kahulugan, Sino?/Ano ang nangyari?/Ano ang aral?,
//      isama/huwag isama, buod ng parabula, pangkatang buod sa isang pangungusap)
//   7  Gawain: "Kamay ng Pagmamahal" (halimbawa sa app, gagawin sa papel)
//   8  Maikling Pagsusuri (eksakto sa DLL) — Susi: 1-A, 2-B, 3-A, 4-A, 5-B
//   9  Takdang-Aralin: larawan ng pagmamahal + 2–3 pangungusap sa kuwaderno
// =====================================================================

const WEEK_NUM = 5;
const DAY_NUM  = 1;
function K(part) { return `w${WEEK_NUM}_d${DAY_NUM}_${part}`; }
function setDone(part) { localStorage.setItem(K(part), "1"); }

const ASSETS = "../../../../../../Assets/";
let current = 0;            // ginagamit din ng common.js (quit-confirm sa himpilan 0)
let furthest = 0;           // pinakamalayong himpilang nabuksan
const doneSet = new Set();  // mga himpilang natapos

// ---------------- maliliit na katulong ----------------
const $ = (s) => document.querySelector(s);
function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
}
function sfx(name) { if (window.WG) WG.playSfx(name); }
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function scrollDown(body) { setTimeout(() => { body.scrollTop = body.scrollHeight; }, 60); }

function showToast(msg, duration = 2400) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove("show"), duration);
  if (msg.includes("🎉")) launchConfetti();
}
function showPopup(text, btnText, onGo) {
  $("#popText").textContent = text;
  const b = $("#popBtn");
  b.textContent = btnText || "Sige ▶";
  b.onclick = () => { sfx("tap"); $("#popOverlay").style.display = "none"; if (onGo) onGo(); };
  $("#popOverlay").style.display = "flex";
  if (text.includes("🎉")) launchConfetti();
}
function launchConfetti() {
  const colors = ["#d4a72c", "#a02020", "#3a8a3a", "#2f5c2f", "#fdf9ee", "#8b6a2b"];
  for (let i = 0; i < 34; i++) {
    const p = document.createElement("div");
    p.className = "confetti-piece";
    p.style.left = `${Math.random() * 100}vw`;
    p.style.background = colors[Math.floor(Math.random() * colors.length)];
    p.style.animationDuration = `${1.7 + Math.random() * 1.3}s`;
    p.style.animationDelay = `${Math.random() * 0.35}s`;
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 3400);
  }
}
function spawnAmbientSparkles() {
  const cols = 5, rows = 2, cellW = 100 / cols, cellH = 88 / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const padW = cellW * 0.22, padH = cellH * 0.22;
    const o = document.createElement("div");
    o.className = "ambient-orb";
    o.style.top = `${6 + r * cellH + padH + Math.random() * (cellH - 2 * padH)}%`;
    o.style.left = `${c * cellW + padW + Math.random() * (cellW - 2 * padW)}%`;
    o.style.animationDuration = `${12 + Math.random() * 10}s`;
    o.style.animationDelay = `${Math.random() * 8}s`;
    document.body.insertBefore(o, document.body.firstChild);
  }
}
function goBack() { window.location.href = "../../week5.html"; }

// ---------------- mga tauhan (guide) ----------------
const FACES = {
  // Guro ngayong araw: si GURO ZORRO (fox). Ang mga ekspresyon ng dating
  // kuwago ay itinutugma sa mga larawang mayroon ang fox.
  owl:  { name: "Guro Zorro", emoji: "🦊",
          img: (e) => `${ASSETS}expressions/fox-${({ masaya: "masaya", kalmado: "natutuwa", "nag-iisip": "nalilito",
                                                       natatawa: "natatawa", nagulat: "nalilito", mahiyain: "mahiyain" })[e] || "masaya"}.png` },
  rosa: { name: "Rosa (kaklase)", img: (e) => `${ASSETS}expressions/rabbit-${e || "natutuwa"}.png`, emoji: "🐰" },
  oli:  { name: "Oli (kaklase)", img: (e) => `${ASSETS}expressions/owl-${e || "masaya"}.png`, emoji: "🦉" },
};
function faceImg(who, expr, cls) {
  const f = FACES[who];
  const img = el("img", cls || "guide-face");
  img.src = f.img(expr);
  img.alt = f.name;
  img.onerror = () => { const s = el("div", (cls || "guide-face") + " emoji", f.emoji); img.replaceWith(s); };
  return img;
}
// who: owl|rosa|pido · expr: png expression · html: text
// Si Guro Zorro → nasa guide dock (labas ng card), pinapalitan ang linya.
// Ang mga kaklase (Rosa/Pido) → nasa loob ng card bilang bahagi ng gawain.
function say(parent, who, expr, html, right) {
  if (who === "owl") return owlSay(expr, html);
  const g = el("div", "guide" + (right ? " right" : ""));
  g.appendChild(faceImg(who, expr));
  const b = el("div", "bubble" + (who !== "owl" ? " kaklase" : ""));
  b.innerHTML = `<span class="guide-name">${FACES[who].name}</span>${html}`;
  g.appendChild(b);
  parent.appendChild(g);
  return g;
}
let _typer = null;
function owlSay(expr, html) {
  const owl = $("#dockOwl"), line = $("#dockLine"), bubble = $("#dockBubble");
  if (!owl) return;
  const e = expr || "masaya";
  if (owl.dataset.expr !== e) { owl.dataset.expr = e; owl.src = FACES.owl.img(e); }
  owl.classList.remove("talk"); void owl.offsetWidth; owl.classList.add("talk");
  bubble.classList.remove("pop"); void bubble.offsetWidth; bubble.classList.add("pop");
  clearInterval(_typer);
  const tmp = document.createElement("div"); tmp.innerHTML = html;
  const full = tmp.innerHTML, total = tmp.textContent.length;
  // typewriter na hindi sinisira ang mga HTML tag
  const upTo = (k) => {
    let c = 0, out = "", i = 0;
    while (i < full.length && c < k) {
      if (full[i] === "<") { const j = full.indexOf(">", i); out += full.slice(i, j + 1); i = j + 1; }
      else if (full[i] === "&") { const j = full.indexOf(";", i); out += full.slice(i, j + 1); i = j + 1; c++; }
      else { out += full[i++]; c++; }
    }
    return out;
  };
  let n = 0;
  _typer = setInterval(() => {
    n += 2;
    if (n >= total) { clearInterval(_typer); line.innerHTML = full; return; }
    line.innerHTML = upTo(n) + '<span class="caret"></span>';
  }, 18);
  bubble.onclick = () => { clearInterval(_typer); line.innerHTML = full; };
}
function showConfirm(msg, onYes) {
  if (window.WG && WG.confirm) WG.confirm({ title: "📤 Ipasa?", message: msg, yes: "Oo, Ipasa", no: "Hindi pa", onYes });
  else if (window.confirm(msg)) onYes();
}
function note(parent, html) { const n = el("div", "note", html); parent.appendChild(n); return n; }
function qText(parent, html) { const q = el("div", "q-text", html); parent.appendChild(q); return q; }
function continueBtn(parent, label, fn) {
  const row = el("div", "btn-row");
  const b = el("button", "btn btn-go", label || "Ituloy ▶");
  b.onclick = () => { sfx("tap"); row.remove(); fn(); };
  row.appendChild(b);
  parent.appendChild(row);
  scrollDown(parent.closest(".stage-body") || parent);
  return b;
}

// Nagpapatakbo ng sunod-sunod na bahagi sa loob ng isang himpilan.
function runPhases(body, phases, onAll) {
  let p = 0;
  const run = () => {
    body.innerHTML = "";
    body.scrollTop = 0;
    phases[p](body, () => {
      p++;
      if (p < phases.length) continueBtn(body, "Ituloy ▶", run);
      else onAll();
    });
  };
  run();
}

// ---------------- mga gawaing magagamit muli ----------------

// Isang tanong (practice): answer = index ng tama, o null kung personal.
function mcq(parent, cfg) {
  const box = el("div");
  parent.appendChild(box);
  if (cfg.counter) box.appendChild(el("div", "counter", cfg.counter));
  qText(box, cfg.q);
  const opts = el("div", "opts" + (cfg.oneCol ? " one" : ""));
  const fb = el("div", "feedback");
  const letters = "ABCD";
  let finished = false;
  cfg.opts.forEach((t, i) => {
    const b = el("button", "opt", `<span class="letter">${letters[i]}</span><span>${t}</span>`);
    b.onclick = () => {
      if (finished) return;
      if (cfg.answer === null || cfg.answer === undefined) {
        finished = true;
        sfx("correct");
        b.classList.add("selected");
        opts.querySelectorAll(".opt").forEach(o => o.disabled = true);
        fb.className = "feedback good";
        fb.innerHTML = cfg.reply ? cfg.reply(i, t) : "Salamat sa pagbabahagi! 😊";
        cfg.onDone && cfg.onDone(i);
      } else if (i === cfg.answer) {
        finished = true;
        sfx("correct");
        b.classList.add("right");
        opts.querySelectorAll(".opt").forEach(o => o.disabled = true);
        fb.className = "feedback good";
        fb.innerHTML = "✅ Tama! " + (cfg.explain || "");
        if (!cfg.quiet) owlSay("natatawa", "✅ <b>Tama!</b> " + (cfg.explain || "Magaling!"));
        cfg.onDone && cfg.onDone(i);
      } else {
        sfx("wrong");
        b.classList.add("wrong");
        b.disabled = true;
        fb.className = "feedback bad";
        fb.innerHTML = cfg.hint ? `❌ Subukan muli. 💡 ${cfg.hint}` : "❌ Subukan muli!";
        if (!cfg.quiet) owlSay("nag-iisip", cfg.hint ? `Hmm, hindi iyan. 💡 ${cfg.hint}` : "Hmm, hindi iyan. Subukan muli! 💪");
      }
      scrollDown(parent.closest(".stage-body") || parent);
    };
    opts.appendChild(b);
  });
  box.appendChild(opts);
  box.appendChild(fb);
  return box;
}

// Maramihang pagpili. opts: [{t, ok}] — kung personal, kahit ilan (≥1).
function multiPick(parent, cfg) {
  const box = el("div");
  parent.appendChild(box);
  qText(box, cfg.q);
  box.appendChild(el("div", "sub-text", cfg.sub || (cfg.personal ? "Pumili ng kahit ilan." : "Piliin ang LAHAT ng tamang sagot.")));
  const chips = el("div", "chips");
  const picked = new Set();
  const items = cfg.noShuffle ? cfg.opts : shuffle(cfg.opts);
  items.forEach(o => {
    const c = el("button", "chip", o.t);
    c.onclick = () => {
      if (box.dataset.locked) return;
      sfx("tap");
      c.classList.remove("wrong");
      if (picked.has(o)) { picked.delete(o); c.classList.remove("on"); }
      else { picked.add(o); c.classList.add("on"); }
    };
    o._el = c;
    chips.appendChild(c);
  });
  box.appendChild(chips);
  const fb = el("div", "feedback");
  const row = el("div", "btn-row");
  const chk = el("button", "btn btn-check", cfg.personal ? "Tapos na ✔" : "Suriin ✔");
  chk.onclick = () => {
    if (picked.size === 0) { showToast("Pumili muna ng kahit isa."); return; }
    if (cfg.personal) {
      finish();
      fb.className = "feedback good";
      fb.innerHTML = cfg.reply ? cfg.reply([...picked].map(p => p.t)) : "Salamat sa pagbabahagi! 😊";
      return;
    }
    const wrong = [...picked].filter(p => !p.ok);
    const missing = cfg.opts.filter(p => p.ok && !picked.has(p));
    if (wrong.length === 0 && missing.length === 0) {
      finish();
      fb.className = "feedback good";
      fb.innerHTML = "✅ Tama! " + (cfg.explain || "");
    } else {
      sfx("wrong");
      wrong.forEach(w => { w._el.classList.add("wrong"); w._el.classList.remove("on"); picked.delete(w); });
      fb.className = "feedback bad";
      fb.innerHTML = wrong.length ? "❌ May maling napili — inalis na ito. Subukan muli!" : `🔎 Kulang pa! May ${missing.length} pang tamang sagot.`;
    }
    scrollDown(parent.closest(".stage-body") || parent);
  };
  function finish() {
    sfx("correct");
    box.dataset.locked = "1";
    chk.disabled = true;
    picked.forEach(p => { p._el.classList.remove("on"); p._el.classList.add("right"); });
    cfg.onDone && cfg.onDone([...picked].map(p => p.t));
    scrollDown(parent.closest(".stage-body") || parent);
  }
  row.appendChild(chk);
  box.appendChild(row);
  box.appendChild(fb);
}

// Pagtatambal (tap-pair): pairs [{a, b}]
function tapPair(parent, pairs, onDone) {
  const grid = el("div", "pair-grid");
  const L = el("div", "pair-col"), R = el("div", "pair-col");
  let sel = null, matched = 0;
  shuffle(pairs).forEach(p => {
    const b = el("button", "opt", p.a);
    b.onclick = () => {
      if (b.classList.contains("matched")) return;
      sfx("tap");
      L.querySelectorAll(".opt").forEach(o => o.classList.remove("selected"));
      b.classList.add("selected");
      sel = p;
    };
    L.appendChild(b);
  });
  shuffle(pairs).forEach(p => {
    const b = el("button", "opt", p.b);
    b.onclick = () => {
      if (b.classList.contains("matched")) return;
      if (!sel) { showToast("Pumili muna ng salita sa kaliwa."); return; }
      const left = [...L.children].find(x => x.classList.contains("selected"));
      if (sel === p) {
        sfx("correct");
        left.classList.remove("selected");
        left.classList.add("matched"); b.classList.add("matched");
        left.disabled = true; b.disabled = true;
        sel = null; matched++;
        if (matched === pairs.length) onDone();
      } else {
        sfx("wrong");
        b.classList.add("wrong");
        setTimeout(() => b.classList.remove("wrong"), 450);
      }
    };
    R.appendChild(b);
  });
  grid.appendChild(L); grid.appendChild(R);
  parent.appendChild(grid);
}

// Pag-uuri sa dalawang kahon: items [{t, bin: 0|1}], bins [label0, label1]
function sortBins(parent, items, bins, onDone) {
  const card = el("div", "sort-item");
  const binWrap = el("div", "bins");
  const binEls = bins.map((lbl, i) => {
    const b = el("div", "bin " + (i === 0 ? "a" : "b"), `<h4>${lbl}</h4>`);
    binWrap.appendChild(b);
    return b;
  });
  const counter = el("div", "counter");
  parent.appendChild(counter);
  parent.appendChild(card);
  parent.appendChild(binWrap);
  const queue = shuffle(items);
  let i = 0;
  const show = () => {
    counter.textContent = `${i + 1} / ${queue.length}`;
    card.style.animation = "none"; void card.offsetWidth; card.style.animation = "";
    card.textContent = queue[i].t;
  };
  binEls.forEach((b, bi) => {
    b.onclick = () => {
      if (i >= queue.length) return;
      if (queue[i].bin === bi) {
        sfx("correct");
        b.appendChild(el("div", "placed", queue[i].t));
        i++;
        if (i < queue.length) show();
        else { card.textContent = "✅ Naayos mo lahat!"; counter.textContent = ""; onDone(); }
      } else {
        sfx("wrong");
        card.style.animation = "none"; void card.offsetWidth; card.style.animation = "shake 0.4s ease";
        showToast("Hmm, isipin muli kung saan ito nababagay.");
      }
    };
  });
  show();
}

// Pagbuo ng payak na pangungusap gamit ang tiles (may "Tulong" na alalay).
function sentenceBuilder(parent, list, onDone) {
  let idx = 0;
  const wrap = el("div");
  parent.appendChild(wrap);
  const next = () => {
    wrap.innerHTML = "";
    const s = list[idx];
    wrap.appendChild(el("div", "counter", `Pangungusap ${idx + 1} / ${list.length}`));
    wrap.appendChild(el("div", "sb-emoji", s.emoji));
    wrap.appendChild(el("div", "sub-text", `Gamitin ang salitang <b>${s.word}</b>. I-tap ang mga salita ayon sa tamang ayos.`));
    const line = el("div", "sb-line");
    const pool = el("div", "sb-pool");
    const placed = [];
    const makeTile = (w, fromPool) => {
      const t = el("button", "tile", w);
      t.onclick = () => {
        sfx("tap");
        if (fromPool) { placed.push(w); t.remove(); line.appendChild(makeTile(w, false)); }
        else { placed.splice([...line.children].indexOf(t), 1); t.remove(); pool.appendChild(makeTile(w, true)); }
      };
      return t;
    };
    shuffle(s.tiles).forEach(w => pool.appendChild(makeTile(w, true)));
    wrap.appendChild(line); wrap.appendChild(pool);
    const fb = el("div", "feedback");
    const row = el("div", "btn-row");
    const help = el("button", "btn btn-soft", "💡 Tulong");
    help.onclick = () => {
      // Alalay: ibalik ang mga maling nakalagay at ipakita ang susunod na tamang salita.
      let ok = 0;
      while (ok < placed.length && placed[ok] === s.tiles[ok]) ok++;
      [...line.children].slice(ok).forEach(t => t.click());
      const want = s.tiles[ok];
      const tile = [...pool.children].find(t => t.textContent === want);
      if (tile) { tile.classList.remove("hint"); void tile.offsetWidth; tile.classList.add("hint"); }
    };
    const chk = el("button", "btn btn-check", "Suriin ✔");
    chk.onclick = () => {
      if (placed.length < s.tiles.length) { showToast("Gamitin ang lahat ng salita."); return; }
      if (placed.join(" ") === s.tiles.join(" ")) {
        sfx("correct");
        line.classList.add("good");
        [...line.children, ...pool.children].forEach(t => t.disabled = true);
        help.disabled = true; chk.disabled = true;
        fb.className = "feedback good";
        fb.innerHTML = "✅ Mahusay! Basahin nang malakas: “" + s.tiles.join(" ") + "”";
        idx++;
        if (idx < list.length) continueBtn(wrap, "Susunod na Pangungusap ▶", next);
        else onDone();
      } else {
        sfx("wrong");
        fb.className = "feedback bad";
        fb.innerHTML = "❌ Hindi pa tama ang ayos. Pindutin ang 💡 Tulong kung kailangan.";
      }
    };
    row.appendChild(help); row.appendChild(chk);
    wrap.appendChild(row);
    wrap.appendChild(fb);
  };
  next();
}





// =====================================================================
// NILALAMAN
// =====================================================================

// "Ang Pagmamahal sa Kapwa" — parabula. OPISYAL NA TEKSTO mula sa guro
// (idinagdag lamang ang panipi “ ” sa mga diyalogo para madaling basahin).
const STORY_TITLE = "Ang Pagmamahal sa Kapwa";
const STORY_AUTHOR = "Parabula";
const STORY_PARTS = [
  { art: "🏔️🧗🧗🧗", mode: "guro",
    text: "Isang mataas na bundok ang tinangkang akyatin ng isang grupo ng kalalakihan. Ngunit sa proseso ng kanilang pag-akyat, isang pagguho ng yelo ang naganap at marami sa kanila ang nasalanta at namatay." },
  { art: "🧍🧍🧍🦵", mode: "isahan",
    text: "Tatlong lalaki mula sa grupong iyon ang milagrong nakaligtas. Ngunit malubhang napilayan ang isa. “Mamamatay na rin lang ang lalaking iyan, iwan na natin!” ang pagyayaya ng isa." },
  { art: "🙅‍♂️💬😠", mode: "pangkatan",
    text: "“Hindi. Hindi natin siya maaaring iwanan hangga't may buhay pang nalalabi sa kanya,” wika naman ng ikalawa. “At anong gagawin mo? Bubuhatin ang lalaking iyan hanggang sa makababa tayo? Isa kang baliw!” “Mas hindi ko makakayang iwan siya rito...” ang tugon lamang nito." },
  { art: "🚶💨🧍‍♂️🎒", mode: "lahatan",
    text: "Kaya't nagpatiuna na nga ang lalaking iyon at iniwan ang dalawa. Samantala, buong pagtitiyaga ngang binuhat ng lalaki ang sugatan. Isinakay niya ito sa kanyang likuran, at yumakap naman sa kanya ang lalaki upang hindi mahulog." },
  { art: "❄️🧍‍♂️🎒❄️", mode: "tahimik",
    text: "Naglakbay sila sa ganitong ayos, kahit na nga mahirap ay tiniis ng lalaki, mailigtas lamang ang kasama. Makalipas ang dalawang araw ng paglalakbay, laking gulat ng dalawang lalaki nang madaanan ang isang bangkay. Bangkay iyon ng lalaking nagpatiuna sa kanila." },
  { art: "😢❄️🤗", mode: "pangkatan",
    text: "“Ano ang nangyari?” tanong ng napilayang lalaki sa kasama. “Hindi niya marahil nakayanan ang lamig, at bumigay ang kanyang baga. Pero tayo... nakayanan natin ang lamig. Dahil magkasama tayo at magkaniig ng ganito. Ang init ng ating mga katawan ang naging proteksiyon natin sa matinding lamig.”" },
  { art: "🌄🏡💗", mode: "lahatan",
    text: "Isang mahalagang aral ang natutunan nila habang bumababa na sila ng bundok tungo sa kaligtasan. Na ang pagmamahal sa kapwa ay parating may magandang kinahihinatnan, kaysa sa mga nang-iiwan." },
];
const READ_MODES = {
  guro:      { b: "🦊 Babasahin ng Guro — makinig muna (modelo)", tip: "Makinig nang mabuti kung paano binabasa ng guro — ang <b>bilis</b>, ang <b>tamang hinto</b> sa kuwit at tuldok, at ang <b>damdamin</b>. Gagayahin natin ito!" },
  isahan:    { b: "🙋 Isahang Pagbasa", tip: "<b>Isa-isang</b> babasa ang mga tinawag ng guro. Ang iba ay <b>makikinig nang tahimik</b>." },
  pangkatan: { b: "👥 Pangkatang Pagbasa", tip: "<b>Bawat pangkat</b> ay sabay-sabay na babasa ng bahaging ito. Magkakasabay at malinaw!" },
  lahatan:   { b: "📢 Sabayang Pagbasa (Lahatan)", tip: "<b>Lahat</b> ay sabay-sabay na babasa nang malakas at may <b>damdamin</b>." },
  tahimik:   { b: "🤫 Tahimik na Pagbasa", tip: "Basahin ito <b>sa isip lamang</b>. Unawain ang bawat pangungusap." },
};
function highlightVocab(text) {
  return text.replace(/\b(akyatin|pag-akyat|bumababa|makababa|likuran|mataas|nakaligtas|iniwan|iwanan|iwan)\b/gi, '<span class="hfw">$1</span>');
}

// "Bakit natin ito ginagawa?" — ipinapaliwanag sa bata ang LAYUNIN ng bawat gawain.
function why(parent, html) { parent.appendChild(el("div", "why-card", `<span class="why-tag">🎯 Bakit natin ito ginagawa?</span>${html}`)); }

// Panuto (instruction-only) — para sa mga gawaing sa papel/pisara
function panuto(parent, title, steps) {
  parent.appendChild(el("div", "task-head", title || "📋 PANUTO"));
  const ol = el("ol", "task-steps");
  steps.forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.1}s`; ol.appendChild(li); });
  parent.appendChild(ol);
}
function doneButton(parent, label, onClick) {
  const row = el("div", "btn-row");
  const b = el("button", "btn btn-next", label);
  b.onclick = () => { sfx("correct"); b.disabled = true; onClick(); };
  row.appendChild(b); parent.appendChild(row);
  return b;
}

// Sunod-sunod na mcq (isang tanong bawat pagpindot). list: [{q, opts, a, ex, pre?}]
function mcqSeries(parent, list, label, onDone) {
  let i = 0;
  const area = el("div"); parent.appendChild(area);
  const next = () => {
    area.innerHTML = "";
    const Q = list[i];
    if (Q.pre) area.appendChild(el("div", "vocab-sentence", Q.pre));
    const opts = Q.noShuffle ? Q.opts : shuffle(Q.opts);
    mcq(area, { counter: `${label} ${i + 1} / ${list.length}`, q: Q.q, oneCol: !!Q.oneCol, opts,
      answer: opts.indexOf(Q.opts[Q.a]), explain: Q.ex, hint: Q.hint,
      onDone: () => {
        if (Q.after) area.appendChild(el("div", "note", Q.after));
        i++;
        if (i < list.length) continueBtn(area, `Susunod ▶`, next); else onDone();
      } });
  };
  next();
}

// Word association organizer ng "PAGMAMAHAL"
function loveWeb(parent, kaugnay, kasalungat) {
  parent.appendChild(el("div", "wa-org", `
    <div class="wa-side good"><h4>💚 KAUGNAY</h4>${kaugnay.map(w => `<span>${w}</span>`).join("")}</div>
    <div class="wa-core">❤️<b>PAGMAMAHAL</b></div>
    <div class="wa-side bad"><h4>💔 KASALUNGAT</h4>${kasalungat.map(w => `<span>${w}</span>`).join("")}</div>`));
}

// "Kamay ng Pagmamahal" — halimbawang kamay na napupuno ng mga ideya (tap lamang)
function loveHand(parent, ideas, onFull) {
  const wrap = el("div", "hand-wrap");
  const hand = el("div", "hand");
  const fingers = [];
  ["Hinlalaki", "Hintuturo", "Hinlalato", "Palasingsingan", "Hinliliit"].forEach((n, k) => {
    const f = el("div", `finger f${k}`, `<span class="f-name">${n}</span><span class="f-text">?</span>`);
    f.onclick = () => {
      if (!f.dataset.idea) return;
      sfx("tap");
      const chip = [...pool.children].find(c => c.textContent === f.dataset.idea);
      if (chip) chip.classList.remove("used");
      delete f.dataset.idea; f.classList.remove("filled");
      f.querySelector(".f-text").textContent = "?";
    };
    fingers.push(f); hand.appendChild(f);
  });
  hand.appendChild(el("div", "palm", "❤️<br>Kamay ng<br>Pagmamahal"));
  wrap.appendChild(hand);
  const pool = el("div", "chips");
  ideas.forEach(t => {
    const c = el("button", "chip", t);
    c.onclick = () => {
      if (c.classList.contains("used")) return;
      const empty = fingers.find(f => !f.dataset.idea);
      if (!empty) { showToast("Puno na ang limang daliri! I-tap ang daliri para palitan."); return; }
      sfx("pop");
      c.classList.add("used");
      empty.dataset.idea = t; empty.classList.add("filled");
      empty.querySelector(".f-text").textContent = t;
      if (fingers.every(f => f.dataset.idea)) onFull && onFull();
    };
    pool.appendChild(c);
  });
  wrap.appendChild(pool);
  parent.appendChild(wrap);
}

// =====================================================================
// MGA HIMPILAN — "Ang Daan ng Pagmamahal"
// =====================================================================
// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 6, icon: "🧑‍🏫", title: "Subukan Nating Bumuod",
  intro: "Sanayin pa natin ang <b>pagbubuod</b> gamit ang isang <b>bagong maikling kuwento</b> — hakbang-hakbang! 📝",
  steps: [
    { h: "Ano ang Parabula?",
      html: "Ang <b>parabula</b> ay maikling kuwentong <b>kapupulutan ng aral</b> tungkol sa <b>kabutihan at tamang asal</b>. Kadalasan, <b>tao</b> ang mga tauhan nito (hindi hayop tulad ng sa pabula)." },
    { h: "Mga Hakbang sa Pagbubuod",
      list: [
        "<b>Basahin</b> o pakinggan nang mabuti ang buong kuwento.",
        "Sagutin ang <b>Sino?</b> — ang mga tauhan.",
        "Sagutin ang <b>Ano ang nangyari?</b> — ang <b>mahahalagang</b> pangyayari lamang.",
        "Sagutin ang <b>Ano ang aral?</b>",
        "<b>Pagdugtungin</b> ang mga sagot sa 1–3 pangungusap gamit ang <b>sariling salita</b>.",
      ] },
    { h: "Basahin ang Maikling Kuwento",
      html: "<i>“Umuulan nang malakas nang mag-uwian. Nakita ni <b>Mila</b> na walang payong ang kaklase niyang si <b>Rina</b>. Kahit maliit ang kaniyang payong, isinama niya si Rina sa ilalim nito. Nadaanan nila ang tindahan ng tinapay. Pareho silang nakauwi nang hindi nabasa. Kinabukasan, nagpasalamat ang nanay ni Rina kay Mila.”</i>" },
    { h: "Alin ang Hindi Isasama?", q: "Alin ang <b>HINDI</b> dapat isama sa buod?",
      opts: ["Nadaanan nila ang tindahan ng tinapay.", "Isinama ni Mila si Rina sa kaniyang payong.", "Pareho silang nakauwi nang hindi nabasa."], a: 0, oneCol: true,
      ex: "Ang <b>tindahan ng tinapay</b> ay maliit na detalye — hindi ito mahalaga sa kuwento.", hint: "Alin ang hindi nakaapekto sa kuwento?" },
    { h: "Ang Ating Buod",
      ex: [
        { s: "<mark>Isinama ni Mila</mark> ang kaklaseng si Rina sa kaniyang payong <mark>kaya pareho silang nakauwi nang hindi nabasa</mark>.", n: "👤 Sino: Mila at Rina · 🎬 Nangyari: isinama sa payong · 💡 Aral: <b>tumulong sa kapuwa</b>" },
      ] },
    { h: "Subukan Natin", q: "Ano ang <b>aral</b> ng kuwento nina Mila at Rina?",
      opts: ["Tumulong sa kapuwa kahit maliit lang ang kaya", "Huwag magdala ng payong", "Umuwi agad kapag umuulan"], a: 0, oneCol: true,
      ex: "Gaya ng parabula: ang <b>pagmamahal sa kapuwa</b> ay may mabuting kahihinatnan.", hint: "Ano ang mabuting ginawa ni Mila?" },
  ],
  tandaan: "<b>Buod</b> = maikling bersiyon ng kuwento. Sagutin ang <b>Sino? Ano ang nangyari? Ano ang aral?</b> at isulat sa <b>sariling salita</b> — <b>mahahalagang pangyayari lamang</b>.",
};
const BALIK_ARAL = {
  cards: [
    { icon: "⛰️", t: "Ang Pagmamahal sa Kapwa", d: "Iniwan ng isang lalaki ang napilayang kasama, pero <b>binuhat</b> ito ng ikalawa. Ang dalawang <b>magkasama</b> ang nakaligtas sa lamig." },
    { icon: "📜", t: "Parabula", d: "Maikling kuwentong may <b>aral</b> tungkol sa kabutihan at tamang asal." },
    { icon: "📝", t: "Buod", d: "<b>Pinaikling bersiyon</b> ng teksto — <b>mahahalagang pangyayari</b> lamang.", ex: "Gabay: Sino? Ano ang nangyari? Ano ang aral?" },
    { icon: "↔️", t: "Magkasalungat", d: "Mga salitang <b>magkabaligtad</b> ang kahulugan.", ex: "isinama ↔ iniwan" },
    { icon: "💗", t: "Aral", d: "Ang <b>pagmamahal sa kapuwa</b> ay laging may mabuting kahihinatnan." },
  ],
  qs: [
    { q: "Bakit nakaligtas ang dalawang lalaki sa matinding lamig?", oneCol: true,
      opts: ["Magkasama sila at nagbigay-init ang kanilang katawan", "Nagdala sila ng makapal na kumot", "Bumalik sila sa tuktok ng bundok"], a: 0,
      ex: "Ang <b>init ng kanilang katawan</b> ang naging proteksiyon nila." },
    { q: "Ano ang kasalungat ng <b>malakas</b>?", opts: ["mahina", "matibay", "mabilis"], a: 0, ex: "<b>malakas ↔ mahina</b>" },
    { q: "Alin ang mabuting <b>buod</b>?", oneCol: true,
      opts: ["Maikli at may mahahalagang pangyayari", "Napakahaba at kumpleto ang lahat ng detalye", "Walang kaugnayan sa kuwento"], a: 0,
      ex: "Ang buod ay <b>maikli</b> pero may <b>mahahalagang pangyayari</b>." },
    { q: "Paano mo maipakikita ang pagmamahal sa kapuwa sa paaralan?", oneCol: true,
      opts: ["Pahiramin ng lapis ang kaklaseng wala nito", "Pagtawanan ang nagkakamali", "Huwag pansinin ang humihingi ng tulong"], a: 0,
      ex: "Ang <b>pagtulong</b> ay pagmamahal sa kapuwa." },
  ],
};

const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🌅", kicker: "Isagawa · Balik-aral", title: "Pangatnig at Responsibilidad ng Bata",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Magandang araw! 🌞 Ako si <b>Guro Zorro</b>. Balikan muna natin ang nakaraang aralin — ang <b>pangatnig</b>. Punan ang patlang ng tamang <b>salitang nag-uugnay</b>.");
          why(b, "Ginagamit natin ang natutuhan kahapon para <b>hindi ito makalimutan</b> — at dahil gagamit din tayo ng pangatnig sa pagbubuod mamaya!");
          mcqSeries(b, [
            { pre: "Tinulungan ko si Nanay sa paglalaba ____ pagod na siya.", q: "Anong pangatnig ang angkop?", opts: ["sapagkat", "o", "kaya"], a: 0,
              ex: "Ang <b>sapagkat</b> ay nagsasabi ng <b>dahilan</b>." },
            { pre: "Umulan nang malakas ____ nagdala ako ng payong.", q: "Anong pangatnig ang angkop?", opts: ["kaya", "o", "sapagkat"], a: 0,
              ex: "Ang <b>kaya</b> ay nagsasabi ng <b>bunga o resulta</b>." },
            { pre: "Masipag ____ mabait ang aking kapatid.", q: "Anong pangatnig ang angkop?", opts: ["at", "o", "kasi"], a: 0,
              ex: "Ang <b>at</b> ay nagdurugtong ng <b>magkasamang</b> ideya." },
            { pre: "Gusto mo ba ng mangga ____ saging?", q: "Anong pangatnig ang angkop?", opts: ["o", "kaya", "sapagkat"], a: 0,
              ex: "Ang <b>o</b> ay ginagamit kapag <b>pipili</b> sa dalawa." },
          ], "Balik-aral", () => {
            b.appendChild(el("div", "def-card small", "🔗 Ang <b>pangatnig</b> ay <b>salitang nag-uugnay</b> ng mga salita o pangungusap — <b>at, o, kaya, sapagkat, kasi</b>."));
            owlSay("natatawa", "Magaling! Naaalala mo pa ang pangatnig! 🎉");
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Ngayon, tingnan ang <b>larawan</b>. Ano ang ginagawa ng batang si Ben?");
          b.appendChild(el("div", "frame", `<div class="scene">🧒🛏️🧹🍽️📚</div><div class="clue">Nagliligpit ng higaan si Ben, nagwawalis, tumutulong sa paghuhugas ng pinggan, at nag-aaral ng aralin.</div>`));
          multiPick(b, { q: "❓ <b>Ano ang responsibilidad ng isang bata?</b>", opts: [
              { t: "📚 Mag-aral nang mabuti", ok: true }, { t: "🧹 Tumulong sa gawaing-bahay", ok: true },
              { t: "👂 Sumunod sa magulang", ok: true }, { t: "🙏 Magdasal at magpasalamat", ok: true },
              { t: "🚗 Magmaneho ng sasakyan", ok: false }, { t: "💵 Magbayad ng kuryente", ok: false },
            ], explain: "Ito ang mga <b>responsibilidad</b> ng bata — mga bagay na <b>kaya at dapat</b> nating gawin.",
            onDone: () => { owlSay("masaya", "Tama! Ang <b>responsibilidad</b> ay ang mga <b>tungkuling dapat nating gawin</b>. 👍"); done(); } });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Isa pang tanong: <b>Bilang bata, paano mo maipakikita ang pagmamahal?</b> Walang maling sagot dito — pumili ng kahit ilan!");
          multiPick(b, { q: "💗 Paano mo maipakikita ang <b>pagmamahal</b>?", personal: true, opts: [
              { t: "🤗 Yakapin at pasalamatan si Nanay at Tatay" }, { t: "🧺 Tumulong sa gawaing-bahay nang hindi inuutusan" },
              { t: "🍞 Magbahagi ng baon sa kaklase" }, { t: "✏️ Magpahiram ng gamit" },
              { t: "🙏 Magdasal para sa pamilya" }, { t: "👵 Alalayan ang matatanda" },
            ], reply: () => "Napakabuti! 💗",
            onDone: () => {
              b.appendChild(el("div", "def-card", "💗 Ang <b>pagmamahal</b> ay hindi lamang <b>sinasabi</b> —<br>ito ay <b>ipinapakita sa gawa</b>."));
              owlSay("natatawa", "Tandaan: ang pagmamahal ay <b>ipinapakita sa gawa</b>. Ito ang paksa natin ngayong araw! 💗");
              done();
            } });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "🎯", kicker: "Ilahad ang Layunin", title: "Palawakin ang Salitang “Pagmamahal”",
    render(body, complete) {
      const KAUGNAY = ["malasakit", "pagtulong", "pag-aalaga", "paggalang", "pagbibigay", "pagpapatawad"];
      const KASALUNGAT = ["galit", "pagkamuhi", "pagpapabaya", "pang-aasar", "kasakiman"];
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Palawakin natin ang salitang <b>“PAGMAMAHAL.”</b> I-tap ang tamang kahon: <b>KAUGNAY</b> ba ito ng pagmamahal, o <b>KASALUNGAT</b>?");
          why(b, "Kapag alam natin ang mga <b>salitang kaugnay</b> at <b>kasalungat</b> ng isang salita, mas <b>lumalalim ang pag-unawa</b> natin dito — at mas maraming salita ang alam natin!");
          b.appendChild(el("div", "note", "💚 <b>Kaugnay</b> — salitang <b>kasama o kahawig</b> ng ideya.<br>💔 <b>Kasalungat</b> — salitang <b>kabaligtaran</b> ng ideya."));
          sortBins(b, [...KAUGNAY.map(t => ({ t, bin: 0 })), ...KASALUNGAT.map(t => ({ t, bin: 1 }))], ["💚 Kaugnay", "💔 Kasalungat"], () => {
            b.innerHTML = "";
            say(b, "owl", "natatawa", "Mahusay! 🎉 Narito ang ating <b>word association organizer</b>. Sa gitna ang <b>pagmamahal</b>; sa kaliwa ang <b>kaugnay</b>, sa kanan ang <b>kasalungat</b>.");
            loveWeb(b, KAUGNAY, KASALUNGAT);
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Napansin mo ba? May mga salitang <b>magkabaligtad</b> ang kahulugan. Tinatawag natin itong <b>MAGKASALUNGAT</b>. I-tap ang bawat kard.");
          flipCards(b, [
            { big: "↔️", t: "MAGKASALUNGAT", back: "Mga salitang <b>magkabaligtad</b> o <b>magkaiba</b> ang kahulugan.<br>Hal. <b>pagmamahal ↔ galit</b>" },
            { big: "🟰", t: "Ihambing: KASINGKAHULUGAN", back: "Mga salitang <b>pareho</b> ang kahulugan.<br>Hal. <b>ginaw = lamig</b> (natutuhan natin noon!)" },
            { big: "🔍", t: "Paano Malalaman?", back: "Tanungin: <b>“Kabaligtaran ba ito?”</b> Kung oo — <b>magkasalungat</b> sila!" },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "masaya", "Narito ang ating mga <b>layunin</b> ngayong araw. Sa dulo, dapat ay kaya mo na ang lahat ng ito!");
          const ul = el("ul", "obj-list");
          [
            "↔️ Makikilala ang kahulugan ng mga <b>salitang magkasalungat</b>.",
            "📝 Makabubuod ng <b>parabula</b> mula sa Banal na Aklat.",
            "🗣️ Mababasa nang may <b>tatas, damdamin, at tamang bilis</b> ang mga pangungusap.",
          ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.12}s`; ul.appendChild(li); });
          b.appendChild(ul);
          done();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "🔤", kicker: "Linangin ang Talasalitaan", title: "Tugma-Salita", game: true,
    render(body, complete) {
      const PAIRS = [
        { a: "akyat", b: "baba", e: "⬆️⬇️", s: "Tinangkang <b>akyatin</b> ng grupo ang bundok. Sa dulo, sila ay <b>bumababa</b> na tungo sa kaligtasan." },
        { a: "harapan", b: "likuran", e: "⏩⏪", s: "Nasa <b>harapan</b> ang lalaking nagpatiuna. Isinakay ng lalaki ang sugatan sa kanyang <b>likuran</b>." },
        { a: "mataas", b: "mababa", e: "🏔️🏞️", s: "<b>Mataas</b> ang tuktok ng bundok; <b>mababa</b> ang paanan nito." },
        { a: "isinama", b: "iniwan", e: "🤝🚶", s: "<b>Isinama</b> ng lalaki ang sugatan; <b>iniwan</b> naman sila ng lalaking nagpatiuna." },
        { a: "nakaligtas", b: "napahamak", e: "😊😢", s: "<b>Nakaligtas</b> ang dalawang magkasama; <b>napahamak</b> ang lalaking nang-iwan." },
      ];
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Laro tayo ng <b>“Tugma-Salita”!</b> 🎮 I-tap ang salita sa <b>kaliwa</b>, saka ang <b>kasalungat</b> nito sa <b>kanan</b>.");
          why(b, "Ang mga pares na ito ay <b>konektado sa parabula</b> — ang ilan ay mismong <b>makikita mo sa kuwento</b> (akyatin, likuran, mataas, nakaligtas, iniwan). Kapag alam na natin ang kahulugan nila, <b>mas madaling maintindihan</b> ang kuwento!");
          tapPair(b, PAIRS.map(p => ({ a: p.a, b: p.b })), () => {
            owlSay("natatawa", "🎉 Natugma mo lahat! Ngayon, <b>alamin natin ang kahulugan</b> ng bawat pares.");
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "kalmado", "I-tap ang bawat kard para makita ang <b>larawan</b> at <b>halimbawang pangungusap</b> mula sa parabula.");
          flipCards(b, PAIRS.map(p => ({ big: p.e, t: `${p.a} ↔ ${p.b}`, back: p.s })), () => {
            b.appendChild(el("div", "vocab-summary", PAIRS.map(p => `<span><b>${p.a}</b> ↔ <b>${p.b}</b></span>`).join("")));
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Gamitin natin ang mga salita sa <b>sitwasyon</b>. Piliin ang <b>kasalungat</b> ng salitang may <u>salungguhit</u>.");
          mcqSeries(b, [
            { pre: "<u>Umakyat</u> ang pusa sa puno.", q: "Ano ang kasalungat?", opts: ["bumaba", "tumalon", "lumipad", "tumakbo"], a: 0, ex: "<b>umakyat ↔ bumaba</b>" },
            { pre: "Nakapila si Ana sa <u>harapan</u>.", q: "Ano ang kasalungat?", opts: ["likuran", "gitna", "tabi", "itaas"], a: 0, ex: "<b>harapan ↔ likuran</b>" },
            { pre: "<u>Mataas</u> ang lipad ng saranggola.", q: "Ano ang kasalungat?", opts: ["mababa", "malayo", "mabilis", "malaki"], a: 0, ex: "<b>mataas ↔ mababa</b>" },
            { pre: "<u>Isinama</u> ni Kuya ang bunso sa palengke.", q: "Ano ang kasalungat?", opts: ["iniwan", "binuhat", "tinawag", "inalagaan"], a: 0, ex: "<b>isinama ↔ iniwan</b>" },
            { pre: "<u>Nakaligtas</u> ang mga tao dahil sumunod sila sa paalala.", q: "Ano ang kasalungat?", opts: ["napahamak", "natuwa", "nakauwi", "nakatulog"], a: 0, ex: "<b>nakaligtas ↔ napahamak</b>" },
          ], "Sitwasyon", () => {
            say(b, "owl", "natatawa", "Mahusay! 🎉 Handa ka nang magbasa ng parabula!");
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 3
  { icon: "🙋", kicker: "Ihanda sa Pagbasa", title: "Bago Tayo Magbasa",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "nag-iisip", "Tanong muna: <b>Nakakita ka na ba ng taong nangangailangan ng tulong?</b> Ano ang ginawa mo?");
          mcq(b, { q: "🤔 Ano ang ginawa mo nang makakita ka ng nangangailangan?", oneCol: true, opts: [
              "🤝 Tinulungan ko siya", "🗣️ Tumawag ako ng nakatatanda para tumulong", "🙏 Ipinagdasal ko siya", "😶 Wala pa akong nakikitang ganoon",
            ], answer: null, reply: (i) => i === 3 ? "Ayos lang! Pagkatapos ng kuwento, malalaman mo kung ano ang mabuting gawin. 😊" : "Napakabuti ng iyong puso! 💗",
            onDone: () => done() });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Ang babasahin natin ay isang <b>PARABULA</b>. Alamin muna natin kung ano ito.");
          flipCards(b, [
            { big: "📜", t: "Ano ang Parabula?", back: "Isang <b>maikling kuwento</b> na nagtuturo ng <b>mabuting aral</b> sa buhay." },
            { big: "📖", t: "Saan Galing?", back: "Kadalasan ay hango sa <b>Banal na Aklat</b> (Bibliya)." },
            { big: "💡", t: "Ano ang Hahanapin?", back: "Ang <b>ARAL</b> — ang mabuting ugaling itinuturo ng kuwento." },
          ], () => {
            b.appendChild(el("div", "def-card", `📖 Pamagat: <b>“${STORY_TITLE}”</b><br><span style="font-size:15px">Aral mula sa <b>Juan 15:12</b> — “Magmahalan kayo, gaya ng pagmamahal ko sa inyo.”</span>`));
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Bago magbasa, tandaan ang ating <b>pamantayan sa pagbasa</b>. I-tap ang bawat kard.");
          why(b, "Kapag malinaw, may tamang bilis, at may damdamin ang pagbasa, <b>mas naiintindihan</b> natin — at ng mga nakikinig — ang kuwento.");
          flipCards(b, [
            { big: "🗣️", t: "Tatas", back: "Basahin nang <b>tuloy-tuloy</b> at <b>malinaw</b> ang bawat salita." },
            { big: "⏱️", t: "Tamang Bilis", back: "Hindi masyadong mabilis, hindi rin mabagal. <b>Huminto</b> sa kuwit (,) at tuldok (.)." },
            { big: "💛", t: "Damdamin", back: "Iparinig ang <b>takot</b>, <b>lungkot</b>, at <b>tuwa</b> ng mga tauhan." },
            { big: "👂", t: "Makinig", back: "<b>Tahimik na makinig</b> habang nagbabasa ang iba." },
          ], () => done());
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 4
  { icon: "📖", kicker: "Pagbasa", title: STORY_TITLE,
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Simulan na natin! Ang <b>unang bahagi</b> ay babasahin ko muna bilang <b>modelo</b>. Pansinin ang mga <span style='background:#ffe27a;padding:0 4px;border-radius:5px'>salitang magkasalungat</span>!");
      const holder = el("div"); body.appendChild(holder);
      let i = 0;
      const part = () => {
        holder.innerHTML = "";
        const P = STORY_PARTS[i], M = READ_MODES[P.mode];
        const st = el("div", "story");
        if (i === 0) st.innerHTML = `<div class="story-title">${STORY_TITLE}</div><div class="story-author">${STORY_AUTHOR}</div>`;
        st.innerHTML += `<span class="group-badge">📖 Bahagi ${i + 1} / ${STORY_PARTS.length}</span>
          <div class="read-mode ${P.mode}">${M.b}</div>
          <div class="story-art">${P.art}</div><p>${highlightVocab(P.text)}</p>`;
        holder.appendChild(st);
        owlSay(P.mode === "guro" ? "kalmado" : "masaya", M.tip);
        if (i < STORY_PARTS.length - 1) continueBtn(holder, "Susunod na Bahagi ▶", () => { i++; part(); });
        else {
          setDone("lecture_done");
          owlSay("natatawa", "Tapos na ang parabula! 🎉 Ang galing ng inyong pagbasa — may <b>tatas</b> at <b>damdamin</b>!");
          complete();
        }
        setTimeout(() => st.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
      };
      part();
    } },

  // ---------------------------------------------------------------- 5
  { icon: "💬", kicker: "Talakayan · “Kabahagi Ako”", title: "Pag-usapan ang Parabula",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "nag-iisip", "Sa <b>“Kabahagi Ako,”</b> bawat isa ay may <b>bahagi</b> sa talakayan. Sagutin natin ang mahahalagang tanong!");
      why(body, "Sinasagot natin ang mga tanong para <b>matiyak na naunawaan</b> natin ang kuwento — sino ang tauhan, ano ang nangyari, at ano ang aral.");
      mcqSeries(body, [
        { q: "⛰️ Ano ang tinangkang <b>akyatin</b> ng grupo?", opts: ["Isang napakataas na bundok", "Isang mataas na puno", "Isang mahabang hagdan", "Isang malaking bahay"], a: 0, oneCol: true,
          ex: "Tinangka nilang akyatin ang isang <b>napakataas na bundok</b>." },
        { q: "💥 Ano ang <b>nangyari</b> habang sila ay umaakyat?", opts: ["Gumuho ang makapal na yelo at tinabunan ang daan", "Umulan ng malakas", "Naligaw sila sa gubat", "Nakakita sila ng ginto"], a: 0, oneCol: true,
          ex: "<b>Gumuho ang yelo</b> at tinabunan ang daan." },
        { q: "🔢 Ilan ang <b>nakaligtas</b> sa pagguho ng yelo?", opts: ["Tatlo", "Isa", "Dalawa", "Lima"], a: 0,
          ex: "<b>Tatlong lalaki</b> ang milagrong nakaligtas sa pagguho ng yelo.",
          after: "💡 Pero sa dulo ng kuwento, <b>dalawa</b> na lamang ang nakababa — ang lalaking tumulong at ang napilayan. Ang lalaking <b>nagpatiuna nang mag-isa</b> ay hindi nakayanan ang lamig." },
        { q: "🤝 Bakit <b>hindi iniwan</b> ng lalaki ang kasamang napilayan?", opts: ["Dahil may buhay pa ito at mahal niya ito bilang kapwa", "Dahil inutusan siya ng kasama", "Dahil gusto niyang magpahinga", "Dahil may dala itong pagkain"], a: 0, oneCol: true,
          ex: "“Hindi natin siya maaaring iwanan hangga't may buhay pang nalalabi sa kanya.” — <b>mahal niya ito bilang kapwa</b>." },
        { q: "💡 Anong <b>aral</b> ang nais iparating ng parabula?", opts: ["Ang pagmamahal sa kapuwa ay laging may mabuting kahihinatnan", "Mas mabuting mag-isa kaysa may kasama", "Huwag nang umakyat ng bundok", "Unahin ang sarili sa lahat ng oras"], a: 0, oneCol: true,
          ex: "<b>Ang pagmamahal sa kapuwa ay laging may mabuting kahihinatnan.</b>" },
      ], "Tanong", () => {
        say(body, "owl", "kalmado", "Isipin: Ang lalaking <b>tumulong</b> ay nagtiyaga kahit mahirap — at ang init ng kanilang pagsasama ang <b>nagligtas din sa kanya</b>. Ang lalaking <b>nang-iwan</b> ay inuna ang sarili — at siya ang <b>hindi nakaligtas</b>.");
        body.appendChild(el("div", "compare-row", `
          <div class="cmp good"><span class="ico">🤝</span><b>Ang Tumulong</b><small>Binuhat ang kapwa</small><em>➜ Nakaligtas</em></div>
          <div class="cmp bad"><span class="ico">🚶💨</span><b>Ang Nang-iwan</b><small>Nagpatiuna nang mag-isa</small><em>➜ Napahamak</em></div>`));
        mcq(body, { q: "🪞 <b>Kung ikaw ang lalaking tumulong</b>, ano ang gagawin mo?", oneCol: true, opts: [
            "Bubuhatin ko rin ang sugatan dahil kapwa ko siya", "Hihingi ako ng tulong para sa kanya", "Hindi ko siya iiwan kahit mahirap",
          ], answer: null, reply: () => "Iyan ang tunay na <b>pagmamahal sa kapuwa</b>! 💗", onDone: () => complete() });
        scrollDown(body);
      });
    } },

  // ---------------------------------------------------------------- 6
  { icon: "📝", kicker: "Palalimin · Pagbubuod", title: "Paano Bumuod?",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Ngayon, matututo tayong <b>bumuod</b>. Makinig mabuti — ito ang pinakamahalagang bahagi ng aralin ngayon! 📝");
          b.appendChild(el("div", "def-card", "📝 Ang <b>BUOD</b> ay <b>lagom ng diwa</b> o<br><b>pinaikling bersiyon</b> ng tekstong nabasa o napakinggan."));
          why(b, "Kapag kaya nating bumuod, <b>napapatunayan nating naunawaan</b> natin ang kuwento. Ginagamit din natin ito sa pagkukuwento sa iba — maikli pero buo!");
          b.appendChild(el("div", "note", "🧺 Isipin ang buod na parang <b>basket</b>: <b>mahahalagang pangyayari</b> lamang ang ilalagay natin — hindi ang lahat ng maliliit na detalye."));
          done();
        },
        (b, done) => {
          say(b, "owl", "masaya", "May <b>tatlong tanong na gabay</b> sa pagbubuod. I-tap ang bawat kard at tandaan ito!");
          flipCards(b, [
            { big: "👤", t: "SINO?", back: "Sino ang mga <b>tauhan</b>?<br><i>Hal. ang tatlong lalaking nakaligtas</i>" },
            { big: "🎬", t: "ANO ANG NANGYARI?", back: "Ano ang <b>mahahalagang pangyayari</b>?<br><i>Hal. gumuho ang yelo; binuhat ng lalaki ang sugatan</i>" },
            { big: "💡", t: "ANO ANG ARAL?", back: "Ano ang <b>natutuhan</b> natin?<br><i>Hal. mahalin ang kapuwa</i>" },
          ], () => {
            b.appendChild(el("div", "guide-q", "👤 Sino? &nbsp;➜&nbsp; 🎬 Ano ang nangyari? &nbsp;➜&nbsp; 💡 Ano ang aral?"));
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Alin ang <b>dapat isama</b> sa buod? I-tap ang tamang kahon para sa bawat pangungusap.");
          b.appendChild(el("div", "note", "✅ <b>Isama</b> — mahahalagang pangyayari.<br>❌ <b>Huwag isama</b> — maliliit na detalye o walang kaugnayan sa kuwento."));
          sortBins(b, [
            { t: "Tinangkang akyatin ng grupo ang mataas na bundok.", bin: 0 },
            { t: "Gumuho ang yelo at tatlo ang nakaligtas.", bin: 0 },
            { t: "Binuhat ng lalaki ang sugatang kasama.", bin: 0 },
            { t: "Nakaligtas ang dalawang magkasama.", bin: 0 },
            { t: "Yumakap ang sugatan para hindi mahulog.", bin: 1 },
            { t: "Tinawag na baliw ang lalaki.", bin: 1 },
            { t: "Mahilig sa mangga ang aking kapatid.", bin: 1 },
          ], ["✅ Isama sa Buod", "❌ Huwag Isama"], () => {
            owlSay("natatawa", "Tama! 🎉 Ang buod ay may <b>mahahalagang pangyayari lamang</b>.");
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Buuin natin ang <b>buod ng buong parabula</b> gamit ang tatlong tanong. Piliin ang tamang sagot sa bawat isa!");
          const parts = [];
          const steps = [
            { q: "👤 <b>SINO?</b>", opts: ["Tatlong lalaking umakyat sa bundok", "Sina Langgam at Tipaklong", "Si Nanay at si Tatay"], a: 0 },
            { q: "🎬 <b>ANO ANG NANGYARI?</b>", opts: ["Iniwan ng isa ang napilayang kasama, pero binuhat ito ng ikalawa kaya silang dalawa ang nakaligtas sa lamig", "Yumakap ang sugatan at tinawag na baliw ang lalaki", "Kumain sila ng mangga sa tuktok ng bundok"], a: 0 },
            { q: "💡 <b>ANO ANG ARAL?</b>", opts: ["Ang pagmamahal sa kapuwa ay laging may mabuting kahihinatnan", "Mas mabuting mag-isa", "Huwag magtiwala sa kasama"], a: 0 },
          ];
          let k = 0;
          const area = el("div"); b.appendChild(area);
          const out = el("div", "buod-card", "<span class='bc-tag'>📝 ANG ATING BUOD</span><p></p>");
          const next = () => {
            area.innerHTML = "";
            const S = steps[k], opts = shuffle(S.opts);
            mcq(area, { counter: `Bahagi ${k + 1} / 3`, q: S.q, oneCol: true, opts, answer: opts.indexOf(S.opts[S.a]), quiet: true,
              onDone: () => {
                parts.push(S.opts[S.a]);
                k++;
                if (k < steps.length) continueBtn(area, "Susunod ▶", next);
                else {
                  area.innerHTML = "";
                  out.querySelector("p").innerHTML = `<b>${parts[0]}</b> ang nakaligtas sa pagguho ng yelo. ${parts[1]}. Aral: <b>${parts[2].toLowerCase()}</b>.`;
                  b.appendChild(out);
                  owlSay("natatawa", "🎉 Ayan ang ating <b>buod</b>! Pansinin — <b>maikli</b> pero naroon ang <b>tauhan, mahahalagang pangyayari, at aral</b>. Basahin natin ito nang sabay-sabay!");
                  done();
                }
              } });
          };
          next();
        },
        (b, done) => {
          say(b, "owl", "masaya", "<b>Pangkatang Gawain!</b> 👥 Hahatiin ang klase sa <b>apat na pangkat</b>. Bawat pangkat ay may <b>piling pangyayari</b>. Piliin ang <b>pinakamahusay na buod sa isang pangungusap</b>.");
          const G = [
            { badge: "👥 Pangkat 1 · Bahagi 1–2", ev: "Ang pag-akyat sa bundok at ang pagguho ng yelo",
              good: "Umakyat ang grupo sa mataas na bundok, pero gumuho ang yelo at tatlo lamang ang nakaligtas.",
              long: "Isang mataas na bundok ang tinangkang akyatin ng isang grupo ng kalalakihan at sa proseso ng pag-akyat ay may pagguho ng yelo at marami ang nasalanta at namatay at tatlo ang milagrong nakaligtas.",
              off: "Masarap kumain ng sorbetes kapag mainit ang panahon." },
            { badge: "👥 Pangkat 2 · Bahagi 3–4", ev: "Ang napilayang lalaki",
              good: "Napilayan ang isa kaya gusto siyang iwan ng kasama, pero ayaw siyang iwan ng ikalawa.",
              long: "Malubhang napilayan ang isa at sinabi ng isa na mamamatay na rin lang siya kaya iwan na at sinabi ng ikalawa na hindi at tinawag siyang baliw at sumagot siya na mas hindi niya makakaya.",
              off: "Naglaro kami ng patintero sa bakuran." },
            { badge: "👥 Pangkat 3 · Bahagi 5", ev: "Ang pagbuhat sa sugatan",
              good: "Nagpatiuna ang isa, habang buong tiyagang binuhat ng lalaki ang sugatan sa kanyang likuran.",
              long: "Nagpatiuna na nga ang lalaki at binuhat ng lalaki ang sugatan at isinakay sa likuran at yumakap ang sugatan para hindi mahulog at naglakbay sila kahit mahirap.",
              off: "Maganda ang kulay ng bahaghari." },
            { badge: "👥 Pangkat 4 · Bahagi 6–7", ev: "Ang wakas ng parabula",
              good: "Hindi nakayanan ng nang-iwan ang lamig, pero nakaligtas ang dalawang magkasama dahil sa init ng kanilang katawan.",
              long: "Makalipas ang dalawang araw ay nagulat sila at may bangkay at iyon ang lalaking nagpatiuna at nagtanong ang napilayan at sumagot ang kasama tungkol sa lamig at baga at init ng katawan.",
              off: "Bumili si Nanay ng isda sa palengke." },
          ];
          let g = 0;
          const area = el("div"); b.appendChild(area);
          const next = () => {
            area.innerHTML = "";
            const P = G[g];
            area.appendChild(el("span", "group-badge", P.badge));
            area.appendChild(el("div", "vocab-sentence", `🎬 Piling pangyayari: <b>${P.ev}</b>`));
            const opts = shuffle([P.good, P.long, P.off]);
            mcq(area, { q: "Alin ang <b>pinakamahusay na buod</b> sa isang pangungusap?", oneCol: true, opts, answer: opts.indexOf(P.good),
              explain: "Maikli, malinaw, at naroon ang <b>mahalagang pangyayari</b>.",
              hint: "Iwasan ang <b>napakahaba</b> (maraming maliliit na detalye) at ang <b>walang kaugnayan</b> sa kuwento.",
              onDone: () => { g++; if (g < G.length) continueBtn(area, "Susunod na Pangkat ▶", next); else fin(); } });
          };
          const fin = () => {
            panuto(area, "📋 PARA SA PANGKAT", [
              "Isulat sa <b>pangkatang papel</b> ang inyong <b>buod sa isang pangungusap</b> — gamit ang <b>sariling salita</b>.",
              "Gamitin ang gabay: <b>Sino? Ano ang nangyari?</b>",
              "Pumili ng <b>tagapag-ulat</b> na babasa nito nang may <b>tatas at damdamin</b>.",
            ]);
            doneButton(area, "✅ Naiulat na ng lahat ng pangkat", () => { owlSay("natatawa", "Magagaling ang lahat ng pangkat! 👏"); done(); });
          };
          next();
        },
        (b, done) => {
          say(b, "owl", "kalmado", "<b>Tandaan natin</b> ang lahat ng natutuhan ngayong araw:");
          b.appendChild(el("div", "remember-card", `
            <div>↔️ <b>Magkasalungat</b> — mga salitang magkabaligtad ang kahulugan (<i>isinama ↔ iniwan</i>).</div>
            <div>📝 <b>Buod</b> — pinaikling bersiyon; <b>mahahalagang pangyayari</b> lamang.</div>
            <div>🧭 Gabay sa pagbubuod: <b>Sino? Ano ang nangyari? Ano ang aral?</b></div>
            <div>💗 <b>Aral:</b> Ang pagmamahal sa kapuwa ay laging may mabuting kahihinatnan.</div>`));
          done();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 7
  { icon: "✋", kicker: "Gawain", title: "Kamay ng Pagmamahal",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Oras na ng <b>Gawain: “Kamay ng Pagmamahal.”</b> ✋ Tingnan muna ang <b>halimbawa</b> — i-tap ang mga ideya para mapuno ang <b>limang daliri</b>!");
          why(b, "Isinasabuhay natin ang aral ng parabula — <b>iniisip natin ang tunay na paraan</b> kung paano natin maipakikita ang pagmamahal sa kapuwa at sa Poong Maykapal.");
          loveHand(b, [
            "Tumulong kay Nanay", "Magpahiram ng lapis", "Magdasal araw-araw", "Magbahagi ng baon",
            "Alalayan si Lolo", "Magpasalamat sa Diyos", "Samahan ang malungkot", "Magsabi ng “salamat”",
          ], () => {
            owlSay("natatawa", "🎉 Puno na ang iyong <b>Kamay ng Pagmamahal</b>! Ngayon, gawin natin ito sa <b>papel</b>.");
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Gawin ito sa inyong <b>papel</b>. Maaaring humingi ng tulong sa <b>kapareha</b>. ✏️");
          panuto(b, "📋 PANUTO", [
            "<b>Iguhit ang iyong kamay</b> sa papel (ilagay ang kamay sa papel at bakatin ito).",
            "Sa <b>bawat daliri</b>, isulat ang <b>isang paraan</b> ng pagpapakita ng pagmamahal sa <b>kapuwa</b> o sa <b>Poong Maykapal</b>.",
            "Pumili ng <b>isang pangyayari</b> mula sa parabulang “Ang Pagmamahal sa Kapuwa.”",
            "<b>Ibuod ito sa isang pangungusap</b> sa ilalim ng iyong kamay.",
          ]);
          b.appendChild(el("div", "task-help", `
            <div><b>💬 Sentence starter:</b><br>“Sa parabula, si ______ ay ______.”<br>“Hindi iniwan ng lalaki ang kanyang sugatang kasama kaya ______.”</div>
            <div><b>🤝 Kung kailangan ng tulong:</b><br>Maaaring <b>sabihin nang pasalita</b> ang sagot o <b>magtanong sa kapareha</b>.</div>`));
          doneButton(b, "✅ Tapos na ang aking Kamay ng Pagmamahal", () => {
            setDone("gawain_done");
            owlSay("natatawa", "Napakaganda! 🎉 Handa ka na sa <b>maikling pagsusulit</b>.");
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 8
  { icon: "🧠", kicker: "Maikling Pagsusulit", title: "5-Item Formative Quiz",
    render(body, complete) {
      // EKSAKTONG pagsusulit mula sa DLL. Susi: 1-A, 2-B, 3-A, 4-A, 5-B
      const QUIZ = [
        { q: "Ano ang kasalungat ng salitang “iniwan”?", opts: ["isinama", "inalis", "itinago"], ans: 0 },
        { q: "Ano ang tawag sa pinaikling bersiyon ng tekstong nabasa o napakinggan?", opts: ["paglalarawan", "pagbubuod", "pamagat"], ans: 1 },
        { q: "Alin ang nagpapakita ng pagmamahal sa kapuwa?", opts: ["pagtulong sa nangangailangan", "pang-aasar sa kaibigan", "pag-iwas palagi"], ans: 0 },
        { q: "Ano ang dapat isama sa buod?", opts: ["mahahalagang pangyayari", "lahat ng maliliit na detalye", "walang kaugnayang salita"], ans: 0 },
        { q: "Kapag ang kaklase ay walang gamit, ano ang mabuting gawin?", opts: ["pagtawanan siya", "pahiramin kung kaya", "huwag pansinin"], ans: 1 },
      ];
      const letters = "ABC";
      const picks = new Array(QUIZ.length).fill(null);
      body.innerHTML = "";
      say(body, "owl", "kalmado", "<b>Panuto:</b> Basahin ang bawat bilang. Piliin ang <b>titik ng tamang sagot</b>. Sagutan ang <b>lahat</b>, saka pindutin ang <b>Ipasa</b>.");
      body.appendChild(el("div", "quiz-sheet-head", "Maikling Pagsusuri<br><span>Panuto: Basahin ang bawat bilang. Isulat ang titik ng tamang sagot.</span>"));
      const sheet = el("div", "quiz-sheet");
      const progress = el("div", "counter", `Nasagutan: 0 / ${QUIZ.length}`);
      const submit = el("button", "btn btn-check", "📤 Ipasa ang Sagot");
      submit.disabled = true;
      QUIZ.forEach((Q, i) => {
        const item = el("div", "quiz-item");
        item.appendChild(el("div", "quiz-q", `<span class="qn">${i + 1}.</span> ${Q.q}`));
        const opts = el("div", "opts one");
        Q.opts.forEach((t, k) => {
          const bt = el("button", "opt", `<span class="letter">${letters[k]}</span><span>${t}</span>`);
          bt.onclick = () => {
            if (sheet.dataset.locked) return;
            sfx("tap"); picks[i] = k;
            opts.querySelectorAll(".opt").forEach(o => o.classList.remove("selected"));
            bt.classList.add("selected"); item.classList.add("answered");
            const n = picks.filter(p => p !== null).length;
            progress.textContent = `Nasagutan: ${n} / ${QUIZ.length}`;
            submit.disabled = n < QUIZ.length;
          };
          opts.appendChild(bt);
        });
        item.appendChild(opts);
        item.appendChild(el("div", "feedback"));
        sheet.appendChild(item);
      });
      body.appendChild(sheet);
      body.appendChild(progress);
      const r = el("div", "btn-row");
      submit.onclick = () => showConfirm("Sigurado ka na ba sa iyong mga sagot? Hindi na ito mapapalitan pagkatapos ipasa.", grade);
      r.appendChild(submit); body.appendChild(r);

      function grade() {
        sheet.dataset.locked = "1"; submit.remove(); progress.remove();
        let score = 0;
        [...sheet.children].forEach((item, i) => {
          const Q = QUIZ[i], os = item.querySelectorAll(".opt"), fb = item.querySelector(".feedback");
          os.forEach(o => { o.disabled = true; o.classList.remove("selected"); });
          if (picks[i] === Q.ans) { score++; os[Q.ans].classList.add("right"); fb.className = "feedback good"; fb.textContent = "✅ Tama!"; }
          else { os[picks[i]].classList.add("wrong"); os[Q.ans].classList.add("right"); fb.className = "feedback bad"; fb.innerHTML = `❌ Ang tamang sagot ay <b>${letters[Q.ans]}. ${Q.opts[Q.ans]}</b>`; }
        });
        let stars = 1;
        if (score === QUIZ.length) stars = 3; else if (score >= 3) stars = 2;
        const prev = parseInt(localStorage.getItem(K("stars")) || "0", 10);
        localStorage.setItem(K("stars"), String(Math.max(prev, stars)));
        localStorage.setItem(K("score"), String(score));
        setDone("test_done");
        if (window.WG) WG.lessonFinish(`w${WEEK_NUM}_d${DAY_NUM}`, stars);
        body.insertBefore(el("div", "result", `<div class="score">${score} / ${QUIZ.length} ang tama!</div>
          <div class="stars">${"⭐".repeat(stars)}${"☆".repeat(3 - stars)}</div>
          <div class="sub-text">Susi sa Pagwawasto: 1-A, 2-B, 3-A, 4-A, 5-B</div>`), sheet);
        say(body, "owl", score >= 3 ? "natatawa" : "kalmado",
          score >= 3 ? `🎉 Napakahusay! <b>${score}/5</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Tandaan: <b>isinama ↔ iniwan</b>, at ang <b>buod</b> ay may mahahalagang pangyayari lamang. May huling gawain pa — ang <b>Takdang-Aralin</b>.`);
        if (score >= 3) launchConfetti();
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 9
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Larawan ng Pagmamahal",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. Gawin ito sa iyong <b>kuwaderno sa Filipino 3</b>. 🏠");
      why(body, "Hinahanap natin ang pagmamahal sa <b>tunay na buhay</b> — para makita nating ang aral ng parabula ay <b>ginagawa rin ng mga tao sa paligid natin</b>.");
      body.appendChild(el("div", "task-head", "🏠 LARAWAN NG PAGMAMAHAL"));
      panuto(body, "📋 PANUTO", [
        "<b>Pumili ng larawan</b> (mula sa lumang magasin, diyaryo, o iguhit mo) na nagpapakita ng <b>pagmamahal sa kapuwa</b> o sa <b>Poong Maykapal</b>.",
        "<b>Idikit</b> ito sa iyong <b>kuwaderno sa Filipino 3</b>.",
        "Ipaliwanag sa <b>2–3 pangungusap</b> kung <b>paano ipinakikita</b> ng larawan ang pagmamahal.",
      ]);
      body.appendChild(el("div", "task-help", `<div><b>📝 Halimbawa:</b><br>“Ang larawan ay nagpapakita ng batang tumutulong sa matanda. Ipinakikita nito ang pagmamahal sa kapuwa dahil inaalalayan niya ito. Gusto ko rin siyang tularan.”</div>`));
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      body.appendChild(el("label", "hw-label", "✏️ (Opsiyonal) I-type dito ang iyong 2–3 pangungusap:"));
      const ta = el("textarea", "write"); ta.rows = 3; ta.placeholder = "Ang larawan ay nagpapakita ng …"; ta.value = saved.text || "";
      body.appendChild(ta);
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 🖼️ Nakapagdikit na ako ng larawan sa aking kuwaderno`);
      body.appendChild(chk);
      const cb = chk.querySelector("input"); cb.checked = !!saved.pasted;
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        if (!ta.value.trim() && !cb.checked) { showToast("I-type ang iyong paliwanag, o lagyan ng tsek kung nasa kuwaderno na."); return; }
        localStorage.setItem(K("hw"), JSON.stringify({ text: ta.value.trim(), pasted: cb.checked }));
        setDone("assignment_done");
        sfx("correct");
        ta.disabled = true; cb.disabled = true; btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave! Sa susunod, gamitin mo ulit ang gabay na <b>“Sino? Ano ang nangyari? Ano ang aral?”</b> sa pagbubuod. Pindutin ang <b>Tapusin</b>.");
        launchConfetti();
        complete();
      };
      row.appendChild(btn); body.appendChild(row);
    } },
];


// Flip cards — kailangang mabuksan lahat bago magpatuloy.
function flipCards(parent, cards, onDone) {
  const row = el("div", "flip-row");
  let opened = 0;
  cards.forEach(c => {
    const f = el("div", "flip", `<div class="flip-in">
      <div class="flip-face flip-front"><span class="big">${c.big}</span>${c.t}</div>
      <div class="flip-face flip-back">${c.back}</div></div>`);
    f.onclick = () => {
      if (f.classList.contains("flipped")) return;
      f.classList.add("flipped");
      opened++;
      if (opened === cards.length) onDone();
    };
    row.appendChild(f);
  });
  parent.appendChild(row);
}

// =====================================================================
// DAAN (trail) + NABIGASYON
// =====================================================================
function renderTrail() {
  const tr = $("#trail");
  tr.innerHTML = "";
  STATIONS.forEach((s, i) => {
    if (i > 0) tr.appendChild(el("div", "trail-link" + (doneSet.has(i - 1) ? " done" : "")));
    const p = el("div", "trail-pip", s.icon);
    p.title = s.kicker;
    if (doneSet.has(i)) p.classList.add("done");
    if (i <= furthest) p.classList.add("visited");
    if (i === current) p.classList.add("active");
    
    p.onclick = () => {
      if (i === current) return;
      // Maaaring lumipat sa kahit anong himpilan sa pamamagitan ng icon sa itaas
      sfx("tap");
      go(i);
    };
    tr.appendChild(p);
  });
  const act = tr.querySelector(".active");
  if (act) act.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
}

// =====================================================================
// 5 HIMPILAN — pinagsama-sama ang mga dating himpilan para sa flowchart:
//   1 Panimula → 2 Pagbasa/Aralin → 3 Aralin/Pagsasanay → 4 Gawain → 5 Pagtataya
// Bawat himpilan ay may "bahagi" na sunod-sunod na lumalabas (Ituloy ▶).
// =====================================================================
const STATION_GROUPS = [
  {
    "icon": "🌅",
    "kicker": "Himpilan 1 · Panimula",
    "title": "Balik-aral at Layunin",
    "parts": [
      0,
      1
    ]
  },
  {
    "icon": "📖",
    "kicker": "Himpilan 2 · Pagbasa",
    "title": "Ang Pagmamahal sa Kapuwa",
    "parts": [
      2,
      3,
      4,
      5
    ]
  },
  {
    "icon": "💡",
    "kicker": "Himpilan 3 · Aralin",
    "title": "Paano Bumuod?",
    "parts": [
      6
    ]
  },
  {
    "icon": "✏️",
    "kicker": "Himpilan 4 · Gawain",
    "title": "Kamay ng Pagmamahal",
    "parts": [
      7
    ]
  },
  {
    "icon": "🧠",
    "kicker": "Himpilan 5 · Pagtataya",
    "title": "Pagsusulit at Takdang-Aralin",
    "parts": [
      8,
      9
    ]
  }
];
const SUB_STATIONS = STATIONS.splice(0, STATIONS.length);
STATION_GROUPS.forEach(G => STATIONS.push({
  icon: G.icon, kicker: G.kicker, title: G.title,
  render(body, complete) { runGroup(body, G, complete); },
}));
function runGroup(body, G, complete) {
  let k = 0;
  const run = () => {
    if (body._cleanup) { body._cleanup(); body._cleanup = null; }
    const S = SUB_STATIONS[G.parts[k]];
    body.innerHTML = "";
    body.scrollTop = 0;
    $("#stageKicker").textContent = G.parts.length > 1
      ? `${G.kicker} · Bahagi ${k + 1} / ${G.parts.length}` : G.kicker;
    $("#stageTitle").textContent = `${S.icon} ${S.title}`;
    let fired = false;
    S.render(body, () => {
      if (fired) return;
      fired = true;
      if (k === G.parts.length - 1) { complete(); return; }
      const N = SUB_STATIONS[G.parts[k + 1]];
      continueBtn(body, `Ituloy: ${N.icon} ${N.title} ▶`, () => { k++; run(); });
      scrollDown(body);
    });
  };
  run();
}

function go(i) {
  const body = $("#stageBody");
  if (body._cleanup) { body._cleanup(); body._cleanup = null; }
  current = i;
  furthest = Math.max(furthest, i);
  localStorage.setItem(K("step5"), String(furthest));
  const S = STATIONS[i];
  $("#stageKicker").textContent = S.kicker;
  $("#stageTitle").textContent = S.title;
  const card = $("#stageCard");
  card.classList.remove("enter"); void card.offsetWidth; card.classList.add("enter");
  setNext(doneSet.has(i));
  renderTrail();
  body.innerHTML = "";
  body.scrollTop = 0;
  S.render(body, () => completeStation(i));
}

function completeStation(i) {
  if (!doneSet.has(i)) {
    doneSet.add(i);
    localStorage.setItem(K("stations5"), JSON.stringify([...doneSet]));
  }
  if (i === current) setNext(true);
  renderTrail();
}

function setNext(on) {
  const b = $("#nextBtn");
  const last = current === STATIONS.length - 1;
  b.textContent = last ? "Tapusin 🏠" : "Susunod ▶";
  b.disabled = !on;
  b.classList.toggle("pulse", on);
}

$("#nextBtn").onclick = () => {
  sfx("tap");
  if (current === STATIONS.length - 1) {
    showPopup("🎉 Tapos na ang Araw 1!\nNatutuhan mo ang mga salitang magkasalungat at kung paano bumuod ng parabula. Tandaan: Sino? Ano ang nangyari? Ano ang aral? Huwag kalimutan ang iyong takdang-aralin!", "Bumalik sa Linggo 5 🏠", goBack);
    return;
  }
  go(current + 1);
};

// DEV: laktawan ang kasalukuyang himpilan.
function skipStation() {
  completeStation(current);
  if (current < STATIONS.length - 1) go(current + 1);
  else showToast("Ito na ang huling himpilan.");
}

// =====================================================================
// SIMULA
// =====================================================================
window.addEventListener("load", () => {
  try { JSON.parse(localStorage.getItem(K("stations5")) || "[]").forEach(n => doneSet.add(n)); } catch (e) { /* bago */ }
  const savedStep = parseInt(localStorage.getItem(K("step5")) || "0", 10);
  furthest = Math.min(isNaN(savedStep) ? 0 : savedStep, STATIONS.length - 1);
  const testDone = localStorage.getItem(K("test_done")) === "1";
  // Ituloy kung saan huminto (kung hindi pa tapos ang buong aralin).
  const startAt = (!testDone && furthest > 0) ? furthest : 0;
  if (startAt > 0 && window.WG && WG.confirm) {
    // Tanungin kung itutuloy o magsisimula muli
    $("#stageKicker").textContent = "Maligayang pagbabalik!";
    $("#stageTitle").textContent = "▶ Ituloy ang Aralin?";
    WG.confirm({
      title: "▶ Ituloy ang Aralin?",
      message: `Huminto ka sa <b>${STATIONS[startAt].icon} ${STATIONS[startAt].title}</b>.<span class='wg-sub'>Ituloy mula roon, o magsimula muli sa umpisa?</span>`,
      yes: "▶ Ituloy", no: "🔄 Magsimula Muli", lock: true,
      onYes: () => { go(startAt); showToast(`▶ Itinuloy mula sa "${STATIONS[startAt].title}"`); },
      onNo: () => { go(0); showToast("🔄 Nagsimula muli sa umpisa"); },
    });
  } else {
    go(startAt);
  }
  spawnAmbientSparkles();
  document.body.classList.add("ready");
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w5_d1" });
});
