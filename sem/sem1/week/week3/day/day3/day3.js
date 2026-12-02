// =====================================================================
// LINGGO 3 · ARAW 3 — "Ang Kaarawan ni Nena"
// Unang Markahan, Linggo 3 — Ikatlong Sesyon (Session 3)
// Paksa: Pag-uugnay ng sariling karanasan sa karanasan ng tauhan
//        (laro ng lahi, pakikipagkaibigan, pagdiriwang, kulturang Pilipino)
//
// SARILING FORMAT: "Daan ng mga Himpilan" — isang himpilan bawat hakbang.
// Si Guro Kuwago ay nasa LABAS ng card (guide dock): isang linya lang
// ang ipinapakita at pinapalitan ito sa bawat bagong sinasabi niya.
//   0  Isagawa (A): Charade — bunot sa kahon, hulaan ang isinasakilos
//   1  Isagawa (B): Larawan ng laro ng lahi + mga tanong + kahalagahan
//   2  Hakbang 1: Ilahad ang layunin sa laro + ipaskil ang HFW
//   3  Hakbang 2: Mga tanong tungkol sa laro ng lahi
//   4  Hakbang 3: Basahin muli ang HFW, kasingkahulugan, payak na pangungusap
//   5  Hakbang 4: Panoorin + basahin ang "Ang Kaarawan ni Nena" (pangkatan)
//   6  Hakbang 5: Talakayan
//   7  Hakbang 6: Think-Pair-Share (karanasang kapareho/naiiba kay Lino)
//   8  Gawain (pares) — panuto lamang; ang magkapareha ang gagawa
//   9  Maikling Pagsusulit — LAHAT ng tanong sabay-sabay, isang pasahan
//      (susi: 1-B 2-A 3-C 4-A 5-B)
//  10  Takdang-Aralin — "Laro Noon at Ngayon"
//
// Kuwento: "Ang Kaarawan ni Nena" ni Virgie T. Taccad (Kuwentong Pambata)
// — isinalaysay ni Lino. May kasamang video (Cloudinary) sa Hakbang 4.
// =====================================================================

const WEEK_NUM = 3;
const DAY_NUM  = 3;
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
function goBack() { window.location.href = "../../week3.html"; }

// ---------------- mga tauhan (guide) ----------------
const FACES = {
  owl:  { name: "Guro Kuwago", img: (e) => `${ASSETS}expressions/owl-${e || "masaya"}.png`, emoji: "🦉" },
  rosa: { name: "Rosa (kaklase)", img: (e) => `${ASSETS}expressions/rabbit-${e || "natutuwa"}.png`, emoji: "🐰" },
  pido: { name: "Pido (kaklase)", img: (e) => `${ASSETS}expressions/fox-${e || "masaya"}.png`, emoji: "🦊" },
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
// Si Guro Kuwago → nasa guide dock (labas ng card), pinapalitan ang linya.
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
const HFW = [
  { w: "Patintero",     e: "🏃", m: "Larong may mga guhit at nagbabantay" },
  { w: "Luksong lubid", e: "🪢", m: "Pagtalon sa umiikot na lubid" },
  { w: "Taguan",        e: "🙈", m: "Nagtatago ang iba, may naghahanap" },
  { w: "Kaarawan",      e: "🎂", m: "Araw ng kapanganakan" },
  { w: "Masaya",        e: "😄", m: "Maligaya, natutuwa" },
];

// "Ang Kaarawan ni Nena" — Isinulat ni: Virgie T. Taccad
const STORY_TITLE = "Ang Kaarawan ni Nena";
const STORY_AUTHOR = "Isinulat ni: Virgie T. Taccad";
const STORY_VIDEO = "https://res.cloudinary.com/kldteiba/video/upload/v1789733428/nenebirthday.mp4";
const STORY_PARTS = [
  { art: "🎉🏠🍦",
    text: "Inimbitahan ako ni Nena sa kaniyang kaarawan. Araw ng Linggo noon kaya ako ay nangakong pupunta sa kanilang tahanan. Malugod akong tinanggap ng kaniyang mga magulang dahil si Nena ay nakaupo na sa unahan. Maraming tao ang naroon lalo na ang mga batang naglalaro habang kumakain ng sorbetes." },
  { art: "🧒🏃‍♂️🏃‍♀️",
    text: "“Lino! Halika maglaro tayo ng habulan.”, malakas na sigaw ni Abet na aking kaibigan. Niyaya namin si Nena at ang iba pang batang maglaro kung kaya't masaya kaming nagtakbuhan." },
  { art: "📣👨🪑",
    text: "Maya-maya pa ay may nagsilbato, hudyat upang umupo ang lahat at makinig sa sasabihin ng punong-abala (<i>emcee</i>). Siya ang tatay ni Nena na kapitan ng aming barangay. “Mga bata, nais kong maging masaya kayo sa kaarawan ng aking anak na si Nena kung kaya't maglalaro tayo ng laro ng lahi”, wika ni Kapitan." },
  { art: "🍜🥖🧃🎁",
    text: "Pagkatapos ng laro, kumain kami ng pansit, <i>lumpia</i> at tinapay. Uminom din kami ng malamig na <i>juice</i>. Bago mag-uwian, binigyan kami ng supot na may lamang laruan. Umuwi ako nang masaya at ikinuwento ko kina nanay at tatay ang mga larong ginawa namin sa kaarawan ni Nena tulad ng patintero, luksong lubid at taguan." },
];
const LINO_SUMMARY = "Pumunta si Lino sa kaarawan ni Nena. Naglaro sila ni Abet ng habulan, at pinalaro sila ni Kapitan ng patintero, luksong lubid, at taguan. Kumain sila ng pansit, lumpia, at tinapay, at binigyan sila ng supot na may laruan.";

function highlightHFW(text) {
  return text.replace(/\b(patintero|luksong lubid|taguan|kaarawan|masaya)/gi, '<span class="hfw">$1</span>');
}

const PLACES = [
  { id: "simbahan", ico: "⛪", name: "Simbahan", exp: [
    "Nagsisimba kami ng pamilya ko tuwing Linggo.",
    "Nakadalo ako sa binyag o kasal sa simbahan.",
    "Naglaro kami ng habulan sa patio pagkatapos magsimba." ] },
  { id: "palengke", ico: "🛒", name: "Palengke", exp: [
    "Sumasama ako kay Nanay sa pamimili ng gulay at isda.",
    "Bumili kami ng kakanin para sa isang handaan.",
    "Tumutulong akong magbitbit ng mga pinamili." ] },
  { id: "paaralan", ico: "🏫", name: "Paaralan", exp: [
    "Naglalaro kami ng patintero tuwing recess.",
    "Nakikinig ako sa guro at nag-aaral nang mabuti.",
    "Nagdiwang kami ng kaarawan ng kaklase sa silid." ] },
  { id: "palaruan", ico: "🛝", name: "Palaruan", exp: [
    "Naglaro kami ng luksong lubid kasama ang mga kaibigan.",
    "Nagduyan at nagpadulas ako.",
    "Naglaro kami ng taguan sa likod ng mga puno." ] },
];

// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 6, icon: "🧑‍🏫", title: "Paano Iugnay ang Karanasan sa Kuwento?",
  intro: "Pag-aralan natin nang <b>mabuti</b> kung paano <b>iugnay</b> ang sarili nating karanasan sa kuwento — hakbang-hakbang! 🔗",
  steps: [
    { h: "Ano ang Pag-uugnay ng Karanasan?",
      html: "Ang <b>pag-uugnay</b> ay ang <b>paghahambing</b> ng sarili nating karanasan sa karanasan ng <b>tauhan</b> sa kuwento. Tinatanong natin: <b>“Naranasan ko rin ba ito?”</b> Tumutulong ito para <b>mas maunawaan</b> at <b>maramdaman</b> natin ang kuwento." },
    { h: "Kapareho o Naiiba?",
      cols: [
        { t: "👍 Kapareho", items: ["Pareho ang <b>ginawa</b> o <b>naranasan</b>", "Hal. Naglaro din ako ng taguan, tulad ni Lino."] },
        { t: "✋ Naiiba", items: ["Iba ang <b>ginawa</b>, <b>lugar</b>, o <b>okasyon</b>", "Hal. Sa Pasko ako naglaro, hindi sa kaarawan."] },
      ] },
    { h: "Mga Hakbang",
      list: [
        "Alalahanin ang <b>ginawa ng tauhan</b> (Hal. naglaro si Lino ng patintero).",
        "Isipin ang <b>sarili mong karanasan</b>.",
        "Ihambing: <b>pareho ba</b> o <b>magkaiba</b>?",
        "Ipaliwanag gamit ang <b>“dahil”</b>: “Kapareho ko si Lino <b>dahil</b> naglaro rin ako ng patintero.”",
      ] },
    { h: "Mga Halimbawa",
      ex: [
        { s: "Si Lino: kumain ng pansit sa kaarawan. Ako: <mark>kumain din ng pansit</mark> sa kaarawan ni Lola.", n: "👍 <b>Kapareho</b> — pareho kaming kumain ng pansit sa kaarawan." },
        { s: "Si Lino: naglaro ng luksong lubid. Ako: <mark>naglaro ng piko</mark>.", n: "✋ <b>Naiiba</b> — magkaiba ang laro namin." },
      ] },
    { h: "Subukan Natin", q: "Naglaro si Lino ng <b>taguan</b>. Naglaro ka rin ng taguan kasama ang pinsan mo. Ang karanasan ninyo ay…",
      opts: ["may pagkakapareho", "walang kaugnayan", "mali"], a: 0,
      ex: "Pareho kayong naglaro ng <b>taguan</b> — <b>may pagkakapareho</b>.", hint: "Pareho ba ang larong nilaro ninyo?" },
    { h: "Mabuting Tagapakinig",
      list: ["<b>Tumingin</b> sa nagsasalita.", "<b>Makinig</b> nang tahimik; huwag manggulo.", "Hintayin ang iyong <b>turno</b> bago magsalita."] },
  ],
  tandaan: "Sa <b>pag-uugnay</b>, ihambing ang <b>sarili mong karanasan</b> sa karanasan ng <b>tauhan</b>: <b>kapareho</b> ba o <b>naiiba</b>? Ipaliwanag gamit ang <b>“dahil…”</b>.",
};
const BALIK_ARAL = {
  cards: [
    { icon: "🎂", t: "Ang Kaarawan ni Nena", d: "Pumunta si <b>Lino</b> sa kaarawan ni Nena. Naglaro sila ng <b>patintero, luksong lubid,</b> at <b>taguan</b>, at kumain ng pansit, lumpia, at tinapay." },
    { icon: "🇵🇭", t: "Laro ng Lahi", d: "Tinatawag ding <b>Larong Pinoy</b>. Bahagi ng <b>kulturang Pilipino</b>; nagpapalakas ng katawan at nagtuturo ng pakikipagkapuwa." },
    { icon: "🔗", t: "Pag-uugnay ng Karanasan", d: "Paghahambing ng <b>sariling karanasan</b> sa karanasan ng tauhan — <b>kapareho</b> o <b>naiiba</b>?" },
    { icon: "👂", t: "Mabuting Pakikinig", d: "Tumingin at <b>makinig</b> habang may nagbabahagi; huwag manggulo." },
  ],
  qs: [
    { q: "Sino ang nagdiwang ng kaarawan sa kuwento?", opts: ["Si Nena", "Si Lino", "Si Abet"], a: 0,
      ex: "Kaarawan ni <b>Nena</b> — inimbitahan niya si Lino." },
    { q: "Sino ang punong-abala (emcee) sa kaarawan?", oneCol: true, opts: ["Ang tatay ni Nena na kapitan", "Ang nanay ni Lino", "Si Abet na kaibigan ni Lino"], a: 0,
      ex: "Ang <b>tatay ni Nena</b>, na kapitan ng barangay." },
    { q: "Naglaro si Lino ng patintero. Ikaw naman ay naglaro ng tumbang preso. Ang karanasan ninyo ay…", opts: ["naiiba", "kapareho"], a: 0,
      ex: "Magkaiba ang laro — <b>naiiba</b>." },
    { q: "Alin ang <b>laro ng lahi</b>?", opts: ["Luksong lubid", "Online game", "Panonood ng TV"], a: 0,
      ex: "Ang <b>luksong lubid</b> ay larong Pinoy." },
  ],
};

// =====================================================================
// MGA HIMPILAN
// =====================================================================
const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🎭", kicker: "Isagawa · Pang-araw-araw na Gawain", title: "Charade: Bunot at Hula!", game: true,
    render(body, complete) {
      const ROUNDS = [
        { ans: "tumakbo", actor: "🏃", anim: "anim-run" },
        { ans: "tumalon", actor: "🧒", anim: "anim-jump" },
        { ans: "nagtago", actor: "🧒", anim: "anim-hide", prop: { e: "🌳", left: "58%" } },
        { ans: "sumayaw", actor: "💃", anim: "anim-dance" },
        { ans: "kumain",  actor: "😋", anim: "anim-eat", prop: { e: "🍚", left: "62%" } },
      ];
      const POOL = ["tumakbo", "tumalon", "nagtago", "sumayaw", "kumain", "natulog", "lumangoy", "umiyak"];
      const rounds = shuffle(ROUNDS);
      let r = 0;
      body.innerHTML = "";
      say(body, "owl", "masaya", "Magandang araw! Maglalaro muna tayo ng <b>Charade</b>. 🎭 Bubunot ang kaklase mo ng salita sa kahon at <b>isasakilos</b> niya ito. Ikaw ang huhula!");
      const area = el("div");
      body.appendChild(area);
      const round = () => {
        area.innerHTML = "";
        area.appendChild(el("div", "counter", `Bunot ${r + 1} / ${rounds.length}`));
        const box = el("div", "charade-box", "📦");
        area.appendChild(box);
        area.appendChild(el("div", "sub-text", "I-tap ang kahon para bumunot!"));
        box.onclick = () => {
          sfx("tap");
          box.classList.add("opened");
          box.onclick = null;
          setTimeout(() => {
            area.innerHTML = "";
            const R = rounds[r];
            area.appendChild(el("div", "counter", `Bunot ${r + 1} / ${rounds.length}`));
            const stage = el("div", "actor-stage");
            if (R.prop) { const p = el("div", "prop", R.prop.e); p.style.left = R.prop.left; stage.appendChild(p); }
            stage.appendChild(el("div", "actor " + R.anim, R.actor));
            area.appendChild(stage);
            const others = shuffle(POOL.filter(w => w !== R.ans)).slice(0, 3);
            const opts = shuffle([R.ans, ...others]);
            mcq(area, {
              q: "Ano ang isinasakilos niya?",
              opts, answer: opts.indexOf(R.ans),
              explain: `<b>${R.ans.toUpperCase()}</b> ang salita!`,
              onDone: () => {
                r++;
                if (r < rounds.length) continueBtn(area, "Bumunot Muli 📦", round);
                else {
                  say(area, "owl", "natatawa", "Ang galing mong manghula! 🎉 Nahulaan mo lahat ng isinakilos.");
                  complete();
                }
              },
            });
          }, 480);
        };
      };
      round();
    } },

  // ---------------------------------------------------------------- 1
  { icon: "🖼️", kicker: "Isagawa · Mga Laro ng Lahi", title: "Kilalanin ang mga Laro",
    render(body, complete) {
      runPhases(body, [
        // Tukuyin ang mga larong nasa larawan
        (b, done) => {
          say(b, "owl", "masaya", "Tingnan ang mga larawan ng <b>laro ng lahi</b>. Anong laro ang nasa bawat larawan?");
          const PICS = shuffle([
            { name: "Patintero",     scene: "🧍‍♂️➖🏃‍♀️➖🧍",  clue: "Tumatawid sa mga guhit habang may nagbabantay." },
            { name: "Luksong lubid", scene: "🧒🪢🧒",            clue: "Tumatalon habang umiikot ang lubid." },
            { name: "Taguan",        scene: "🙈🔢 🌳👀",         clue: "May nagbibilang habang nagtatago ang iba." },
            { name: "Tumbang preso", scene: "🩴 ➡️ 🥫",          clue: "Pinatutumba ang lata gamit ang tsinelas." },
            { name: "Piko",          scene: "🦶⬜⬜⬜",          clue: "Tumatalon sa mga kahong iginuhit sa lupa." },
          ]);
          const NAMES = ["Patintero", "Luksong lubid", "Taguan", "Tumbang preso", "Piko", "Sipa"];
          let i = 0;
          const area = el("div"); b.appendChild(area);
          const nextPic = () => {
            area.innerHTML = "";
            const P = PICS[i];
            area.appendChild(el("div", "counter", `Larawan ${i + 1} / ${PICS.length}`));
            area.appendChild(el("div", "frame", `<div class="scene">${P.scene}</div><div class="clue">${P.clue}</div>`));
            const opts = shuffle([P.name, ...shuffle(NAMES.filter(n => n !== P.name)).slice(0, 3)]);
            mcq(area, { q: "Anong laro ito?", opts, answer: opts.indexOf(P.name),
              onDone: () => { i++; if (i < PICS.length) continueBtn(area, "Susunod na Larawan ▶", nextPic); else done(); } });
          };
          nextPic();
        },
        // Iba pang larong alam nila
        (b, done) => {
          say(b, "owl", "nag-iisip", "May alam ka pa bang <b>ibang laro ng lahi</b>? I-tap ang mga larong kilala mo!");
          multiPick(b, {
            q: "Ano pa ang mga larong alam mo?", personal: true,
            opts: ["Sipa", "Luksong tinik", "Agawan base", "Sungka", "Trumpo", "Holen", "Tumbang preso", "Piko"].map(t => ({ t, ok: true })),
            reply: (arr) => `Wow! ${arr.length} laro ng lahi ang kilala mo! 🎉`,
            onDone: () => done(),
          });
        },
        // Anong laro ang kinahihiligan ninyo?
        (b, done) => {
          say(b, "owl", "masaya", "Ngayon, sabihin mo sa akin…");
          mcq(b, { q: "Anong laro ang kinahihiligan mo?", oneCol: false,
            opts: ["🏃 Patintero", "🪢 Luksong lubid", "🙈 Taguan", "🥫 Tumbang preso"], answer: null,
            reply: (i, t) => `Ang saya ng ${t.replace(/^\S+\s/, "")}! Magandang laro iyan. 😊`,
            onDone: () => done() });
        },
        // Pagkakaiba ng laro ng lahi at online games
        (b, done) => {
          say(b, "owl", "nag-iisip", "Ano ang <b>pagkakaiba ng laro ng lahi at online games</b>? Ilagay ang bawat pahayag sa tamang kahon.");
          sortBins(b, [
            { t: "Tumatakbo at gumagalaw ang buong katawan.", bin: 0 },
            { t: "Nakaupo lang sa harap ng screen.", bin: 1 },
            { t: "Kasama ang mga kaibigan nang harapan.", bin: 0 },
            { t: "Kailangan ng cellphone o computer.", bin: 1 },
            { t: "Lubid, lata, o tsinelas lang ang kailangan.", bin: 0 },
            { t: "Kailangan ng internet o load.", bin: 1 },
          ], ["🏃 Laro ng Lahi", "📱 Online Games"], () => done());
        },
        // Kahalagahan
        (b, done) => {
          say(b, "owl", "kalmado", "Bakit mahalaga ang <b>pisikal na paglalaro</b> at ang <b>larong Pilipino</b>? I-tap ang bawat kard!");
          const reasons = [
            { big: "💪", t: "Malakas na Katawan", back: "Gumagalaw tayo — tumatakbo, tumatalon — kaya lumalakas at lumulusog ang katawan." },
            { big: "🤝", t: "Kaibigan", back: "Harapan tayong naglalaro kaya natututo tayong makisama at maghintay ng turno." },
            { big: "🇵🇭", t: "Pagka-Pilipino", back: "Nilalaro na ito ng ating mga lolo at lola — bahagi ito ng ating kultura!" },
          ];
          flipCards(b, reasons, () => done());
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "🎯", kicker: "Hakbang 1 · Layunin", title: "Laro ang Ating Layunin!",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Narito ang ating hamon: <b>sasagutan mo ang mga gawain upang makapaglaro ng laro ng lahi</b> sa dulo ng aralin! 🏁 Handa ka na ba?");
          const ul = el("ul", "obj-list");
          [
            "🗣️ Magagamit ang mga salitang may kaugnayan sa laro ng lahi at kulturang Pilipino.",
            "🔗 Maiuugnay ang sariling karanasan sa kuwentong binasa.",
            "✏️ Magagamit ang mga salitang <i>high frequency</i> sa pagbuo ng maikling pangungusap.",
            "💬 Makabubuo ng payak na pangungusap na nagpapahayag ng reaksiyon sa kuwento.",
            "📖 Mababasa nang may tatas ang mga pangungusap.",
          ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.12}s`; ul.appendChild(li); });
          b.appendChild(ul);
          done();
        },
        (b, done) => {
          say(b, "owl", "masaya", "Ipapaskil ko sa pisara ang mga <b>salitang madalas gamitin</b> sa kuwento. I-tap ang bawat isa at basahin nang malakas!");
          const board = el("div", "board");
          let read = 0;
          HFW.forEach((h, i) => {
            const s = el("div", "strip", `${h.e} ${h.w}`);
            s.style.animationDelay = `${i * 0.15}s`;
            s.onclick = () => {
              if (s.classList.contains("read")) return;
              sfx("correct");
              s.classList.add("read");
              s.innerHTML = `${h.e} ${h.w}<span class="meaning">${h.m}</span>`;
              read++;
              if (read === HFW.length) { showToast("Nabasa mo lahat! 🎉"); done(); }
            };
            board.appendChild(s);
          });
          b.appendChild(board);
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Tandaan: ang <b>laro ng lahi ay bahagi ng pagiging Pilipino</b>. Tumutulong din ito sa tatlong bagay. I-tap ang bawat kard!");
          flipCards(b, [
            { big: "🤝", t: "Pakikipagkapuwa", back: "Natututo tayong makisama, maghintay ng turno, at tumulong sa kakampi." },
            { big: "🧠", t: "Pag-iisip", back: "Iniisip natin kung paano lulusot sa bantay o saan magtatago." },
            { big: "✅", t: "Pagdedesisyon", back: "Pinipili natin kung kailan tatakbo, tatalon, o lalabas sa taguan." },
          ], () => done());
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 3
  { icon: "❓", kicker: "Hakbang 2 · Mga Tanong", title: "Pag-usapan ang Laro ng Lahi",
    render(body, complete) {
      const Q = [
        { q: "Ano ang iba pang tawag sa laro ng lahi?", opts: ["Larong Pinoy", "Online game", "Video game", "Cellphone game"], answer: 0,
          explain: "Tinatawag din itong <b>Larong Pinoy</b> o tradisyonal na laro." },
        { q: "Ano ang sinisimbolo ng laro ng lahi?", opts: ["Teknolohiya", "Kulturang Pilipino", "Pera", "Katamaran"], answer: 1,
          explain: "Sinisimbolo nito ang ating <b>kulturang Pilipino</b>." },
        { q: "Nakapaglaro ka na ba ng laro ng lahi?", opts: ["Oo, marami na!", "Oo, isa o dalawa pa lang", "Hindi pa", "Gusto kong subukan"], answer: null,
          reply: (i) => i >= 2 ? "Ayos lang! Subukan mo itong laruin kasama ang iyong mga kaibigan! 🏃" : "Ang saya! Siguradong marami kang masasayang alaala. 😊" },
        { q: "Sino ang naging kalaro mo?", opts: ["👧 Kapatid", "🧒 Pinsan", "🧑‍🤝‍🧑 Kaibigan", "🏘️ Kapitbahay"], answer: null,
          reply: (i, t) => `Masaya talagang maglaro kasama ang ${t.replace(/^\S+\s/, "").toLowerCase()}! 🤝` },
      ];
      let i = 0;
      body.innerHTML = "";
      say(body, "owl", "nag-iisip", "Sagutin natin ang ilang tanong tungkol sa laro ng lahi.");
      const area = el("div"); body.appendChild(area);
      const next = () => {
        area.innerHTML = "";
        if (i < Q.length) {
          mcq(area, { ...Q[i], counter: `Tanong ${i + 1} / ${Q.length + 1}`,
            onDone: () => { i++; continueBtn(area, "Susunod na Tanong ▶", next); } });
        } else {
          area.appendChild(el("div", "counter", `Tanong ${Q.length + 1} / ${Q.length + 1}`));
          multiPick(area, {
            q: "Ano ang nalilinang sa paglalaro ng larong Pinoy?",
            opts: [
              { t: "💪 Lakas ng katawan", ok: true }, { t: "🤝 Pakikipagkapuwa", ok: true },
              { t: "🧠 Pag-iisip", ok: true }, { t: "✅ Pagdedesisyon", ok: true },
              { t: "😴 Katamaran", ok: false }, { t: "😠 Pag-aaway", ok: false },
            ],
            explain: "Lumalakas ang katawan at natututo tayong makisama, mag-isip, at magdesisyon!",
            onDone: () => complete(),
          });
        }
      };
      next();
    } },

  // ---------------------------------------------------------------- 4
  { icon: "🔤", kicker: "Hakbang 3 · Mga Salita", title: "Basahin, Itugma, Buuin",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Basahin muli ang mga <b>high frequency words</b>. I-tap para lumipat sa susunod na salita.");
          let i = 0;
          const card = el("div", "frame");
          const cnt = el("div", "counter");
          b.appendChild(cnt); b.appendChild(card);
          const show = () => {
            cnt.textContent = `${i + 1} / ${HFW.length}`;
            card.innerHTML = `<div class="scene">${HFW[i].e}</div><div class="q-text" style="margin:6px 0 0">${HFW[i].w}</div>`;
            card.style.animation = "none"; void card.offsetWidth; card.style.animation = "pop 0.35s";
          };
          card.style.cursor = "pointer";
          card.onclick = () => {
            sfx("tap");
            if (i < HFW.length - 1) { i++; show(); }
            else if (!card.dataset.done) { card.dataset.done = "1"; showToast("Nabasa mo nang may tatas! 🎉"); done(); }
          };
          show();
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Hanapin ang <b>kasingkahulugan</b>! I-tap ang salita sa kaliwa, saka ang katumbas nito sa kanan.");
          tapPair(b, [
            { a: "Patintero",     b: "Harangang-taga" },
            { a: "Luksong lubid", b: "Talon-lubid" },
            { a: "Taguan",        b: "Tagu-taguan" },
            { a: "Kaarawan",      b: "Araw ng kapanganakan" },
            { a: "Masaya",        b: "Maligaya" },
          ], () => { showToast("Naitugma mo lahat! 🎉"); done(); });
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Bumuo tayo ng <b>payak na pangungusap</b> gamit ang mga salita. Tutulungan kita — pindutin lang ang 💡 kung kailangan.");
          sentenceBuilder(b, [
            { word: "Kaarawan / Masaya", emoji: "🎂😄", tiles: ["Masaya", "ang", "kaarawan", "ni", "Nena."] },
            { word: "Patintero", emoji: "🏃", tiles: ["Naglaro", "kami", "ng", "patintero."] },
            { word: "Luksong lubid", emoji: "🪢", tiles: ["Tumalon", "ako", "sa", "luksong lubid."] },
            { word: "Taguan", emoji: "🙈", tiles: ["Ako", "ang", "taya", "sa", "taguan."] },
          ], () => done());
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 5
  { icon: "📖", kicker: "Hakbang 4 · Pagbasa", title: "Ang Kaarawan ni Nena",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Babasahin natin ang kuwentong <b>“Ang Kaarawan ni Nena.”</b> <b>Sundan mo nang mabuti ang pagbasa</b> — kailangan ito para <b>makapaglaro ka sa katapusan ng aralin!</b> 🏁<br>Panoorin muna natin ang kuwento.");
      const vwrap = el("div", "story-video");
      const v = el("video");
      v.src = STORY_VIDEO; v.controls = true; v.playsInline = true; v.preload = "metadata";
      v.setAttribute("controlsList", "nodownload");
      vwrap.appendChild(v);
      body.appendChild(vwrap);
      body._cleanup = () => { try { v.pause(); } catch (e) {} };

      continueBtn(body, "📖 Simulan ang Pangkatang Pagbasa", () => {
        v.pause();
        vwrap.remove();
        say(body, "owl", "masaya", "Ngayon, basahin natin ito nang <b>pangkatan</b>. Apat na pangkat — may bahagi ang bawat isa!");
        const holder = el("div");
        body.appendChild(holder);
        let i = 0;
        const renderPart = () => {
          holder.innerHTML = "";
          const P = STORY_PARTS[i];
          const st = el("div", "story");
          if (i === 0) st.innerHTML = `<div class="story-title">${STORY_TITLE}</div><div class="story-author">${STORY_AUTHOR}</div>`;
          st.innerHTML += `<span class="group-badge">👥 Pangkat ${i + 1} — Bahagi ${i + 1} / ${STORY_PARTS.length}</span>
            <div class="story-art">${P.art}</div><p>${highlightHFW(P.text)}</p>`;
          holder.appendChild(st);
          if (i < STORY_PARTS.length - 1) continueBtn(holder, `Pangkat ${i + 2}, kayo naman ▶`, () => { i++; renderPart(); });
          else {
            setDone("lecture_done");
            say(holder, "owl", "natatawa", "Tapos na ang kuwento! 🎉 Napansin mo ba ang mga <span style='background:#ffe27a;padding:0 4px;border-radius:5px'>naka-dilaw</span> na salita? Iyan ang ating high frequency words!");
            complete();
          }
          setTimeout(() => st.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
        };
        renderPart();
      });
    } },

  // ---------------------------------------------------------------- 6
  { icon: "💬", kicker: "Hakbang 5 · Talakayan", title: "Pag-usapan ang Kuwento",
    render(body, complete) {
      let i = 0;
      body.innerHTML = "";
      say(body, "owl", "nag-iisip", "Pag-usapan natin ang kuwento. Sagutin ang mga tanong.");
      const area = el("div"); body.appendChild(area);
      const Q = [
        () => mcq(area, { counter: "Tanong 1 / 5", q: "Bakit pumunta si Lino sa tahanan nina Nena?",
          opts: ["Bibili siya ng pagkain", "Inimbitahan siya sa kaarawan ni Nena", "Maglilinis siya ng bakuran", "Hihiram siya ng laruan"], answer: 1,
          hint: "Anong okasyon ang mayroon kay Nena?", explain: "Inimbitahan si Lino sa <b>kaarawan</b> ni Nena.", onDone: nextQ }),
        () => mcq(area, { counter: "Tanong 2 / 5", q: "Bakit pinaupo ng Kapitan ang mga batang naglalaro?",
          opts: ["Dahil nag-aaway sila", "Dahil umuulan", "Upang makinig sa punong-abala — maglalaro sila ng laro ng lahi", "Upang umuwi na sila"], answer: 2,
          hint: "May nagsilbato — hudyat ito upang umupo at…", explain: "Pinaupo sila upang <b>makinig sa punong-abala</b>. Nais ni Kapitan na maging masaya sila, kaya <b>maglalaro sila ng laro ng lahi</b>!", onDone: nextQ }),
        () => { area.appendChild(el("div", "counter", "Tanong 3 / 5"));
          multiPick(area, { q: "Ano-anong pagkain ang nasa handaan?",
            opts: [{ t: "🍜 Pansit", ok: true }, { t: "🌯 Lumpia", ok: true }, { t: "🥖 Tinapay", ok: true }, { t: "🍦 Sorbetes", ok: true },
                   { t: "🍕 Pizza", ok: false }, { t: "🍲 Sinigang", ok: false }, { t: "🍗 Pritong manok", ok: false }],
            explain: "May sorbetes habang naglalaro, at pagkatapos ng laro ay pansit, lumpia, at tinapay — may malamig na juice pa!", onDone: nextQ }); },
        () => { area.appendChild(el("div", "counter", "Tanong 4 / 5"));
          multiPick(area, { q: "Ano-anong laro ng lahi ang pinalaro?",
            opts: [{ t: "🏃 Patintero", ok: true }, { t: "🪢 Luksong lubid", ok: true }, { t: "🙈 Taguan", ok: true },
                   { t: "🥫 Tumbang preso", ok: false }, { t: "📱 Online game", ok: false }],
            explain: "Pinalaro ni Kapitan ang patintero, luksong lubid, at taguan.", onDone: nextQ }); },
        () => { area.appendChild(el("div", "counter", "Tanong 5 / 5"));
          multiPick(area, { q: "Alin sa mga larong ito ang nalaro mo na?", personal: true, noShuffle: true,
            sub: "Pumili ng kahit ilan — walang mali rito!",
            opts: [{ t: "🏃 Patintero" }, { t: "🪢 Luksong lubid" }, { t: "🙈 Taguan" }, { t: "🤔 Wala pa sa mga ito" }],
            reply: (arr) => arr.some(a => a.includes("Wala")) ? "Ayos lang! Subukan mo ang mga ito kasama ang iyong mga kaibigan! 🏃" : "Ang saya! Katulad mo pala si Lino! 😊",
            onDone: () => complete() }); },
      ];
      function nextQ() { i++; continueBtn(area, "Susunod na Tanong ▶", () => { area.innerHTML = ""; Q[i](); }); }
      Q[0]();
    } },

  // ---------------------------------------------------------------- 7
  { icon: "👥", kicker: "Hakbang 6 · Think-Pair-Share", title: "Kapareho o Naiiba kay Lino?",
    render(body, complete) {
      runPhases(body, [
        // THINK
        (b, done) => {
          say(b, "owl", "nag-iisip", "<b>🤔 THINK — Mag-isip.</b> Narito ang mga karanasan ni Lino. Naranasan mo rin ba ito? Piliin kung <b>Kapareho</b> o <b>Naiiba</b> ang karanasan mo.");
          const EXP = [
            { e: "🎉", t: "Pumunta si Lino sa kaarawan ng kaibigan." },
            { e: "🏃", t: "Naglaro si Lino ng habulan kasama si Abet." },
            { e: "🪢", t: "Naglaro si Lino ng patintero, luksong lubid, at taguan." },
            { e: "🍜", t: "Kumain si Lino ng pansit, lumpia, at tinapay." },
            { e: "🗣️", t: "Ikinuwento ni Lino kina nanay at tatay ang mga larong ginawa niya." },
          ];
          let n = 0;
          EXP.forEach((x, i) => {
            const c = el("div", "react-card");
            c.style.animationDelay = `${i * 0.1}s`;
            c.innerHTML = `<div class="face">${x.e}</div><div class="said">${x.t}</div>`;
            const j = el("div", "judge");
            const same = el("button", "btn btn-next", "👍 Kapareho");
            const diff = el("button", "btn btn-check", "✋ Naiiba");
            const pick = (lbl) => {
              if (c.dataset.p) return;
              c.dataset.p = "1"; sfx("correct");
              c.classList.add("ok");
              j.innerHTML = `<b>${lbl}</b>`;
              n++;
              if (n === EXP.length) done();
            };
            same.onclick = () => pick("👍 Kapareho ko!");
            diff.onclick = () => pick("✋ Naiiba sa akin");
            j.appendChild(same); j.appendChild(diff);
            c.appendChild(j);
            b.appendChild(c);
          });
        },
        // PAIR
        (b, done) => {
          say(b, "owl", "masaya", "<b>🧑‍🤝‍🧑 PAIR — Makipagpares.</b> Ito si Rosa, ang kapares mo. Pakinggan ang kaniyang karanasan.");
          say(b, "rosa", "natutuwa", "Tuwing <b>Pasko</b>, naglalaro kami ng <b>taguan</b> ng mga pinsan ko sa bahay ni Lola. Ang saya-saya!", true);
          const area = el("div"); b.appendChild(area);
          mcq(area, { q: "Saan <b>nagkapareho</b> sina Rosa at Lino?",
            opts: ["Pareho silang naglaro ng taguan", "Pareho silang nagsimba", "Pareho silang namalengke", "Pareho silang natulog"], answer: 0,
            explain: "Pareho silang naglaro ng <b>taguan</b>!",
            onDone: () => {
              mcq(area, { q: "Saan naman sila <b>nagkaiba</b>?",
                opts: ["Pasko ang okasyon ni Rosa, kaarawan naman kay Lino", "Walang pagkakaiba", "Hindi naglaro si Rosa", "Si Rosa ang may kaarawan"], answer: 0,
                explain: "Magkaiba ang okasyon — <b>Pasko</b> kay Rosa, <b>kaarawan</b> kay Lino.",
                onDone: () => done() });
            } });
        },
        // SHARE
        (b, done) => {
          say(b, "owl", "masaya", "<b>📣 SHARE — Magbahagi.</b> Itala natin ang mga <b>laro ng lahi na nagawa mo na</b>.");
          const games = ["Patintero", "Luksong lubid", "Taguan", "Tumbang preso", "Piko", "Sipa", "Agawan base", "Luksong tinik"];
          multiPick(b, { q: "Ano-anong laro ng lahi ang nagawa mo na?", personal: true, noShuffle: true,
            opts: games.map(t => ({ t })),
            reply: () => "Naitala na! 📋",
            onDone: (arr) => {
              const list = el("div", "my-list", `<h4>📋 Aking Listahan ng Laro ng Lahi</h4><ul>${arr.map(a => `<li>${a}</li>`).join("")}</ul>`);
              b.appendChild(list);
              localStorage.setItem(K("my_games"), JSON.stringify(arr));
              say(b, "pido", "masaya", `Uy! Nalaro ko rin ang <b>${arr[0]}</b>! Kapareho tayo! 🙌`, true);
              done();
            } });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 8
  { icon: "🧑‍🤝‍🧑", kicker: "Gawain · Pares", title: "Ibahagi sa Kapareha",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Oras na ng <b>Gawain</b>! Gagawin ninyo ito nang <b>magkapareha</b>. Basahin ang panuto at gawin ito kasama ang iyong kapareha. 🧑‍🤝‍🧑");
      body.appendChild(el("div", "task-head", "📋 PANUTO"));
      const ol = el("ol", "task-steps");
      [
        "Humanap ng <b>kapareha</b> sa klase.",
        "Pumili ang bawat isa ng isang larawan: <b>simbahan, palengke, paaralan, o palaruan</b>.",
        "Ibahagi sa iyong kapareha ang <b>sarili mong karanasan</b> sa napiling lugar. Ano ang ginawa mo roon? Sino ang kasama mo?",
        "Makinig nang mabuti habang nagbabahagi ang iyong kapareha. 👂",
        "Sabihin kung ang karanasan mo ay <b>kapareho</b> o <b>naiiba</b> sa karanasan ng <b>tauhan (Lino)</b> o ng iyong <b>kapareha</b>.",
      ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.1}s`; ol.appendChild(li); });
      body.appendChild(ol);

      const grid = el("div", "place-grid static");
      PLACES.forEach(P => grid.appendChild(el("div", "place", `<span class="ico">${P.ico}</span>${P.name}`)));
      body.appendChild(grid);

      body.appendChild(el("div", "task-help", `
        <div><b>💬 Maaaring simulan sa:</b><br>“Sa <u>palaruan</u>, ako ay …”<br>“Ang karanasan ko ay <u>kapareho / naiiba</u> sa karanasan ni Lino dahil …”</div>
        <div><b>📖 Karanasan ni Lino:</b><br>${LINO_SUMMARY}</div>`));
      note(body, "🤫 <b>Paalala:</b> Kung nahihiya ka, sabihin muna ang sagot sa iyong kapareha bago sa buong klase. Walang mali sa sariling karanasan!");

      const row = el("div", "btn-row");
      const b = el("button", "btn btn-next", "✅ Tapos na kami ng aking kapareha");
      b.onclick = () => {
        sfx("correct"); b.disabled = true; setDone("gawain_done");
        say(body, "owl", "natatawa", "Mahusay, magkapareha! 🎉 Handa na kayo sa <b>maikling pagsusulit</b>.");
        complete();
      };
      row.appendChild(b); body.appendChild(row);
    } },

  // ---------------------------------------------------------------- 9
  { icon: "📝", kicker: "Maikling Pagsusulit", title: "5-Item na Pagsusulit",
    render(body, complete) {
      // EKSAKTONG pagsusulit mula sa DLL. Susi: 1-B, 2-A, 3-C, 4-A, 5-B
      const QUIZ = [
        { q: "Kapag ikinukumpara mo ang naranasan mo sa karanasan ng tauhan, ikaw ay ______.",
          opts: ["nagbibilang", "nag-uugnay ng karanasan", "nagkukulay", "nagtatago"], ans: 1 },
        { q: "Aling gawain ang halimbawa ng laro ng lahi?",
          opts: ["Patintero", "online shooting game", "texting", "panonood lamang"], ans: 0 },
        { q: "Kung si Lino ay naglaro sa kaarawan at ikaw ay naglaro rin sa kaarawan ng kapatid mo, ang karanasan ninyo ay ______.",
          opts: ["magkaiba", "walang kaugnayan", "may pagkakapareho", "mali"], ans: 2 },
        { q: "Ano ang mabuting gawin habang may kaklaseng nagbabahagi?",
          opts: ["makinig", "manggulo", "tumawa nang malakas", "lumabas"], ans: 0 },
        { q: "Ang laro ng lahi ay mahalaga dahil ito ay bahagi ng ating ______.",
          opts: ["pagkain", "kulturang Pilipino", "kulay", "bilang"], ans: 1 },
      ];
      const letters = "ABCD";
      const picks = new Array(QUIZ.length).fill(null);
      body.innerHTML = "";
      say(body, "owl", "kalmado", "<b>Panuto:</b> Piliin ang tamang sagot. Sagutan mo ang <b>lahat ng tanong</b>, saka pindutin ang <b>Ipasa</b>. Maaari mo pang palitan ang sagot bago magpasa.");
      body.appendChild(el("div", "quiz-sheet-head", "Maikling Pagsusulit / 5-Item Formative Quiz<br><span>Panuto: Piliin ang tamang sagot.</span>"));
      const sheet = el("div", "quiz-sheet");
      const progress = el("div", "counter", `Nasagutan: 0 / ${QUIZ.length}`);
      QUIZ.forEach((Q, i) => {
        const item = el("div", "quiz-item");
        item.appendChild(el("div", "quiz-q", `<span class="qn">${i + 1}.</span> ${Q.q}`));
        const opts = el("div", "opts");
        Q.opts.forEach((t, k) => {
          const bt = el("button", "opt", `<span class="letter">${letters[k]}</span><span>${t}</span>`);
          bt.onclick = () => {
            if (sheet.dataset.locked) return;
            sfx("tap");
            picks[i] = k;
            opts.querySelectorAll(".opt").forEach(o => o.classList.remove("selected"));
            bt.classList.add("selected");
            item.classList.add("answered");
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
      const row = el("div", "btn-row");
      const submit = el("button", "btn btn-check", "📤 Ipasa ang Sagot");
      submit.disabled = true;
      submit.onclick = () => {
        showConfirm("Sigurado ka na ba sa iyong mga sagot? Hindi na ito mapapalitan pagkatapos ipasa.", grade);
      };
      row.appendChild(submit); body.appendChild(row);

      function grade() {
        sheet.dataset.locked = "1";
        submit.remove();
        let score = 0;
        [...sheet.children].forEach((item, i) => {
          const Q = QUIZ[i], opts = item.querySelectorAll(".opt"), fb = item.querySelector(".feedback");
          opts.forEach(o => { o.disabled = true; o.classList.remove("selected"); });
          if (picks[i] === Q.ans) { score++; opts[Q.ans].classList.add("right"); fb.className = "feedback good"; fb.textContent = "✅ Tama!"; }
          else {
            opts[picks[i]].classList.add("wrong"); opts[Q.ans].classList.add("right");
            fb.className = "feedback bad"; fb.innerHTML = `❌ Ang tamang sagot ay <b>${letters[Q.ans]}. ${Q.opts[Q.ans]}</b>`;
          }
        });
        let stars = 1;
        if (score === QUIZ.length) stars = 3;
        else if (score >= 3) stars = 2;
        const prev = parseInt(localStorage.getItem(K("stars")) || "0", 10);
        localStorage.setItem(K("stars"), String(Math.max(prev, stars)));
        localStorage.setItem(K("score"), String(score));
        setDone("test_done");
        if (window.WG) WG.lessonFinish(`w${WEEK_NUM}_d${DAY_NUM}`, stars);
        progress.remove();
        const res = el("div", "result", `<div class="score">${score} / ${QUIZ.length} ang tama!</div>
          <div class="stars">${"⭐".repeat(stars)}${"☆".repeat(3 - stars)}</div>
          <div class="sub-text">Susi sa Pagwawasto: 1-B, 2-A, 3-C, 4-A, 5-B</div>`);
        body.insertBefore(res, sheet);
        say(body, "owl", score >= 3 ? "natatawa" : "kalmado",
          score >= 3 ? `🎉 Napakahusay! <b>${score}/5</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Tingnan ang tamang sagot sa ibaba. May huling gawain pa — ang <b>Takdang-Aralin</b>.`);
        if (score >= 3) launchConfetti();
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 10
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Laro Noon at Ngayon",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. Gawin ito sa bahay at ipasa sa susunod na pagkikita. 🏠");
      body.appendChild(el("div", "task-head", "✍️ LARO NOON AT NGAYON"));
      body.appendChild(el("p", "task-lead", "Tanungin si <b>Nanay, Tatay, Lolo, o Lola</b> kung anong <b>laro ng lahi</b> ang nilalaro nila noong sila ay bata pa. Pagkatapos, sagutin ang mga tanong sa ibaba."));
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      const fields = [
        { id: "sino",  label: "1. Sino ang iyong tinanong?", ph: "Halimbawa: Si Lola Rosing", rows: 1 },
        { id: "laro",  label: "2. Anong laro ng lahi ang nilalaro niya noon? Saan at sino ang kalaro niya?", ph: "Halimbawa: Naglalaro si Lola ng piko sa harap ng bahay kasama ang kaniyang mga pinsan.", rows: 3 },
        { id: "hambing", label: "3. Ang karanasan ba niya ay kapareho o naiiba sa iyong karanasan? Isulat sa 2–3 pangungusap.", ph: "Halimbawa: Kapareho ito ng karanasan ko dahil naglalaro rin ako ng piko sa paaralan.", rows: 3 },
      ];
      const inputs = {};
      fields.forEach(f => {
        body.appendChild(el("label", "hw-label", f.label));
        const ta = el("textarea", "write" + (f.rows === 1 ? " short" : ""));
        ta.rows = f.rows; ta.placeholder = f.ph; ta.value = saved[f.id] || "";
        inputs[f.id] = ta;
        body.appendChild(ta);
      });
      const row = el("div", "btn-row");
      const b = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      b.onclick = () => {
        const data = {};
        for (const f of fields) {
          data[f.id] = inputs[f.id].value.trim();
          if (!data[f.id]) { showToast("Sagutan muna ang lahat ng tanong."); inputs[f.id].focus(); return; }
        }
        localStorage.setItem(K("hw"), JSON.stringify(data));
        setDone("assignment_done");
        sfx("correct");
        say(body, "owl", "natatawa", "🎉 Naisave ang iyong takdang-aralin! Pindutin ang <b>Tapusin</b> para bumalik sa Linggo 3.");
        launchConfetti();
        complete();
      };
      row.appendChild(b); body.appendChild(row);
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
      if (i > furthest) { showToast("🔒 Tapusin muna ang kasalukuyang himpilan."); return; }
      sfx("tap");
      go(i);
    };
    tr.appendChild(p);
  });
  const act = tr.querySelector(".active");
  if (act) act.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
}

function go(i) {
  const body = $("#stageBody");
  if (body._cleanup) { body._cleanup(); body._cleanup = null; }
  current = i;
  furthest = Math.max(furthest, i);
  localStorage.setItem(K("step"), String(furthest));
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
    localStorage.setItem(K("stations"), JSON.stringify([...doneSet]));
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
    showPopup("🎉 Tapos na ang Araw 3!\nNaiugnay mo ang sarili mong karanasan sa kuwento ni Lino. Huwag kalimutang ipasa ang iyong takdang-aralin!", "Bumalik sa Linggo 3 🏠", goBack);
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
  try { JSON.parse(localStorage.getItem(K("stations")) || "[]").forEach(n => doneSet.add(n)); } catch (e) { /* bago */ }
  const savedStep = parseInt(localStorage.getItem(K("step")) || "0", 10);
  furthest = Math.min(isNaN(savedStep) ? 0 : savedStep, STATIONS.length - 1);
  const testDone = localStorage.getItem(K("test_done")) === "1";
  // Ituloy kung saan huminto (kung hindi pa tapos ang buong aralin).
  const startAt = (!testDone && furthest > 0) ? furthest : 0;
  go(startAt);
  if (startAt > 0) showToast(`▶ Itinuloy mula sa "${STATIONS[startAt].title}"`);
  spawnAmbientSparkles();
  document.body.classList.add("ready");
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w3_d3" });
});
