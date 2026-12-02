// =====================================================================
// LINGGO 3 · ARAW 4 — "Paglalakbay sa Hardin ni Galaw"
// Unang Markahan, Linggo 3 — Ikaapat na Sesyon (Session 4)
// Paksa: Salitang kilos at salitang-ugat (pagbuo ng salita, kahulugan
//        ayon sa konteksto, paggamit sa pangungusap)
//
// Kaparehong DISENYO ng Araw 3 (Daan ng mga Himpilan + Guro Kuwago sa
// labas ng card), pero ang NILALAMAN ay mula sa DLL ng Ikaapat na Sesyon:
//   0  Isagawa: balikan ang pag-uugnay ng karanasan + larawan ng hardin
//   1  Hakbang 1 (Unang Balakid): bumuo ng salita mula sa ugat
//      (laro, upo, talon, takbo, habol — hal. punta → pumunta…)
//   2  Hakbang 2: pangungusap tungkol sa sarili/bansa + pagsulat nang
//      kabit-kabit SA PISARA (ang guro ang magmamarka ng "Tama")
//   3  Hakbang 3: habulan, tumakbo, kumain, umuwi, uminom — isakilos,
//      kahulugan, salitang-ugat
//   4  Hakbang 4: Ano ang salitang-ugat?
//   5  Hakbang 5: Balikan ang "Ang Kaarawan ni Nena" + tukuyin ang ugat
//   6  Hakbang 6: Suriin ang kilos sa larawan
//   7  Hakbang 7: Pangkatang gawain (lapis, ballpen, notebook, bag)
//   8  Gawain (pares) — panuto lamang
//   9  Maikling Pagsusulit — isulat ang salitang-ugat (lahat sabay-sabay)
//      Susi: 1-takbo 2-kain 3-inom 4-basa 5-sayaw
//  10  Takdang-Aralin — maikling talata + salitang kilos/salitang-ugat
// =====================================================================

const WEEK_NUM = 3;
const DAY_NUM  = 4;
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

// "Ang Kaarawan ni Nena" — Isinulat ni: Virgie T. Taccad (binabalikan sa Hakbang 5)
const STORY_TITLE = "Ang Kaarawan ni Nena";
const STORY_AUTHOR = "Isinulat ni: Virgie T. Taccad";
const STORY_PARTS = [
  "Inimbitahan ako ni Nena sa kaniyang kaarawan. Araw ng Linggo noon kaya ako ay nangakong pupunta sa kanilang tahanan. Malugod akong tinanggap ng kaniyang mga magulang dahil si Nena ay nakaupo na sa unahan. Maraming tao ang naroon lalo na ang mga batang naglalaro habang kumakain ng sorbetes.",
  "“Lino! Halika maglaro tayo ng habulan.”, malakas na sigaw ni Abet na aking kaibigan. Niyaya namin si Nena at ang iba pang batang maglaro kung kaya't masaya kaming nagtakbuhan.",
  "Maya-maya pa ay may nagsilbato, hudyat upang umupo ang lahat at makinig sa sasabihin ng punong-abala (<i>emcee</i>). Siya ang tatay ni Nena na kapitan ng aming barangay. “Mga bata, nais kong maging masaya kayo sa kaarawan ng aking anak na si Nena kung kaya't maglalaro tayo ng laro ng lahi”, wika ni Kapitan.",
  "Pagkatapos ng laro, kumain kami ng pansit, <i>lumpia</i> at tinapay. Uminom din kami ng malamig na <i>juice</i>. Bago mag-uwian, binigyan kami ng supot na may lamang laruan. Umuwi ako nang masaya at ikinuwento ko kina nanay at tatay ang mga larong ginawa namin sa kaarawan ni Nena tulad ng patintero, luksong lubid at taguan.",
];
// Mga salitang kilos na naka-highlight sa kuwento
function highlightKilos(text) {
  return text.replace(/\b(inimbitahan|naglalaro|kumakain|maglaro|nagtakbuhan|umupo|makinig|maglalaro|kumain|uminom|umuwi|mag-uwian)\b/gi, '<span class="hfw">$1</span>');
}

// Mga salitang-ugat mula sa unang balakid (Hakbang 1)
const FAMILIES = [
  { root: "laro",  e: "⚽", good: ["naglaro", "maglalaro", "laruan", "palaro"],   bad: ["tumakbo", "umupo"] },
  { root: "upo",   e: "🪑", good: ["umupo", "uupo", "upuan", "naupo"],            bad: ["tumalon", "kumain"] },
  { root: "talon", e: "🦘", good: ["tumalon", "tatalon", "tumatalon", "talunan"], bad: ["habulan", "naglaro"] },
  { root: "takbo", e: "🏃", good: ["tumakbo", "tatakbo", "tumatakbo", "takbuhan"],bad: ["uminom", "upuan"] },
  { root: "habol", e: "🏃‍♀️", good: ["hinabol", "habulin", "habulan", "humabol"], bad: ["talunan", "palaro"] },
];

// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 4, icon: "🧑‍🏫", title: "Paano Hanapin ang Ugat ng Salitang Kilos?",
  intro: "Pag-aralan natin nang <b>mabuti</b> kung paano hanapin ang <b>salitang-ugat</b> ng mga salitang kilos — hakbang-hakbang! 🌱",
  steps: [
    { h: "Ugat at mga Sanga",
      html: "Ang <b>salitang-ugat</b> ay ang <b>pinakasimpleng salita</b> — wala pang dagdag. Kapag dinagdagan natin ito ng <b>panlapi</b>, nakabubuo tayo ng <b>salitang kilos</b> at iba pang salita — parang <b>puno</b> 🌳 na maraming sanga mula sa iisang ugat." },
    { h: "Mga Panlaping Madalas Idagdag",
      cols: [
        { t: "➕ Sa unahan", items: ["<b>nag-</b>: nag + laro = naglaro", "<b>mag-</b>: mag + laro = maglaro", "<b>pa-</b>: pa + laro = palaro"] },
        { t: "➕ Sa loob", items: ["<b>-um-</b>: t + um + akbo = tumakbo", "<b>-in-</b>: h + in + abol = hinabol"] },
        { t: "➕ Sa hulihan", items: ["<b>-an</b>: upo + an = upuan", "<b>-in</b>: habol + in = habulin"] },
      ] },
    { h: "Paano Hanapin ang Ugat?",
      list: [
        "Basahin ang salita: <b>tumatakbo</b>.",
        "Alisin ang <b>dagdag sa unahan</b> (nag-, mag-, pa-).",
        "Alisin ang <b>dagdag sa loob</b> (-um-, -in-) at ang <b>inulit na pantig</b> (ta-<b>ta</b>kbo).",
        "Alisin ang <b>dagdag sa hulihan</b> (-an, -in).",
        "Ang natira ang <b>salitang-ugat</b>: <b>takbo</b>.",
      ] },
    { h: "Mga Halimbawa",
      ex: [
        { s: "<mark>kumain</mark> → k<s>um</s>ain → <b>kain</b>", n: "inalis ang <b>-um-</b>" },
        { s: "<mark>naglalaro</mark> → <s>nag</s><s>la</s>laro → <b>laro</b>", n: "inalis ang <b>nag-</b> at ang inulit na <b>la</b>" },
        { s: "<mark>upuan</mark> → upu<s>an</s> → <b>upo</b>", n: "inalis ang <b>-an</b>; bumabalik sa <b>o</b> ang dulo" },
        { s: "<mark>hinabol</mark> → h<s>in</s>abol → <b>habol</b>", n: "inalis ang <b>-in-</b>" },
      ] },
    { h: "Subukan Natin", q: "Ano ang salitang-ugat ng <b>“sumasayaw”</b>?",
      opts: ["sayaw", "suma", "sasayaw"], a: 0,
      ex: "Alisin ang <b>-um-</b> at ang inulit na <b>sa</b> → <b>sayaw</b>.", hint: "Alisin ang -um- at ang inulit na pantig." },
    { h: "Isa Pa!", q: "Alin ang nabuo mula sa ugat na <b>“luto”</b>?",
      opts: ["nagluluto", "naglalaro", "tumatalon"], a: 0, ex: "nag + lu + <b>luto</b> = nagluluto.", hint: "Hanapin ang salitang may “luto” sa loob." },
  ],
  tandaan: "Ang <b>salitang-ugat</b> ang pinakasimpleng salita. Para mahanap ito, <b>alisin ang panlapi</b> (nag-, mag-, -um-, -in-, -an) at ang <b>inulit na pantig</b>.",
};
const BALIK_ARAL = {
  cards: [
    { icon: "🌱", t: "Salitang-Ugat", d: "Ang <b>pinakasimpleng salita</b> — wala pang dagdag.", ex: "laro, upo, talon, takbo, habol" },
    { icon: "🌳", t: "Mga Nabubuong Salita", d: "Mula sa iisang ugat, maraming salita ang nabubuo.", ex: "laro → naglaro, maglalaro, laruan, palaro" },
    { icon: "🏃", t: "Salitang Kilos", d: "Nagsasabi ng <b>ginagawa</b>; madalas may panlapi (-um-, nag-, -in-).", ex: "tumakbo, kumain, hinabol" },
    { icon: "✍️", t: "Kabit-kabit", d: "Pagsulat nang <b>magkakadugtong</b> ang mga titik." },
  ],
  qs: [
    { q: "Ano ang salitang-ugat ng <b>“uminom”</b>?", opts: ["inom", "umi", "nom"], a: 0, ex: "Alisin ang <b>um-</b> → <b>inom</b>." },
    { q: "Ano ang salitang-ugat ng <b>“naglalaro”</b>?", opts: ["laro", "lala", "nagla"], a: 0, ex: "nag + la + <b>laro</b>." },
    { q: "Alin ang <b>HINDI</b> nabuo mula sa ugat na <b>“talon”</b>?", opts: ["tumakbo", "tumalon", "talunan"], a: 0,
      ex: "Ang <b>tumakbo</b> ay mula sa <b>takbo</b>." },
    { q: "“Si Ana ay ____ ng aklat.” Alin ang angkop?", opts: ["nagbabasa", "basa", "basahan"], a: 0,
      ex: "<b>Nagbabasa</b> — salitang kilos na mula sa ugat na <b>basa</b>." },
  ],
};

// =====================================================================
// MGA HIMPILAN — "Paglalakbay sa Hardin ni Galaw"
// Bawat hakbang (1–7) ay isang BALAKID bago makapasok sa hardin.
// =====================================================================
const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🌷", kicker: "Isagawa · Pang-araw-araw na Gawain", title: "Papunta sa Hardin ni Galaw",
    render(body, complete) {
      runPhases(body, [
        // Balikan: pag-uugnay ng sariling karanasan
        (b, done) => {
          say(b, "owl", "masaya", "Magandang araw! Balikan natin ang <b>pag-uugnay ng sariling karanasan sa kuwento</b>. Makinig sa pagbabahagi ng iyong mga kaklase. 👂");
          say(b, "rosa", "natutuwa", "Noong kaarawan ng pinsan ko, <b>naglaro kami ng habulan</b> sa bakuran at kumain ng pansit!", true);
          say(b, "pido", "masaya", "Ako naman, noong Pasko, <b>naglaro kami ng taguan</b> sa bahay ni Lola.", true);
          const area = el("div"); b.appendChild(area);
          mcq(area, { q: "Kaninong karanasan ang <b>kapareho o may kaugnayan</b> sa karanasan mo?", oneCol: true,
            opts: ["🐰 Kay Rosa — naglaro rin ako ng habulan", "🦊 Kay Pido — naglaro rin ako ng taguan", "🐰🦊 Sa kanilang dalawa!", "🤔 Iba ang karanasan ko"], answer: null,
            reply: (i) => i === 3 ? "Ayos lang! Iba-iba ang ating karanasan, at iyon ang masaya! 😊" : "Ang galing! May kaugnayan pala ang karanasan ninyo! 🤝",
            onDone: () => done() });
        },
        // Larawan ng hardin + mga tanong
        (b, done) => {
          say(b, "owl", "natatawa", "Tingnan ang larawan ng isang <b>magandang hardin</b>! 🌻 Ngayong araw, <b>maglalakbay tayo papunta sa Hardin ni Galaw!</b>");
          b.appendChild(el("div", "garden-scene", `
            <div class="g-sky">☀️ <span class="g-fly">🦋</span> <span class="g-fly d2">🐝</span></div>
            <div class="g-row">🌳 🌷 🌻 🌹 🌼 🌷 🌳</div>
            <div class="g-row small">🌿 🍃 🐛 🌿 🐞 🍃 🌿</div>
            <div class="g-sign">🪧 Hardin ni Galaw</div>`));
          const area = el("div"); b.appendChild(area);
          mcq(area, { q: "Nakakita ka na ba ng hardin?", opts: ["Oo, marami na!", "Oo, isa pa lang", "Hindi pa", "Sa larawan lang"], answer: null,
            reply: () => "Salamat sa pagsagot! 🌷",
            onDone: () => mcq(area, { q: "Saan ka nakakita ng hardin?", opts: ["🏠 Sa bahay namin", "🏫 Sa paaralan", "🏞️ Sa parke", "🏘️ Sa kapitbahay"], answer: null,
              reply: (i, t) => `Ang ganda! ${t.split(" ").slice(1).join(" ")} pala! 🌻`,
              onDone: () => multiPick(area, { q: "Ano-ano ang madalas makita sa hardin?",
                opts: [{ t: "🌸 Bulaklak", ok: true }, { t: "🌿 Halaman", ok: true }, { t: "🦋 Paru-paro", ok: true }, { t: "🐝 Bubuyog", ok: true },
                       { t: "🚗 Kotse", ok: false }, { t: "📺 Telebisyon", ok: false }],
                explain: "Bulaklak, halaman, paru-paro, at bubuyog!", onDone: () => done() }) }) });
        },
        // Iugnay sa salitang kilos at salitang-ugat
        (b, done) => {
          say(b, "owl", "nag-iisip", "Sa hardin, maraming <b>gumagalaw</b>! Ang mga salitang nagsasaad ng galaw ay <b>salitang kilos</b>. I-tap ang bawat kard para makita ang <b>salitang-ugat</b> nito!");
          flipCards(b, [
            { big: "🦋", t: "Lumilipad ang paru-paro", back: "Salitang kilos: <b>lumilipad</b><br>Salitang-ugat: <b>lipad</b>" },
            { big: "🐝", t: "Sumisipsip ang bubuyog", back: "Salitang kilos: <b>sumisipsip</b><br>Salitang-ugat: <b>sipsip</b>" },
            { big: "👧", t: "Nagdidilig si Ana", back: "Salitang kilos: <b>nagdidilig</b><br>Salitang-ugat: <b>dilig</b>" },
          ], () => done());
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "🚧", kicker: "Hakbang 1 · Unang Balakid", title: "Bumuo ng Salita mula sa Ugat",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "<b>Makapapasok lamang tayo sa Hardin ni Galaw kung malalagpasan natin ang mga balakid!</b> 🚧 Sa unang balakid, bubuo tayo ng iba pang salita mula sa <b>pinakasimpleng salita</b>. Tingnan ang halimbawa:");
          const ex = el("div", "root-tree");
          ex.innerHTML = `<div class="rt-root">punta</div><div class="rt-branches">
            <span>pumunta</span><span>pupunta</span><span>papunta</span></div>`;
          b.appendChild(ex);
          note(b, "💡 Mula sa salitang <b>punta</b>, nabuo ang <b>pumunta</b>, <b>pupunta</b>, at <b>papunta</b>. Iisa ang kanilang pinagmulan!");
          done();
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Ikaw naman! Piliin ang <b>lahat ng salitang nabuo</b> mula sa salitang ibinigay.");
          const area = el("div"); b.appendChild(area);
          let i = 0;
          const next = () => {
            area.innerHTML = "";
            const F = FAMILIES[i];
            area.appendChild(el("div", "counter", `Salita ${i + 1} / ${FAMILIES.length}`));
            area.appendChild(el("div", "root-chip", `${F.e} <b>${F.root}</b>`));
            multiPick(area, { q: `Alin ang nabuo mula sa <b>${F.root.toUpperCase()}</b>?`,
              opts: [...F.good.map(t => ({ t, ok: true })), ...F.bad.map(t => ({ t, ok: false }))],
              explain: `Lahat ng ito ay mula sa <b>${F.root}</b>: ${F.good.join(", ")}.`,
              onDone: () => { i++; if (i < FAMILIES.length) continueBtn(area, "Susunod na Salita ▶", next); else { showToast("Nalagpasan ang unang balakid! 🎉"); done(); } } });
          };
          next();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "✍️", kicker: "Hakbang 2 · Ikalawang Balakid", title: "Pangungusap at Kabit-kabit",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Gamitin natin ang mga <b>nabuong salita</b> sa pangungusap <b>tungkol sa sarili o sa bansa</b>. Tutulungan kita — pindutin ang 💡 kung kailangan.");
          sentenceBuilder(b, [
            { word: "naglaro (laro)", emoji: "⚽🧒", tiles: ["Naglaro", "kami", "ng", "sipa", "sa", "paaralan."] },
            { word: "umupo (upo)", emoji: "🪑", tiles: ["Umupo", "ako", "sa", "aking", "upuan."] },
            { word: "tumakbo (takbo)", emoji: "🏃🇵🇭", tiles: ["Tumakbo", "ang", "atletang", "Pilipino", "sa", "karera."] },
            { word: "hinabol (habol)", emoji: "🏃‍♀️", tiles: ["Hinabol", "ko", "ang", "aking", "kapatid."] },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "masaya", "Basahin nang <b>may tatas</b> ang pinakasimpleng salita, saka <b>isulat ito sa pisara</b> sa paraang <b>kabit-kabit</b>! ✍️ Susuriin ng inyong guro ang inyong isinulat.");
          boardWriting(b, ["laro", "upo", "talon", "takbo", "habol"], () => done());
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 3
  { icon: "🏃", kicker: "Hakbang 3 · Ikatlong Balakid", title: "Mga Salita sa Kuwento",
    render(body, complete) {
      const WORDS = [
        { w: "habulan", act: "hinahabol", actor: "🏃‍♀️", anim: "anim-run", root: "habol",
          mean: "Larong hinahabol ang kalaro", wrong: ["Pagtulog nang mahimbing", "Pagkain ng meryenda", "Pagbasa ng aklat"], rootOpts: ["habol", "bulan", "haba", "labo"] },
        { w: "tumakbo", act: "tumakbo", actor: "🏃", anim: "anim-run", root: "takbo",
          mean: "Mabilis na paggalaw ng mga paa", wrong: ["Paghiga sa kama", "Pag-upo sa silya", "Pagsulat sa papel"], rootOpts: ["takbo", "tuma", "akbo", "tako"] },
        { w: "kumain", act: "kumain", actor: "😋", anim: "anim-eat", prop: "🍚", root: "kain",
          mean: "Ngumuya at lumunok ng pagkain", wrong: ["Umawit ng kanta", "Tumalon nang mataas", "Magwalis ng sahig"], rootOpts: ["kain", "kuma", "main", "ain"] },
        { w: "umuwi", act: "umuwi", actor: "🚶", anim: "anim-walk", prop: "🏠", root: "uwi",
          mean: "Bumalik sa sariling bahay", wrong: ["Umalis papuntang paaralan", "Maglaro sa parke", "Maligo sa ilog"], rootOpts: ["uwi", "umu", "wi", "muwi"] },
        { w: "uminom", act: "uminom", actor: "🧒", anim: "anim-eat", prop: "🥤", root: "inom",
          mean: "Lumagok ng tubig o inumin", wrong: ["Kumanta nang malakas", "Tumakbo nang mabilis", "Matulog nang maaga"], rootOpts: ["inom", "umi", "nom", "mino"] },
      ];
      let i = 0;
      body.innerHTML = "";
      say(body, "owl", "masaya", "Basahin ang mga salitang ginamit sa kuwento: <b>habulan, tumakbo, kumain, umuwi, at uminom</b>. <b>Isagawa ang kilos</b>, saka tukuyin ang <b>kahulugan</b> at <b>salitang-ugat</b> nito!");
      const area = el("div"); body.appendChild(area);
      const next = () => {
        area.innerHTML = "";
        const W = WORDS[i];
        area.appendChild(el("div", "counter", `Salita ${i + 1} / ${WORDS.length}`));
        area.appendChild(el("div", "big-word", W.w));
        const stage = el("div", "actor-stage");
        if (W.prop) { const p = el("div", "prop", W.prop); p.style.left = "66%"; stage.appendChild(p); }
        stage.appendChild(el("div", "actor " + W.anim, W.actor));
        area.appendChild(stage);
        const row = el("div", "btn-row");
        const did = el("button", "btn btn-go", `🙋 Isinagawa ko ang kilos na “${W.act}”!`);
        did.onclick = () => {
          sfx("correct"); row.remove();
          owlSay("natatawa", "Magaling ang pagsasakilos! 👏 Ngayon, ano ang kahulugan nito?");
          const opts = shuffle([W.mean, ...W.wrong]);
          mcq(area, { q: `Ano ang kahulugan ng <b>${W.w}</b>?`, oneCol: true, opts, answer: opts.indexOf(W.mean),
            onDone: () => {
              const ro = shuffle(W.rootOpts);
              mcq(area, { q: `Ano ang <b>salitang-ugat</b> ng <b>${W.w}</b>?`, opts: ro, answer: ro.indexOf(W.root),
                explain: `<b>${W.w}</b> → <b>${W.root}</b>`, hint: "Hanapin ang pinakasimpleng salita na walang dagdag na panlapi.",
                onDone: () => { i++; if (i < WORDS.length) continueBtn(area, "Susunod na Salita ▶", next); else complete(); } });
            } });
        };
        row.appendChild(did); area.appendChild(row);
      };
      next();
    } },

  // ---------------------------------------------------------------- 4
  { icon: "🌱", kicker: "Hakbang 4 · Ikaapat na Balakid", title: "Ano ang Salitang-Ugat?",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "<b>Tandaan:</b> Ang <b>salitang-ugat</b> ay <b>pinakasimpleng salita</b> na hindi pa nababago o nadadagdagan. Ito ang <b>batayan sa pagbuo ng iba pang salita</b> sa Filipino. 🌱");
          b.appendChild(el("div", "def-card", `🌱 <b>SALITANG-UGAT</b><br>pinakasimpleng salita na hindi pa nababago o nadadagdagan`));
          note(b, "Parang puno! 🌳 Ang <b>ugat</b> ang pinagmumulan, at ang mga <b>sanga</b> ang mga salitang nabubuo mula rito. I-tap ang bawat ugat para tumubo ang mga sanga!");
          const trees = [
            { root: "kain", branches: ["kumain", "kakain", "kainan", "kinain"] },
            { root: "sayaw", branches: ["sumayaw", "sasayaw", "sayawan", "nagsayaw"] },
            { root: "basa", branches: ["nagbasa", "babasa", "basahin", "binasa"] },
          ];
          const wrap = el("div", "tree-row");
          let grown = 0;
          trees.forEach(T => {
            const t = el("div", "root-tree tap", `<div class="rt-branches hidden">${T.branches.map(x => `<span>${x}</span>`).join("")}</div><div class="rt-trunk">🌳</div><div class="rt-root">${T.root}</div>`);
            t.onclick = () => {
              if (t.dataset.g) return;
              t.dataset.g = "1"; sfx("correct");
              t.querySelector(".rt-branches").classList.remove("hidden");
              grown++; if (grown === trees.length) done();
            };
            wrap.appendChild(t);
          });
          b.appendChild(wrap);
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Subukan natin! Piliin ang <b>salitang-ugat</b> sa bawat pangkat ng salita.");
          const Q = [
            ["kumain", "kain", "kakain", "kainan"], ["tumalon", "tatalon", "talon", "talunan"], ["nagbasa", "basahin", "binasa", "basa"],
          ];
          const R = ["kain", "talon", "basa"];
          let i = 0; const area = el("div"); b.appendChild(area);
          const next = () => {
            area.innerHTML = "";
            const opts = shuffle(Q[i]);
            mcq(area, { counter: `Tanong ${i + 1} / ${Q.length}`, q: "Alin ang <b>salitang-ugat</b>?", opts, answer: opts.indexOf(R[i]),
              explain: `<b>${R[i]}</b> ang pinakasimpleng salita.`, hint: "Ito ang pinakamaikli at walang panlapi.",
              onDone: () => { i++; if (i < Q.length) continueBtn(area, "Susunod ▶", next); else done(); } });
          };
          next();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 5
  { icon: "📖", kicker: "Hakbang 5 · Ikalimang Balakid", title: "Balikan: Ang Kaarawan ni Nena",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Balikan natin ang kuwentong <b>“Ang Kaarawan ni Nena.”</b> Basahin ang mga pangungusap <b>nang may tatas</b>. Pansinin ang mga <span style='background:#ffe27a;padding:0 4px;border-radius:5px'>salitang kilos</span>!");
          const holder = el("div"); b.appendChild(holder);
          let i = 0;
          const part = () => {
            holder.innerHTML = "";
            const st = el("div", "story");
            if (i === 0) st.innerHTML = `<div class="story-title">${STORY_TITLE}</div><div class="story-author">${STORY_AUTHOR}</div>`;
            st.innerHTML += `<span class="group-badge">📖 Bahagi ${i + 1} / ${STORY_PARTS.length}</span><p>${highlightKilos(STORY_PARTS[i])}</p>`;
            holder.appendChild(st);
            if (i < STORY_PARTS.length - 1) continueBtn(holder, "Susunod na Bahagi ▶", () => { i++; part(); });
            else { setDone("lecture_done"); done(); }
            setTimeout(() => st.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
          };
          part();
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Tukuyin ang <b>salitang-ugat</b> ng mga salitang kilos. I-tap ang salita sa kaliwa, saka ang salitang-ugat nito sa kanan.");
          b.appendChild(el("div", "counter", "Unang pangkat (1 / 2)"));
          tapPair(b, [
            { a: "inimbitahan", b: "imbita" }, { a: "naglalaro", b: "laro" },
            { a: "kumakain", b: "kain" }, { a: "tumakbo", b: "takbo" },
          ], () => {
            showToast("Mahusay! 🎉");
            continueBtn(b, "Ikalawang Pangkat ▶", () => {
              b.innerHTML = "";
              owlSay("masaya", "Ikalawang pangkat na! Kaya mo 'yan! 💪");
              b.appendChild(el("div", "counter", "Ikalawang pangkat (2 / 2)"));
              tapPair(b, [
                { a: "hinabol", b: "habol" }, { a: "uminom", b: "inom" },
                { a: "tumalon", b: "talon" }, { a: "natumba", b: "tumba" },
              ], () => { showToast("Nalagpasan ang ikalimang balakid! 🎉"); done(); });
            });
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 6
  { icon: "🖼️", kicker: "Hakbang 6 · Ikaanim na Balakid", title: "Suriin ang Kilos sa Larawan",
    render(body, complete) {
      const PICS = [
        { scene: "👧📖", clue: "Hawak niya ang aklat at binabasa ito.", kilos: "nagbabasa", root: "basa",
          kopts: ["nagbabasa", "natutulog", "kumakain", "tumatakbo"], ropts: ["basa", "nagba", "basab", "saba"],
          sent: "Si Ana ay ____ ng aklat sa silid-aklatan.", sopts: ["nagbabasa", "basa", "basahan"] },
        { scene: "💃🎶", clue: "Gumagalaw siya kasabay ng tugtog.", kilos: "sumasayaw", root: "sayaw",
          kopts: ["sumasayaw", "umiiyak", "nagluluto", "naliligo"], ropts: ["sayaw", "suma", "sasa", "yaw"],
          sent: "Ang mga bata ay ____ ng tinikling sa programa.", sopts: ["sumasayaw", "sayaw", "sayawan"] },
        { scene: "🧑‍🍳🍳", clue: "Naghahanda siya ng pagkain sa kusina.", kilos: "nagluluto", root: "luto",
          kopts: ["nagluluto", "naglalaro", "sumusulat", "lumalangoy"], ropts: ["luto", "nagl", "lulu", "uto"],
          sent: "Si Nanay ay ____ ng adobo para sa hapunan.", sopts: ["nagluluto", "luto", "lutuan"] },
        { scene: "🏊🌊", clue: "Gumagalaw siya sa tubig gamit ang kamay at paa.", kilos: "lumalangoy", root: "langoy",
          kopts: ["lumalangoy", "tumatalon", "nagwawalis", "umaawit"], ropts: ["langoy", "luma", "lala", "goy"],
          sent: "Ang batang Pilipino ay ____ sa malinis na dagat.", sopts: ["lumalangoy", "langoy", "languyan"] },
      ];
      let i = 0;
      body.innerHTML = "";
      say(body, "owl", "masaya", "Nakapaskil sa pisara ang mga larawan. <b>Suriin ang kilos sa larawan</b>, gamitin ito sa pangungusap, at tukuyin ang <b>salitang-ugat</b>!");
      const area = el("div"); body.appendChild(area);
      const next = () => {
        area.innerHTML = "";
        const P = PICS[i];
        area.appendChild(el("div", "counter", `Larawan ${i + 1} / ${PICS.length}`));
        area.appendChild(el("div", "frame", `<div class="scene">${P.scene}</div><div class="clue">${P.clue}</div>`));
        const ko = shuffle(P.kopts);
        mcq(area, { q: "Anong kilos ang nasa larawan?", opts: ko, answer: ko.indexOf(P.kilos),
          onDone: () => {
            const so = shuffle(P.sopts);
            mcq(area, { q: `Gamitin sa pangungusap: <i>${P.sent.replace("____", "<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>")}</i>`, oneCol: true, opts: so, answer: so.indexOf(P.kilos),
              explain: P.sent.replace("____", `<b>${P.kilos}</b>`),
              onDone: () => {
                const ro = shuffle(P.ropts);
                mcq(area, { q: `Ano ang salitang-ugat ng <b>${P.kilos}</b>?`, opts: ro, answer: ro.indexOf(P.root),
                  explain: `<b>${P.kilos}</b> → <b>${P.root}</b>`,
                  onDone: () => { i++; if (i < PICS.length) continueBtn(area, "Susunod na Larawan ▶", next); else complete(); } });
              } });
          } });
      };
      next();
    } },

  // ---------------------------------------------------------------- 7
  { icon: "🎒", kicker: "Hakbang 7 · Huling Balakid · Pangkatang Gawain", title: "Ang Aming Gamit",
    render(body, complete) {
      const ITEMS = [
        { id: "lapis", e: "✏️", name: "Lapis", kilos: [["gumuhit", "guhit"], ["sumulat", "sulat"]] },
        { id: "ballpen", e: "🖊️", name: "Ballpen", kilos: [["sumulat", "sulat"], ["pumirma", "pirma"]] },
        { id: "notebook", e: "📓", name: "Notebook", kilos: [["nagbasa", "basa"], ["nagsulat", "sulat"]] },
        { id: "bag", e: "🎒", name: "Bag", kilos: [["nagdala", "dala"], ["nagbitbit", "bitbit"]] },
      ];
      let item = null, kilos = null, text = "", mode = "";
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Huling balakid na! 🚧 Pumili ang inyong pangkat ng isang <b>gamit</b>.");
          const grid = el("div", "place-grid");
          ITEMS.forEach(I => {
            const c = el("div", "place", `<span class="ico">${I.e}</span>${I.name}`);
            c.onclick = () => { if (grid.dataset.l) return; grid.dataset.l = "1"; sfx("tap"); c.classList.add("on"); item = I; done(); };
            grid.appendChild(c);
          });
          b.appendChild(grid);
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", `Ano ang <b>ginagawa</b> ninyo gamit ang <b>${item.name.toLowerCase()}</b>? Pumili ng <b>salitang kilos</b>.`);
          const area = el("div"); b.appendChild(area);
          mcq(area, { q: `${item.e} Anong kilos ang ginagawa ninyo gamit ito?`, opts: item.kilos.map(k => k[0]), answer: null,
            reply: (k, t) => `Magandang pili: <b>${t}</b>! ✨`,
            onDone: (k) => {
              kilos = item.kilos[k];
              say(area, "owl", "kalmado", `Ngayon, isulat ang inyong <b>pangungusap tungkol sa karanasan</b> sa paggamit ng ${item.name.toLowerCase()}. Gamitin ang salitang <b>${kilos[0]}</b>.`);
              const ta = el("textarea", "write");
              ta.placeholder = `Halimbawa: ${kilos[0].charAt(0).toUpperCase() + kilos[0].slice(1)} ako gamit ang aking ${item.name.toLowerCase()} kahapon.`;
              area.appendChild(ta);
              const row = el("div", "btn-row");
              const ok = el("button", "btn btn-check", "Tapos na ✔");
              ok.onclick = () => {
                const v = ta.value.trim();
                if (v.split(/\s+/).length < 4) { showToast("Magsulat ng isang buong pangungusap."); return; }
                if (!v.toLowerCase().includes(kilos[0])) { showToast(`Gamitin ang salitang “${kilos[0]}” sa pangungusap.`); return; }
                sfx("correct"); text = v; ta.disabled = true; ok.disabled = true; done();
              };
              row.appendChild(ok); area.appendChild(row);
              scrollDown(body);
            } });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Tukuyin ang <b>salitang kilos</b> at ang <b>salitang-ugat</b> nito sa inyong pangungusap.");
          const words = text.replace(/[.,!?]/g, "").split(/\s+/);
          const area = el("div"); b.appendChild(area);
          qText(area, "I-tap ang <b>salitang kilos</b> sa pangungusap:");
          const line = el("div", "sb-line");
          words.forEach(w => {
            const t = el("button", "tile", w);
            t.onclick = () => {
              if (line.dataset.l) return;
              if (w.toLowerCase() === kilos[0]) {
                line.dataset.l = "1"; sfx("correct"); t.style.background = "var(--green-light)";
                const opts = shuffle([kilos[1], kilos[0].slice(0, 3), kilos[0].slice(-3), kilos[1] + "an"]);
                mcq(area, { q: `Ano ang salitang-ugat ng <b>${kilos[0]}</b>?`, opts, answer: opts.indexOf(kilos[1]),
                  explain: `<b>${kilos[0]}</b> → <b>${kilos[1]}</b>`, onDone: () => done() });
              } else { sfx("wrong"); t.style.animation = "none"; void t.offsetWidth; t.style.animation = "shake 0.4s"; }
            };
            line.appendChild(t);
          });
          area.appendChild(line);
        },
        (b, done) => {
          say(b, "owl", "natatawa", "Paano ninyo ito <b>babasahin</b> sa harap ng klase? 🎤");
          const area = el("div"); b.appendChild(area);
          mcq(area, { q: "Piliin ang paraan ng pagbasa:", opts: ["📜 Patula", "🎵 Pakanta", "🕺 May kilos"], answer: null, reply: () => "",
            onDone: (m) => {
              mode = ["Patula", "Pakanta", "May kilos"][m];
              area.appendChild(el("div", "final-card", `<div class="fc-ico">${item.e}</div>
                <div class="stage-kicker">ANG AMING PANGUNGUSAP · ${mode.toUpperCase()}</div>
                <div class="fc-text">“${text.replace(/</g, "&lt;")}”</div>
                <span class="fc-tag">${kilos[0]} → ${kilos[1]}</span>`));
              localStorage.setItem(K("pangkat"), JSON.stringify({ item: item.id, kilos: kilos[0], root: kilos[1], text, mode }));
              say(area, "owl", "natatawa", `🎉 Basahin ito nang <b>${mode.toLowerCase()}</b>! Nalagpasan ninyo ang lahat ng balakid — <b>nakapasok na tayo sa Hardin ni Galaw!</b> 🌷🦋`);
              launchConfetti();
              done();
            } });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 8
  { icon: "🧑‍🤝‍🧑", kicker: "Gawain · Pares", title: "Hanapin ang Kapareha!",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Oras na ng <b>Gawain</b>! Gagawin ninyo ito <b>kasama ang kapareha at pangkat</b>. Basahin ang panuto at gawin ito sa klase. 🧑‍🤝‍🧑");
      body.appendChild(el("div", "task-head", "📋 PANUTO"));
      const ol = el("ol", "task-steps");
      [
        "Kunin ang <b>papel strip</b> sa ilalim ng iyong upuan. Basahin ang <b>kilos</b> na nakasulat dito.",
        "Hanapin ang kaklaseng may <b>kaparehong kilos</b> sa papel strip — siya ang iyong <b>kapareha</b>.",
        "Sabihin ninyo sa isa't isa ang <b>salitang kilos</b> at ang <b>salitang-ugat</b> nito.",
        "Sa pangkat, gumawa ng <b>pangungusap</b> gamit ang isang gamit sa mesa: <b>lapis, ballpen, notebook, o bag</b>.",
        "Basahin ang inyong sagot nang <b>patula, pakanta, o may kilos</b>! 🎤",
      ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.1}s`; ol.appendChild(li); });
      body.appendChild(ol);

      const strip = el("div", "paper-strips", `
        <div class="pstrip">✂️ tumakbo</div><div class="pstrip">✂️ tumakbo</div>
        <div class="pstrip alt">✂️ kumain</div><div class="pstrip alt">✂️ kumain</div>`);
      body.appendChild(el("div", "sub-text", "Halimbawa ng magkaparehong papel strip:"));
      body.appendChild(strip);
      body.appendChild(el("div", "task-help", `
        <div><b>💬 Maaaring sabihin:</b><br>“Ang salitang kilos ko ay <u>tumakbo</u>. Ang salitang-ugat nito ay <u>takbo</u>.”</div>
        <div><b>✏️ Halimbawang pangungusap:</b><br>“<u>Sumulat</u> kami ng tula gamit ang lapis.”<br>(salitang-ugat: <b>sulat</b>)</div>`));
      note(body, "🤝 <b>Paalala:</b> Magtulungan at gamitin nang maayos ang mga kagamitan.");

      const row = el("div", "btn-row");
      const b = el("button", "btn btn-next", "✅ Tapos na kami ng aking kapareha");
      b.onclick = () => {
        sfx("correct"); b.disabled = true; setDone("gawain_done");
        say(body, "owl", "natatawa", "Mahusay! 🎉 Handa na kayo sa <b>maikling pagsusulit</b>.");
        complete();
      };
      row.appendChild(b); body.appendChild(row);
    } },

  // ---------------------------------------------------------------- 9
  { icon: "📝", kicker: "Maikling Pagsusulit", title: "5-Item na Pagsusulit",
    render(body, complete) {
      // EKSAKTONG pagsusulit mula sa DLL. Susi: 1-takbo, 2-kain, 3-inom, 4-basa, 5-sayaw
      const QUIZ = [
        { w: "tumakbo", ans: "takbo" }, { w: "kumain", ans: "kain" }, { w: "uminom", ans: "inom" },
        { w: "nagbasa", ans: "basa" }, { w: "sumayaw", ans: "sayaw" },
      ];
      body.innerHTML = "";
      say(body, "owl", "kalmado", "<b>Panuto:</b> Isulat ang <b>salitang-ugat</b> ng salitang kilos. Sagutan ang <b>lahat</b>, saka pindutin ang <b>Ipasa</b>.");
      body.appendChild(el("div", "quiz-sheet-head", "Maikling Pagsusulit / 5-Item Formative Quiz<br><span>Panuto: Isulat ang salitang-ugat ng salitang kilos.</span>"));
      const sheet = el("div", "quiz-sheet");
      const inputs = [];
      const progress = el("div", "counter", `Nasagutan: 0 / ${QUIZ.length}`);
      const submit = el("button", "btn btn-check", "📤 Ipasa ang Sagot");
      submit.disabled = true;
      const refresh = () => {
        const n = inputs.filter(x => x.value.trim()).length;
        progress.textContent = `Nasagutan: ${n} / ${QUIZ.length}`;
        submit.disabled = n < QUIZ.length;
      };
      QUIZ.forEach((Q, i) => {
        const item = el("div", "quiz-item fill");
        item.innerHTML = `<div class="quiz-q"><span class="qn">${i + 1}.</span> <b>${Q.w}</b> —</div>`;
        const inp = el("input", "fill-in");
        inp.type = "text"; inp.autocomplete = "off"; inp.spellcheck = false; inp.placeholder = "salitang-ugat";
        inp.oninput = () => { item.classList.toggle("answered", !!inp.value.trim()); refresh(); };
        inp.onkeydown = (e) => { if (e.key === "Enter") { const nx = inputs[i + 1]; if (nx) nx.focus(); else if (!submit.disabled) submit.click(); } };
        item.querySelector(".quiz-q").appendChild(inp);
        item.appendChild(el("div", "feedback"));
        inputs.push(inp);
        sheet.appendChild(item);
      });
      body.appendChild(sheet);
      body.appendChild(progress);
      const row = el("div", "btn-row");
      submit.onclick = () => showConfirm("Sigurado ka na ba sa iyong mga sagot? Hindi na ito mapapalitan pagkatapos ipasa.", grade);
      row.appendChild(submit); body.appendChild(row);

      function grade() {
        submit.remove(); progress.remove();
        let score = 0;
        const answers = [];
        [...sheet.children].forEach((item, i) => {
          const Q = QUIZ[i], inp = inputs[i], fb = item.querySelector(".feedback");
          const v = inp.value.trim().toLowerCase().replace(/[^a-zñ-]/g, "");
          answers.push(v);
          inp.disabled = true;
          if (v === Q.ans) { score++; inp.classList.add("right"); fb.className = "feedback good"; fb.textContent = "✅ Tama!"; }
          else { inp.classList.add("wrong"); fb.className = "feedback bad"; fb.innerHTML = `❌ Ang tamang sagot ay <b>${Q.ans}</b>`; }
        });
        let stars = 1;
        if (score === QUIZ.length) stars = 3;
        else if (score >= 3) stars = 2;
        const prev = parseInt(localStorage.getItem(K("stars")) || "0", 10);
        localStorage.setItem(K("stars"), String(Math.max(prev, stars)));
        localStorage.setItem(K("score"), String(score));
        localStorage.setItem(K("quiz_answers"), JSON.stringify(answers));
        setDone("test_done");
        if (window.WG) WG.lessonFinish(`w${WEEK_NUM}_d${DAY_NUM}`, stars);
        const res = el("div", "result", `<div class="score">${score} / ${QUIZ.length} ang tama!</div>
          <div class="stars">${"⭐".repeat(stars)}${"☆".repeat(3 - stars)}</div>
          <div class="sub-text">Susi sa Pagwawasto: 1-takbo, 2-kain, 3-inom, 4-basa, 5-sayaw</div>`);
        body.insertBefore(res, sheet);
        say(body, "owl", score >= 4 ? "natatawa" : "kalmado",
          score >= 4 ? `🎉 Napakahusay! <b>${score}/5</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Tingnan ang tamang sagot sa ibaba. May huling gawain pa — ang <b>Takdang-Aralin</b>.`);
        if (score >= 4) launchConfetti();
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 10
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Ang Aking Karanasan",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. Gawin ito sa bahay at ipasa sa susunod na pagkikita. 🏠");
      body.appendChild(el("div", "task-head", "✍️ ANG AKING KARANASAN"));
      body.appendChild(el("p", "task-lead", "Sumulat ng <b>maikling talata (3–5 pangungusap)</b> na naglalarawan ng iyong karanasan <b>tungkol sa sarili o sa ating bansa</b>. Gumamit ng <b>salitang kilos</b>. Pagkatapos, isulat ang tatlong salitang kilos na ginamit mo at ang <b>salitang-ugat</b> ng bawat isa."));
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();

      body.appendChild(el("label", "hw-label", "1. Ang aking maikling talata:"));
      const ta = el("textarea", "write");
      ta.rows = 5;
      ta.placeholder = "Halimbawa: Noong Sabado, naglaro kami ng patintero sa plaza. Tumakbo ako nang mabilis para hindi mataya. Pagkatapos, uminom kami ng malamig na tubig. Masaya ako dahil nakapaglaro ako ng larong Pilipino.";
      ta.value = saved.talata || "";
      body.appendChild(ta);

      body.appendChild(el("label", "hw-label", "2. Mga salitang kilos na ginamit ko at ang salitang-ugat nito:"));
      const tbl = el("div", "hw-table");
      tbl.innerHTML = `<div class="hw-th">Salitang Kilos</div><div class="hw-th">Salitang-Ugat</div>`;
      const pairs = [];
      for (let i = 0; i < 3; i++) {
        const k = el("input", "fill-in"); k.placeholder = ["hal. naglaro", "hal. tumakbo", "hal. uminom"][i];
        const u = el("input", "fill-in"); u.placeholder = ["hal. laro", "hal. takbo", "hal. inom"][i];
        const sv = (saved.pairs || [])[i] || {};
        k.value = sv.kilos || ""; u.value = sv.ugat || "";
        tbl.appendChild(k); tbl.appendChild(u);
        pairs.push([k, u]);
      }
      body.appendChild(tbl);

      const row = el("div", "btn-row");
      const b = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      b.onclick = () => {
        const talata = ta.value.trim();
        const sentences = talata.split(/[.!?]+/).filter(x => x.trim().split(/\s+/).length >= 3);
        if (sentences.length < 3) { showToast("Sumulat ng hindi bababa sa 3 pangungusap."); ta.focus(); return; }
        const data = pairs.map(([k, u]) => ({ kilos: k.value.trim(), ugat: u.value.trim() }));
        const empty = data.findIndex(d => !d.kilos || !d.ugat);
        if (empty !== -1) { showToast("Punan ang lahat ng salitang kilos at salitang-ugat."); (data[empty].kilos ? pairs[empty][1] : pairs[empty][0]).focus(); return; }
        localStorage.setItem(K("hw"), JSON.stringify({ talata, pairs: data }));
        setDone("assignment_done");
        sfx("correct");
        [ta, ...pairs.flat()].forEach(x => x.disabled = true);
        b.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave ang iyong takdang-aralin! Pindutin ang <b>Tapusin</b> para bumalik sa Linggo 3.");
        launchConfetti();
        complete();
      };
      row.appendChild(b); body.appendChild(row);
    } },
];

// =====================================================================
// PAGSULAT NANG KABIT-KABIT SA PISARA — ang guro ang magsusuri
// Ipinapakita ang modelo ng bawat salita (kabit-kabit + karaniwang letra).
// Isusulat ng mag-aaral sa pisara; ang GURO ang magmamarka ng "Tama".
// =====================================================================
function boardWriting(parent, words, onDone) {
  parent.appendChild(el("div", "task-head", "📋 PANUTO"));
  const ol = el("ol", "task-steps");
  [
    "Basahin nang malakas at <b>may tatas</b> ang salita.",
    "Pumunta sa <b>pisara</b> at isulat ang salita sa paraang <b>kabit-kabit</b>. Gayahin ang modelo sa ibaba.",
    "Hintayin ang <b>guro</b> na suriin ang iyong isinulat.",
  ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.1}s`; ol.appendChild(li); });
  parent.appendChild(ol);

  const grid = el("div", "board-grid");
  let checked = 0;
  words.forEach((w, i) => {
    const card = el("div", "bw-card");
    card.style.animationDelay = `${i * 0.08}s`;
    card.innerHTML = `<div class="bw-print">${w}</div><div class="bw-cursive">${w}</div>`;
    const btn = el("button", "btn btn-soft bw-check", "👩‍🏫 Tama (guro)");
    btn.onclick = () => {
      if (card.classList.contains("ok")) {           // maaaring bawiin ng guro
        card.classList.remove("ok"); btn.textContent = "👩‍🏫 Tama (guro)"; checked--; return;
      }
      sfx("correct");
      card.classList.add("ok"); btn.textContent = "✅ Nasuri na";
      checked++;
      if (checked === words.length && !grid.dataset.done) {
        grid.dataset.done = "1";
        owlSay("natatawa", "Napakahusay ng inyong pagsulat nang kabit-kabit sa pisara! ✨ Nasuri na ng guro ang lahat.");
        onDone();
      }
    };
    card.appendChild(btn);
    grid.appendChild(card);
  });
  parent.appendChild(grid);
  note(parent, "👩‍🏫 <b>Para sa guro:</b> Pindutin ang <b>“Tama”</b> sa bawat salita kapag wasto na ang pagkakasulat ng mag-aaral sa pisara. Pindutin muli para bawiin.");
}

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
    showPopup("🎉 Tapos na ang Araw 4!\nNakapasok ka sa Hardin ni Galaw at natutuhan mo ang salitang kilos at salitang-ugat. Huwag kalimutang ipasa ang iyong takdang-aralin!", "Bumalik sa Linggo 3 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w3_d4" });
});
