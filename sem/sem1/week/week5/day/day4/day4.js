// =====================================================================
// LINGGO 5 · ARAW 4 — "Ano ang Sinasabi Tungkol sa Simuno?" (Panaguri)
// DLL Filipino 3, Unang Markahan — Ikaapat na Sesyon
// 5 HIMPILAN (bawat isa ay may mga bahagi):
//   1 Panimula    — balik-aral sa mensahe + "Hula Salita / Pinoy Henyo";
//                   layunin gamit ang usapan ng magkaibigan + gabay na tanong
//   2 Aralin      — suriin ang paksa at nagbibigay-turing; ano ang panaguri;
//                   panaguri sa "Ang Mabuting Samaritano"
//   3 Pagsasanay  — "Sipat-Suri" (💙 puso / ⭐ bituin) + "Sanayin Pa" (pangkatan)
//   4 Gawain      — tukuyin ang panaguri sa larawan + maikling talata (3 pangungusap)
//   5 Pagtataya   — pagsusulit (eksakto sa DLL) + dagdag na pagsasanay + takdang-aralin
// =====================================================================

const WEEK_NUM = 5;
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

// ---------------------------------------------------------------------
// ARAW 4 — mga bagong nilalaman at helper
// ---------------------------------------------------------------------

// ---------------------------------------------------------------------
// PAGPILI NG MGA SALITA (word-level). I-tap ang LAHAT ng salitang bahagi ng
// hinahanap (hal. PANAGURI), saka pindutin ang "Suriin".
// cfg: { s: "Ang pamilya ay masaya.", ans: [2,3], target?: "PANAGURI", badge?, ex? }
// ---------------------------------------------------------------------
function wordPick(parent, cfg, onDone) {
  const target = cfg.target || "PANAGURI";
  const box = el("div", "wp-task");
  box._cfg = cfg;
  parent.appendChild(box);
  if (cfg.badge) box.appendChild(el("span", "group-badge", cfg.badge));
  if (cfg.art) box.appendChild(el("div", "sb-emoji", cfg.art));
  const line = el("div", "wp-sentence");
  const words = cfg.s.split(" ");
  const btns = words.map((w, i) => {
    const b = el("button", "wp-word", w);
    b.onclick = () => { if (box.dataset.done) return; sfx("tap"); b.classList.toggle("on"); };
    line.appendChild(b);
    return b;
  });
  box.appendChild(line);
  box.appendChild(el("div", "sm-prompt", `👆 I-tap ang <b>lahat ng salita</b> ng <b>${target}</b>, saka pindutin ang <b>Suriin</b>.`));
  const fb = el("div", "feedback");
  const row = el("div", "btn-row");
  const chk = el("button", "btn btn-check", "✔ Suriin");
  row.appendChild(chk); box.appendChild(row); box.appendChild(fb);
  const ansSet = new Set(cfg.ans);
  chk.onclick = () => {
    const picked = btns.map((b, i) => b.classList.contains("on") ? i : -1).filter(i => i >= 0);
    const ok = picked.length === ansSet.size && picked.every(i => ansSet.has(i));
    if (ok) {
      box.dataset.done = "1"; sfx("correct"); chk.remove();
      btns.forEach((b, i) => { b.disabled = true; b.classList.remove("on"); b.classList.add(ansSet.has(i) ? "is-pred" : "is-subj"); });
      const txt = cfg.ans.map(i => words[i]).join(" ").replace(/[.!?]$/, "");
      fb.className = "feedback good";
      fb.innerHTML = `✅ Tama! Ang ${target.toLowerCase()} ay <b>“${txt}.”</b> ${cfg.ex || ""}`;
      onDone && onDone();
    } else {
      sfx("wrong");
      const missing = cfg.ans.filter(i => !btns[i].classList.contains("on")).length;
      const extra = picked.filter(i => !ansSet.has(i)).length;
      fb.className = "feedback bad";
      fb.innerHTML = extra ? `❌ May napili kang salitang <b>hindi</b> bahagi ng ${target.toLowerCase()}. 💡 Ang simuno (sino o ano) ay <b>hindi</b> kasama!`
                           : `❌ Kulang pa! May <b>${missing}</b> salita pang bahagi ng ${target.toLowerCase()}.`;
      owlSay("nag-iisip", "💡 Itanong: <b>Ano ang sinasabi tungkol sa simuno?</b> Lahat ng salitang iyon ay bahagi ng <b>panaguri</b>.");
    }
    scrollDown(parent.closest(".stage-body") || parent);
  };
}
function wordPickSeries(parent, list, label, onDone) {
  let i = 0;
  const area = el("div"); parent.appendChild(area);
  const next = () => {
    area.innerHTML = "";
    area.appendChild(el("div", "counter", `${label} ${i + 1} / ${list.length}`));
    wordPick(area, list[i], () => {
      i++;
      if (i < list.length) continueBtn(area, "Susunod ▶", next); else onDone();
    });
  };
  next();
}

// ---------------------------------------------------------------------
// HULA SALITA / PINOY HENYO — lumalabas ang clue isa-isa; hulaan ang salita.
// ---------------------------------------------------------------------
function hulaSalita(parent, rounds, onDone) {
  let i = 0, total = 0;
  const area = el("div"); parent.appendChild(area);
  const next = () => {
    area.innerHTML = "";
    const R = rounds[i];
    area.appendChild(el("div", "counter", `Round ${i + 1} / ${rounds.length} · Puntos: ${total}`));
    const card = el("div", "hs-card", `<span class="hs-cat">${R.cat}</span><div class="hs-q">❓ ❓ ❓</div><ul class="hs-clues"></ul>`);
    area.appendChild(card);
    const ul = card.querySelector(".hs-clues");
    let shown = 0;
    const reveal = () => { const li = el("li", "", `💡 ${R.clues[shown]}`); ul.appendChild(li); shown++; };
    reveal();
    const opts = el("div", "chips");
    let done = false;
    shuffle(R.opts).forEach(o => {
      const c = el("button", "chip", o);
      c.onclick = () => {
        if (done || c.classList.contains("wrong")) return;
        if (o === R.ans) {
          done = true; sfx("correct");
          const pts = Math.max(1, 4 - shown);
          total += pts;
          c.classList.add("on");
          card.querySelector(".hs-q").innerHTML = `✅ <b>${R.ans.toUpperCase()}</b>`;
          card.classList.add("solved");
          area.appendChild(el("div", "feedback good", `🎉 Tama! +${pts} puntos. ${R.ex}`));
          i++;
          if (i < rounds.length) continueBtn(area, "Susunod na Salita ▶", next);
          else { area.appendChild(el("div", "def-card small", `🏆 Kabuuang puntos: <b>${total}</b>`)); onDone(); }
        } else {
          sfx("wrong"); c.classList.add("wrong");
          if (shown < R.clues.length) { reveal(); showToast("Hindi pa! Narito ang isa pang clue. 💡"); }
          else showToast("Subukan muli! Basahin ang lahat ng clue.");
        }
      };
      opts.appendChild(c);
    });
    area.appendChild(opts);
  };
  next();
}

// ---------------------------------------------------------------------
// USAPAN NG MAGKAIBIGAN (para sa "Ilahad ang Layunin")
// ---------------------------------------------------------------------
const USAPAN = [
  { who: "tino", expr: "masaya",    text: "Lira! Kumusta ang bakasyon ninyo?" },
  { who: "lira", expr: "natutuwa",  text: "Masaya! Umuwi kami sa probinsiya ni Lolo. <mark>Ang pamilya ay masaya</mark> kapag sama-sama." },
  { who: "tino", expr: "nag-iisip", text: "Ano ang ginagawa ng lolo mo roon?" },
  { who: "lira", expr: "natutuwa",  text: "Magsasaka si Lolo. <mark>Siya ay nag-aalaga ng kalabaw at baka.</mark>" },
  { who: "tino", expr: "masaya",    text: "Ang tatay ko naman ay nagtatrabaho sa bayan para sa amin. <mark>Siya ang haligi ng tahanan.</mark>" },
  { who: "lira", expr: "natutuwa",  text: "Nga pala, sino ang nanalo sa paligsahan sa pagbasa sa ating paaralan?" },
  { who: "tino", expr: "natatawa",  text: "<mark>Si Karen ang nanalo!</mark> At sa paligsahan sa chess, <mark>ang batang si Ben ay mahusay maglaro ng chess.</mark> Siya ang kampeon!" },
  { who: "lira", expr: "natatawa",  text: "Ang galing nila! Nagbibigay sila ng karangalan sa ating paaralan at bayan. 🇵🇭" },
];
function usapan(parent, onDone) {
  const strip = el("div", "komiks");
  parent.appendChild(strip);
  let i = 0;
  const add = () => {
    const P = USAPAN[i];
    const pan = el("div", "k-panel " + (P.who === "lira" ? "r" : "l"));
    pan.appendChild(el("span", "k-num", String(i + 1)));
    pan.appendChild(faceImg(P.who, P.expr, "k-face"));
    pan.appendChild(el("div", "k-bubble", `<span class="k-name">${FACES[P.who].name}</span>${P.text}`));
    strip.appendChild(pan); sfx("pop");
    i++;
    if (i < USAPAN.length) continueBtn(parent, "Susunod na Linya ▶", add); else onDone();
    scrollDown(parent.closest(".stage-body") || parent);
  };
  add();
}

// =====================================================================
// MGA HIMPILAN — "Ang Daan ng Panaguri"
// =====================================================================
// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 3, icon: "🧑‍🏫", title: "Paano Hanapin ang Panaguri?",
  intro: "Pag-aralan natin nang <b>mabuti</b> kung paano hanapin ang <b>panaguri</b> — hakbang-hakbang! 💙",
  steps: [
    { h: "Simuno + Panaguri = Buong Pangungusap",
      cols: [
        { t: "🔍 SIMUNO", items: ["Sino o ano ang pinag-uusapan?", "Hal. <b>Si Lucia</b>"] },
        { t: "💙 PANAGURI", items: ["Ano ang <b>sinasabi</b> tungkol sa simuno?", "Hal. <b>ay nagwawalis</b>"] },
      ] },
    { h: "Tatlong Uri ng Sinasabi ng Panaguri",
      list: [
        "<b>Kilos</b> — ano ang ginagawa? <i>Si Lolo <b>ay nagtatanim ng palay</b>.</i>",
        "<b>Paglalarawan</b> — ano ang itsura o katangian? <i>Ang Pilipinas <b>ay maganda</b>.</i>",
        "<b>Impormasyon</b> — ano o sino ito? <i>Ang watawat <b>ay simbolo ng ating bansa</b>.</i>",
      ] },
    { h: "Paano Hanapin?",
      list: [
        "Hanapin muna ang <b>simuno</b>: Sino o ano ang pinag-uusapan?",
        "Ang <b>natitirang bahagi</b> na nagsasabi tungkol dito ang <b>panaguri</b>.",
        "Kapag nasa unahan ang simuno, madalas nagsisimula sa <b>ay</b> ang panaguri.",
        "Kung nasa hulihan ang simuno, nasa <b>unahan</b> ang panaguri: <i><b>Masayang naglalaro</b> ang mga bata.</i>",
      ] },
    { h: "Mga Halimbawa",
      ex: [
        { s: "Si Karen <mark>ang nanalo</mark>.", n: "Simuno: Si Karen · Panaguri: <b>ang nanalo</b>" },
        { s: "<mark>Nagluluto ng adobo</mark> si Nanay.", n: "Nasa <b>unahan</b> ang panaguri; nasa hulihan ang simuno (si Nanay)" },
        { s: "Ang aming guro <mark>ay mabait</mark>.", n: "Ang panaguri ay <b>naglalarawan</b>" },
      ] },
    { h: "Subukan Natin", q: "“Ang mga ibon ay lumilipad sa langit.” Ano ang <b>panaguri</b>?",
      opts: ["ay lumilipad sa langit", "Ang mga ibon", "langit"], a: 0, oneCol: true,
      ex: "Ano ang sinasabi tungkol sa mga ibon? → <b>ay lumilipad sa langit</b>.", hint: "Hanapin muna ang simuno; ang natitira ang panaguri." },
    { h: "Isa Pa!", q: "“Masipag mag-aral si Carlo.” Ano ang <b>panaguri</b>?",
      opts: ["Masipag mag-aral", "si Carlo", "mag-aral si Carlo"], a: 0, oneCol: true,
      ex: "Ang simuno ay <b>si Carlo</b> (nasa hulihan); ang panaguri ay <b>Masipag mag-aral</b>.", hint: "Sino ang pinag-uusapan? Ano ang sinasabi tungkol sa kaniya?" },
  ],
  tandaan: "<b>Simuno</b> = sino o ano ang pinag-uusapan · <b>Panaguri</b> = ang <b>sinasabi</b> tungkol sa simuno (kilos, paglalarawan, o impormasyon). <b>Simuno + Panaguri = buong pangungusap</b>.",
};
const BALIK_ARAL = {
  cards: [
    { icon: "💙", t: "Panaguri", d: "Bahaging <b>naglalarawan, nagsasabi, o nagbibigay ng impormasyon</b> tungkol sa simuno.", ex: "Si Lucia <u>ay nagwawalis</u>." },
    { icon: "🔍", t: "Simuno", d: "<b>Sino o ano</b> ang pinag-uusapan.", ex: "<u>Si Lucia</u> ay nagwawalis." },
    { icon: "🧩", t: "Buong Pangungusap", d: "<b>Simuno + Panaguri</b> = buong pangungusap na may diwa." },
    { icon: "↔️", t: "Puwesto", d: "Ang panaguri ay maaaring nasa <b>hulihan</b> o <b>unahan</b>.", ex: "<u>Masayang naglalaro</u> ang mga bata." },
  ],
  qs: [
    { q: "“Si Tatay ay nagtatrabaho sa bukid.” Ano ang panaguri?", oneCol: true,
      opts: ["ay nagtatrabaho sa bukid", "Si Tatay", "bukid"], a: 0, ex: "Ang sinasabi tungkol kay Tatay → <b>ay nagtatrabaho sa bukid</b>." },
    { q: "“Ang dagat ay malawak at asul.” Ano ang sinasabi ng panaguri?", opts: ["Paglalarawan", "Kilos", "Pangalan ng tao"], a: 0,
      ex: "<b>malawak at asul</b> — naglalarawan." },
    { q: "“Tumulong sa matanda ang Samaritano.” Nasaan ang panaguri?", opts: ["Nasa unahan", "Nasa hulihan", "Walang panaguri"], a: 0,
      ex: "<b>Tumulong sa matanda</b> ang panaguri — nasa <b>unahan</b>." },
    { q: "Ano ang kailangan para mabuo ang pangungusap?", opts: ["Simuno at panaguri", "Simuno lamang", "Tuldok lamang"], a: 0,
      ex: "<b>Simuno + Panaguri</b> = buong pangungusap." },
  ],
};

const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🌅", kicker: "Isagawa · Balik-aral", title: "Mensahe at Hula Salita",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Magandang araw! 🌞 Balikan natin ang tekstong tinalakay natin kahapon.");
          why(b, "Inaalala natin ang aralin kahapon para <b>maiugnay</b> ito sa bagong aralin — at para hindi natin makalimutan ang <b>mensahe</b> ng parabula.");
          mcqSeries(b, [
            { q: "📖 Ano ang <b>pamagat</b> ng tekstong tinalakay kahapon?", oneCol: true,
              opts: ["Ang Mabuting Samaritano", "Ang Pagmamahal sa Kapwa", "Si Langgam at si Tipaklong"], a: 0,
              ex: "<b>“Ang Mabuting Samaritano”</b> — isang parabula." },
            { q: "💌 Ano ang <b>mensaheng nais iparating</b> ng teksto?", oneCol: true,
              opts: ["Tumulong sa sinumang nangangailangan, kahit istranghero", "Magpahinga sa ilalim ng punungkahoy", "Iwasan ang ibang tao"], a: 0,
              ex: "<b>Tumulong sa sinumang nangangailangan</b> — walang hinihinging kapalit." },
          ], "Balik-aral", () => done());
        },
        (b, done) => {
          say(b, "owl", "masaya", "Laro tayo ng <b>“Hula Salita”</b> — parang <b>Pinoy Henyo</b>! 🧠 Basahin ang <b>clue</b> at hulaan ang salita. Mas kaunting clue, <b>mas maraming puntos</b>!");
          why(b, "Ang mga salitang huhulaan ay <b>naglalarawan, kilos, lugar, o pangyayari</b> — ito ang mga salitang madalas makita sa <b>PANAGURI</b>, ang aralin natin ngayon!");
          hulaSalita(b, [
            { cat: "🎨 Salitang NAGLALARAWAN", ans: "masaya", opts: ["masaya", "malungkot", "mabilis", "malaki"],
              clues: ["Nararamdaman mo ito sa iyong kaarawan.", "Nakangiti ka kapag ganito ka.", "Kasalungat ito ng malungkot."],
              ex: "Naglalarawan ito ng <b>damdamin</b>." },
            { cat: "🏃 Salitang KILOS", ans: "nagwawalis", opts: ["nagwawalis", "natutulog", "kumakain", "naliligo"],
              clues: ["Ginagawa ito para luminis ang sahig.", "Gumagamit ka ng walis tambo.", "Nagsisimula sa titik N."],
              ex: "Ito ay isang <b>kilos</b> o gawain." },
            { cat: "📍 LUGAR", ans: "paaralan", opts: ["paaralan", "palengke", "simbahan", "ospital"],
              clues: ["Pumupunta ka rito tuwing Lunes hanggang Biyernes.", "Dito ka nag-aaral.", "Nandito ang iyong guro at mga kaklase."],
              ex: "Ito ay isang <b>lugar</b>." },
            { cat: "🎉 PANGYAYARI", ans: "pista", opts: ["pista", "bagyo", "pagsusulit", "kaarawan"],
              clues: ["Masaya ito sa buong bayan.", "May banda, parada, at maraming handa.", "Ipinagdiriwang ito para sa patron ng bayan."],
              ex: "Ito ay isang <b>pangyayari</b>." },
          ], () => {
            panuto(b, "📋 SA KLASE: PINOY HENYO", [
              "Magpares ang mga mag-aaral.",
              "Ang isa ay may salitang nakadikit sa <b>noo</b> (hindi niya nakikita).",
              "Magtatanong siya; ang kapareha ay sasagot lamang ng <b>“Oo,” “Hindi,”</b> o <b>“Puwede.”</b>",
              "Hulaan ang salita bago maubos ang oras!",
            ]);
            doneButton(b, "✅ Tapos na ang laro", () => done());
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "🎯", kicker: "Ilahad ang Layunin", title: "Usapan ng Magkaibigan",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Makinig at basahin ang <b>usapan ng magkaibigan</b>. Isipin ang mga <b>gabay na tanong</b> habang nagbabasa:");
          b.appendChild(el("div", "task-list", `
            <div>1. Sino ang dalawang magkaibigang nag-uusap?</div>
            <div>2. Ano ang paksa ng kanilang usapan?</div>
            <div>3. Nagkakaunawaan kaya sila?</div>`));
          why(b, "Sa usapan, maririnig natin ang mga pangungusap na may <b>pinag-uusapan</b> at <b>sinasabi tungkol dito</b> — ang dalawang bahagi ng pangungusap!");
          usapan(b, () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Sagutin natin ang mga <b>gabay na tanong</b>!");
          mcqSeries(b, [
            { q: "1. <b>Sino</b> ang dalawang magkaibigang nag-uusap?", opts: ["Sina Tino at Lira", "Sina Karen at Ben", "Sina Lolo at Tatay"], a: 0,
              ex: "Ang nag-uusap ay sina <b>Tino</b> at <b>Lira</b>. Pinag-usapan lamang nila sina Karen at Ben." },
            { q: "2. Ano ang <b>paksa</b> ng kanilang usapan?", oneCol: true,
              opts: ["Ang kanilang pamilya at ang mga kaklaseng nanalo", "Ang paborito nilang pagkain", "Ang kanilang takdang-aralin sa Math"], a: 0,
              ex: "Pinag-usapan nila ang kanilang <b>pamilya</b> at ang mga kaklaseng <b>nagbigay ng karangalan</b>." },
            { q: "3. <b>Nagkakaunawaan</b> kaya sila?", oneCol: true,
              opts: ["Oo — nakikinig sila at malinaw na sumasagot sa isa't isa", "Hindi — magkaiba ang kanilang pinag-uusapan", "Hindi — hindi sila nagsasagutan"], a: 0,
              ex: "Oo! Nagkakaunawaan sila dahil <b>malinaw</b> ang kanilang mga pangungusap — alam kung <b>sino ang pinag-uusapan</b> at <b>ano ang sinasabi tungkol dito</b>." },
          ], "Tanong", () => done());
        },
        (b, done) => {
          say(b, "owl", "masaya", "Narito ang ating mga <b>layunin</b> ngayong araw:");
          const ul = el("ul", "obj-list");
          [
            "🇵🇭 Magagamit ang mga <b>high frequency words</b> tungkol sa <b>sarili at bansa</b>.",
            "🔍 Matutukoy ang <b>PANAGURI</b> sa pangungusap.",
            "✏️ Mababasa at maisusulat nang <b>wasto</b> ang mga natutuhang salita.",
            "📝 Makabubuo ng <b>maikling talata</b> tungkol sa karanasan sa <b>sarili at bansa</b>.",
          ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.12}s`; ul.appendChild(li); });
          b.appendChild(ul);
          done();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "🔍", kicker: "Suriin", title: "Paksa at Nagbibigay-turing",
    render(body, complete) {
      const LIST = [
        { chunks: ["Ang pamilya", "ay masaya."], ans: 0 },
        { chunks: ["Siya", "ang haligi ng tahanan."], ans: 0 },
        { chunks: ["Siya", "ay nag-aalaga ng kalabaw at baka."], ans: 0 },
        { chunks: ["Si Karen", "ang nanalo."], ans: 0 },
        { chunks: ["Ang batang si Ben", "ay mahusay maglaro ng chess."], ans: 0 },
      ];
      body.innerHTML = "";
      say(body, "owl", "nag-iisip", "Basahin ang mga pangungusap mula sa usapan. Una, i-tap ang <b>paksang pinag-uusapan</b> (simuno). Pagkatapos, pansinin ang bahaging <b style='color:#2f6fb0'>kulay asul</b> — ito ang <b>nagbibigay-turing</b> sa paksa!");
      why(body, "Bago natin pangalanan ang bagong bahagi, <b>makikita muna natin ito</b>. Kilala na natin ang simuno — ngayon, tingnan natin ang <b>kasama</b> nito!");
      let i = 0;
      const area = el("div"); body.appendChild(area);
      const next = () => {
        area.innerHTML = "";
        area.appendChild(el("div", "counter", `Pangungusap ${i + 1} / ${LIST.length}`));
        simunoTask(area, LIST[i], () => {
          area.querySelectorAll(".sm-chunk.is-pan").forEach(c => { c.classList.remove("is-pan"); c.classList.add("is-pred-chunk"); });
          area.appendChild(el("div", "note", `💙 Ang bahaging <b>“${LIST[i].chunks[1].replace(/[.!?]$/, "")}”</b> ay <b>nagsasabi</b> tungkol sa <b>“${LIST[i].chunks[0]}.”</b>`));
          i++;
          if (i < LIST.length) continueBtn(area, "Susunod ▶", next);
          else {
            say(body, "owl", "natatawa", "Magaling! 🎉 Ang bahaging <b style='color:#2f6fb0'>kulay asul</b> ay may pangalan — ang <b>PANAGURI</b>! Alamin natin ito sa susunod.");
            complete();
          }
        });
      };
      next();
    } },

  // ---------------------------------------------------------------- 3
  { icon: "📘", kicker: "Talakayin", title: "Ano ang Panaguri?",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Makinig mabuti — ito ang <b>pinakamahalagang bahagi</b> ng aralin ngayon! 📘");
          b.appendChild(el("div", "def-card", "💙 Ang <b>PANAGURI</b> ay bahagi ng pangungusap na<br><b>naglalarawan, nagsasabi, o nagbibigay ng impormasyon</b><br>tungkol sa <b>simuno</b>."));
          b.appendChild(el("div", "sm-anatomy", `
            <div class="an-sim"><span>SIMUNO</span>Si Lucia</div>
            <div class="an-pan"><span>PANAGURI</span>ay nagwawalis.</div>`));
          b.appendChild(el("div", "note", "❓ <b>Simuno</b> — Sino o ano ang pinag-uusapan?<br>❓ <b>Panaguri</b> — Ano ang <b>sinasabi</b> tungkol sa simuno?"));
          why(b, "Ang pangungusap ay <b>buo</b> lamang kapag may <b>simuno</b> at <b>panaguri</b>. Kapag alam natin ang dalawang ito, <b>nakasusulat tayo ng malinaw at buong pangungusap</b>.");
          done();
        },
        (b, done) => {
          say(b, "owl", "masaya", "Ang panaguri ay may <b>tatlong gawain</b>. I-tap ang bawat kard!");
          flipCards(b, [
            { big: "🎨", t: "NAGLALARAWAN", back: "Ang pamilya <b>ay masaya</b>.<br><i>(Paano ang simuno?)</i>" },
            { big: "🏃", t: "NAGSASABI NG KILOS", back: "Si Lucia <b>ay nagwawalis</b>.<br><i>(Ano ang ginagawa ng simuno?)</i>" },
            { big: "ℹ️", t: "NAGBIBIGAY NG IMPORMASYON", back: "Si Nita <b>ay matalik kong kaibigan</b>.<br><i>(Sino o ano ang simuno?)</i>" },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Tandaan: ang panaguri ay maaaring nasa <b>UNAHAN</b>, <b>GITNA</b>, o <b>HULIHAN</b> ng pangungusap. Tingnan:");
          b.appendChild(el("div", "sm-pos three", `
            <div class="pos-card"><span class="pos-tag">⬅️ UNAHAN</span><p><mark class="p">Masaya</mark> ang pamilya.</p></div>
            <div class="pos-card"><span class="pos-tag">↔️ GITNA / NAHAHATI</span><p><mark class="p">Ginamot</mark> niya <mark class="p">ang sugat</mark>.</p></div>
            <div class="pos-card"><span class="pos-tag">➡️ HULIHAN</span><p>Ang pamilya <mark class="p">ay masaya</mark>.</p></div>`));
          b.appendChild(el("div", "note", "💡 <b>Tip:</b> Kapag nauna ang simuno, madalas nagsisimula ang panaguri sa salitang <b>“ay.”</b> Hanapin muna ang simuno — ang <b>natitirang bahagi</b> ay ang panaguri!"));
          mcqSeries(b, [
            { pre: "Ang dahon ay malaki.", q: "Alin ang <b>panaguri</b>?", opts: ["ay malaki", "Ang dahon", "dahon ay"], a: 0, ex: "<b>ay malaki</b> — naglalarawan sa dahon." },
            { pre: "Nagwawalis si Lucia.", q: "Alin ang <b>panaguri</b>?", opts: ["Nagwawalis", "si Lucia", "Lucia"], a: 0, ex: "<b>Nagwawalis</b> — nasa <b>unahan</b> ang panaguri!" },
          ], "Suriin", () => {
            b.appendChild(el("div", "remember-card", `
              <div>🔍 <b>Simuno</b> = sino o ano ang pinag-uusapan.</div>
              <div>💙 <b>Panaguri</b> = naglalarawan, nagsasabi, o nagbibigay ng impormasyon tungkol sa simuno.</div>
              <div>↔️ Maaaring nasa <b>unahan, gitna, o hulihan</b> ng pangungusap.</div>
              <div>🧩 <b>Simuno + Panaguri = Buong Pangungusap</b></div>`));
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 4
  { icon: "⛰️", kicker: "Mula sa Parabula", title: "Panaguri sa “Ang Mabuting Samaritano”",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Gamitin natin ang mga pangungusap mula sa parabulang <b>“Ang Mabuting Samaritano.”</b> I-tap ang <b>lahat ng salita</b> ng <b>panaguri</b>!");
      why(body, "Inilalapat natin ang aralin sa <b>kuwentong kilala na natin</b>. Mapapansin mong minsan ay <b>nahahati</b> ang panaguri — may salita sa unahan at sa hulihan!");
      wordPickSeries(body, [
        { s: "Ginulpi siya ng kalalakihan.", ans: [0, 2, 3], ex: "Ang simuno ay <b>siya</b> — ang natitira ay panaguri." },
        { s: "Binendahan ang kaniyang sugat.", ans: [0], ex: "Ang pinag-uusapan ay <b>ang kaniyang sugat</b>." },
        { s: "Ginamot niya ang sugat.", ans: [0, 2, 3], ex: "Ang simuno ay <b>niya</b> — siya ang gumamot." },
        { s: "Nagpahinga siya sa ilalim ng punongkahoy.", ans: [0, 2, 3, 4, 5], ex: "Ang simuno ay <b>siya</b>." },
        { s: "Doon na rin niya kinain ang kaniyang pananghalian.", ans: [0, 1, 2, 4, 5, 6, 7], ex: "Ang simuno ay <b>niya</b>." },
      ], "Pangungusap", () => {
        say(body, "owl", "natatawa", "Mahusay! 🎉 Kahit <b>nahahati</b> ang panaguri, nahanap mo pa rin!");
        complete();
      });
    } },

  // ---------------------------------------------------------------- 5
  { icon: "💙", kicker: "Sipat-Suri", title: "Puso o Bituin?", game: true,
    render(body, complete) {
      const ITEMS = [
        { pre: "Ang Pilipinas ", u: "ay maganda", post: ".", ans: "P", ex: "<b>ay maganda</b> — naglalarawan sa Pilipinas." },
        { pre: "", u: "Si Lolo", post: " ay nagtatanim ng palay.", ans: "B", ex: "<b>Si Lolo</b> ang simuno — ang panaguri ay <b>ay nagtatanim ng palay</b>." },
        { pre: "", u: "Masayang naglalaro", post: " ang mga bata.", ans: "P", ex: "<b>Masayang naglalaro</b> — nasa unahan ang panaguri!" },
        { pre: "Ang watawat ", u: "ay simbolo ng ating bansa", post: ".", ans: "P", ex: "Nagbibigay ito ng <b>impormasyon</b> tungkol sa watawat." },
        { pre: "Nagluluto ng adobo ", u: "si Nanay", post: ".", ans: "B", ex: "<b>si Nanay</b> ang simuno — nasa hulihan." },
        { pre: "", u: "Ang aming guro", post: " ay mabait.", ans: "B", ex: "<b>Ang aming guro</b> ang simuno." },
        { pre: "Si Ben ", u: "ay mahusay maglaro ng chess", post: ".", ans: "P", ex: "Nagsasabi ito tungkol kay Ben." },
      ];
      let i = 0;
      body.innerHTML = "";
      say(body, "owl", "kalmado", "<b>Sipat-Suri!</b> 👁️ Piliin ang <b>💙 PUSO</b> kung ang may <u>salungguhit</u> ay <b>PANAGURI</b>, at <b>⭐ BITUIN</b> kung <b>HINDI</b>.");
      why(body, "Sinasanay natin ang ating mata na makita ang <b>pagkakaiba ng simuno at panaguri</b>. Ipaliliwanag ang bawat sagot para <b>maitama</b> ang maling pagkaunawa.");
      const area = el("div"); body.appendChild(area);
      const next = () => {
        area.innerHTML = "";
        const Q = ITEMS[i];
        area.appendChild(el("div", "counter", `Bilang ${i + 1} / ${ITEMS.length}`));
        area.appendChild(el("div", "vocab-sentence", `${Q.pre}<u>${Q.u}</u>${Q.post}`));
        const row = el("div", "sb-choices");
        const fb = el("div", "feedback");
        let done = false;
        [["P", "💙", "PANAGURI"], ["B", "⭐", "HINDI"]].forEach(([v, ico, lbl]) => {
          const bt = el("button", "sb-btn " + (v === "P" ? "s" : "b"), `<b>${ico}</b><small>${lbl}</small>`);
          bt.onclick = () => {
            if (done) return;
            if (v === Q.ans) {
              done = true; sfx("correct"); bt.classList.add("right");
              row.querySelectorAll(".sb-btn").forEach(o => o.disabled = true);
              fb.className = "feedback good"; fb.innerHTML = `✅ Tama! ${Q.ex}`;
              i++;
              if (i < ITEMS.length) continueBtn(area, "Susunod ▶", next);
              else { say(body, "owl", "natatawa", "🎉 Napakahusay! Tandaan: <b>simuno</b> = sino o ano; <b>panaguri</b> = ang sinasabi tungkol dito."); complete(); }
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
  { icon: "👥", kicker: "Sanayin Pa · Pangkatan", title: "Pangungusap Mula sa Larawan",
    render(body, complete) {
      const G = [
        { badge: "👥 Pangkat 1", emoji: "👩🧺👕", word: "naglalaba", tiles: ["Si", "Nanay", "ay", "naglalaba", "ng", "damit."], sim: [0, 1], pan: [2, 3, 4, 5] },
        { badge: "👥 Pangkat 2", emoji: "🧒👧🎶🇵🇭", word: "umaawit", tiles: ["Ang", "mga", "mag-aaral", "ay", "umaawit", "ng", "Lupang", "Hinirang."], sim: [0, 1, 2], pan: [3, 4, 5, 6, 7] },
        { badge: "👥 Pangkat 3", emoji: "🏖️🌊☀️", word: "dalampasigan", tiles: ["Maganda", "ang", "dalampasigan", "sa", "aming", "bayan."], sim: [1, 2, 3, 4, 5], pan: [0] },
        { badge: "👥 Pangkat 4", emoji: "👨‍👩‍👧‍👦🍽️", word: "pamilya", tiles: ["Sama-samang", "kumakain", "ang", "aming", "pamilya."], sim: [2, 3, 4], pan: [0, 1] },
      ];
      let g = 0;
      body.innerHTML = "";
      say(body, "owl", "masaya", "<b>Sanayin Pa!</b> 👥 Bawat pangkat ay may <b>larawan</b>. Una, <b>buuin ang pangungusap</b>. Pagkatapos, <b>tukuyin ang panaguri</b>!");
      why(body, "Pinagsasama natin ang lahat: <b>bumuo</b> ng pangungusap mula sa nakikita, at <b>tukuyin</b> ang panaguri nito — gaya ng gagawin mo sa sariling pagsulat.");
      const area = el("div"); body.appendChild(area);
      const next = () => {
        area.innerHTML = "";
        const P = G[g];
        area.appendChild(el("span", "group-badge", P.badge));
        sentenceBuilder(area, [{ emoji: P.emoji, word: P.word, tiles: P.tiles }], () => {
          area.appendChild(el("div", "sub-text", "Ngayon, i-tap ang lahat ng salita ng <b>panaguri</b>:"));
          wordPick(area, { s: P.tiles.join(" "), ans: P.pan }, () => {
            g++;
            if (g < G.length) continueBtn(area, "Susunod na Pangkat ▶", next); else fin();
          });
        });
      };
      const fin = () => {
        area.innerHTML = "";
        say(area, "owl", "kalmado", "Ngayon, ang bawat pangkat ay susulat ng <b>sariling pangungusap</b> sa papel!");
        panuto(area, "📋 PARA SA PANGKAT", [
          "Tingnan ang larawan ng inyong pangkat.",
          "Sumulat ng <b>pangungusap</b> tungkol dito — <b>maayos, wasto,</b> at may kaugnayan sa karanasan sa <b>sarili at bansa</b>.",
          "<b>Salungguhitan</b> ang <b>panaguri</b>.",
          "<b>Bilugan</b> ang <b>paksa</b> (simuno).",
        ]);
        area.appendChild(el("div", "task-help", `<div><b>📝 Halimbawa:</b><br>“<span class="circ">Ang aming bayan</span> <u>ay may magandang dalampasigan</u>.”</div>`));
        doneButton(area, "✅ Naiulat na ng lahat ng pangkat", () => { owlSay("natatawa", "Magagaling ang lahat ng pangkat! 👏"); complete(); });
      };
      next();
    } },

  // ---------------------------------------------------------------- 7
  { icon: "✏️", kicker: "Gawain", title: "Panaguri at Maikling Talata",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "<b>Gawain — Bahagi 1:</b> Tingnan ang <b>larawan</b> at <b>pangungusap</b>. Tukuyin ang <b>panaguri</b>!");
          why(b, "Sinusuri natin kung <b>kaya mo nang mag-isa</b> na hanapin ang panaguri — bago ka sumulat ng sariling talata.");
          wordPickSeries(b, [
            { art: "🌋⛰️", s: "Ang Bulkang Taal ay nasa Batangas." , ans: [3, 4, 5] },
            { art: "👦📚", s: "Nagbabasa ng aklat si Carlo.", ans: [0, 1, 2] },
            { art: "🇵🇭🎌", s: "Ang ating watawat ay may tatlong bituin.", ans: [3, 4, 5, 6] },
          ], "Larawan", () => done());
        },
        (b, done) => {
          say(b, "owl", "masaya", "<b>Bahagi 2:</b> Sumulat ng <b>maikling talata na may 3 pangungusap</b> tungkol sa iyong karanasan sa <b>pamilya, paaralan, o bansa</b>.");
          panuto(b, "📋 PANUTO", [
            "Pumili ng paksa: <b>pamilya</b>, <b>paaralan</b>, o <b>bansa</b>.",
            "Sumulat ng <b>3 pangungusap</b> sa papel (o i-type sa ibaba).",
            "<b>Salungguhitan ang panaguri</b> sa <b>isang</b> pangungusap.",
          ]);
          b.appendChild(el("div", "hfw-row", ["pamilya", "Nanay", "Tatay", "paaralan", "guro", "kaklase", "bansa", "Pilipinas", "bayan", "masaya", "tumutulong", "nag-aaral"].map(w => `<span>${w}</span>`).join("")));
          b.appendChild(el("div", "task-help", `<div><b>📝 Halimbawa:</b><br>“Ang aming pamilya <u>ay masaya</u>. Tuwing Linggo, kami ay nagsisimba. Pagkatapos, sama-sama kaming kumakain.”</div>`));
          const ins = [0, 1, 2].map(k => { const t = el("input", "hw-in wide"); t.placeholder = `Pangungusap ${k + 1}`; b.appendChild(t); return t; });
          b.appendChild(el("div", "sub-text", "Isulat ang <b>panaguri</b> ng <b>isa</b> sa iyong mga pangungusap:"));
          const pan = el("input", "hw-in sim wide"); pan.placeholder = "Panaguri (hal. ay masaya)"; b.appendChild(pan);
          const chk = el("label", "hw-drawn", `<input type="checkbox"> 📝 Naisulat ko na ito sa papel`);
          b.appendChild(chk);
          const cb = chk.querySelector("input");
          const row = el("div", "btn-row");
          const btn = el("button", "btn btn-next", "✅ Tapos na ang aking talata");
          btn.onclick = () => {
            const vals = ins.map(t => t.value.trim()), p = pan.value.trim();
            const typed = vals.every(v => v) && p;
            if (!typed && !cb.checked) { showToast("Kumpletuhin ang 3 pangungusap at ang panaguri, o lagyan ng tsek kung nasa papel na."); return; }
            if (typed && !vals.some(v => v.toLowerCase().includes(p.toLowerCase()))) { showToast("🔎 Ang panaguri ay dapat makikita sa isa sa iyong mga pangungusap."); return; }
            localStorage.setItem(K("talata"), JSON.stringify({ s: vals, pan: p, paper: cb.checked }));
            sfx("correct"); btn.disabled = true; ins.forEach(t => t.disabled = true); pan.disabled = true; cb.disabled = true;
            setDone("gawain_done");
            owlSay("natatawa", "Napakahusay! 🎉 Basahin ang iyong talata nang may <b>tatas</b> kapag tinawag.");
            done();
          };
          row.appendChild(btn); b.appendChild(row);
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 8
  { icon: "🧠", kicker: "Maikling Pagsusuri", title: "Isulat ang Panaguri",
    render(body, complete) {
      // EKSAKTONG pagsusulit mula sa DLL.
      // Susi: 1-ay maganda, 2-ay nagwawalis, 3-ay malaki, 4-ay matalik kong kaibigan, 5-ay masaya
      const QUIZ = [
        { s: "Ang bulkang Mayon ay maganda.", ans: [3, 4] },
        { s: "Si Lucia ay nagwawalis.", ans: [2, 3] },
        { s: "Ang dahon ay malaki.", ans: [2, 3] },
        { s: "Si Nita ay matalik kong kaibigan.", ans: [2, 3, 4, 5] },
        { s: "Ang pamilya ay masaya.", ans: [2, 3] },
      ];
      const picks = QUIZ.map(() => new Set());
      body.innerHTML = "";
      say(body, "owl", "kalmado", "<b>Panuto:</b> Tukuyin ang <b>panaguri</b> sa bawat pangungusap. I-tap ang <b>lahat ng salita</b> ng panaguri. Pagkatapos, pindutin ang <b>Ipasa</b>.");
      body.appendChild(el("div", "quiz-sheet-head", "Maikling Pagsusuri<br><span>Panuto: Isulat ang panaguri sa bawat pangungusap.</span>"));
      const sheet = el("div", "quiz-sheet");
      const progress = el("div", "counter", `Nasagutan: 0 / ${QUIZ.length}`);
      const submit = el("button", "btn btn-check", "📤 Ipasa ang Sagot");
      submit.disabled = true;
      const upd = () => {
        const n = picks.filter(p => p.size).length;
        progress.textContent = `Nasagutan: ${n} / ${QUIZ.length}`;
        submit.disabled = n < QUIZ.length;
      };
      QUIZ.forEach((Q, i) => {
        const item = el("div", "quiz-item");
        const q = el("div", "quiz-q wp-quiz", `<span class="qn">${i + 1}.</span> `);
        Q.s.split(" ").forEach((w, k) => {
          const c = el("button", "wp-word", w);
          c.onclick = () => {
            if (sheet.dataset.locked) return;
            sfx("tap");
            if (picks[i].has(k)) { picks[i].delete(k); c.classList.remove("on"); } else { picks[i].add(k); c.classList.add("on"); }
            item.classList.toggle("answered", picks[i].size > 0);
            upd();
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
          const Q = QUIZ[i], ws = item.querySelectorAll(".wp-word"), fb = item.querySelector(".feedback");
          const ans = new Set(Q.ans);
          const ok = picks[i].size === ans.size && [...picks[i]].every(k => ans.has(k));
          const words = Q.s.split(" ");
          ws.forEach((w, k) => { w.disabled = true; w.classList.remove("on"); w.classList.add(ans.has(k) ? "is-pred" : "is-subj"); if (picks[i].has(k) && !ans.has(k)) w.classList.add("wrong"); });
          const key = Q.ans.map(k => words[k]).join(" ").replace(/[.!?]$/, "");
          if (ok) { score++; fb.className = "feedback good"; fb.textContent = "✅ Tama!"; }
          else { fb.className = "feedback bad"; fb.innerHTML = `❌ Ang panaguri ay <b>${key}</b>`; }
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
          <div class="sub-text">Susi sa Pagwawasto: 1-ay maganda, 2-ay nagwawalis, 3-ay malaki, 4-ay matalik kong kaibigan, 5-ay masaya</div>`), sheet);
        say(body, "owl", score >= 3 ? "natatawa" : "kalmado",
          score >= 3 ? `🎉 Napakahusay! <b>${score}/5</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Tandaan: hanapin muna ang <b>simuno</b> — ang <b>natitirang bahagi</b> ang panaguri.`);
        if (score >= 3) launchConfetti();
        // Dagdag na pagsasanay (DLL: palakasin ang pagkilala sa panaguri lalo na kung mahaba ang pangungusap)
        if (score < QUIZ.length) {
          const extra = el("div", "extra-box");
          extra.appendChild(el("div", "task-head", "🔁 DAGDAG NA PAGSASANAY"));
          extra.appendChild(el("div", "sub-text", "Sanayin natin ang panaguri sa <b>mas mahabang pangungusap</b>. (Opsiyonal)"));
          body.appendChild(extra);
          continueBtn(extra, "▶ Simulan ang Pagsasanay", () => {
            wordPickSeries(extra, [
              { s: "Ang mga batang mag-aaral ay masayang umaawit ng Lupang Hinirang.", ans: [4, 5, 6, 7, 8, 9] },
              { s: "Masipag na nagtatanim ng gulay sa bakuran si Lolo Ambo.", ans: [0, 1, 2, 3, 4, 5, 6] },
              { s: "Ang aming guro sa Filipino ay mabait at matiyaga.", ans: [5, 6, 7, 8] },
            ], "Mahabang Pangungusap", () => owlSay("natatawa", "🎉 Ngayon, kaya mo nang hanapin ang panaguri kahit <b>mahaba</b> ang pangungusap!"));
          });
        }
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 9
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Limang Pangungusap na may Panaguri",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. Gawin ito sa iyong <b>kuwaderno sa Filipino 3</b>. 🏠");
      why(body, "Sa bahay, <b>isasanay mo nang mag-isa</b> ang pagbuo ng pangungusap at pagtukoy ng panaguri — at <b>babasahin mo ito sa pamilya</b> para lalong tumatas ang iyong pagbasa.");
      panuto(body, "📋 PANUTO", [
        "Sumulat ng <b>limang makabuluhang pangungusap</b> sa iyong <b>kuwaderno sa Filipino 3</b>.",
        "<b>Salungguhitan</b> ang <b>panaguri</b> sa bawat pangungusap.",
        "<b>Basahin</b> ang mga ito sa isang <b>kasapi ng pamilya</b> para sa dagdag na pagsasanay.",
      ]);
      body.appendChild(el("div", "sub-text", "✏️ (Opsiyonal) I-type din dito — isulat ang pangungusap at ang panaguri nito:"));
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      const rows = [];
      const PH = [["Ako ay masipag mag-aral.", "ay masipag mag-aral"], ["Ang aking kapatid ay mabait.", "ay mabait"], ["Naglilinis si Tatay ng bakuran.", "Naglilinis ng bakuran"],
                  ["Ang Pilipinas ay maganda.", "ay maganda"], ["Si Nanay ay nagluluto.", "ay nagluluto"]];
      for (let i = 0; i < 5; i++) {
        const sv = (saved.rows || [])[i] || {};
        const r = el("div", "hw-row");
        r.appendChild(el("span", "hw-n", `${i + 1}.`));
        const s = el("input", "hw-in"); s.placeholder = `hal. ${PH[i][0]}`; s.value = sv.s || "";
        const m = el("input", "hw-in sim"); m.placeholder = "Panaguri"; m.value = sv.m || "";
        r.appendChild(s); r.appendChild(m);
        body.appendChild(r); rows.push([s, m]);
      }
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📓 Naisulat ko na ito at nabasa sa isang kasapi ng pamilya`);
      body.appendChild(chk);
      const cb = chk.querySelector("input"); cb.checked = !!saved.written;
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        const data = rows.map(([s, m]) => ({ s: s.value.trim(), m: m.value.trim() }));
        const typed = data.filter(d => d.s && d.m);
        if (typed.length < 5 && !cb.checked) { showToast("Kumpletuhin ang limang pangungusap at panaguri, o lagyan ng tsek kung nasa kuwaderno na."); return; }
        const inSentence = (d) => d.m.toLowerCase().split(/\s+/).every(w => d.s.toLowerCase().includes(w));
        if (typed.some(d => !inSentence(d))) { showToast("🔎 Ang panaguri ay dapat makikita sa loob ng iyong pangungusap. Suriin muli!"); return; }
        localStorage.setItem(K("hw"), JSON.stringify({ rows: data, written: cb.checked }));
        setDone("assignment_done");
        sfx("correct");
        rows.flat().forEach(x => x.disabled = true); cb.disabled = true; btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave ang iyong takdang-aralin! Tapos na ang <b>Linggo 5</b> — ang galing mo! Pindutin ang <b>Tapusin</b>.");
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
    "title": "Ang Panaguri",
    "parts": [
      2,
      3,
      4
    ]
  },
  {
    "icon": "💙",
    "kicker": "Himpilan 3 · Pagsasanay",
    "title": "Sipat-Suri at Sanayin Pa",
    "parts": [
      5,
      6
    ]
  },
  {
    "icon": "✏️",
    "kicker": "Himpilan 4 · Gawain",
    "title": "Panaguri at Maikling Talata",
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
    showPopup("🎉 Tapos na ang Araw 4 — at ang buong Linggo 5!\nNatutuhan mo ang PANAGURI — ang bahaging nagsasabi tungkol sa simuno. Simuno + Panaguri = Buong Pangungusap! Huwag kalimutan ang iyong takdang-aralin!", "Bumalik sa Linggo 5 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w5_d4" });
});
