// =====================================================================
// LINGGO 5 · ARAW 2 — "Sino o Ano ang Pinag-uusapan?" (Simuno)
// DLL Filipino 3, Unang Markahan — Ikalawang Sesyon
// Disenyo: Daan ng mga Himpilan + guide dock (Guro Zorro, fox), term2-bg.
// Mas nakatuon sa ARALIN; tap lamang ang mga laro. Bawat himpilan ay may
// "Bakit natin ito ginagawa?" para malinaw sa bata ang layunin.
//   0  Isagawa: balik-aral sa pagbubuod + buuin ang pahayag (lalaki, babae,
//      isa, kapuwa, Mahalin sila)
//   1  Ilahad ang layunin: komiks istrip (tauhan, paksa, hinangaan na
//      kababayan) + high frequency words (sarili/bansa) + pagbaybay
//   2  Suriin: 5 pangungusap ng DLL — sino o ano ang pinag-uusapan?
//   3  Talakayin: kahulugan ng simuno (tao/bagay/lugar/pangyayari; unahan o
//      ibang bahagi ng pangungusap) + panaguri
//   4  Mula sa parabula: 4 na pangungusap ng DLL
//   5  Sipat-Suri: S o H (may pagpoproseso ng sagot)
//   6  Pangkatang gawain: pangungusap mula sa larawan + tukuyin ang simuno
//   7  Gawain: simuno ng 5 pangungusap (papel) + 2 HFW sa sariling pangungusap
//   8  Paglalapat: maikling talata tungkol sa karanasan sa sarili at bansa
//   9  Maikling Pagsusuri (eksakto sa DLL) + opsiyonal na dagdag na
//      pagsasanay sa simuno sa hulihan
//  10  Takdang-Aralin: 5 pangungusap, salungguhitan ang simuno
// =====================================================================

const WEEK_NUM = 5;
const DAY_NUM  = 2;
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
  // Mga tauhan sa komiks
  tino: { name: "Tino", img: (e) => `${ASSETS}expressions/owl-${e || "masaya"}.png`, emoji: "🦉" },
  lira: { name: "Lira", img: (e) => `${ASSETS}expressions/rabbit-${e || "natutuwa"}.png`, emoji: "🐰" },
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

// "Bakit natin ito ginagawa?" — ipinapaliwanag sa bata ang LAYUNIN ng bawat gawain.
function why(parent, html) { parent.appendChild(el("div", "why-card", `<span class="why-tag">🎯 Bakit natin ito ginagawa?</span>${html}`)); }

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

// Sunod-sunod na mcq. list: [{q, opts, a, ex, pre?, hint?, oneCol?}]
function mcqSeries(parent, list, label, onDone) {
  let i = 0;
  const area = el("div"); parent.appendChild(area);
  const next = () => {
    area.innerHTML = "";
    const Q = list[i];
    if (Q.pre) area.appendChild(el("div", "vocab-sentence", Q.pre));
    const opts = shuffle(Q.opts);
    mcq(area, { counter: `${label} ${i + 1} / ${list.length}`, q: Q.q, oneCol: !!Q.oneCol, opts,
      answer: opts.indexOf(Q.opts[Q.a]), explain: Q.ex, hint: Q.hint,
      onDone: () => {
        if (Q.after) area.appendChild(el("div", "note", Q.after));
        i++;
        if (i < list.length) continueBtn(area, "Susunod ▶", next); else onDone();
      } });
  };
  next();
}

// ---------------------------------------------------------------------
// PAGTUKOY NG SIMUNO (tap lamang)
// cfg: { chunks: ["Si kuya", "ay naglalaro."], ans: 0, badge?, ex? }
// I-tap ang bahaging SIMUNO — sagot sa tanong na "Sino o ano ang pinag-uusapan?"
// ---------------------------------------------------------------------
function simunoTask(parent, cfg, onDone) {
  const box = el("div", "sm-task");
  parent.appendChild(box);
  if (cfg.badge) box.appendChild(el("span", "group-badge", cfg.badge));
  const sent = el("div", "sm-sentence");
  const btns = cfg.chunks.map((t, i) => {
    const b = el("button", "sm-chunk", t);
    sent.appendChild(b);
    return b;
  });
  box.appendChild(sent);
  const prompt = el("div", "sm-prompt", "👆 I-tap ang <b>SIMUNO</b> — <b>Sino o ano</b> ang pinag-uusapan?");
  box.appendChild(prompt);
  let finished = false;
  btns.forEach((b, i) => {
    b.onclick = () => {
      if (finished) return;
      if (i === cfg.ans) {
        finished = true;
        sfx("correct");
        b.classList.add("is-sim");
        btns.forEach(o => { if (o !== b) o.classList.add("is-pan"); o.disabled = true; });
        prompt.className = "feedback good";
        prompt.innerHTML = `✅ Tama! Ang simuno ay <b>“${cfg.chunks[cfg.ans].replace(/[.!?]$/, "")}.”</b> ${cfg.ex || ""}`;
        onDone && onDone();
      } else {
        sfx("wrong");
        b.style.animation = "none"; void b.offsetWidth; b.style.animation = "shake 0.4s";
        owlSay("nag-iisip", "Hmm, hindi iyan. 💡 Itanong: <b>Sino o ano ang pinag-uusapan</b> sa pangungusap? Hindi ito ang <b>ginagawa</b> — ito ang <b>gumagawa</b> o ang <b>paksa</b>.");
      }
      scrollDown(parent.closest(".stage-body") || parent);
    };
  });
}
function simunoSeries(parent, list, label, onDone) {
  let i = 0;
  const area = el("div"); parent.appendChild(area);
  const next = () => {
    area.innerHTML = "";
    area.appendChild(el("div", "counter", `${label} ${i + 1} / ${list.length}`));
    simunoTask(area, list[i], () => {
      i++;
      if (i < list.length) continueBtn(area, "Susunod ▶", next); else onDone();
    });
  };
  next();
}

// Pagpuno ng patlang gamit ang word bank (sunod-sunod ang patlang).
// parts: ["Tayong lahat, ", {a:"lalaki"}, " man o ", {a:"babae"}, ...]
function fillBlanks(parent, parts, bank, onDone) {
  const wrap = el("div", "fb-wrap");
  const line = el("div", "fb-line");
  const blanks = [];
  parts.forEach(p => {
    if (typeof p === "string") { line.appendChild(document.createTextNode(p)); return; }
    const s = el("span", "fb-blank", "_____"); s.dataset.a = p.a; blanks.push(s); line.appendChild(s);
  });
  wrap.appendChild(line);
  const pool = el("div", "chips");
  let cur = 0;
  const mark = () => { blanks.forEach((b, k) => b.classList.toggle("now", k === cur)); };
  shuffle(bank).forEach(w => {
    const c = el("button", "chip", w);
    c.onclick = () => {
      if (cur >= blanks.length || c.classList.contains("used")) return;
      if (w === blanks[cur].dataset.a) {
        sfx("correct");
        c.classList.add("used");
        blanks[cur].textContent = w; blanks[cur].classList.add("filled");
        cur++; mark();
        if (cur === blanks.length) onDone && onDone();
      } else {
        sfx("wrong");
        c.classList.add("wrong"); setTimeout(() => c.classList.remove("wrong"), 450);
        showToast("Basahin muli ang pangungusap. Aling salita ang angkop dito?");
      }
    };
    pool.appendChild(c);
  });
  wrap.appendChild(pool);
  parent.appendChild(wrap);
  mark();
}

// Pagbaybay: i-tap ang mga titik ayon sa tamang ayos. words: [{w, e}]
function spellSeries(parent, words, onDone) {
  let i = 0;
  const area = el("div"); parent.appendChild(area);
  const next = () => {
    area.innerHTML = "";
    const W = words[i];
    area.appendChild(el("div", "counter", `Salita ${i + 1} / ${words.length}`));
    area.appendChild(el("div", "sb-emoji", W.e));
    area.appendChild(el("div", "sub-text", W.hint));
    const line = el("div", "sp-line");
    const letters = W.w.split("");
    const slots = letters.map(() => { const s = el("span", "sp-slot", ""); line.appendChild(s); return s; });
    area.appendChild(line);
    const pool = el("div", "sp-pool");
    let k = 0;
    shuffle(letters.map((l, idx) => ({ l, idx }))).forEach(o => {
      const t = el("button", "tile", o.l.toUpperCase());
      t.onclick = () => {
        if (t.disabled) return;
        if (o.l === letters[k]) {
          sfx("tap"); t.disabled = true; t.style.visibility = "hidden";
          slots[k].textContent = o.l.toUpperCase(); slots[k].classList.add("on"); k++;
          if (k === letters.length) {
            sfx("correct"); line.classList.add("good");
            area.appendChild(el("div", "feedback good", `✅ Mahusay! Basahin nang malakas: <b>${W.w}</b>`));
            i++;
            if (i < words.length) continueBtn(area, "Susunod na Salita ▶", next); else onDone();
          }
        } else {
          sfx("wrong"); t.style.animation = "none"; void t.offsetWidth; t.style.animation = "shake 0.4s";
        }
      };
      pool.appendChild(t);
    });
    area.appendChild(pool);
  };
  next();
}

// Komiks istrip: panels [{who, expr, text}]
const KOMIKS = [
  { who: "tino", expr: "masaya",    text: "Hi! <b>Ako</b> si Tino. Bago lang <b>ako</b> sa ating paaralan." },
  { who: "lira", expr: "natutuwa",  text: "<b>Ako</b> naman si Lira. Tagarito <b>ako</b> sa ating <b>bayan</b>. Maligayang pagdating, <b>kapuwa</b> ko <b>Pilipino</b>!" },
  { who: "tino", expr: "nag-iisip", text: "Salamat! Ano ang ipinagmamalaki ng ating <b>bayan</b>?" },
  { who: "lira", expr: "natutuwa",  text: "Masisipag at matulungin ang mga tao rito. Hinahangaan ko si <u>Lola Iska</u>, ang aming <b>kababayan</b> na nagtuturo sa mga bata na magbasa nang libre." },
  { who: "tino", expr: "natatawa",  text: "Ang galing niya! Gusto ko ring maging mabuting <b>kababayan</b> at tumulong sa ating <b>bansa</b>." },
  { who: "lira", expr: "natatawa",  text: "<b>Tayo</b> ay <b>isa</b>. Mahalin natin ang ating <b>kapuwa</b> at ang <b>Pilipinas</b>! 🇵🇭" },
];
function komiks(parent, onDone) {
  const strip = el("div", "komiks");
  parent.appendChild(strip);
  let i = 0;
  const addPanel = () => {
    const P = KOMIKS[i];
    const pan = el("div", "k-panel " + (i % 2 ? "r" : "l"));
    pan.appendChild(el("span", "k-num", String(i + 1)));
    pan.appendChild(faceImg(P.who, P.expr, "k-face"));
    pan.appendChild(el("div", "k-bubble", `<span class="k-name">${FACES[P.who].name.split(" ")[0]}</span>${P.text}`));
    strip.appendChild(pan);
    sfx("pop");
    i++;
    if (i < KOMIKS.length) continueBtn(parent, "Susunod na Kahon ▶", addPanel);
    else onDone();
    scrollDown(parent.closest(".stage-body") || parent);
  };
  addPanel();
}

// =====================================================================
// MGA HIMPILAN — "Ang Daan ng Simuno"
// =====================================================================
// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 3, icon: "🧑‍🏫", title: "Paano Hanapin ang Simuno?",
  intro: "Pag-aralan natin nang <b>mabuti</b> kung paano hanapin ang <b>simuno</b> — hakbang-hakbang! 🔍",
  steps: [
    { h: "Ang Dalawang Bahagi ng Pangungusap",
      cols: [
        { t: "🔍 SIMUNO", items: ["<b>Sino o ano</b> ang pinag-uusapan", "Hal. <b>Si Lira</b>"] },
        { t: "💬 PANAGURI", items: ["Ang <b>sinasabi</b> tungkol sa simuno", "Hal. <b>ay tumutulong sa kapuwa</b>"] },
      ] },
    { h: "Paano Hanapin ang Simuno?",
      list: [
        "Basahin ang buong pangungusap.",
        "Hanapin ang <b>kilos o paglalarawan</b> (hal. naglalaro, mabait).",
        "Itanong: <b>Sino o ano ang</b> naglalaro? <b>Sino o ano ang</b> mabait?",
        "Ang sagot ang <b>simuno</b> — nasa unahan man o nasa hulihan!",
      ] },
    { h: "Mga Palatandaan",
      list: [
        "Madalas may kasamang <b>si / sina</b> kapag tao: <i>si Ana, sina Lito at Ben</i>.",
        "O kaya ay <b>ang / ang mga</b>: <i>ang aso, ang mga bata</i>.",
        "Pero <b>laging itanong</b> pa rin kung sino o ano ang pinag-uusapan.",
      ] },
    { h: "Mga Halimbawa",
      ex: [
        { s: "<mark>Ang watawat</mark> ay simbolo ng ating bansa.", n: "Ano ang simbolo? → <b>ang watawat</b> (bagay, nasa unahan)" },
        { s: "Masayang naglalaro <mark>ang mga bata</mark>.", n: "Sino ang naglalaro? → <b>ang mga bata</b> (tao, nasa hulihan)" },
        { s: "<mark>Ang Maynila</mark> ay malaking lungsod.", n: "Ano ang malaking lungsod? → <b>ang Maynila</b> (lugar)" },
      ] },
    { h: "Subukan Natin", q: "“Nagtatanim ng puno ang mga mag-aaral.” Ano ang <b>simuno</b>?",
      opts: ["ang mga mag-aaral", "nagtatanim", "ng puno"], a: 0,
      ex: "Sino ang nagtatanim? → <b>ang mga mag-aaral</b> — nasa hulihan!", hint: "Itanong: Sino ang nagtatanim?" },
    { h: "Isa Pa!", q: "“Si Lolo ay nagkukuwento tungkol sa mga bayani.” Ano ang <b>simuno</b>?",
      opts: ["Si Lolo", "nagkukuwento", "mga bayani"], a: 0, ex: "Sino ang nagkukuwento? → <b>Si Lolo</b>.", hint: "Itanong: Sino ang nagkukuwento?" },
  ],
  tandaan: "<b>Simuno</b> = sino o ano ang pinag-uusapan. Hanapin ang kilos, saka itanong: <i>“Sino o ano ang gumagawa nito?”</i> Maaari itong nasa <b>unahan</b> o <b>hulihan</b>.",
};
const BALIK_ARAL = {
  cards: [
    { icon: "🔍", t: "Simuno", d: "Bahagi ng pangungusap na nagsasabi kung <b>sino o ano</b> ang pinag-uusapan.", ex: "<u>Si ate</u> ay nagdarasal." },
    { icon: "👤🎌", t: "Uri ng Simuno", d: "Maaaring <b>tao, bagay, lugar, o pangyayari</b>." },
    { icon: "↔️", t: "Puwesto ng Simuno", d: "Maaaring nasa <b>unahan</b> o <b>hulihan</b>.", ex: "Nagdarasal <u>si ate</u>." },
    { icon: "📚", t: "High Frequency Words", d: "Mga salitang madalas gamitin tungkol sa <b>sarili at bansa</b>.", ex: "pamilya, kaibigan, Pilipinas, watawat, bayani" },
  ],
  qs: [
    { q: "“Ang aming paaralan ay malinis.” Ano ang simuno?", opts: ["Ang aming paaralan", "malinis", "ay"], a: 0, ex: "Ano ang malinis? → <b>Ang aming paaralan</b>." },
    { q: "“Sumasayaw ang mga bata sa plasa.” Nasaan ang simuno?", opts: ["Nasa hulihan", "Nasa unahan", "Walang simuno"], a: 0, ex: "<b>ang mga bata</b> — nasa hulihan." },
    { q: "Alin ang salitang tungkol sa <b>bansa</b>?", opts: ["watawat", "pamilya", "tahanan"], a: 0, ex: "Ang <b>watawat</b> ay simbolo ng ating bansa." },
    { q: "“Si Tatay ay nagtatanim ng gulay.” Ano ang bahaging <b>“ay nagtatanim ng gulay”</b>?", opts: ["Panaguri", "Simuno"], a: 0,
      ex: "Ito ang sinasabi tungkol sa simuno — <b>panaguri</b>." },
  ],
};

const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🌅", kicker: "Isagawa · Balik-aral", title: "Balikan ang Pagbubuod",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Magandang araw! 🌞 Kahapon, natuto tayong <b>bumuod</b> ng parabulang “Ang Pagmamahal sa Kapuwa.” Balikan natin!");
          why(b, "Inaalala natin ang aralin kahapon para <b>tumibay</b> ito sa ating isip — at dahil gagamitin natin ang mga pangungusap mula sa parabula sa aralin ngayon!");
          mcqSeries(b, [
            { q: "🤔 <b>Bakit kailangang ibuod</b> ang isang teksto?", oneCol: true,
              opts: ["Para maibahagi nang maikli pero buo ang mahahalagang pangyayari", "Para humaba pa ang kuwento", "Para makalimutan ang kuwento"], a: 0,
              ex: "Ang buod ay <b>maikli pero buo</b> — naroon ang <b>mahahalagang pangyayari</b>." },
            { q: "🧭 Ano ang tatlong <b>tanong na gabay</b> sa pagbubuod?", oneCol: true,
              opts: ["Sino? Ano ang nangyari? Ano ang aral?", "Kailan? Magkano? Ilan?", "Saan? Paano? Bakit hindi?"], a: 0,
              ex: "<b>Sino? Ano ang nangyari? Ano ang aral?</b>" },
            { q: "📝 Sino ang makapagbabahagi ng <b>maikling bersiyon</b> ng parabula kahapon? Alin ang pinakamahusay na buod?", oneCol: true,
              opts: ["Iniwan ng isa ang napilayang kasama, pero binuhat ito ng ikalawa kaya sila ay nakaligtas — mahalin ang kapwa.",
                     "Malamig ang hangin sa bundok at makapal ang yelo.",
                     "Kumain ng mangga ang magkakaibigan sa tuktok ng bundok."], a: 0,
              ex: "Naroon ang <b>tauhan</b>, ang <b>mahalagang pangyayari</b>, at ang <b>aral</b>!" },
          ], "Balik-aral", () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Buuin natin ang isang <b>pahayag</b> tungkol sa aral ng parabula. I-tap ang <b>angkop na salita</b> para sa bawat patlang.");
          b.appendChild(el("div", "note", "📦 Mga salita: <b>lalaki</b>, <b>babae</b>, <b>isa</b>, <b>kapuwa</b>, <b>Mahalin sila</b>"));
          fillBlanks(b, ["Tayong lahat, ", { a: "lalaki" }, " man o ", { a: "babae" }, ", ay ", { a: "isa" }, ". Ang bawat tao ay ating ", { a: "kapuwa" }, ". ", { a: "Mahalin sila" }, "!"],
            ["lalaki", "babae", "isa", "kapuwa", "Mahalin sila"], () => {
              b.appendChild(el("div", "def-card", "💗 “Tayong lahat, lalaki man o babae, ay isa. Ang bawat tao ay ating kapuwa. <b>Mahalin sila!</b>”"));
              owlSay("natatawa", "Mahusay! 🎉 Basahin natin ito nang <b>sabay-sabay</b> at may <b>damdamin</b>! Pansinin — ang mga salitang ito ay tungkol sa <b>sarili at kapuwa</b>.");
              done();
            });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "🎯", kicker: "Ilahad ang Layunin", title: "Komiks: Mga Salita Tungkol sa Sarili at Bansa",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Basahin natin ang <b>komiks istrip</b> nina <b>Tino</b> at <b>Lira</b>. I-tap ang <b>Susunod na Kahon</b> para lumabas ang usapan. 📚");
          why(b, "Sa komiks, makikita natin kung paano ginagamit ng mga bata ang mga <b>salitang madalas nating gamitin</b> tungkol sa <b>sarili at bansa</b>.");
          komiks(b, () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Pag-usapan natin ang komiks!");
          mcqSeries(b, [
            { q: "👥 Sino ang mga <b>tauhan</b> sa komiks?", opts: ["Sina Tino at Lira", "Ang tatlong lalaki sa bundok", "Sina Langgam at Tipaklong"], a: 0, oneCol: true,
              ex: "Ang mga tauhan ay sina <b>Tino</b> (bago sa paaralan) at <b>Lira</b> (tagarito)." },
            { q: "💬 Ano ang <b>paksa</b> ng kanilang usapan?", opts: ["Ang kanilang bayan, kababayan, at pagmamahal sa bansa", "Ang paborito nilang pagkain", "Ang kanilang laruan"], a: 0, oneCol: true,
              ex: "Pinag-usapan nila ang <b>bayan, kababayan, at bansa</b>." },
            { q: "⭐ Sino ang <b>hinangaan</b> ni Lira sa kanilang kababayan?", opts: ["Si Lola Iska na nagtuturo sa mga bata na magbasa nang libre", "Ang kaniyang guro sa musika", "Ang isang sikat na artista"], a: 0, oneCol: true,
              ex: "Hinangaan ni Lira si <b>Lola Iska</b> dahil sa kaniyang <b>kabutihan</b> sa kapuwa." },
          ], "Tanong", () => done());
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Napansin mo ba ang mga salitang naka-<b>bold</b> sa komiks? Sila ay mga <b>high frequency words</b> — mga salitang <b>madalas nating nakikita at ginagamit</b>. Ayusin natin sila: tungkol ba sa <b>SARILI</b> o sa <b>BANSA</b>?");
          sortBins(b, [
            { t: "ako", bin: 0 }, { t: "pangalan", bin: 0 }, { t: "pamilya", bin: 0 }, { t: "tahanan", bin: 0 }, { t: "kaibigan", bin: 0 },
            { t: "Pilipinas", bin: 1 }, { t: "watawat", bin: 1 }, { t: "bayani", bin: 1 }, { t: "kababayan", bin: 1 }, { t: "bayan", bin: 1 },
          ], ["🙋 Sarili", "🇵🇭 Bansa"], () => {
            b.appendChild(el("div", "def-card small", "📚 <b>High frequency words</b> — mga salitang <b>madalas</b> nating mabasa at magamit. Kapag kilala natin sila agad, <b>mas mabilis at mas malinaw</b> tayong makabasa!"));
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Basahin at <b>baybayin nang wasto</b> ang mga salita. I-tap ang mga titik ayon sa <b>tamang ayos</b>.");
          spellSeries(b, [
            { w: "bansa", e: "🇵🇭", hint: "Ang Pilipinas ay ating ______." },
            { w: "kapuwa", e: "🤝", hint: "Mahalin natin ang ating ______." },
            { w: "watawat", e: "🎌", hint: "Iginagalang natin ang ______ ng Pilipinas." },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "masaya", "Narito ang ating mga <b>layunin</b> ngayong araw:");
          const ul = el("ul", "obj-list");
          [
            "🇵🇭 Magagamit ang mga <b>high frequency words</b> tungkol sa <b>sarili at bansa</b>.",
            "🔍 Matutukoy ang <b>SIMUNO</b> sa pangungusap.",
            "✏️ Mababasa at maisusulat nang <b>wasto</b> ang mga natutuhang salita.",
            "📝 Makabubuo ng <b>maikling talata</b> tungkol sa karanasan sa <b>sarili at bansa</b>.",
          ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.12}s`; ul.appendChild(li); });
          b.appendChild(ul);
          done();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "🔍", kicker: "Suriin", title: "Sino o Ano ang Pinag-uusapan?",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "nag-iisip", "Basahin ang bawat pangungusap. Itanong sa sarili: <b>“Sino o ano ang pinag-uusapan?”</b> I-tap ang sagot!");
      why(body, "Bago natin pangalanan ang konsepto, <b>susubukan muna natin itong hanapin</b>. Sa ganitong paraan, ikaw mismo ang <b>makatutuklas</b> ng aralin!");
      simunoSeries(body, [
        { chunks: ["Si kuya", "ay naglalaro."], ans: 0, ex: "Si kuya ang pinag-uusapan." },
        { chunks: ["Nagbigay", "ng regalo", "si Binibining Elizabeth."], ans: 2, ex: "Si Binibining Elizabeth ang nagbigay — nasa <b>hulihan</b> ito!" },
        { chunks: ["Si ate", "ay nagdarasal."], ans: 0, ex: "Si ate ang pinag-uusapan." },
        { chunks: ["Damo", "ang kinakain", "ng mga baka."], ans: 2, ex: "Ang pinag-uusapan ay ang <b>mga baka</b> — sila ang kumakain ng damo. Nasa <b>hulihan</b> ito!" },
        { chunks: ["Nagsulat", "ng tula", "ang kapatid ko."], ans: 2, ex: "Ang kapatid ko ang nagsulat — nasa <b>hulihan</b> ito!" },
      ], "Pangungusap", () => {
        say(body, "owl", "natatawa", "Magaling! 🎉 Ang mga bahaging na-tap mo ay may espesyal na pangalan. Alamin natin sa susunod na himpilan!");
        complete();
      });
    } },

  // ---------------------------------------------------------------- 3
  { icon: "📘", kicker: "Talakayin", title: "Ano ang Simuno?",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Makinig mabuti — ito ang <b>pinakamahalagang bahagi</b> ng aralin ngayon! 📘");
          b.appendChild(el("div", "def-card", "🔍 Ang <b>SIMUNO</b> ay bahagi ng pangungusap na nagsasaad kung<br><b>SINO</b> o <b>ANO</b> ang pinag-uusapan."));
          b.appendChild(el("div", "sm-anatomy", `
            <div class="an-sim"><span>SIMUNO</span>Si ate</div>
            <div class="an-pan"><span>PANAGURI</span>ay nagdarasal.</div>`));
          b.appendChild(el("div", "note", "💡 Ang <b>SIMUNO</b> ang <b>pinag-uusapan</b>. Ang natitirang bahagi na <b>nagsasabi tungkol sa simuno</b> ay tinatawag na <b>PANAGURI</b>."));
          why(b, "Kapag alam natin ang simuno, <b>naiintindihan natin agad</b> kung tungkol saan o kanino ang pangungusap — at <b>nakasusulat tayo ng buo at malinaw</b> na pangungusap.");
          done();
        },
        (b, done) => {
          say(b, "owl", "masaya", "Ang simuno ay maaaring <b>tao, bagay, lugar, o pangyayari</b>. I-tap ang bawat kard!");
          flipCards(b, [
            { big: "👤", t: "TAO", back: "<b>Si Lira</b> ay tagarito sa aming bayan." },
            { big: "🎌", t: "BAGAY", back: "<b>Ang watawat</b> ay simbolo ng ating bansa." },
            { big: "🏫", t: "LUGAR", back: "<b>Ang aming paaralan</b> ay malinis." },
            { big: "🎉", t: "PANGYAYARI", back: "<b>Ang pista</b> ay masaya." },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Tandaan: ang simuno ay maaaring nasa <b>UNAHAN</b> o sa <b>IBANG BAHAGI</b> ng pangungusap! Tingnan:");
          b.appendChild(el("div", "sm-pos", `
            <div class="pos-card"><span class="pos-tag">⬅️ Nasa UNAHAN</span><p><mark>Si ate</mark> ay nagdarasal.</p></div>
            <div class="pos-card"><span class="pos-tag">➡️ Nasa HULIHAN</span><p>Nagdarasal <mark>si ate</mark>.</p></div>`));
          b.appendChild(el("div", "note", "👀 Pareho ang ibig sabihin — <b>si ate</b> pa rin ang pinag-uusapan! Nagbago lang ang <b>puwesto</b>. Kaya huwag laging tumingin sa unahan — <b>itanong: Sino o ano ang pinag-uusapan?</b>"));
          mcqSeries(b, [
            { pre: "Sumasayaw nang masaya <u>ang mga bata</u>.", q: "Nasaan ang simuno sa pangungusap?", opts: ["Nasa hulihan", "Nasa unahan", "Walang simuno"], a: 0,
              ex: "<b>Ang mga bata</b> ang simuno — nasa <b>hulihan</b>." },
            { pre: "<u>Ang Pilipinas</u> ay ating bansa.", q: "Nasaan ang simuno sa pangungusap?", opts: ["Nasa unahan", "Nasa hulihan", "Walang simuno"], a: 0,
              ex: "<b>Ang Pilipinas</b> ang simuno — nasa <b>unahan</b>." },
          ], "Suriin", () => {
            b.appendChild(el("div", "remember-card", `
              <div>🔍 <b>Simuno</b> = <b>Sino o ano</b> ang pinag-uusapan.</div>
              <div>👤🎌🏫🎉 Maaaring <b>tao, bagay, lugar, o pangyayari</b>.</div>
              <div>↔️ Maaaring nasa <b>unahan</b> o sa <b>ibang bahagi</b> ng pangungusap.</div>
              <div>💬 Madalas itong may kasamang <b>si, sina, ang, ang mga</b> — pero laging <b>itanong</b> kung sino o ano ang pinag-uusapan.</div>`));
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 4
  { icon: "⛰️", kicker: "Mula sa Parabula", title: "Simuno sa “Ang Pagmamahal sa Kapuwa”",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Gamitin natin ang mga pangungusap mula sa parabulang <b>“Ang Pagmamahal sa Kapuwa.”</b> Hanapin ang <b>simuno</b>!");
      why(body, "Inilalapat natin ang bagong aralin sa <b>kuwentong kilala na natin</b>, para makita nating ang simuno ay <b>nasa lahat ng pangungusap</b> na ating binabasa.");
      simunoSeries(body, [
        { chunks: ["Tatlong lalaki", "ang milagrong nakaligtas."], ans: 0, ex: "Ang pinag-uusapan ay ang <b>tatlong lalaki</b>." },
        { chunks: ["Maraming tao", "ang nasugatan at namatay."], ans: 0, ex: "Ang pinag-uusapan ay ang <b>maraming tao</b>." },
        { chunks: ["Isang mataas na bundok", "ang tinangkang akyatin."], ans: 0, ex: "Ang pinag-uusapan ay ang <b>bundok</b> — isang <b>bagay/lugar</b>!" },
        { chunks: ["Mas hindi", "ko", "makakayang iwan siya rito."], ans: 1, ex: "Ang <b>ko</b> (ako) ang nagsasalita at pinag-uusapan — ang taong <b>hindi makakayang iwan</b> ang kapuwa." },
      ], "Pangungusap", () => {
        body.appendChild(el("div", "note", "💡 <b>Pansinin:</b> Sa “<b>Tatlong lalaki</b> ang milagrong nakaligtas,” ang simuno ay nasa unahan kahit walang “si” o “ang” bago ito. Kaya mahalagang laging <b>itanong: Sino o ano ang pinag-uusapan?</b>"));
        owlSay("natatawa", "Mahusay! 🎉 Nahanap mo ang simuno kahit sa <b>iba't ibang puwesto</b>!");
        complete();
      });
    } },

  // ---------------------------------------------------------------- 5
  { icon: "👁️", kicker: "Sipat-Suri", title: "S o H?", game: true,
    render(body, complete) {
      const ITEMS = [
        { pre: "", u: "Ang watawat", post: " ay simbolo ng ating bansa.", ans: "S", ex: "<b>Ang watawat</b> ang pinag-uusapan." },
        { pre: "Si Lira ay ", u: "tumutulong sa kapuwa", post: ".", ans: "H", ex: "Ito ang <b>ginagawa</b> ni Lira. Ang simuno ay <b>Si Lira</b>." },
        { pre: "Masayang naglalaro ", u: "ang mga bata", post: ".", ans: "S", ex: "<b>Ang mga bata</b> ang pinag-uusapan — nasa hulihan!" },
        { pre: "", u: "Nagdarasal", post: " ang pamilya tuwing gabi.", ans: "H", ex: "Ito ang <b>ginagawa</b>. Ang simuno ay <b>ang pamilya</b>." },
        { pre: "Mabait ", u: "ang aking kapatid", post: ".", ans: "S", ex: "<b>Ang aking kapatid</b> ang pinag-uusapan." },
        { pre: "", u: "Si Tatay", post: " ay nagtatanim ng gulay.", ans: "S", ex: "<b>Si Tatay</b> ang pinag-uusapan." },
        { pre: "Si Nanay ay ", u: "nagluluto ng adobo", post: ".", ans: "H", ex: "Ito ang <b>ginagawa</b> ni Nanay. Ang simuno ay <b>Si Nanay</b>." },
      ];
      let i = 0;
      body.innerHTML = "";
      say(body, "owl", "kalmado", "<b>Sipat-Suri!</b> 👁️ Piliin ang <b>S</b> kung ang may <u>salungguhit</u> ay <b>SIMUNO</b>, at <b>H</b> kung <b>HINDI</b>.");
      why(body, "Sinasanay natin ang ating <b>mata</b> na makita agad ang simuno — at ang <b>hindi</b> simuno. Ipaliliwanag din ang bawat sagot para <b>maitama ang maling pagkaunawa</b>.");
      const area = el("div"); body.appendChild(area);
      const next = () => {
        area.innerHTML = "";
        const Q = ITEMS[i];
        area.appendChild(el("div", "counter", `Bilang ${i + 1} / ${ITEMS.length}`));
        area.appendChild(el("div", "vocab-sentence", `${Q.pre}<u>${Q.u}</u>${Q.post}`));
        const row = el("div", "sb-choices");
        const fb = el("div", "feedback");
        let done = false;
        [["S", "SIMUNO"], ["H", "HINDI"]].forEach(([v, lbl]) => {
          const bt = el("button", "sb-btn " + (v === "S" ? "s" : "b"), `<b>${v}</b><small>${lbl}</small>`);
          bt.onclick = () => {
            if (done) return;
            if (v === Q.ans) {
              done = true; sfx("correct"); bt.classList.add("right");
              row.querySelectorAll(".sb-btn").forEach(o => o.disabled = true);
              fb.className = "feedback good"; fb.innerHTML = `✅ Tama! ${Q.ex}`;
              i++;
              if (i < ITEMS.length) continueBtn(area, "Susunod ▶", next);
              else { say(body, "owl", "natatawa", "🎉 Napakahusay ng iyong <b>pagsisipat</b>! Tandaan: ang <b>ginagawa</b> ay HINDI simuno — ang <b>gumagawa o pinag-uusapan</b> ang simuno."); complete(); }
            } else {
              sfx("wrong"); bt.classList.add("wrong"); bt.disabled = true;
              fb.className = "feedback bad"; fb.innerHTML = `❌ Hindi pa. ${Q.ex}`;
              owlSay("nag-iisip", `Iproseso natin: ${Q.ex} Subukan muli!`);
            }
            scrollDown(body);
          };
          row.appendChild(bt);
        });
        area.appendChild(row); area.appendChild(fb);
      };
      next();
    } },

  // ---------------------------------------------------------------- 6
  { icon: "👥", kicker: "Pangkatang Gawain", title: "Pangungusap Mula sa Larawan",
    render(body, complete) {
      const G = [
        { badge: "👥 Pangkat 1", emoji: "🧒🇵🇭🫡", word: "watawat", tiles: ["Ang", "bata", "ay", "gumagalang", "sa", "watawat."],
          chunks: ["Ang bata", "ay gumagalang", "sa watawat."], ans: 0 },
        { badge: "👥 Pangkat 2", emoji: "👨‍👩‍👧🍽️", word: "pamilya", tiles: ["Sama-samang", "kumakain", "ang", "aming", "pamilya."],
          chunks: ["Sama-samang kumakain", "ang aming pamilya."], ans: 1 },
        { badge: "👥 Pangkat 3", emoji: "🧑‍🌾🌾", word: "magsasaka", tiles: ["Ang", "magsasaka", "ay", "nagtatanim", "ng", "palay."],
          chunks: ["Ang magsasaka", "ay nagtatanim", "ng palay."], ans: 0 },
        { badge: "👥 Pangkat 4", emoji: "👩‍🏫📚", word: "guro", tiles: ["Nagtuturo", "ng", "aralin", "ang", "aming", "guro."],
          chunks: ["Nagtuturo", "ng aralin", "ang aming guro."], ans: 2 },
      ];
      let g = 0;
      body.innerHTML = "";
      say(body, "owl", "masaya", "Hahatiin ang klase sa <b>apat na pangkat</b>. Bawat pangkat ay may <b>larawan</b>. Una, <b>buuin ang pangungusap</b> batay sa larawan. Pagkatapos, <b>tukuyin ang simuno</b>!");
      why(body, "Natututo tayong <b>bumuo ng sariling pangungusap</b> mula sa nakikita natin — at tiyaking <b>may simuno</b> ito para malinaw kung sino o ano ang pinag-uusapan.");
      const area = el("div"); body.appendChild(area);
      const next = () => {
        area.innerHTML = "";
        const P = G[g];
        area.appendChild(el("span", "group-badge", P.badge));
        sentenceBuilder(area, [{ emoji: P.emoji, word: P.word, tiles: P.tiles }], () => {
          area.appendChild(el("div", "sub-text", "Ngayon, tukuyin ang <b>simuno</b> ng inyong pangungusap:"));
          simunoTask(area, { chunks: P.chunks, ans: P.ans }, () => {
            g++;
            if (g < G.length) continueBtn(area, "Susunod na Pangkat ▶", next); else fin();
          });
        });
      };
      const fin = () => {
        area.innerHTML = "";
        say(area, "owl", "kalmado", "Ngayon, ang bawat pangkat ay gagawa ng <b>sariling pangungusap</b> sa papel!");
        panuto(area, "📋 PARA SA PANGKAT", [
          "Tingnan muli ang larawan ng inyong pangkat.",
          "Sumulat ng <b>isa pang sariling pangungusap</b> tungkol dito sa <b>papel o pisara</b>.",
          "<b>Salungguhitan</b> ang <b>simuno</b>.",
          "Basahin ito sa klase nang may <b>tatas</b> at ipaliwanag kung <b>bakit</b> iyon ang simuno.",
        ]);
        doneButton(area, "✅ Naiulat na ng lahat ng pangkat", () => { owlSay("natatawa", "Magagaling ang lahat ng pangkat! 👏"); complete(); });
      };
      next();
    } },

  // ---------------------------------------------------------------- 7
  { icon: "✏️", kicker: "Gawain", title: "Simuno at High Frequency Words",
    render(body, complete) {
      const BANK = {
        "Pilipinas": "Ang <u>Pilipinas</u> ay maganda at mayaman sa kalikasan.",
        "watawat": "Iginagalang ko ang <u>watawat</u> tuwing Lunes.",
        "bayani": "Si Jose Rizal ay isang <u>bayani</u> ng ating bansa.",
        "kababayan": "Tinutulungan ko ang aking <u>kababayan</u>.",
        "pamilya": "Mahal na mahal ko ang aking <u>pamilya</u>.",
        "kapuwa": "Iginagalang ko ang aking <u>kapuwa</u>.",
        "ako": "<u>Ako</u> ay isang batang Pilipino.",
        "bansa": "Ang ating <u>bansa</u> ay mahalaga sa atin.",
      };
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "<b>Gawain — Bahagi 1:</b> Isulat sa <b>sagutang papel</b> ang <b>simuno</b> ng limang pangungusap.");
          why(b, "Sinasanay natin ang <b>pagsulat nang wasto</b> ng simuno — hindi lang pag-tap. Dito makikita ng guro kung <b>naunawaan mo talaga</b> ang aralin.");
          panuto(b, "📋 PANUTO", ["Basahin ang bawat pangungusap.", "Isulat sa <b>sagutang papel</b> ang <b>simuno</b> nito."]);
          b.appendChild(el("div", "task-list", `
            <div>1. Ang lalaki ay tumulong sa kapwa.</div>
            <div>2. Masipag ang mga Pilipino.</div>
            <div>3. Ang aming paaralan ay malinis.</div>
            <div>4. Umaawit ng Lupang Hinirang ang mga mag-aaral.</div>
            <div>5. Si Lolo ay nagkukuwento tungkol sa bayani.</div>`));
          doneButton(b, "✅ Naisulat ko na ang limang simuno", () => {
            b.appendChild(el("div", "note", "🔑 <b>Pagwawasto:</b> 1-Ang lalaki, 2-ang mga Pilipino, 3-Ang aming paaralan, 4-ang mga mag-aaral, 5-Si Lolo"));
            owlSay("natatawa", "Suriin ang iyong mga sagot gamit ang susi. Tama ba lahat? 😊");
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "masaya", "<b>Bahagi 2:</b> Pumili ng <b>dalawang high frequency words</b> tungkol sa <b>sarili at bansa</b>. Titingnan muna natin ang <b>halimbawang pangungusap</b> bago ka sumulat ng sarili mo.");
          const chips = el("div", "chips"); b.appendChild(chips);
          const ex = el("div"); b.appendChild(ex);
          let picked = 0;
          Object.keys(BANK).forEach(w => {
            const c = el("button", "chip", w);
            c.onclick = () => {
              if (c.classList.contains("on") || picked >= 2) return;
              sfx("pop"); c.classList.add("on"); picked++;
              ex.appendChild(el("div", "ex-card", `<b>${w}</b><span>Halimbawa: “${BANK[w]}”</span>`));
              if (picked === 2) {
                panuto(b, "📋 NGAYON, IKAW NAMAN", [
                  "Gamitin ang <b>dalawang salitang pinili mo</b> sa <b>sariling makabuluhang pangungusap</b> — isang pangungusap bawat salita.",
                  "Isulat ito sa <b>sagutang papel</b>.",
                  "<b>Salungguhitan ang simuno</b> ng bawat pangungusap.",
                ]);
                doneButton(b, "✅ Tapos na ang aking Gawain", () => {
                  setDone("gawain_done");
                  owlSay("natatawa", "Mahusay! 🎉 Nagamit mo ang mga salita tungkol sa <b>sarili at bansa</b>!");
                  done();
                });
                scrollDown(body);
              }
            };
            chips.appendChild(c);
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 8
  { icon: "📝", kicker: "Paglalapat", title: "Ang Aking Karanasan Bilang Batang Pilipino",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "kalmado", "<b>Paglalapat:</b> Sumulat ng <b>maikling talata</b> tungkol sa isang <b>karanasan</b> mo bilang <b>batang Pilipino</b>. ✍️");
      why(body, "Pinagsasama natin ang lahat ng natutuhan: ang <b>mga salita tungkol sa sarili at bansa</b> at ang <b>simuno</b> — para makabuo ka ng <b>malinaw na talata</b> tungkol sa iyong sariling buhay.");
      panuto(body, "📋 PANUTO", [
        "Sumulat ng <b>maikling talata (3–5 pangungusap)</b> sa iyong papel.",
        "Ilarawan ang isang <b>karanasan</b> tungkol sa <b>sarili at bansa</b> — hal. pagdalo sa flag ceremony, pagtulong sa kapuwa, o pagdiriwang ng pista.",
        "Gumamit ng <b>kahit dalawang high frequency words</b> mula sa word bank.",
        "<b>Salungguhitan ang simuno</b> ng bawat pangungusap.",
      ]);
      body.appendChild(el("div", "hfw-row", ["ako", "pamilya", "bayan", "bansa", "Pilipinas", "watawat", "kapuwa", "kababayan"].map(w => `<span>${w}</span>`).join("")));
      body.appendChild(el("div", "task-help", `
        <div><b>💬 Maaaring simulan sa:</b><br>“<u>Ako</u> ay isang batang Pilipino.”<br>“Isang araw, <u>ang aming pamilya</u> ay …”</div>
        <div><b>📝 Halimbawa:</b><br>“<u>Ako</u> ay dumalo sa flag ceremony. <u>Ang watawat</u> ay itinaas namin. Masayang umawit <u>ang mga mag-aaral</u>. Mahal ko ang Pilipinas!”</div>`));
      doneButton(body, "✅ Tapos na akong sumulat", () => {
        setDone("paglalapat_done");
        owlSay("natatawa", "Napakaganda! 🎉 Basahin ang iyong talata nang may <b>tatas at damdamin</b> kapag tinawag ng guro.");
        complete();
      });
    } },

  // ---------------------------------------------------------------- 9
  { icon: "🧠", kicker: "Maikling Pagsusuri", title: "Tukuyin ang Simuno",
    render(body, complete) {
      // EKSAKTONG pagsusulit mula sa DLL.
      // Susi: 1-Si Ginoong Balbin, 2-si Den, 3-Ang mga bata, 4-si Luz, 5-Ang ating bansa
      const QUIZ = [
        { chunks: ["Si Ginoong Balbin", "ay nagbigay", "ng payo."], ans: 0 },
        { chunks: ["Sumasayaw", "si Den."], ans: 1 },
        { chunks: ["Ang mga bata", "ay tumutulong", "sa paaralan."], ans: 0 },
        { chunks: ["Nagluluto", "ng hapunan", "si Luz."], ans: 2 },
        { chunks: ["Ang ating bansa", "ay mahalaga", "sa atin."], ans: 0 },
      ];
      const picks = new Array(QUIZ.length).fill(null);
      body.innerHTML = "";
      say(body, "owl", "kalmado", "<b>Panuto:</b> Tukuyin ang <b>simuno</b> sa bawat pangungusap. I-tap ang iyong sagot. Sagutan ang <b>lahat</b>, saka pindutin ang <b>Ipasa</b>.");
      body.appendChild(el("div", "quiz-sheet-head", "Maikling Pagsusuri<br><span>Panuto: Tukuyin ang simuno sa bawat pangungusap. Isulat ang sagot.</span>"));
      const sheet = el("div", "quiz-sheet");
      const progress = el("div", "counter", `Nasagutan: 0 / ${QUIZ.length}`);
      const submit = el("button", "btn btn-check", "📤 Ipasa ang Sagot");
      submit.disabled = true;
      QUIZ.forEach((Q, i) => {
        const item = el("div", "quiz-item");
        const q = el("div", "quiz-q sm-quiz", `<span class="qn">${i + 1}.</span> `);
        Q.chunks.forEach((t, k) => {
          const c = el("button", "sm-chunk", t);
          c.onclick = () => {
            if (sheet.dataset.locked) return;
            sfx("tap"); picks[i] = k;
            q.querySelectorAll(".sm-chunk").forEach(o => o.classList.remove("picked"));
            c.classList.add("picked"); item.classList.add("answered");
            const n = picks.filter(p => p !== null).length;
            progress.textContent = `Nasagutan: ${n} / ${QUIZ.length}`;
            submit.disabled = n < QUIZ.length;
          };
          q.appendChild(c);
        });
        item.appendChild(q);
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
          const Q = QUIZ[i], cs = item.querySelectorAll(".sm-chunk"), fb = item.querySelector(".feedback");
          cs.forEach(c => { c.disabled = true; c.classList.remove("picked"); });
          const ansTxt = Q.chunks[Q.ans].replace(/[.!?]$/, "");
          if (picks[i] === Q.ans) { score++; cs[Q.ans].classList.add("is-sim"); fb.className = "feedback good"; fb.textContent = "✅ Tama!"; }
          else { cs[picks[i]].classList.add("wrong"); cs[Q.ans].classList.add("is-sim"); fb.className = "feedback bad"; fb.innerHTML = `❌ Ang simuno ay <b>${ansTxt}</b>`; }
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
          <div class="sub-text">Susi sa Pagwawasto: 1-Si Ginoong Balbin, 2-si Den, 3-Ang mga bata, 4-si Luz, 5-Ang ating bansa</div>`), sheet);
        say(body, "owl", score >= 3 ? "natatawa" : "kalmado",
          score >= 3 ? `🎉 Napakahusay! <b>${score}/5</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Tandaan: itanong <b>“Sino o ano ang pinag-uusapan?”</b> — at hanapin din sa <b>hulihan</b>!`);
        if (score >= 3) launchConfetti();
        // Dagdag na pagsasanay (DLL: para sa nalilito sa simuno kapag nasa hulihan)
        if (score < QUIZ.length) {
          const extra = el("div", "extra-box");
          extra.appendChild(el("div", "task-head", "🔁 DAGDAG NA PAGSASANAY"));
          extra.appendChild(el("div", "sub-text", "Sanayin natin ang <b>simuno sa hulihan</b> gamit ang mga <b>sentence strip</b>. (Opsiyonal)"));
          body.appendChild(extra);
          continueBtn(extra, "▶ Simulan ang Pagsasanay", () => {
            simunoSeries(extra, [
              { chunks: ["Umaawit", "ng Lupang Hinirang", "ang mga bata."], ans: 2 },
              { chunks: ["Masipag", "si Tatay."], ans: 1 },
              { chunks: ["Nagbabasa", "ng aklat", "si Ben."], ans: 2 },
            ], "Strip", () => owlSay("natatawa", "🎉 Ngayon, kaya mo nang hanapin ang simuno kahit nasa <b>hulihan</b>!"));
          });
        }
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 10
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Limang Pangungusap Tungkol sa Akin at sa Aking Bansa",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. Gawin ito sa iyong <b>kuwaderno sa Filipino 3</b>. 🏠");
      why(body, "Sa bahay, <b>isasanay mo nang mag-isa</b> ang pagbuo ng pangungusap at pagtukoy ng simuno — tungkol sa mga bagay na <b>malapit sa iyong puso</b>.");
      panuto(body, "📋 PANUTO", [
        "Sumulat ng <b>limang makabuluhang pangungusap</b> sa iyong <b>kuwaderno sa Filipino 3</b>.",
        "Ang paksa ay tungkol sa iyong <b>sarili, pamilya, paaralan, o bansa</b>.",
        "<b>Salungguhitan</b> ang <b>paksang pinag-uusapan o simuno</b> sa bawat pangungusap.",
      ]);
      body.appendChild(el("div", "sub-text", "✏️ (Opsiyonal) I-type din dito — isulat ang pangungusap at ang simuno nito:"));
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      const rows = [];
      const PH = ["Ako ay mahilig magbasa.", "Ang aking pamilya ay masaya.", "Malinis ang aming paaralan.", "Ang Pilipinas ay maganda.", "Si Nanay ay mapagmahal."];
      for (let i = 0; i < 5; i++) {
        const sv = (saved.rows || [])[i] || {};
        const r = el("div", "hw-row");
        r.appendChild(el("span", "hw-n", `${i + 1}.`));
        const s = el("input", "hw-in"); s.placeholder = `hal. ${PH[i]}`; s.value = sv.s || "";
        const m = el("input", "hw-in sim"); m.placeholder = "Simuno"; m.value = sv.m || "";
        r.appendChild(s); r.appendChild(m);
        body.appendChild(r); rows.push([s, m]);
      }
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📓 Naisulat ko na ito sa aking kuwaderno`);
      body.appendChild(chk);
      const cb = chk.querySelector("input"); cb.checked = !!saved.written;
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        const data = rows.map(([s, m]) => ({ s: s.value.trim(), m: m.value.trim() }));
        const typed = data.filter(d => d.s && d.m);
        if (typed.length < 5 && !cb.checked) { showToast("Kumpletuhin ang limang pangungusap at simuno, o lagyan ng tsek kung nasa kuwaderno na."); return; }
        const bad = typed.filter(d => !d.s.toLowerCase().includes(d.m.toLowerCase()));
        if (bad.length) { showToast("🔎 Ang simuno ay dapat makikita sa loob ng iyong pangungusap. Suriin muli!"); return; }
        localStorage.setItem(K("hw"), JSON.stringify({ rows: data, written: cb.checked }));
        setDone("assignment_done");
        sfx("correct");
        rows.flat().forEach(x => x.disabled = true); cb.disabled = true; btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave ang iyong takdang-aralin! Huwag kalimutang <b>salungguhitan ang simuno</b> sa iyong kuwaderno. Pindutin ang <b>Tapusin</b>.");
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
    "icon": "💡",
    "kicker": "Himpilan 2 · Aralin",
    "title": "Ano ang Simuno?",
    "parts": [
      2,
      3,
      4
    ]
  },
  {
    "icon": "👁️",
    "kicker": "Himpilan 3 · Pagsasanay",
    "title": "Sipat-Suri at Pangkatan",
    "parts": [
      5,
      6
    ]
  },
  {
    "icon": "✏️",
    "kicker": "Himpilan 4 · Gawain",
    "title": "Gawain at Paglalapat",
    "parts": [
      7,
      8
    ]
  },
  {
    "icon": "🧠",
    "kicker": "Himpilan 5 · Pagtataya",
    "title": "Pagsusulit at Takdang-Aralin",
    "parts": [
      9,
      10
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
    showPopup("🎉 Tapos na ang Araw 2!\nNatutuhan mo ang SIMUNO — kung sino o ano ang pinag-uusapan sa pangungusap — at ang mga salita tungkol sa sarili at bansa. Huwag kalimutan ang iyong takdang-aralin!", "Bumalik sa Linggo 5 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w5_d2" });
});
