// =====================================================================
// LINGGO 4 · ARAW 3 — "Ang Kalabaw at ang Kabayo" (Posibleng Wakas)
// DLL MATATAG Filipino 3, Q1 — Ikatlong Sesyon
// Parehong disenyo, background (term1), at guro (Guro Kuneho) ng Araw 1.
// Mas nakatuon sa ARALIN; tap lamang ang mga laro. Ang pagsulat ng wakas
// ay PANUTO lamang — gagawin sa sagutang papel.
//   0  Isagawa: pagsunod-sunurin ang mga larawan (batas-trapiko)
//   1  Ilahad ang layunin: "Paano ka pumapasok sa paaralan?" + iba't ibang wakas
//   2  Paghawan ng balakid: inilulan, paglalakbay, ipinataw, iginupo, pasan
//   3  Pagbasa: video + kuwento
//   4  Talakayan: tauhan, sitwasyon, ginawa ni Kabayo, wakas, saloobin
//   5  Aralin: ano ang wakas + paano magbigay ng posibleng wakas
//   6  Think-Pair-Share (kuwento ni Andoy) + pangkatang wakas (Gil, Francis, Karl)
//   7  Gawain (pares) — panuto lamang
//   8  Maikling Pagsusulit (lahat sabay-sabay) — Susi: B, A, B, A, A
//   9  Takdang-Aralin: ikuwento sa pamilya + masaya/malungkot na wakas
// =====================================================================

const WEEK_NUM = 4;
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
function goBack() { window.location.href = "../../week4.html"; }

// ---------------- mga tauhan (guide) ----------------
const FACES = {
  // Guro ngayong araw: si GURO KUNEHO (rabbit). Ang mga ekspresyon ng dating
  // kuwago ay itinutugma sa mga larawang mayroon ang kuneho.
  owl:  { name: "Guro Kuneho", emoji: "🐰",
          img: (e) => `${ASSETS}expressions/rabbit-${({ masaya: "natutuwa", kalmado: "natutuwa", "nag-iisip": "nalilito",
                                                          natatawa: "natatawa", nagulat: "nalilito", mahiyain: "mahiyain" })[e] || "natutuwa"}.png` },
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
// Si Guro Kuneho → nasa guide dock (labas ng card), pinapalitan ang linya.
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

// "Ang Kalabaw at ang Kabayo" — teksto mula sa guro + video
const STORY_TITLE = "Ang Kalabaw at ang Kabayo";
const STORY_AUTHOR = "Pabula";
const STORY_VIDEO = "https://res.cloudinary.com/kldteiba/video/upload/v1789781369/kalabaw_at_kabayo.mp4";
const STORY_PARTS = [
  { art: "👨‍🌾🐎🐃",
    text: "Isang magsasaka ang nais manirahan sa ibang bayan kaya isang araw ay inipon niya ang kaniyang mga gamit at inilulan sa kaniyang alagang kabayo at kalabaw. Maaga pa ay sinimulan na nila ang mahabang paglalakbay." },
  { art: "🐃😓📦",
    text: "Makaraan ang ilang oras, nakaramdam ng matinding pagod at panghihina ang kalabaw dahil sa bigat ng kaniyang pasang gamit. “Kaibigang kabayo, di hamak na mas mabigat ang pasan kong gamit kaysa sa iyo. Maaari bang tulungan mo ako at pasanin mo ’yung iba?” pakiusap ng kalabaw." },
  { art: "🐎💨🙄",
    text: "“Aba, ’yan ang ipinataw sa iyong balikat ng ating amo kaya pagtiisan mo,” anang kabayo na lalo pang binilisan ang paglalakad." },
  { art: "🐃🥵☀️",
    text: "“Parang awa mo na tulungan mo ako. Di ko na kakayanin ang bigat ng dala ko. Nanghihina ako. Alam mo namang kailangan kong magpalamig sa ilog kapag ganito katindi ang init ng araw dahil madaling mag-init ang katawan ko,” pakiusap pa rin ng kalabaw. “Bahala ka sa buhay mo,” naiinis na sagot ng kabayo." },
  { art: "☀️🐃💔",
    text: "Makaraan pa ang isang oras at lalong tumindi ang init ng araw. Hindi nagtagal, ang kalabaw ay iginupo ng bigat ng kaniyang dala at siya ay pumanaw." },
  { art: "👨‍🌾📦🐎😣",
    text: "Nang makita ng magsasaka ang nangyari ay kinuha niya ang lahat ng gamit na pasan ng kalabaw at inilipat sa kabayo na bahagya namang makalakad dahil sa naging napakabigat ng kaniyang mga dalahin. “Kung tinulungan ko sana si kasamang Kalabaw ay hindi naging ganito kabigat ang pasan ko ngayon,” may pagsisising bulong ng kabayo sa kaniyang sarili." },
];
function highlightVocab(text) {
  return text.replace(/\b(inilulan|paglalakbay|ipinataw|iginupo|pasan|pasang|dalahin)\b/gi, '<span class="hfw">$1</span>');
}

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

// Pagsusunod-sunod ng larawan (tap para lagyan ng bilang)
function sequenceTask(parent, frames, onDone) {
  const grid = el("div", "seq-grid");
  const order = [];
  const cards = shuffle(frames.map((f, i) => ({ ...f, idx: i })));
  const fb = el("div", "feedback");
  const row = el("div", "btn-row");
  const reset = el("button", "btn btn-soft", "↺ Ulitin");
  const chk = el("button", "btn btn-check", "Suriin ✔");
  cards.forEach(c => {
    const d = el("button", "seq-card", `<span class="seq-num"></span><span class="ico">${c.e}</span>${c.t}`);
    d.onclick = () => {
      if (grid.dataset.done || d.classList.contains("picked")) return;
      sfx("tap"); order.push(c.idx);
      d.classList.add("picked"); d.querySelector(".seq-num").textContent = order.length;
    };
    grid.appendChild(d);
  });
  reset.onclick = () => {
    if (grid.dataset.done) return;
    order.length = 0;
    grid.querySelectorAll(".seq-card").forEach(d => { d.classList.remove("picked", "wrong"); d.querySelector(".seq-num").textContent = ""; });
    fb.textContent = "";
  };
  chk.onclick = () => {
    if (order.length < frames.length) { showToast("Lagyan ng bilang ang lahat ng larawan."); return; }
    if (order.every((v, i) => v === i)) {
      sfx("correct"); grid.dataset.done = "1"; reset.disabled = true; chk.disabled = true;
      grid.querySelectorAll(".seq-card").forEach(d => d.classList.add("right"));
      fb.className = "feedback good"; fb.innerHTML = "✅ Tama ang pagkakasunod-sunod!";
      onDone();
    } else {
      sfx("wrong"); fb.className = "feedback bad"; fb.innerHTML = "❌ Hindi pa tama. Pindutin ang ↺ Ulitin at subukan muli.";
      owlSay("nag-iisip", "Hmm. 💡 Isipin: Ano ang <b>unang</b> nangyari? Ano ang <b>huli</b> — ang <b>wakas</b>?");
    }
  };
  parent.appendChild(grid);
  row.appendChild(reset); row.appendChild(chk);
  parent.appendChild(row); parent.appendChild(fb);
}

// =====================================================================
// MGA HIMPILAN — "Ang Posibleng Wakas"
// =====================================================================
// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 5, icon: "🧑‍🏫", title: "Paano Magbigay ng Posibleng Wakas?",
  intro: "Pag-aralan natin nang <b>mabuti</b> kung paano magbigay ng <b>posibleng wakas</b> — hakbang-hakbang! 🏁",
  steps: [
    { h: "Ano ang Wakas?",
      html: "Ang <b>wakas</b> ay ang <b>huling bahagi</b> ng kuwento. Dito natin nalalaman ang <b>kinalabasan</b> — nalutas ba ang problema? Ano ang nangyari sa mga tauhan? Ang mabuting wakas ay <b>nag-iiwan ng aral</b>." },
    { h: "Simula, Gitna, Wakas",
      cols: [
        { t: "🌱 Simula", items: ["Ipinakikilala ang <b>tauhan</b> at <b>tagpuan</b>", "Lumipat ng bayan ang magsasaka kasama ang kalabaw at kabayo."] },
        { t: "⛰️ Gitna", items: ["Lumalabas ang <b>suliranin</b>", "Pagod na pagod ang kalabaw; ayaw tumulong ng kabayo."] },
        { t: "🏁 Wakas", items: ["Ang <b>kinalabasan</b>", "Pumanaw ang kalabaw; si kabayo ang nagpasan ng lahat."] },
      ] },
    { h: "Tatlong Tanong para sa Posibleng Wakas",
      list: [
        "<b>Ano ang nangyari?</b> Alalahanin ang mga pangyayari.",
        "<b>Ano ang ginawa o pinasiyahan ng tauhan?</b> Mabuti ba o hindi?",
        "<b>Ano ang aral?</b> Ano ang dapat matutuhan?",
        "Saka buuin ang wakas — <b>nakabatay sa pangyayari</b>, hindi basta hula.",
      ] },
    { h: "Mga Halimbawa",
      ex: [
        { s: "Araw-araw dinidiligan ni Ana ang kaniyang mga halaman…", n: "🏁 Posibleng wakas: <b>Lumago at namunga ang mga halaman</b> — dahil inalagaan ang mga ito." },
        { s: "Hindi nakinig si Ben sa paalala na mag-ingat sa basang sahig…", n: "🏁 Posibleng wakas: <b>Nadulas siya</b> — dahil hindi siya nag-ingat." },
      ] },
    { h: "Subukan Natin", q: "Nag-aral nang mabuti si Lito bago ang pagsusulit. Ano ang <b>posibleng wakas</b>?",
      opts: ["Nakakuha siya ng mataas na marka.", "Nakalimutan niya ang lahat.", "Hindi siya pinapasok sa paaralan."], a: 0, oneCol: true,
      ex: "Dahil <b>nag-aral</b> siya, ang posibleng wakas ay <b>mataas na marka</b>.", hint: "Ano ang karaniwang bunga ng pag-aaral nang mabuti?" },
  ],
  tandaan: "Ang <b>wakas</b> ang <b>kinalabasan</b> ng kuwento. Sa pagbibigay ng posibleng wakas, tingnan ang <b>pangyayari</b>, ang <b>pasiya ng tauhan</b>, at ang <b>aral</b>.",
};
const BALIK_ARAL = {
  cards: [
    { icon: "🐃", t: "Ang Kalabaw at ang Kabayo", d: "Humingi ng tulong ang <b>pagod na kalabaw</b>, pero <b>hindi tumulong</b> ang kabayo. Pumanaw ang kalabaw at si kabayo ang nagpasan ng lahat — <b>nagsisi</b> siya." },
    { icon: "🏁", t: "Wakas", d: "Bahagi ng kuwento na naglalahad ng <b>solusyon</b> o <b>kinalabasan</b>." },
    { icon: "🔀", t: "Iba't Ibang Wakas", d: "Nagbabago ang wakas ayon sa <b>kilos at pasiya</b> ng tauhan: masaya, malungkot, o may aral." },
    { icon: "🔤", t: "Magkasingkahulugan", d: "<b>inilulan</b> = isinakay · <b>paglalakbay</b> = pagbibiyahe · <b>iginupo</b> = dinaig" },
  ],
  qs: [
    { q: "Ano ang aral ng “Ang Kalabaw at ang Kabayo”?", oneCol: true, opts: ["Tumulong sa kapwa na nangangailangan", "Huwag nang maglakbay kailanman", "Bilisan ang paglalakad sa daan"], a: 0,
      ex: "Kung tumulong ang kabayo, <b>gumaan sana ang pasanin</b> nilang dalawa." },
    { q: "Ano ang kasingkahulugan ng <b>iginupo</b>?", opts: ["dinaig", "tinulungan", "pinalakas"], a: 0, ex: "<b>Iginupo</b> = <b>dinaig</b>." },
    { q: "Tinulungan ni Marco ang matanda sa pagtawid. Ano ang posibleng wakas?", oneCol: true,
      opts: ["Nagpasalamat ang matanda.", "Napagalitan si Marco.", "Naligaw ang matanda."], a: 0, ex: "Ang mabuting gawa ay may <b>mabuting wakas</b>." },
    { q: "Saang bahagi ng kuwento makikita ang <b>kinalabasan</b>?", opts: ["Wakas", "Simula", "Pamagat"], a: 0, ex: "Sa <b>wakas</b> natin nalalaman ang kinalabasan." },
  ],
};

const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🚦", kicker: "Isagawa · Pang-araw-araw na Gawain", title: "Ayusin ang mga Larawan", game: true,
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Magandang araw! 🌞 <b>Pagsunod-sunurin</b> ang mga larawan upang makabuo ng kuwento. I-tap ang mga larawan ayon sa <b>tamang ayos</b> (1 hanggang 4).");
          sequenceTask(b, [
            { e: "🎒🚶", t: "Naglakad si Mila papunta sa paaralan." },
            { e: "🚦🔴", t: "Huminto siya sa tawiran dahil pula ang ilaw." },
            { e: "🚸🟢", t: "Tumawid siya sa pedestrian lane nang maging berde ang ilaw." },
            { e: "🏫😊", t: "Ligtas siyang nakarating sa paaralan." },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Iulat natin ang nabuong kuwento! Ngayon, sagutin ang mga tanong.");
          const area = el("div"); b.appendChild(area);
          const o1 = ["Ang wastong pagsunod sa batas-trapiko", "Ang paglalaro sa kalsada", "Ang pagbili sa tindahan", "Ang pagtulog sa bahay"];
          const s1 = shuffle(o1);
          mcq(area, { q: "Ano ang ipinapakita ng mga larawan?", oneCol: true, opts: s1, answer: s1.indexOf(o1[0]),
            onDone: () => {
              const o2 = ["Maaaring maaksidente siya at hindi makarating nang ligtas", "Mas mabilis siyang makararating nang ligtas", "Wala namang mangyayari", "Bibigyan siya ng premyo"];
              const s2 = shuffle(o2);
              mcq(area, { q: "Ano ang maaaring mangyari kung <b>hindi susundin</b> ang batas-trapiko?", oneCol: true, opts: s2, answer: s2.indexOf(o2[0]),
                onDone: () => {
                  say(area, "owl", "kalmado", "Tama! Nakita mo? <b>Iba ang magiging wakas</b> kapag iba ang ginawa ng tauhan. Ang huling larawan ang <b>wakas</b> ng kuwento. 🏁");
                  done();
                } });
            } });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "🎯", kicker: "Ilahad ang Layunin", title: "Iba't Ibang Wakas",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "<b>Sa paanong paraan ka pumapasok sa paaralan?</b> 🏫");
          const area = el("div"); b.appendChild(area);
          mcq(area, { q: "Paano ka pumapasok sa paaralan?", opts: ["🚶 Naglalakad", "🛺 Sumasakay ng traysikel", "🚙 Sumasakay ng dyip", "🏍️ Inihahatid ng magulang"], answer: null,
            reply: () => "Salamat! 😊 Ibahagi rin ito sa iyong <b>katabi</b>. Pareho ba kayo?",
            onDone: () => {
              panuto(area, "👥 PAGBABAHAGINAN SA KATABI", [
                "Sabihin sa iyong <b>katabi</b> kung paano ka pumapasok sa paaralan.",
                "Pag-usapan: Ano ang <b>maaaring mangyari</b> kung ikaw ay maingat? Kung hindi ka maingat?",
              ]);
              doneButton(area, "✅ Nakapagbahagi na kami", () => done());
            } });
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Ang <b>wakas ng kuwento</b> ay maaaring <b>mag-iba</b> batay sa <b>kilos at pasiya ng tauhan</b>. Tingnan ang halimbawa — piliin ang pasiya ni Leo!");
          b.appendChild(el("div", "story-start", "🧒⚽ Naglalaro ng bola si Leo nang makita niyang nahulog ang mga aklat ng isang matanda."));
          const choices = el("div", "fork");
          const paths = [
            { t: "🤝 Tinulungan niya ang matanda", end: "Nagpasalamat ang matanda at natuwa si Leo. <b>Masayang wakas!</b> 😊", cls: "happy" },
            { t: "🙈 Hindi niya ito pinansin", end: "Nahirapan ang matanda at nakonsensiya si Leo. <b>Malungkot na wakas.</b> 😔", cls: "sad" },
          ];
          let seen = 0;
          paths.forEach(p => {
            const c = el("button", "fork-btn", p.t);
            c.onclick = () => {
              if (c.dataset.s) return;
              c.dataset.s = "1"; sfx("tap");
              c.insertAdjacentHTML("afterend", `<div class="fork-end ${p.cls}">🏁 ${p.end}</div>`);
              seen++;
              if (seen === paths.length) { owlSay("natatawa", "Nakita mo? <b>Iisang simula</b>, pero <b>magkaibang wakas</b> — dahil sa <b>pasiya</b> ng tauhan!"); done(); }
              else owlSay("masaya", "Ngayon, i-tap ang isa pang pasiya!");
            };
            const col = el("div", "fork-col"); col.appendChild(c); choices.appendChild(col);
          });
          b.appendChild(choices);
        },
        (b, done) => {
          say(b, "owl", "masaya", "Narito ang ating mga <b>layunin</b> ngayong araw:");
          const ul = el("ul", "obj-list");
          [
            "📖 Makikilala ang kahulugan ng mga <b>salitang magkasingkahulugan</b>.",
            "🏁 Maibibigay ang <b>posibleng wakas</b> ng kuwentong-bayan.",
            "✏️ Makabubuo ng <b>maikling talata</b> gamit ang payak na pangungusap sa pagpapahayag ng reaksiyon.",
            "🗣️ Mababasa nang may <b>tatas</b> ang mga pangungusap.",
          ].forEach((t, k) => { const li = el("li", "", t); li.style.animationDelay = `${k * 0.12}s`; ul.appendChild(li); });
          b.appendChild(ul);
          done();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "🔤", kicker: "Paghawan ng Balakid", title: "Mga Salitang Magkasingkahulugan",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "nag-iisip", "<b>Ipagtambal</b> ang mga salitang <b>magkasingkahulugan</b>. I-tap ang salita sa kaliwa, saka ang katumbas nito sa kanan.");
          tapPair(b, [
            { a: "inilulan", b: "isinakay" }, { a: "paglalakbay", b: "pagbibiyahe" }, { a: "ipinataw", b: "ihinatol" },
            { a: "iginupo", b: "dinaig" }, { a: "pasan", b: "dalahin" },
          ], () => { showToast("Naitambal mo lahat! 🎉"); done(); });
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Gamitin natin ang mga salita sa <b>pangungusap</b>. Piliin ang kasingkahulugan ng salitang may salungguhit.");
          const Q = [
            { s: "<u>Inilulan</u> ng magsasaka ang mga gamit sa kalabaw.", ans: "isinakay", opts: ["isinakay", "itinapon", "ibinenta", "itinago"] },
            { s: "Mahaba ang kanilang <u>paglalakbay</u> papunta sa ibang bayan.", ans: "pagbibiyahe", opts: ["pagbibiyahe", "pagtulog", "paglalaro", "pagkain"] },
            { s: "Ang kalabaw ay <u>iginupo</u> ng bigat ng kaniyang dala.", ans: "dinaig", opts: ["dinaig", "tinulungan", "pinasaya", "pinalakas"] },
          ];
          const area = el("div"); b.appendChild(area);
          let i = 0;
          const next = () => {
            area.innerHTML = "";
            const q = Q[i], opts = shuffle(q.opts);
            area.appendChild(el("div", "counter", `Pangungusap ${i + 1} / ${Q.length}`));
            area.appendChild(el("div", "vocab-sentence", q.s));
            mcq(area, { q: "Ano ang <b>kasingkahulugan</b>?", opts, answer: opts.indexOf(q.ans), explain: `<b>${q.ans}</b>`,
              onDone: () => { i++; if (i < Q.length) continueBtn(area, "Susunod ▶", next); else done(); } });
          };
          next();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 3
  { icon: "📖", kicker: "Pagbasa", title: "Ang Kalabaw at ang Kabayo",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Panoorin muna natin ang kuwentong <b>“Ang Kalabaw at ang Kabayo.”</b> 🎬 Pagkatapos, babasahin natin ito nang <b>malakas</b>.");
      const vwrap = el("div", "story-video");
      const v = el("video");
      v.src = STORY_VIDEO; v.controls = true; v.playsInline = true; v.preload = "metadata";
      v.setAttribute("controlsList", "nodownload");
      vwrap.appendChild(v); body.appendChild(vwrap);
      body._cleanup = () => { try { v.pause(); } catch (e) {} };
      const holder = el("div");
      let i = 0;
      const part = () => {
        holder.innerHTML = "";
        const P = STORY_PARTS[i];
        const st = el("div", "story");
        if (i === 0) st.innerHTML = `<div class="story-title">${STORY_TITLE}</div><div class="story-author">${STORY_AUTHOR}</div>`;
        st.innerHTML += `<span class="group-badge">📖 Bahagi ${i + 1} / ${STORY_PARTS.length}</span><div class="story-art">${P.art}</div><p>${highlightVocab(P.text)}</p>`;
        holder.appendChild(st);
        if (i < STORY_PARTS.length - 1) continueBtn(holder, "Susunod na Bahagi ▶", () => { i++; part(); });
        else { setDone("lecture_done"); owlSay("natatawa", "Tapos na ang kuwento! Ang galing ng inyong pagbasa! 👏"); complete(); }
        setTimeout(() => st.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
      };
      continueBtn(body, "📖 Simulan ang Pagbasa nang Malakas", () => {
        v.pause(); vwrap.remove();
        owlSay("masaya", "Basahin natin nang malakas ang kuwento. Pansinin ang mga <span style='background:#ffe27a;padding:0 4px;border-radius:5px'>bagong salita</span>!");
        body.appendChild(holder);
        part();
      });
    } },

  // ---------------------------------------------------------------- 4
  { icon: "💬", kicker: "Talakayan", title: "Pag-usapan ang Kuwento",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "nag-iisip", "Pag-usapan natin ang kuwento. Sagutin ang mga tanong.");
      const area = el("div"); body.appendChild(area);
      const steps = [
        () => { area.appendChild(el("div", "counter", "Tanong 1 / 5"));
          multiPick(area, { q: "Sino-sino ang mga <b>tauhan</b> sa kuwento?",
            opts: [{ t: "👨‍🌾 Magsasaka", ok: true }, { t: "🐃 Kalabaw", ok: true }, { t: "🐎 Kabayo", ok: true }, { t: "🐜 Langgam", ok: false }, { t: "🦗 Tipaklong", ok: false }],
            explain: "Ang magsasaka, ang kalabaw, at ang kabayo.", onDone: nextQ }); },
        () => { const o = ["Pagod at nanghihina dahil sa bigat ng kaniyang pasang gamit", "Masaya at malakas", "Naglalaro sa ilog", "Natutulog sa kuwadra"], s = shuffle(o);
          mcq(area, { counter: "Tanong 2 / 5", q: "Ano ang <b>sitwasyon ni Kalabaw</b>?", oneCol: true, opts: s, answer: s.indexOf(o[0]),
            explain: "Mabigat ang kaniyang pasan at mainit pa ang araw.", onDone: nextQ }); },
        () => { const o = ["Hindi niya tinulungan si Kalabaw at binilisan pa ang lakad", "Tinulungan niya si Kalabaw", "Dinala niya si Kalabaw sa ilog", "Tinawag niya ang magsasaka"], s = shuffle(o);
          mcq(area, { counter: "Tanong 3 / 5", q: "Ano ang <b>ginawa ni Kabayo</b>?", oneCol: true, opts: s, answer: s.indexOf(o[0]),
            explain: "Sinabi pa niyang “Bahala ka sa buhay mo.”", onDone: nextQ }); },
        () => { const o = ["Pumanaw si Kalabaw at inilipat kay Kabayo ang lahat ng dala", "Nakarating silang lahat nang masaya", "Tumakas si Kabayo", "Bumalik sila sa dating bayan"], s = shuffle(o);
          mcq(area, { counter: "Tanong 4 / 5", q: "Ano ang naging <b>wakas</b> ng kuwento?", oneCol: true, opts: s, answer: s.indexOf(o[0]),
            explain: "Si Kabayo pa rin ang nagpasan ng lahat — at nagsisi siya.", onDone: nextQ }); },
        () => mcq(area, { counter: "Tanong 5 / 5", q: "Ano ang iyong <b>saloobin</b> tungkol sa nangyari?", oneCol: true,
            opts: ["😢 Nalungkot ako para kay Kalabaw", "😠 Nainis ako kay Kabayo", "🤔 Natuto ako na dapat tumulong sa kapwa", "💭 Lahat ng ito"], answer: null,
            reply: () => "Salamat sa pagbabahagi! Tama — mahalagang <b>tumulong sa kapwa</b>. 💛", onDone: () => complete() }),
      ];
      let i = 0;
      function nextQ() { i++; continueBtn(area, "Susunod na Tanong ▶", () => { area.innerHTML = ""; steps[i](); }); }
      steps[0]();
    } },

  // ---------------------------------------------------------------- 5
  { icon: "🏁", kicker: "Aralin", title: "Ano ang Wakas?",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Ang <b>wakas</b> ay <b>bahagi ng kuwento na naglalahad ng solusyon o kinalabasan</b>. I-tap ang bawat kard para matuto pa!");
          b.appendChild(el("div", "def-card", "🏁 <b>WAKAS</b><br>bahagi ng kuwento na naglalahad ng <b>solusyon</b> o <b>kinalabasan</b>"));
          flipCards(b, [
            { big: "😊", t: "Masayang Wakas", back: "Nalutas ang suliranin at masaya ang mga tauhan." },
            { big: "😔", t: "Malungkot na Wakas", back: "Hindi maganda ang kinalabasan — tulad ng nangyari kay Kalabaw." },
            { big: "💡", t: "Nag-iiwan ng Aral", back: "Masaya man o malungkot, ang wakas ay <b>dapat mag-iwan ng aral</b>." },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "masaya", "Paano ba magbigay ng <b>posibleng wakas</b>? Sundin ang tatlong hakbang na ito:");
          const steps = el("div", "wakas-steps");
          steps.innerHTML = `
            <div class="ws-step"><span>1</span>📌 Alamin ang mga <b>pangyayari</b> sa kuwento.</div>
            <div class="ws-step"><span>2</span>🧍 Tingnan ang <b>kilos at pasiya</b> ng tauhan.</div>
            <div class="ws-step"><span>3</span>💡 Isipin ang <b>aral</b> ng kuwento.</div>`;
          b.appendChild(steps);
          note(b, "⚠️ Tandaan: Ang posibleng wakas ay <b>nakabatay sa pangyayari at aral</b> — <b>hindi lamang hula</b>!");
          done();
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Subukan natin! Kung <b>binago</b> ni Kabayo ang kaniyang pasiya...");
          const o = ["Magkasama silang makararating nang ligtas sa bagong bayan", "Mas mabilis na mapapagod si Kabayo at iiwan niya ang magsasaka", "Mawawala ang lahat ng gamit", "Tatakbo palayo si Kalabaw"], s = shuffle(o);
          const area = el("div"); b.appendChild(area);
          area.appendChild(el("div", "story-start", "🐎🤝🐃 <b>Kung tinulungan ni Kabayo si Kalabaw na pasanin ang ibang gamit...</b>"));
          mcq(area, { q: "Ano kaya ang <b>posibleng wakas</b>?", oneCol: true, opts: s, answer: s.indexOf(o[0]),
            explain: "Kapag nagtutulungan, <b>gumagaan ang pasanin</b> ng lahat. Iyan ang <b>aral</b>!",
            onDone: () => done() });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 6
  { icon: "👥", kicker: "Think-Pair-Share · Pangkatan", title: "Bigyan ng Bagong Wakas",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "<b>🤔 THINK — Mag-isip.</b> Basahin ang maikling kuwento tungkol kay Andoy. Pansinin ang <b>kilos at pasiya</b> niya.");
          b.appendChild(el("div", "story", `<div class="story-title">Si Andoy</div>
            <p>Inutusan si Andoy ng kaniyang nanay para bumili ng kanilang ulam sa pamilihan. Medyo malayo ang palengke sa kanilang bahay kaya siya ay maagang umalis. Pagdating sa palengke ay agad niyang binili ang mga ibinilin ng kaniyang ina. Pagkatapos na masigurong nabili niya ang lahat ng dapat bilihin ay agad siyang naglakad pauwi ng bahay.</p>
            <p>Sa kaniyang paglalakad ay nakakita siya ng isang matandang nakahiga sa gilid ng kalsada. Humihingi ito ng tulong at nagpapahatid sa kanilang bahay. Kahit kitang-kita niyang hinang-hina ang matanda at talagang nangangailangan ng tulong ay minabuti niyang huwag itong tulungan at nagkunwaring walang nakita at narinig. Naalala niya ang sabi ng kaniyang ina na huwag makipag-usap sa mga di niya kakilala at umuwi rin agad para mailuto na ang kanilang kakainin sa araw na iyon.</p>
            <p><span class="hfw">Pagdating ng bahay ibinigay niya ang pinamili sa kaniyang nanay at nagluto na agad ito ng kanilang kakainin. Pagkatapos maluto, tinulungan niya ang kaniyang ina na maghain at sabay-sabay silang kumain.</span></p>`));
          b.appendChild(el("div", "note", "🏁 Ang <span class='hfw'>naka-dilaw</span> ang <b>kasalukuyang wakas</b> ng kuwento. Lalapatan natin ito ng <b>panibagong wakas</b>!"));
          const area = el("div"); b.appendChild(area);
          const o = [
            "Humingi si Andoy ng tulong sa isang barangay tanod o kakilalang nakatatanda upang maihatid ang matanda. Pag-uwi, ikinuwento niya ito sa nanay at ipinagmalaki siya nito.",
            "Pinagtawanan ni Andoy ang matanda at tumakbo pauwi.",
            "Kinain ni Andoy ang pinamili sa daan kaya wala silang naiulam.",
            "Nakatulog si Andoy sa gilid ng kalsada.",
          ], sh = shuffle(o);
          mcq(area, { q: "Alin ang <b>panibagong wakas</b> na nakabatay sa <b>pangyayari at aral</b>?", oneCol: true, opts: sh, answer: sh.indexOf(o[0]),
            explain: "Natulungan ang matanda <b>at</b> nasunod pa rin ang bilin ni Nanay na mag-ingat sa hindi kakilala — dahil <b>nakatatanda</b> ang lumapit sa matanda. Aral: <b>tumulong sa nangangailangan nang may pag-iingat.</b>",
            onDone: () => done() });
        },
        (b, done) => {
          say(b, "owl", "kalmado", "<b>🧑‍🤝‍🧑 PAIR at 📣 SHARE.</b> Gawin ito kasama ang iyong katabi sa <b>sagutang papel</b>.");
          panuto(b, "📋 PANUTO", [
            "Kasama ang iyong <b>katabi</b>, mag-isip ng <b>sarili ninyong bagong wakas</b> para sa kuwento ni Andoy.",
            "Isulat ito sa <b>sagutang papel</b> (1–3 pangungusap).",
            "Ibahagi sa klase at ipaliwanag kung bakit iyon ang inyong napili.",
          ]);
          doneButton(b, "✅ Naibahagi na namin", () => done());
        },
        (b, done) => {
          say(b, "owl", "masaya", "<b>Pangkatang gawain!</b> 👥 Basahin ang sitwasyon nina <b>Gil, Francis, at Karl</b>. Isulat sa <b>sagutang papel</b> ang maaaring wakas.");
          b.appendChild(el("div", "story", `<div class="story-title">Sina Gil, Francis, at Karl</div>
            <div class="story-art">👦👦👦🏫🏺</div>
            <p>May tatlong magkakaibigan na sina Gil, Francis at Karl. Lagi silang magkakasama. Isang araw ay naisipan nilang pumunta sa opisina ng kanilang punongguro na walang paalam at habang sila ay nasa loob ay natabig ni Karl ang paboritong flower vase ng kanilang punongguro.</p>
            <p style="text-align:center"><b>Ano kaya ang susunod na mangyayari? 🤔</b></p>`));
          b.appendChild(el("div", "choice-grid three", `
            <div class="choice-card"><span class="group-badge">👥 Pangkat 1</span><span class="ico">😊</span>Isulat ang isang <b>masayang wakas</b>.</div>
            <div class="choice-card"><span class="group-badge">👥 Pangkat 2</span><span class="ico">😔</span>Isulat ang isang <b>malungkot na wakas</b>.</div>
            <div class="choice-card"><span class="group-badge">👥 Pangkat 3</span><span class="ico">💡</span>Isulat ang wakas na may <b>malinaw na aral</b>.</div>`));
          panuto(b, "📋 PANUTO SA PANGKAT", [
            "Basahin nang sama-sama ang sitwasyon nina Gil, Francis, at Karl.",
            "Isulat sa <b>sagutang papel</b> ang <b>maaaring wakas</b> ayon sa nakatakda sa inyong pangkat.",
            "Isipin: Ano ang <b>tamang gawin</b> nina Karl at ng kaniyang mga kaibigan? Ano ang <b>bunga</b> nito?",
            "Tandaan: <b>Magbatay sa pangyayari at aral</b>, hindi lamang sa hula!",
            "Pumili ng tagapag-ulat na magbabasa ng inyong wakas sa klase.",
          ]);
          doneButton(b, "✅ Naiulat na ng lahat ng pangkat", () => { owlSay("natatawa", "Magagaling ang lahat ng pangkat! 👏"); done(); });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 7
  { icon: "🧑‍🤝‍🧑", kicker: "Gawain · Pares", title: "Angkop na Wakas",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Oras na ng <b>Gawain</b>! Gawin ito <b>kasama ang iyong kapareha</b>. ✍️");
      panuto(body, "📋 PANUTO", [
        "Basahin ninyong <b>magkapareha</b> ang maikling sitwasyon na ibibigay ng guro (o pumili sa ibaba).",
        "<b>Isulat o sabihin</b> ang <b>angkop na wakas</b>.",
        "Ipaliwanag kung <b>bakit</b> iyon ang napili ninyong wakas at <b>anong aral</b> ang makukuha rito.",
        "Kung nahihirapan sa pagsulat, maaaring <b>gumuhit</b> o <b>ikuwento nang pasalita</b> ang wakas.",
      ]);
      body.appendChild(el("div", "choice-grid", `
        <div class="choice-card"><span class="ico">🍎🧒</span>Hindi naghugas ng kamay si Rico bago kumain ng meryenda…</div>
        <div class="choice-card"><span class="ico">🐶🌧️</span>Nakita ni Lisa ang isang tuta na nababasa ng ulan sa labas ng kanilang bahay…</div>`));
      body.appendChild(el("div", "task-help", `
        <div><b>💬 Maaaring simulan sa:</b><br>“Sa tingin namin, ang wakas ay …”<br>“Pinili namin ito dahil …”</div>
        <div><b>💡 Aral:</b><br>“Ang aral na makukuha rito ay …”</div>`));
      doneButton(body, "✅ Tapos na kami ng aking kapareha", () => {
        setDone("gawain_done");
        owlSay("natatawa", "Mahusay! 🎉 Handa na kayo sa <b>maikling pagsusulit</b>.");
        complete();
      });
    } },

  // ---------------------------------------------------------------- 8
  { icon: "📝", kicker: "Maikling Pagsusulit", title: "Piliin ang Angkop na Wakas",
    render(body, complete) {
      // EKSAKTONG pagsusulit mula sa DLL. Susi: 1-B, 2-A, 3-B, 4-A, 5-A
      const QUIZ = [
        { q: "Araw-araw dinidiligan ni Ana ang kaniyang mga gulay. Ano ang maaaring wakas?", opts: ["Nalanta ang lahat.", "Lumago at namunga ang mga halaman.", "Hindi na siya nagtanim."], ans: 1 },
        { q: "Maagang naglinis si Viana at hinikayat ang kamag-aral na tumulong.", opts: ["Matutuwa ang guro sa kasipagan niya.", "Masisira ang silid.", "Aalis ang lahat."], ans: 0 },
        { q: "Tinulungan ni Marco ang matanda sa pagtawid.", opts: ["Napagalitan siya dahil tumulong.", "Nagpasalamat ang matanda.", "Tumakbo siya palayo."], ans: 1 },
        { q: "Hindi nakinig si Ben sa paalala na mag-ingat sa basang sahig.", opts: ["Nadulas siya.", "Lumipad siya.", "Natuyo agad ang sahig."], ans: 0 },
        { q: "Nagsabi ng totoo si Karl na nabasag niya ang plorera.", opts: ["Natuto siyang maging responsable.", "Nagtago siya habambuhay.", "Nawala ang paaralan."], ans: 0 },
      ];
      const letters = "ABC";
      const picks = new Array(QUIZ.length).fill(null);
      body.innerHTML = "";
      say(body, "owl", "kalmado", "<b>Panuto:</b> Piliin ang titik ng <b>angkop na wakas</b>. Sagutan ang <b>lahat</b>, saka pindutin ang <b>Ipasa</b>.");
      body.appendChild(el("div", "quiz-sheet-head", "Maikling Pagsusulit<br><span>Panuto: Piliin ang titik ng angkop na wakas.</span>"));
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
          <div class="sub-text">Susi sa Pagwawasto: 1-B, 2-A, 3-B, 4-A, 5-A</div>`), sheet);
        say(body, "owl", score >= 3 ? "natatawa" : "kalmado",
          score >= 3 ? `🎉 Napakahusay! <b>${score}/5</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Tandaan: ang wakas ay <b>nakabatay sa pangyayari at aral</b>. May huling gawain pa — ang <b>Takdang-Aralin</b>.`);
        if (score >= 3) launchConfetti();
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 9
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Ikuwento sa Pamilya",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. Gawin ito kasama ang iyong <b>kapamilya</b>. 🏠");
      body.appendChild(el("div", "task-head", "🏠 IKUWENTO SA PAMILYA"));
      body.appendChild(el("p", "task-lead", "<b>Muling ikuwento sa kapamilya</b> ang “Ang Kalabaw at ang Kabayo” o ibang kuwentong alam mo. Magbigay ng <b>isang masaya</b> at <b>isang malungkot</b> na posibleng wakas, at sabihin kung <b>alin ang mas makabuluhan at bakit</b>."));
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      body.appendChild(el("label", "hw-label", "1. Anong kuwento ang iyong ikinuwento?"));
      const story = el("input", "fill-in solo"); story.placeholder = "hal. Ang Kalabaw at ang Kabayo"; story.value = saved.story || "";
      body.appendChild(story);
      body.appendChild(el("label", "hw-label", "2. 😊 Masayang posibleng wakas:"));
      const happy = el("textarea", "write short"); happy.rows = 2; happy.placeholder = "hal. Tinulungan ni Kabayo si Kalabaw kaya magkasama silang nakarating nang ligtas."; happy.value = saved.happy || "";
      body.appendChild(happy);
      body.appendChild(el("label", "hw-label", "3. 😔 Malungkot na posibleng wakas:"));
      const sad = el("textarea", "write short"); sad.rows = 2; sad.placeholder = "hal. Hindi tumulong si Kabayo kaya siya ang nagpasan ng lahat."; sad.value = saved.sad || "";
      body.appendChild(sad);
      body.appendChild(el("label", "hw-label", "4. Alin ang mas makabuluhan at bakit?"));
      const pick = el("div", "hw-pick");
      let which = saved.which || "";
      [["masaya", "😊 Ang masayang wakas"], ["malungkot", "😔 Ang malungkot na wakas"]].forEach(([v, l]) => {
        const b = el("button", "chip" + (which === v ? " on" : ""), l);
        b.onclick = () => { which = v; sfx("tap"); pick.querySelectorAll(".chip").forEach(c => c.classList.remove("on")); b.classList.add("on"); };
        pick.appendChild(b);
      });
      body.appendChild(pick);
      const why = el("textarea", "write short"); why.rows = 2; why.placeholder = "Dahil …"; why.value = saved.why || "";
      body.appendChild(why);
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        const data = { story: story.value.trim(), happy: happy.value.trim(), sad: sad.value.trim(), which, why: why.value.trim() };
        if (!data.story || !data.happy || !data.sad) { showToast("Punan ang kuwento at ang dalawang posibleng wakas."); return; }
        if (!data.which || !data.why) { showToast("Piliin kung alin ang mas makabuluhan at isulat kung bakit."); return; }
        localStorage.setItem(K("hw"), JSON.stringify(data));
        setDone("assignment_done");
        sfx("correct");
        [story, happy, sad, why].forEach(x => x.disabled = true); btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave ang iyong takdang-aralin! Ibahagi ito sa susunod na klase. Pindutin ang <b>Tapusin</b>.");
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
    "title": "Ang Kalabaw at ang Kabayo",
    "parts": [
      2,
      3,
      4
    ]
  },
  {
    "icon": "💡",
    "kicker": "Himpilan 3 · Aralin",
    "title": "Ano ang Wakas?",
    "parts": [
      5
    ]
  },
  {
    "icon": "✏️",
    "kicker": "Himpilan 4 · Gawain",
    "title": "Bagong Wakas",
    "parts": [
      6,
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
    showPopup("🎉 Tapos na ang Araw 3!\nNatutuhan mo kung paano magbigay ng posibleng wakas. Huwag kalimutang gawin ang iyong takdang-aralin!", "Bumalik sa Linggo 4 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w4_d3" });
});
