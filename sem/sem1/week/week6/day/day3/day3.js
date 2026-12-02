// =====================================================================
// LINGGO 6 · ARAW 3 — "Suliranin at Solusyon" (Leptospirosis)
// DLL Filipino 3 (MATATAG), Unang Termino — Ikatlong Sesyon
// Guro: Guro Kuwago (owl) · Background: term3-bg
// 5 HIMPILAN (bawat isa ay may mga bahagi):
//   1 Panimula  — balik-aral sa daglat; "Prevention is better than cure";
//                 pares na pahayag (sakit → dahilan → ginawa); susing salita
//   2 Pagbasa   — tekstong impormatibo tungkol sa leptospirosis + mga tanong
//   3 Aralin    — suliranin at solusyon; graphic organizer (sanhi, sintomas,
//                 pagkalat, pag-iwas, paggamot); pangkatang gawain (dengue)
//   4 Gawain    — "Suliranin-Solusyon Organizer" + talata ng karanasan
//   5 Pagtataya — pagsusulit (eksakto sa DLL) + remediation + takdang-aralin
// =====================================================================

const WEEK_NUM = 6;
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
function goBack() { window.location.href = "../../week6.html"; }

// ---------------- mga tauhan (guide) ----------------
const FACES = {
  // Guro ngayong araw: si GURO ZORRO (fox). Ang mga ekspresyon ng dating
  // kuwago ay itinutugma sa mga larawang mayroon ang fox.
  // Guro ngayong linggo: si GURO KUWAGO (owl).
  owl:  { name: "Guro Kuwago", emoji: "🦉",
          img: (e) => `${ASSETS}expressions/owl-${({ masaya: "masaya", kalmado: "kalmado", "nag-iisip": "nag-iisip",
                                                       natatawa: "natatawa", nagulat: "nagulat", natutuwa: "masaya", mahiyain: "kalmado" })[e] || "masaya"}.png` },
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

// ---------------------------------------------------------------------
// LINGGO 6 · ARAW 3 — mga bagong nilalaman at helper
// ---------------------------------------------------------------------

// Graphic organizer: pinupunan ang bawat kahon sa pagpili ng tamang sagot.
function detailOrganizer(parent, slots, onDone) {
  const org = el("div", "go-grid");
  parent.appendChild(org);
  let filled = 0;
  slots.forEach(S => {
    const box = el("div", "go-box", `<div class="go-k">${S.k}</div><div class="go-v">?</div>`);
    const chips = el("div", "chips small");
    shuffle(S.opts.map((t, i) => ({ t, ok: i === S.a }))).forEach(o => {
      const c = el("button", "chip", o.t);
      c.onclick = () => {
        if (box.classList.contains("done")) return;
        if (o.ok) {
          sfx("correct"); box.classList.add("done");
          box.querySelector(".go-v").textContent = o.t;
          chips.remove(); filled++;
          if (filled === slots.length) onDone();
        } else { sfx("wrong"); c.classList.add("wrong"); showToast("Basahin muli ang teksto. 🔎"); }
      };
      chips.appendChild(c);
    });
    box.appendChild(chips);
    org.appendChild(box);
  });
}

// Bidyo tungkol sa leptospirosis (Pagbasa).
const LEPTO_VIDEO = "https://res.cloudinary.com/kldteiba/video/upload/v1790011672/leptos.mp4";

// Tekstong impormatibo — PANSAMANTALANG teksto (batay sa DLL).
// Palitan ng opisyal na teksto mula sa LAS kapag mayroon na.
const TEXT_TITLE = "Mag-ingat sa Leptospirosis!";
const TEXT_AUTHOR = "Inilahad ni Dr. Ana Santos, doktor ng Brgy. Masagana Health Center";
const TEXT_PARTS = [
  { art: "🌧️🌊🏘️", mode: "guro", tag: "SULIRANIN",
    text: "Tuwing tag-ulan, madalas bumaha sa ating mga kalsada. Kasabay ng baha, dumarami rin ang kaso ng isang mapanganib na sakit — ang <b>leptospirosis</b>." },
  { art: "🐀💧🦠", mode: "isahan", tag: "SANHI",
    text: "Ang leptospirosis ay sanhi ng isang uri ng <b>bakterya</b>. Nagmumula ito sa ihi ng mga hayop na may sakit, lalo na ang <b>daga</b>. Humahalo ang ihi sa tubig-baha at putik, kaya ito ay nagiging <b>kontaminadong tubig</b>." },
  { art: "🦶🩸👁️👃👄", mode: "pangkatan", tag: "PAGKALAT",
    text: "Pumapasok ang bakterya sa katawan sa pamamagitan ng <b>sugat</b> sa balat o ng <b>mucous membranes</b> — ang malalambot na bahagi ng mata, ilong, at bibig. Kaya mapanganib ang paglusong sa baha, lalo na kung may sugat." },
  { art: "🤒🥶🦵👀", mode: "lahatan", tag: "SINTOMAS",
    text: "Ang mga <b>sintomas</b> ng <b>impeksyon</b> ay lagnat, panginginig, sakit ng ulo, pananakit ng katawan lalo na ng binti, at pamumula ng mata. Kapag hindi nagamot agad, maaari itong magdulot ng <b>kidney failure</b> o paghinto ng paggana ng bato." },
  { art: "👢🧤🧹🗑️", mode: "tahimik", tag: "PAG-IWAS",
    text: "Paano ito maiiwasan? Iwasang lumusong sa baha. Kung kailangang dumaan, gumamit ng <b>bota at guwantes</b>. Takpan ang anumang sugat. Isagawa ang <b>pagpapanatili ng kalinisan</b>: itapon nang wasto ang basura at alisin ang pinamumugaran ng daga." },
  { art: "🏥🩺💊", mode: "lahatan", tag: "PAGGAMOT",
    text: "Kung nakalusong sa baha at nakaramdam ng sintomas, <b>magpatingin agad</b> sa doktor o health center. May gamot laban sa leptospirosis, at mas madali itong gamutin kapag maaga. Tandaan: <b>Mas mabuti ang umiwas kaysa magpagamot!</b>" },
];
const READ_MODES = {
  guro:      { b: "🦉 Babasahin ng Guro — makinig muna (modelo)", tip: "Makinig nang mabuti. Ang tekstong ito ay <b>impormatibo</b> — nagbibigay ito ng <b>tunay na impormasyon</b> tungkol sa kalusugan." },
  isahan:    { b: "🙋 Isahang Pagbasa", tip: "<b>Isa-isang</b> babasa ang mga tinawag ng guro. Hanapin: <b>Ano ang SANHI</b> ng sakit?" },
  pangkatan: { b: "👥 Pangkatang Pagbasa", tip: "<b>Bawat pangkat</b> ay sabay-sabay na babasa. Alamin: <b>Paano kumakalat</b> ang sakit?" },
  lahatan:   { b: "📢 Sabayang Pagbasa (Lahatan)", tip: "<b>Lahat</b> ay sabay-sabay na babasa nang malakas at may <b>tatas</b>." },
  tahimik:   { b: "🤫 Tahimik na Pagbasa", tip: "Basahin ito <b>sa isip lamang</b>. Hanapin ang mga <b>SOLUSYON</b>!" },
};

// =====================================================================
// MGA HIMPILAN — "Ang Daan ng Suliranin at Solusyon"
// =====================================================================
// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 3, icon: "🧑‍🏫", title: "Suliranin at Solusyon sa Tekstong Pangkalusugan",
  intro: "Pag-aralan natin nang <b>mabuti</b> kung paano hanapin ang <b>suliranin</b> at <b>solusyon</b> sa tekstong pangkalusugan — hakbang-hakbang! 🩺",
  steps: [
    { h: "Ano ang Tekstong Impormatibo?",
      html: "Ang <b>tekstong impormatibo</b> ay nagbibigay ng <b>totoong impormasyon</b> — halimbawa, tungkol sa <b>kalusugan</b>. Madalas, inilalahad nito ang <b>suliranin</b>, ang <b>sanhi</b>, ang mga <b>sintomas</b> o epekto, at ang <b>solusyon</b>." },
    { h: "Apat na Bahaging Hahanapin",
      cols: [
        { t: "⚠️ Suliranin", items: ["Ano ang problema?", "Hal. leptospirosis"] },
        { t: "🦠 Sanhi", items: ["Saan ito nagmumula?", "Hal. ihi ng daga sa baha"] },
        { t: "🤒 Sintomas", items: ["Ano ang palatandaan?", "Hal. lagnat, panginginig"] },
        { t: "✅ Solusyon", items: ["Paano maiiwasan o malulunasan?", "Hal. bota, guwantes, magpatingin"] },
      ] },
    { h: "Paano Hanapin?",
      list: [
        "Hanapin ang <b>problema</b> — madalas nasa <b>simula</b> ng teksto.",
        "Hanapin ang <b>pinagmulan</b> — mga salitang <b>sanhi, dahil, nagmumula</b>.",
        "Hanapin ang bahaging <b>“Paano ito maiiwasan?”</b> — iyan ang <b>solusyon</b>.",
        "Itanong: <b>Nakatutulong ba ito</b> at ligtas bang gawin?",
      ] },
    { h: "Halimbawa: Dengue",
      ex: [
        { s: "⚠️ <mark>Dengue</mark> — sakit na dala ng <mark>kagat ng lamok</mark> na nangingitlog sa naiipong tubig.", n: "<b>Suliranin</b> at <b>sanhi</b>" },
        { s: "✅ <mark>Linisin at takpan</mark> ang mga lalagyang may naiipong tubig; <mark>gumamit ng kulambo</mark>.", n: "<b>Solusyon</b> (pag-iwas)" },
      ] },
    { h: "Subukan Natin", q: "“Maraming bata ang nagtatae dahil sa maruming inuming tubig.” Alin ang mabuting <b>solusyon</b>?",
      opts: ["Pakuluan muna ang inuming tubig", "Uminom ng tubig-baha", "Huwag nang uminom ng tubig"], a: 0, oneCol: true,
      ex: "Ang <b>pagpapakulo</b> ay pumapatay sa mikrobyo — ligtas at nakatutulong.", hint: "Alin ang nakatutulong at ligtas?" },
    { h: "Isa Pa!", q: "Alin ang <b>sintomas</b>?",
      opts: ["lagnat at pananakit ng katawan", "paggamit ng bota", "paglilinis ng kanal"], a: 0, oneCol: true,
      ex: "Ang <b>sintomas</b> ay palatandaan ng sakit na nararamdaman ng katawan.", hint: "Alin ang nararamdaman ng may sakit?" },
  ],
  tandaan: "<b>Suliranin</b> = problema · <b>Sanhi</b> = pinagmulan · <b>Sintomas</b> = palatandaan ng sakit · <b>Solusyon</b> = pag-iwas at lunas. <b>Mas mabuti ang umiwas kaysa magpagamot!</b>",
};
const BALIK_ARAL = {
  cards: [
    { icon: "🐀", t: "Leptospirosis", d: "Sakit na sanhi ng <b>bakterya</b> mula sa <b>ihi ng daga</b> na humahalo sa baha at putik." },
    { icon: "🤒", t: "Mga Sintomas", d: "Lagnat, panginginig, sakit ng ulo, pananakit ng katawan at binti, at pamumula ng mata." },
    { icon: "🥾", t: "Pag-iwas", d: "Huwag lumusong sa baha; gumamit ng <b>bota at guwantes</b>; takpan ang sugat; panatilihing <b>malinis</b> ang paligid." },
    { icon: "⚠️✅", t: "Suliranin at Solusyon", d: "<b>Suliranin</b> = problema o hamon · <b>Solusyon</b> = paraan para malutas ito." },
    { icon: "💬", t: "Prevention is Better than Cure", d: "<b>Mas mabuti ang umiwas</b> kaysa magpagamot." },
  ],
  qs: [
    { q: "Saan nagmumula ang bakterya ng leptospirosis?", opts: ["Sa ihi ng daga", "Sa hinog na prutas", "Sa malinis na papel"], a: 0,
      ex: "Mula sa <b>ihi ng daga</b> na humahalo sa baha." },
    { q: "Paano pumapasok sa katawan ang bakterya?", oneCol: true,
      opts: ["Sa sugat o sa mata, ilong, at bibig", "Sa buhok", "Sa kuko"], a: 0, ex: "Sa <b>sugat</b> at sa malalambot na bahagi ng mata, ilong, at bibig." },
    { q: "Nakalusong ka sa baha at nilagnat pagkatapos. Ano ang dapat gawin?", oneCol: true,
      opts: ["Magpatingin agad sa doktor o health center", "Hayaan na lamang", "Maligo sa ilog"], a: 0, ex: "Mas madaling gamutin kapag <b>maaga</b>." },
    { q: "Alin ang <b>solusyon</b> sa pagdami ng daga?", opts: ["Itapon nang wasto ang basura", "Magtapon ng basura sa kanal", "Mag-iwan ng pagkain sa labas"], a: 0, oneCol: true,
      ex: "Ang <b>malinis na paligid</b> ay walang pinamumugaran ng daga." },
  ],
};

const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🌅", kicker: "Isagawa · Balik-aral", title: "Daglat at “Prevention is Better than Cure”",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Magandang araw! 🌞 Balikan natin ang <b>pagdadaglat</b>. Isulat ang <b>tamang daglat</b> ng bawat salita. Tandaan: <b>malaking titik</b> at <b>tuldok</b>!");
          why(b, "Inaalala natin ang daglat dahil makikita natin ang mga ito sa babasahin ngayon — tulad ng <b>Dr.</b> at <b>Brgy.</b>");
          const ITEMS = [["Ginoo", "G."], ["Ginang", "Gng."], ["Doktor", "Dr."], ["Kapitan", "Kap."], ["Engineer (Inhinyero)", "Engr."], ["Attorney (Abogado)", "Atty."]];
          const grid = el("div", "go-grid");
          const ins = ITEMS.map(([w, d]) => {
            const box = el("div", "go-box", `<div class="go-k">${w}</div>`);
            const t = el("input", "hw-in"); t.placeholder = "Daglat…"; t.dataset.ans = d;
            box.appendChild(t); box.appendChild(el("div", "feedback")); grid.appendChild(box);
            return t;
          });
          b.appendChild(grid);
          const row = el("div", "btn-row");
          const btn = el("button", "btn btn-check", "✔ Suriin");
          btn.onclick = () => {
            let ok = 0;
            ins.forEach(t => {
              const fb = t.parentElement.querySelector(".feedback"), v = t.value.trim();
              if (v === t.dataset.ans) { ok++; t.disabled = true; t.parentElement.classList.add("done"); fb.className = "feedback good"; fb.textContent = "✅"; }
              else if (v.toLowerCase().replace(/\./g, "") === t.dataset.ans.toLowerCase().replace(/\./g, "")) { fb.className = "feedback bad"; fb.innerHTML = "Halos tama! Tandaan ang <b>malaking titik</b> at <b>tuldok</b>."; }
              else { fb.className = "feedback bad"; fb.textContent = v ? "Subukan muli." : ""; }
            });
            if (ok === ins.length) { sfx("correct"); btn.remove(); owlSay("natatawa", "Mahusay! 🎉 Naaalala mo pa ang mga daglat!"); done(); }
            else { sfx("wrong"); showToast(`${ok} / ${ins.length} ang tama. Ayusin ang iba!`); }
          };
          row.appendChild(btn); b.appendChild(row);
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Narinig mo na ba ang kasabihang ito?");
          b.appendChild(el("div", "def-card", "💬 <b>“Prevention is better than cure.”</b><br><span style='font-size:17px'>“Mas mabuti ang <b>umiwas</b> kaysa <b>magpagamot</b>.”</span>"));
          mcq(b, { q: "🤔 Ano ang ibig sabihin nito?", oneCol: true, opts: ["Mas mabuting ingatan ang sarili para hindi magkasakit", "Mas mabuting magkasakit muna bago magpagamot", "Huwag nang magpagamot kahit may sakit"],
            answer: 0, explain: "Tama! Mas mabuting <b>mag-ingat</b> para <b>hindi</b> magkasakit.", onDone: () => done() });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Sa <b>pares</b>, ibahagi ang iyong <b>karanasan</b>. Buuin ang pahayag sa pagpili ng angkop na sagot!");
          const parts = [
            { lbl: "Nagkaroon na ako ng sakit na", opts: ["sipon", "ubo", "lagnat", "sakit ng tiyan"] },
            { lbl: "Ito ay dahil sa", opts: ["pagkabasa sa ulan", "pagkain ng maruming pagkain", "hindi paghuhugas ng kamay", "kakulangan sa tulog"] },
            { lbl: "Ang ginawa ko upang gumaling ay", opts: ["uminom ng gamot", "nagpahinga", "uminom ng maraming tubig", "nagpatingin sa doktor"] },
          ];
          const sel = [];
          const out = el("div", "buod-card", "<span class='bc-tag'>🗣️ ANG AKING KARANASAN</span><p>…</p>");
          parts.forEach((P, k) => {
            const box = el("div", "go-box", `<div class="go-k">${P.lbl} ____.</div>`);
            const chips = el("div", "chips small");
            P.opts.forEach(o => {
              const c = el("button", "chip", o);
              c.onclick = () => {
                if (sel[k]) return;
                sfx("pop"); c.classList.add("on"); sel[k] = o; box.classList.add("done");
                if (sel.filter(Boolean).length === 3) {
                  out.querySelector("p").innerHTML = `Nagkaroon na ako ng sakit na <b>${sel[0]}</b>. Ito ay dahil sa <b>${sel[1]}</b>. Ang ginawa ko upang gumaling ay <b>${sel[2]}</b>.`;
                  b.appendChild(out);
                  b.appendChild(el("div", "compare-row", `
                    <div class="cmp bad"><span class="ico">😷</span><b>SULIRANIN</b><small>ang sakit na naranasan</small><em>“${sel[0]}”</em></div>
                    <div class="cmp good"><span class="ico">💊</span><b>SOLUSYON</b><small>ang ginawa para gumaling</small><em>“${sel[2]}”</em></div>`));
                  owlSay("natatawa", "Napansin mo ba? Ang iyong <b>sakit</b> ay isang <b>SULIRANIN</b>, at ang ginawa mo para gumaling ay isang <b>SOLUSYON</b>! Iyan ang pag-aaralan natin ngayon sa isang <b>tekstong impormatibo</b>. 📖");
                  done();
                  scrollDown(body);
                }
              };
              chips.appendChild(c);
            });
            box.appendChild(chips); b.appendChild(box);
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "🔤", kicker: "Paglalahad · Susing Salita", title: "Mga Salitang Pangkalusugan",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Kilalanin muna ang <b>mahahalagang salitang pangkalusugan</b> na makikita sa teksto. I-tap ang bawat kard!");
          why(b, "Ang tekstong babasahin natin ay may mga <b>bagong salita tungkol sa kalusugan</b>. Kapag alam na natin ang kahulugan nila, <b>mas maiintindihan</b> natin kung paano iiwasan ang sakit.");
          flipCards(b, [
            { big: "🐀", t: "LEPTOSPIROSIS", back: "Sakit na dulot ng <b>bakterya</b> mula sa <b>ihi ng daga</b> at ibang hayop." },
            { big: "🦠", t: "BAKTERYA", back: "Napakaliit na <b>mikrobyo</b> na hindi nakikita ng mata." },
            { big: "🤒", t: "IMPEKSYON", back: "Pagpasok at <b>pagdami ng mikrobyo</b> sa katawan." },
            { big: "🌡️", t: "SINTOMAS", back: "<b>Palatandaan</b> ng sakit (hal. lagnat, panginginig)." },
            { big: "👁️", t: "MUCOUS MEMBRANES", back: "<b>Malalambot na bahagi</b> ng mata, ilong, at bibig." },
            { big: "🫘", t: "KIDNEY FAILURE", back: "<b>Paghinto ng paggana</b> ng bato (kidney)." },
            { big: "🧹", t: "PAGPAPANATILI NG KALINISAN", back: "<b>Patuloy na paglilinis</b> ng katawan at paligid." },
            { big: "💧", t: "KONTAMINADONG TUBIG", back: "<b>Maruming tubig</b> na may mikrobyo." },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Gamitin ang <b>context clues</b> — ang mga salitang nakapaligid — para piliin ang <b>kasingkahulugan</b> ng salitang may salungguhit.");
          mcqSeries(b, [
            { pre: "Ang lagnat at panginginig ay mga <u>sintomas</u> ng sakit.", q: "Kasingkahulugan ng <b>sintomas</b>:", opts: ["palatandaan", "gamot", "pagkain"], a: 0, ex: "<b>sintomas = palatandaan</b> ng sakit" },
            { pre: "Huwag uminom ng <u>kontaminadong tubig</u> dahil may mikrobyo ito.", q: "Kasingkahulugan ng <b>kontaminadong tubig</b>:", opts: ["maruming tubig", "malinis na tubig", "malamig na tubig"], a: 0, ex: "Clue: “<b>may mikrobyo</b>” — kaya ito ay <b>maruming tubig</b>." },
            { pre: "Ang <u>bakterya</u> ay napakaliit kaya hindi natin ito nakikita.", q: "Kasingkahulugan ng <b>bakterya</b>:", opts: ["mikrobyo", "halaman", "insekto"], a: 0, ex: "<b>bakterya = mikrobyo</b>" },
            { pre: "Nagkaroon siya ng <u>impeksyon</u> nang pumasok ang mikrobyo sa kaniyang sugat.", q: "Ano ang <b>impeksyon</b>?", oneCol: true, opts: ["pagpasok at pagdami ng mikrobyo sa katawan", "paglilinis ng sugat", "pag-inom ng bitamina"], a: 0, ex: "Clue: “<b>pumasok ang mikrobyo</b>”" },
            { pre: "Ang <u>pagpapanatili ng kalinisan</u> ay nakatutulong upang hindi magkasakit.", q: "Ano ang ibig sabihin nito?", oneCol: true, opts: ["patuloy na paglilinis ng katawan at paligid", "pagtatapon ng basura sa kanal", "paglalaro sa putik"], a: 0, ex: "<b>Patuloy na paglilinis</b> ang susi sa kalusugan!" },
          ], "Context Clue", () => {
            b.appendChild(el("div", "hfw-row", ["kalusugan", "kalinisan", "sakit", "gamot", "doktor", "baha", "pamayanan"].map(w => `<span>${w}</span>`).join("")));
            b.appendChild(el("div", "note", "🇵🇭 Mga <b>high frequency words</b> tungkol sa <b>kalusugan at pamayanan</b>. Basahin natin nang <b>sabay-sabay</b>!"));
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Narito ang ating mga <b>layunin</b> ngayong araw:");
          const ul = el("ul", "obj-list");
          [
            "🟰 Makikilala ang <b>magkasingkahulugan</b> at mahahalagang <b>salitang pangkalusugan</b>.",
            "🇵🇭 Magagamit ang <b>high frequency words</b> tungkol sa kalusugan.",
            "🔍 Matutukoy ang <b>SULIRANIN at SOLUSYON</b> sa tekstong impormatibo tungkol sa leptospirosis.",
            "👤 Matutukoy ang <b>naglalahad</b> sa teksto at ang <b>mahahalagang detalye</b>.",
            "🛡️ Maipaliliwanag ang <b>paraan ng pag-iwas</b> sa sakit.",
            "📝 Makabubuo ng <b>maikling talata</b> tungkol sa karanasan sa kalusugan o kalinisan.",
          ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.1}s`; ul.appendChild(li); });
          b.appendChild(ul);
          done();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "📖", kicker: "Pagbasa sa Mahahalagang Pag-unawa", title: TEXT_TITLE,
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Basahin natin nang may <b>tatas</b> ang <b>tekstong impormatibo</b>. Pansinin ang <b>kulay na tatak</b> sa bawat bahagi — sinasabi nito kung ano ang inilalahad! 📖");
      why(body, "Ang tekstong impormatibo ay nagbibigay ng <b>tunay at kapaki-pakinabang na impormasyon</b>. Ang impormasyong ito ay makatutulong sa atin na <b>maging ligtas</b> — lalo na tuwing tag-ulan!");
      let vid = null;
      if (LEPTO_VIDEO) {
        say(body, "owl", "kalmado", "Bago tayo magbasa, panoorin muna natin ang maikling <b>bidyo tungkol sa leptospirosis</b>. 🎬 Pagkatapos, basahin natin ang teksto.");
        const vwrap = el("div", "story-video");
        vid = el("video");
        vid.src = LEPTO_VIDEO; vid.controls = true; vid.playsInline = true; vid.preload = "metadata";
        vwrap.appendChild(vid); body.appendChild(vwrap);
        body._cleanup = () => { try { vid.pause(); } catch (e) {} };
      }
      const holder = el("div"); body.appendChild(holder);
      let i = 0;
      const part = () => {
        holder.innerHTML = "";
        if (vid && i > 0) { try { vid.pause(); } catch (e) {} }
        const P = TEXT_PARTS[i], M = READ_MODES[P.mode];
        const st = el("div", "story");
        if (i === 0) st.innerHTML = `<div class="story-title">${TEXT_TITLE}</div><div class="story-author">${TEXT_AUTHOR}</div>`;
        st.innerHTML += `<span class="group-badge">📖 Bahagi ${i + 1} / ${TEXT_PARTS.length}</span>
          <div class="read-mode ${P.mode}">${M.b}</div>
          <div class="part-tag t-${P.tag.toLowerCase().replace(/[^a-z]/g, "")}">${P.tag}</div>
          <div class="story-art">${P.art}</div><p>${P.text}</p>`;
        holder.appendChild(st);
        owlSay(P.mode === "guro" ? "kalmado" : "masaya", M.tip);
        if (i < TEXT_PARTS.length - 1) continueBtn(holder, "Susunod na Bahagi ▶", () => { i++; part(); });
        else {
          setDone("lecture_done");
          say(body, "owl", "nag-iisip", "Tapos na ang teksto! 🎉 Sagutin natin ang mahahalagang tanong:");
          mcqSeries(body, [
            { q: "👤 <b>Sino ang naglalahad</b> ng impormasyon sa teksto?", oneCol: true, opts: ["Si Dr. Ana Santos, doktor ng health center", "Isang daga", "Si Kap. Ramon Reyes"], a: 0,
              ex: "Ang <b>naglalahad</b> ay si <b>Dr. Ana Santos</b> — isang doktor, kaya <b>mapagkakatiwalaan</b> ang impormasyon." },
            { q: "🐀 Ano ang <b>pangunahing sanhi</b> ng leptospirosis?", oneCol: true, opts: ["Bakterya mula sa ihi ng daga na humahalo sa tubig-baha at putik", "Pagkain ng gulay", "Paglalaro sa araw"], a: 0,
              ex: "Sanhi nito ang <b>bakterya</b> mula sa <b>ihi ng daga</b>." },
            { q: "🌊 <b>Bakit mataas</b> ang posibilidad nito <b>pagkatapos ng baha</b>?", oneCol: true, opts: ["Dahil humahalo ang ihi ng daga sa tubig-baha kaya ito ay nagiging kontaminado", "Dahil malamig ang tubig-baha", "Dahil maraming isda sa baha"], a: 0,
              ex: "Ang baha ay nagiging <b>kontaminadong tubig</b>." },
            { q: "🛡️ <b>Paano maiiwasan</b> ang sakit?", oneCol: true, opts: ["Iwasang lumusong sa baha, gumamit ng bota at guwantes, at panatilihing malinis ang paligid", "Lumangoy sa baha", "Itapon ang basura sa kanal"], a: 0,
              ex: "<b>Iwasan ang baha</b>, gumamit ng <b>proteksiyon</b>, at <b>maglinis</b>." },
            { q: "🏥 <b>Bakit mahalaga</b> ang <b>agarang pagpapagamot</b>?", oneCol: true, opts: ["Dahil mas madali itong gamutin kapag maaga at maiiwasan ang kidney failure", "Dahil masarap ang gamot", "Dahil hindi na kailangang magpahinga"], a: 0,
              ex: "Kapag <b>maaga</b>, mas madaling gamutin at <b>maiiwasan</b> ang malubhang epekto." },
          ], "Tanong", () => complete());
        }
        if (!(vid && i === 0)) setTimeout(() => st.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
      };
      part();
    } },

  // ---------------------------------------------------------------- 3
  { icon: "💡", kicker: "Pagpapaunlad at Pagpapalalim", title: "Suliranin at Solusyon",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Makinig mabuti — ito ang <b>pinakamahalagang bahagi</b> ng aralin ngayon! 💡");
          b.appendChild(el("div", "compare-row", `
            <div class="cmp bad"><span class="ico">⚠️</span><b>SULIRANIN</b><small>Problema o hamon na <b>humahadlang</b> sa mabuting kalagayan</small><em>Hal. leptospirosis</em></div>
            <div class="cmp good"><span class="ico">✅</span><b>SOLUSYON</b><small>Paraan o aksiyon upang <b>mabawasan o malutas</b> ang problema</small><em>Hal. gumamit ng bota</em></div>`));
          why(b, "Kapag natutukoy natin ang <b>suliranin</b> at <b>solusyon</b> sa isang teksto, <b>alam natin kung ano ang dapat gawin</b> para maging ligtas at malusog.");
          done();
        },
        (b, done) => {
          say(b, "owl", "masaya", "Punan natin ang <b>graphic organizer</b> ng leptospirosis. Piliin ang tamang detalye para sa bawat kahon!");
          detailOrganizer(b, [
            { k: "🦠 SANHI", opts: ["Bakterya mula sa ihi ng daga", "Pagkain ng gulay", "Kakulangan sa tulog"], a: 0 },
            { k: "🤒 SINTOMAS", opts: ["Lagnat, panginginig, pananakit ng katawan", "Pagtangkad", "Pagiging masaya"], a: 0 },
            { k: "🌊 PAGKALAT", opts: ["Sa sugat o mucous membranes mula sa kontaminadong tubig", "Sa pagbabasa ng aklat", "Sa panonood ng TV"], a: 0 },
            { k: "🛡️ PAG-IWAS", opts: ["Iwasan ang baha, gumamit ng bota at guwantes", "Lumusong sa baha", "Magkalat ng basura"], a: 0 },
            { k: "🏥 PAGGAMOT", opts: ["Magpatingin agad sa doktor", "Hintayin na lang gumaling", "Uminom ng tubig-baha"], a: 0 },
          ], () => {
            b.appendChild(el("div", "note", "🔗 <b>Iugnay natin:</b> Ang <b>SANHI, SINTOMAS,</b> at <b>PAGKALAT</b> ay nagpapaliwanag ng <b>SULIRANIN</b>. Ang <b>PAG-IWAS</b> at <b>PAGGAMOT</b> ay mga <b>SOLUSYON</b>!"));
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Subukan natin! <b>Suliranin</b> ba o <b>Solusyon</b>? I-tap ang tamang kahon.");
          sortBins(b, [
            { t: "Bumaha sa kalsada pagkatapos ng malakas na ulan", bin: 0 },
            { t: "Maraming daga sa tambak ng basura", bin: 0 },
            { t: "May sugat sa paa ang batang lumusong sa baha", bin: 0 },
            { t: "Gumamit ng bota at guwantes", bin: 1 },
            { t: "Itapon nang wasto ang basura", bin: 1 },
            { t: "Magpatingin agad sa health center", bin: 1 },
          ], ["⚠️ Suliranin", "✅ Solusyon"], () => {
            owlSay("natatawa", "Mahusay! 🎉 Nakikita mo na ang pagkakaiba ng <b>suliranin</b> at <b>solusyon</b>!");
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 4
  { icon: "👥", kicker: "Pangkatang Gawain", title: "Dengue: Sanhi/Sintomas o Pag-iwas/Lunas?",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "<b>Pangkatang Gawain!</b> 👥 Ipangkat ang mga impormasyon tungkol sa sakit na <b>DENGUE</b>: <b>Sanhi/Sintomas</b> ba o <b>Pag-iwas/Lunas</b>?");
          why(b, "Inilalapat natin ang natutuhan sa <b>ibang sakit</b>. Kapag kaya nating ayusin ang impormasyon, <b>mas madali tayong makapagpapasya</b> kung ano ang ligtas na gawin.");
          sortBins(b, [
            { t: "🦟 Kagat ng lamok na may dengue virus", bin: 0 },
            { t: "🤒 Mataas na lagnat nang ilang araw", bin: 0 },
            { t: "🔴 Pantal o red spots sa balat", bin: 0 },
            { t: "😖 Pananakit ng ulo at kasukasuan", bin: 0 },
            { t: "🪣 Alisin ang tubig na naiipon sa lalagyan", bin: 1 },
            { t: "👕 Magsuot ng mahabang manggas", bin: 1 },
            { t: "🛏️ Gumamit ng kulambo", bin: 1 },
            { t: "🏥 Magpatingin agad sa doktor at uminom ng maraming tubig", bin: 1 },
          ], ["🦟 Sanhi / Sintomas", "🛡️ Pag-iwas / Lunas"], () => done());
        },
        (b, done) => {
          say(b, "owl", "kalmado", "<b>Paghambingin</b> natin ang dalawang sakit:");
          b.appendChild(el("div", "cmp-table", `
            <div class="ct-h"></div><div class="ct-h">🐀 Leptospirosis</div><div class="ct-h">🦟 Dengue</div>
            <div class="ct-k">Sanhi</div><div>Bakterya mula sa ihi ng daga</div><div>Virus mula sa kagat ng lamok</div>
            <div class="ct-k">Sintomas</div><div>Lagnat, panginginig, pananakit ng binti</div><div>Mataas na lagnat, pantal, sakit ng kasukasuan</div>
            <div class="ct-k">Pag-iwas</div><div>Iwasan ang baha, magbota at guwantes</div><div>Alisin ang naiipong tubig, gumamit ng kulambo</div>
            <div class="ct-k">Lunas</div><div colspan="2" class="ct-span">Magpatingin agad sa doktor! 🏥</div>`));
          mcq(b, { q: "💡 Paano nakatutulong ang <b>tekstong impormatibo</b> sa atin?", oneCol: true,
            opts: ["Tinutulungan tayong gumawa ng ligtas at malusog na pagpapasya", "Pinapatagal nito ang ating paglalaro", "Wala itong naitutulong"],
            answer: 0, explain: "Tama! Dahil sa impormasyon, <b>alam natin kung paano umiwas</b> sa sakit at <b>kailan dapat magpatingin</b>.",
            onDone: () => {
              b.appendChild(el("div", "remember-card", `
                <div>⚠️ <b>Suliranin</b> — problema o hamon (hal. sakit).</div>
                <div>✅ <b>Solusyon</b> — paraan o aksiyon para malutas ito (hal. pag-iwas at paggamot).</div>
                <div>📖 Ang <b>tekstong impormatibo</b> ay maaaring maglahad ng <b>suliranin, sanhi, epekto,</b> at <b>solusyon</b>.</div>
                <div>💬 <b>Mas mabuti ang umiwas kaysa magpagamot!</b></div>`));
              done();
            } });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 5
  { icon: "✏️", kicker: "Gawain", title: "Suliranin-Solusyon Organizer",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "<b>Gawain: “Suliranin-Solusyon Organizer.”</b> Basahin ang <b>piling bahagi</b> ng teksto, saka punan ang organizer.");
          why(b, "Ngayon, <b>ikaw na mag-isa</b> ang maghahanap ng suliranin at solusyon. Makikita ng guro kung <b>naunawaan mo na</b> ang aralin.");
          b.appendChild(el("div", "story", `<p>Tuwing tag-ulan, dumarami ang kaso ng <b>leptospirosis</b>. Sanhi ito ng <b>bakterya mula sa ihi ng daga</b> na humahalo sa baha. Ang mga sintomas ay <b>lagnat, panginginig, at pananakit ng katawan</b>. Para maiwasan ito, <b>gumamit ng bota at guwantes</b> at <b>panatilihing malinis ang paligid</b>. Kung may sintomas, <b>magpatingin agad sa doktor</b>.</p>`));
          b.appendChild(el("div", "task-help", "<div><b>🗂️ Word bank:</b> leptospirosis · bakterya mula sa ihi ng daga · lagnat · panginginig · bota at guwantes · malinis na paligid · magpatingin sa doktor</div>"));
          const org = el("div", "go-grid write");
          const ins = [["⚠️ SULIRANIN", "leptospirosis"], ["🦠 SANHI", "bakterya|daga|ihi"], ["🤒 SINTOMAS", "lagnat|panginginig|pananakit"], ["🛡️ PAG-IWAS", "bota|guwantes|linis|baha"], ["🏥 SOLUSYON / PAGGAMOT", "doktor|magpatingin|gamot|health"]].map(([k, re]) => {
            const box = el("div", "go-box", `<div class="go-k">${k}</div>`);
            const t = el("input", "hw-in"); t.placeholder = "Isulat…"; t.dataset.re = re;
            box.appendChild(t); box.appendChild(el("div", "feedback")); org.appendChild(box);
            return t;
          });
          b.appendChild(org);
          const chk = el("label", "hw-drawn", `<input type="checkbox"> 📝 Naisulat ko na ito sa papel / ibinahagi nang pasalita`);
          b.appendChild(chk);
          const cb = chk.querySelector("input");
          const row = el("div", "btn-row");
          const btn = el("button", "btn btn-next", "✅ Suriin ang Organizer");
          btn.onclick = () => {
            const filled = ins.every(t => t.value.trim());
            if (!filled && !cb.checked) { showToast("Punan ang limang kahon, o lagyan ng tsek kung nasa papel na."); return; }
            if (filled) {
              let bad = 0;
              ins.forEach(t => {
                const fb = t.parentElement.querySelector(".feedback");
                if (new RegExp(t.dataset.re, "i").test(t.value)) { fb.className = "feedback good"; fb.textContent = "✅"; t.parentElement.classList.add("done"); }
                else { bad++; fb.className = "feedback bad"; fb.textContent = "Tingnan muli ang teksto at word bank."; }
              });
              if (bad) { sfx("wrong"); return; }
            }
            sfx("correct"); btn.disabled = true; ins.forEach(t => t.disabled = true); cb.disabled = true;
            localStorage.setItem(K("gawain"), JSON.stringify({ d: ins.map(t => t.value.trim()), paper: cb.checked }));
            setDone("gawain_done");
            owlSay("natatawa", "Napakahusay! 🎉 Natukoy mo ang <b>suliranin</b> at <b>solusyon</b>!");
            done();
          };
          row.appendChild(btn); b.appendChild(row);
        },
        (b, done) => {
          say(b, "owl", "masaya", "<b>Paglalapat:</b> Sumulat ng <b>maikling talata (3 pangungusap)</b> tungkol sa isang <b>karanasan mo sa kalusugan o kalinisan</b>. ✍️");
          b.appendChild(el("div", "task-help", `
            <div><b>💬 Sentence starters:</b><br>“Isang araw, ______.” (Ano ang suliranin?)<br>“Ang ginawa ko ay ______.” (Ano ang solusyon?)<br>“Natutuhan ko na ______.”</div>
            <div><b>📝 Halimbawa:</b><br>“Isang araw, bumaha sa aming kalye. Hindi ako lumusong at nagsuot si Tatay ng bota nang dumaan siya. Natutuhan ko na dapat mag-ingat para hindi magkasakit.”</div>`));
          const ta = el("textarea", "write"); ta.rows = 4; ta.placeholder = "Isang araw, …";
          b.appendChild(ta);
          const chk = el("label", "hw-drawn", `<input type="checkbox"> 📝 Naisulat ko na ito sa papel`);
          b.appendChild(chk);
          const cb = chk.querySelector("input");
          const row = el("div", "btn-row");
          const btn = el("button", "btn btn-next", "✅ Tapos na ang aking talata");
          btn.onclick = () => {
            const n = ta.value.split(/[.!?]+/).filter(x => x.trim().split(/\s+/).length >= 3).length;
            if (n < 3 && !cb.checked) { showToast("Sumulat ng kahit 3 pangungusap, o lagyan ng tsek kung nasa papel na."); return; }
            localStorage.setItem(K("talata"), JSON.stringify({ text: ta.value.trim(), paper: cb.checked }));
            sfx("correct"); btn.disabled = true; ta.disabled = true; cb.disabled = true;
            setDone("paglalapat_done");
            owlSay("natatawa", "Napakaganda! 🎉 Basahin ang iyong talata sa klase kapag tinawag.");
            done();
          };
          row.appendChild(btn); b.appendChild(row);
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 6
  { icon: "🧠", kicker: "Maikling Pagsusuri", title: "5-Item Formative Quiz",
    render(body, complete) {
      // EKSAKTONG pagsusulit mula sa DLL. Susi: 1-A, 2-B, 3-B, 4-A, 5-Anumang angkop
      const MC = [
        { q: "Ano ang pangunahing suliranin sa tekstong binasa?", opts: ["leptospirosis", "paligsahan", "pagdadaglat"], ans: 0 },
        { q: "Saan maaaring manggaling ang leptospirosis?", opts: ["malinis na papel", "kontaminadong tubig o lupa", "bagong aklat"], ans: 1 },
        { q: "Alin ang maaaring solusyon o pag-iwas?", opts: ["lumusong sa baha nang walang proteksiyon", "gumamit ng bota at guwantes", "magtapon ng basura sa kanal"], ans: 1 },
        { q: "Ang lagnat, panginginig, at pananakit ng katawan ay halimbawa ng ____.", opts: ["sintomas", "gantimpala", "daglat"], ans: 0 },
      ];
      const letters = "ABC";
      const picks = new Array(MC.length).fill(null);
      body.innerHTML = "";
      say(body, "owl", "kalmado", "<b>Panuto:</b> Piliin o isulat ang <b>tamang sagot</b>. Sagutan ang <b>lahat</b>, saka pindutin ang <b>Ipasa</b>.");
      body.appendChild(el("div", "quiz-sheet-head", "Maikling Pagsusuri<br><span>Panuto: Piliin o isulat ang tamang sagot.</span>"));
      const sheet = el("div", "quiz-sheet");
      const progress = el("div", "counter", "Nasagutan: 0 / 5");
      const submit = el("button", "btn btn-check", "📤 Ipasa ang Sagot");
      submit.disabled = true;
      let open5;
      const upd = () => {
        const n = picks.filter(p => p !== null).length + (open5.value.trim() ? 1 : 0);
        progress.textContent = `Nasagutan: ${n} / 5`; submit.disabled = n < 5;
      };
      MC.forEach((Q, i) => {
        const item = el("div", "quiz-item");
        item.appendChild(el("div", "quiz-q", `<span class="qn">${i + 1}.</span> ${Q.q}`));
        const opts = el("div", "opts one");
        Q.opts.forEach((t, k) => {
          const bt = el("button", "opt", `<span class="letter">${letters[k]}</span><span>${t}</span>`);
          bt.onclick = () => {
            if (sheet.dataset.locked) return;
            sfx("tap"); picks[i] = k;
            opts.querySelectorAll(".opt").forEach(o => o.classList.remove("selected"));
            bt.classList.add("selected"); item.classList.add("answered"); upd();
          };
          opts.appendChild(bt);
        });
        item.appendChild(opts); item.appendChild(el("div", "feedback"));
        sheet.appendChild(item);
      });
      const item5 = el("div", "quiz-item");
      item5.appendChild(el("div", "quiz-q", `<span class="qn">5.</span> Sumulat ng isang paraan upang mapanatiling ligtas ang pamayanan sa sakit.`));
      open5 = el("input", "hw-in wide"); open5.placeholder = "Isang paraan ay …";
      open5.oninput = () => { item5.classList.toggle("answered", !!open5.value.trim()); upd(); };
      item5.appendChild(open5); item5.appendChild(el("div", "feedback"));
      sheet.appendChild(item5);
      body.appendChild(sheet); body.appendChild(progress);
      const r = el("div", "btn-row");
      submit.onclick = () => showConfirm("Sigurado ka na ba sa iyong mga sagot? Hindi na ito mapapalitan pagkatapos ipasa.", grade);
      r.appendChild(submit); body.appendChild(r);

      function grade() {
        sheet.dataset.locked = "1"; submit.remove(); progress.remove();
        let score = 0;
        const items = [...sheet.children];
        MC.forEach((Q, i) => {
          const item = items[i], os = item.querySelectorAll(".opt"), fb = item.querySelector(".feedback");
          os.forEach(o => { o.disabled = true; o.classList.remove("selected"); });
          if (picks[i] === Q.ans) { score++; os[Q.ans].classList.add("right"); fb.className = "feedback good"; fb.textContent = "✅ Tama!"; }
          else { os[picks[i]].classList.add("wrong"); os[Q.ans].classList.add("right"); fb.className = "feedback bad"; fb.innerHTML = `❌ Ang tamang sagot ay <b>${letters[Q.ans]}. ${Q.opts[Q.ans]}</b>`; }
        });
        open5.disabled = true;
        const fb5 = item5.querySelector(".feedback");
        const key5 = "linisin ang paligid, iwasan ang kontaminadong tubig, magpatingin sa doktor, gumamit ng proteksiyon, alisin ang pinamumugaran ng daga";
        const ok5 = /(linis|basura|baha|kontaminado|tubig|doktor|magpatingin|bota|guwantes|proteksiyon|proteksyon|daga|lamok|kulambo|sugat|gamot|health|hugas)/i.test(open5.value) && open5.value.trim().split(/\s+/).length >= 2;
        if (ok5) { score++; fb5.className = "feedback good"; fb5.innerHTML = `✅ Tama! <small>(Iba pang angkop na sagot: ${key5})</small>`; }
        else { fb5.className = "feedback bad"; fb5.innerHTML = `❌ Halimbawang tamang sagot: <b>${key5}</b>`; }
        let stars = 1;
        if (score === 5) stars = 3; else if (score >= 3) stars = 2;
        const prev = parseInt(localStorage.getItem(K("stars")) || "0", 10);
        localStorage.setItem(K("stars"), String(Math.max(prev, stars)));
        localStorage.setItem(K("score"), String(score));
        setDone("test_done");
        if (window.WG) WG.lessonFinish(`w${WEEK_NUM}_d${DAY_NUM}`, stars);
        body.insertBefore(el("div", "result", `<div class="score">${score} / 5 ang tama!</div>
          <div class="stars">${"⭐".repeat(stars)}${"☆".repeat(3 - stars)}</div>
          <div class="sub-text">Susi sa Pagwawasto: 1-A, 2-B, 3-B, 4-A, 5-Anumang angkop</div>`), sheet);
        say(body, "owl", score >= 3 ? "natatawa" : "kalmado",
          score >= 3 ? `🎉 Napakahusay! <b>${score}/5</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Subukan ang dagdag na pagsasanay sa ibaba.`);
        if (score >= 3) launchConfetti();
        // Remediation (DLL: dagdag na larawan at mas maiikling sitwasyon)
        if (score < 5) {
          const extra = el("div", "extra-box");
          extra.appendChild(el("div", "task-head", "🔁 DAGDAG NA PAGSASANAY"));
          extra.appendChild(el("div", "sub-text", "Mas maiikling sitwasyon na may larawan. Hanapin ang <b>solusyon</b>! (Opsiyonal)"));
          body.appendChild(extra);
          continueBtn(extra, "▶ Simulan", () => {
            mcqSeries(extra, [
              { pre: "🗑️🐀 Maraming daga sa likod ng bahay dahil sa tambak ng basura.", q: "Ano ang <b>solusyon</b>?", oneCol: true, opts: ["Itapon nang wasto ang basura", "Dagdagan pa ang basura", "Hayaan na lang"], a: 0, ex: "Kapag malinis, <b>walang pupuntang daga</b>." },
              { pre: "🌊👦 Kailangang dumaan ni Ben sa baha papasok sa paaralan.", q: "Ano ang <b>solusyon</b>?", oneCol: true, opts: ["Magsuot ng bota at iwasan ang malalim na baha", "Lumangoy sa baha", "Maglakad nang nakayapak"], a: 0, ex: "<b>Proteksiyon</b> ang susi!" },
              { pre: "🤒 Nilagnat si Ana matapos lumusong sa baha.", q: "Ano ang <b>dapat gawin</b>?", oneCol: true, opts: ["Magpatingin agad sa doktor", "Maglaro sa labas", "Huwag sabihin sa magulang"], a: 0, ex: "<b>Agarang pagpapagamot</b> ang kailangan." },
            ], "Sitwasyon", () => owlSay("natatawa", "🎉 Mahusay! Kaya mo nang tukuyin ang solusyon."));
          });
        }
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 7
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Kalinisan at Kalusugan ng Pamayanan",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. 🏠");
      why(body, "Titingnan mo ang <b>sarili mong pamayanan</b> — makikita mong ang bawat gawaing pangkalinisan ay <b>solusyon</b> sa isang <b>suliranin</b>!");
      panuto(body, "📋 PANUTO", [
        "Magtala ng <b>tatlong gawaing nagpapanatili ng kalinisan at kalusugan</b> ng pamayanan.",
        "Sa bawat gawain, isulat ang <b>suliraning tinutugunan</b> at ang <b>solusyong ginagawa</b>.",
      ]);
      body.appendChild(el("div", "task-help", "<div><b>📝 Halimbawa:</b> Gawain: Clean-up drive sa barangay · Suliranin: maraming basura at daga · Solusyon: sama-samang paglilinis tuwing Sabado</div>"));
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      const rows = [];
      for (let i = 0; i < 3; i++) {
        const sv = (saved.rows || [])[i] || {};
        const box = el("div", "go-box hw3", `<div class="go-k">Gawain ${i + 1}</div>`);
        const g = el("input", "hw-in"); g.placeholder = "Gawain (hal. clean-up drive)"; g.value = sv.g || "";
        const s = el("input", "hw-in"); s.placeholder = "⚠️ Suliraning tinutugunan"; s.value = sv.s || "";
        const o = el("input", "hw-in"); o.placeholder = "✅ Solusyong ginagawa"; o.value = sv.o || "";
        box.appendChild(g); box.appendChild(s); box.appendChild(o);
        body.appendChild(box); rows.push([g, s, o]);
      }
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📓 Naisulat ko na ito sa aking kuwaderno`);
      body.appendChild(chk);
      const cb = chk.querySelector("input"); cb.checked = !!saved.written;
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        const data = rows.map(([g, s, o]) => ({ g: g.value.trim(), s: s.value.trim(), o: o.value.trim() }));
        if (!data.every(x => x.g && x.s && x.o) && !cb.checked) { showToast("Kumpletuhin ang tatlong gawain, o lagyan ng tsek kung nasa kuwaderno na."); return; }
        localStorage.setItem(K("hw"), JSON.stringify({ rows: data, written: cb.checked }));
        setDone("assignment_done");
        sfx("correct");
        rows.flat().forEach(x => x.disabled = true); cb.disabled = true; btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave! Tandaan: <b>Mas mabuti ang umiwas kaysa magpagamot!</b> Pindutin ang <b>Tapusin</b>.");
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
    "title": "Balik-aral at Susing Salita",
    "parts": [
      0,
      1
    ]
  },
  {
    "icon": "📖",
    "kicker": "Himpilan 2 · Pagbasa",
    "title": "Mag-ingat sa Leptospirosis!",
    "parts": [
      2
    ]
  },
  {
    "icon": "💡",
    "kicker": "Himpilan 3 · Aralin",
    "title": "Suliranin at Solusyon",
    "parts": [
      3,
      4
    ]
  },
  {
    "icon": "✏️",
    "kicker": "Himpilan 4 · Gawain",
    "title": "Suliranin-Solusyon Organizer",
    "parts": [
      5
    ]
  },
  {
    "icon": "🧠",
    "kicker": "Himpilan 5 · Pagtataya",
    "title": "Pagsusulit at Takdang-Aralin",
    "parts": [
      6,
      7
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
    showPopup("🎉 Tapos na ang Araw 3!\nNatutuhan mo ang SULIRANIN at SOLUSYON sa tekstong impormatibo. Tandaan: Mas mabuti ang umiwas kaysa magpagamot! Huwag kalimutan ang iyong takdang-aralin!", "Bumalik sa Linggo 6 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w6_d3" });
});
