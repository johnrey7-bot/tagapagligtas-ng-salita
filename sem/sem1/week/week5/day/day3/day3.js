// =====================================================================
// LINGGO 5 · ARAW 3 — "Ang Mabuting Samaritano" (Mensahe ng Teksto)
// DLL Filipino 3, Unang Markahan — Ikatlong Sesyon
// 5 HIMPILAN (bawat isa ay may mga bahagi):
//   1 Panimula  — balik-aral sa simuno + "Pasa Mensahe"; layunin gamit ang
//                 maikling kuwento (kapalit ng bidyo) + gabay na tanong
//   2 Pagbasa   — "Hanap Salita" (kasalungat), "Tuklasin Natin", pagbasa,
//                 talakayang "Kabahagi Ako"
//   3 Aralin    — ano ang mensahe at paano ito matutukoy; buod sa sariling
//                 salita; larawang pagsusuri (pangkatan)
//   4 Gawain    — "Kahon ng Repleksiyon" + mensahe sa isang pangungusap
//   5 Pagtataya — pagsusulit (eksakto sa DLL: 1-A,2-B,3-B,4-A,5-A) + takdang-aralin
// =====================================================================

const WEEK_NUM = 5;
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
// ARAW 3 — mga bagong nilalaman at helper
// ---------------------------------------------------------------------


// "Ang Mabuting Samaritano" — parabula. OPISYAL NA TEKSTO mula sa guro
// (sanggunian ng DLL: Mga Mabuting Samaritano | KapitBisig.com).
const STORY_TITLE = "Ang Mabuting Samaritano";
const STORY_AUTHOR = "Parabula";
const STORY_PARTS = [
  { art: "🚶‍♂️🏘️🌳🍞", mode: "guro",
    text: "Isang lalaki ang naglalakbay pababang Jerusalem at patungong Jeriko. Mula sa kanyang kinatatayuan ay abot-tanaw pa rin niya ang huling bahay sa Jerusalem. Naabutan siya ng sikat ng araw at nagpahinga sa ilalim ng punungkahoy at doon na rin niya kinain ang kanyang pananghalian." },
  { art: "🎒🚶‍♂️☀️", mode: "isahan",
    text: "Nang siya ay muli niyang isinabit sa kanyang balikat ang sako. Nanatili pa rin siyang nag-iisa sa kanyang paglalakbay. Mataas pa rin ang araw kaya naniniwala siya na makakarating siya sa kanyang pupuntahan." },
  { art: "🦹🦹👊🎒🤕", mode: "pangkatan",
    text: "Nang walang anu-ano isang grupo ng kalalakihan ang nakita niya at ginulpi siya at inagaw lahat ang kanyang mga dala. Iniwan siyang halos wala ng buhay." },
  { art: "🧔‍♂️➡️🤕⬅️🧑‍🦰", mode: "lahatan",
    text: "Isang pari ang napadaan at nilampasan lamang siya, ganoon din ang ginawa ng isang Liveti. At may isang napadaan na Samaritano ang naawa sa kanya at tinulungan siya." },
  { art: "🩹🍷🛏️💊", mode: "tahimik",
    text: "Binindahan ang kanyang sugat at pinainom ng alak, pagkatapos painumin ng alak, dinala siya sa isang lugar. Ginamot niya ang sugat at binalot niya ng kumot at binigyan siya ng gamot para bumaba ang kanyang lagnat." },
  { art: "🏠🙏🚶‍♂️", mode: "lahatan",
    text: "Nang mabuti na ang kanyang pakiramdam ay nag-utos ang Samaritano sa nagmamay-ari ng tahanan na kanyang tinutuluyan na tingnan mabuti ang istranghero at muling nagpatuloy siya sa kanyang paglalakbay." },
];
const READ_MODES = {
  guro:      { b: "🦊 Babasahin ng Guro — makinig muna (modelo)", tip: "Makinig nang mabuti kung paano binabasa ng guro — ang <b>bilis</b>, ang <b>tamang hinto</b> sa kuwit at tuldok, at ang <b>damdamin</b>. Gagayahin natin ito!" },
  isahan:    { b: "🙋 Isahang Pagbasa", tip: "<b>Isa-isang</b> babasa ang mga tinawag ng guro. Ang iba ay <b>makikinig nang tahimik</b>." },
  pangkatan: { b: "👥 Pangkatang Pagbasa", tip: "<b>Bawat pangkat</b> ay sabay-sabay na babasa ng bahaging ito. Magkakasabay at malinaw!" },
  lahatan:   { b: "📢 Sabayang Pagbasa (Lahatan)", tip: "<b>Lahat</b> ay sabay-sabay na babasa nang malakas at may <b>damdamin</b>." },
  tahimik:   { b: "🤫 Tahimik na Pagbasa", tip: "Basahin ito <b>sa isip lamang</b>. Unawain ang bawat pangungusap." },
};
// Mga salitang may kasalungat sa "Hanap Salita" (makikita sa kuwento)
function highlightVocab(text) {
  return text.replace(/\b(Mataas|huling|mabuti|inagaw|bumaba)\b/g, '<span class="hfw">$1</span>');
}

// ---------------------------------------------------------------------
// HANAP SALITA — palaisipan (word search). I-tap ang UNANG titik, saka ang
// HULING titik ng salita (pahalang o pababa).
// ---------------------------------------------------------------------
const HANAP_GRID = ["OPYOOPRGM", "MABABAEYA", "POSRYEDOS", "UTUMAASHA", "NEDPYWSBM", "ARLOSWRSA", "NERBPDBBG", "GGRBYOKOR", "GIBINIGAY"];
const HANAP_WORDS = [
  { clue: "mataas", w: "MABABA" },
  { clue: "huling", w: "UNANG" },
  { clue: "mabuti", w: "MASAMA" },
  { clue: "inagaw", w: "IBINIGAY" },
  { clue: "bumaba", w: "TUMAAS" },
];
function hanapSalita(parent, onDone) {
  const wrap = el("div", "ws-wrap");
  const clues = el("div", "ws-clues");
  HANAP_WORDS.forEach(W => { W.li = el("div", "ws-clue", `<b>${W.clue}</b> ↔ <span>?</span>`); clues.appendChild(W.li); });
  const grid = el("div", "ws-grid");
  const N = HANAP_GRID.length;
  const cells = [];
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    const b = el("button", "ws-cell", HANAP_GRID[r][c]);
    b.dataset.r = r; b.dataset.c = c;
    grid.appendChild(b); cells.push(b);
  }
  wrap.appendChild(grid); wrap.appendChild(clues);

  // ---- Buong screen: ang buong palaisipan (grid + clues + mensahe) ----
  const stage = el("div", "ws-stage");
  const bar = el("div", "ws-bar", `<span class="ws-title">🔎 Hanap Salita <small>(<b class="ws-count">0</b> / ${HANAP_WORDS.length})</small></span>`);
  const fsBtn = el("button", "ws-fs-btn", "⛶ Buong Screen");
  bar.appendChild(fsBtn);
  const msg = el("div", "ws-msg", "👆 I-tap ang <b>unang titik</b>, saka ang <b>huling titik</b> ng salita.");
  stage.appendChild(bar); stage.appendChild(wrap); stage.appendChild(msg);
  parent.appendChild(stage);
  const nativeFS = () => document.fullscreenElement || document.webkitFullscreenElement;
  const isFS = () => nativeFS() === stage || stage.classList.contains("ws-fake-fs");
  const syncBtn = () => {
    const on = isFS();
    fsBtn.textContent = on ? "✕ Lumabas" : "⛶ Buong Screen";
    stage.classList.toggle("is-fs", on);
    document.body.classList.toggle("ws-lock", stage.classList.contains("ws-fake-fs"));
  };
  // "Pekeng" buong screen (hal. iPhone Safari): ililipat ang palaisipan sa <body>
  // para matakpan ang lahat ng button sa itaas, saka ibabalik pagkalabas.
  const spot = document.createComment("ws-stage");
  const fakeOn = () => {
    stage.parentNode.insertBefore(spot, stage);
    document.body.appendChild(stage);
    stage.classList.add("ws-fake-fs");
    syncBtn();
  };
  const fakeOff = () => {
    if (!stage.classList.contains("ws-fake-fs")) return;
    stage.classList.remove("ws-fake-fs");
    if (spot.parentNode) { spot.parentNode.insertBefore(stage, spot); spot.remove(); }
  };
  const enterFS = () => {
    const req = stage.requestFullscreen || stage.webkitRequestFullscreen;
    if (req) Promise.resolve(req.call(stage)).catch(fakeOn);
    else fakeOn();
    syncBtn();
  };
  const exitFS = () => {
    if (nativeFS() === stage) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    fakeOff();
    syncBtn();
  };
  fsBtn.onclick = () => { sfx("tap"); isFS() ? exitFS() : enterFS(); };
  const onFsChange = () => syncBtn();
  document.addEventListener("fullscreenchange", onFsChange);
  document.addEventListener("webkitfullscreenchange", onFsChange);
  const body = parent.closest(".stage-body");
  const prevCleanup = body && body._cleanup;
  if (body) body._cleanup = () => {
    exitFS();
    document.removeEventListener("fullscreenchange", onFsChange);
    document.removeEventListener("webkitfullscreenchange", onFsChange);
    if (prevCleanup) prevCleanup();
  };
  const say2 = (html, cls) => { msg.className = "ws-msg " + (cls || ""); msg.innerHTML = html; };
  const at = (r, c) => cells[r * N + c];
  let start = null, found = 0;
  cells.forEach(b => b.onclick = () => {
    const r = +b.dataset.r, c = +b.dataset.c;
    if (!start) { sfx("tap"); start = { r, c }; b.classList.add("start"); return; }
    const s = start; start = null;
    at(s.r, s.c).classList.remove("start");
    if (s.r === r && s.c === c) return;
    let path = [];
    if (s.r === r) { const a = Math.min(s.c, c), z = Math.max(s.c, c); for (let k = a; k <= z; k++) path.push(at(r, k)); }
    else if (s.c === c) { const a = Math.min(s.r, r), z = Math.max(s.r, r); for (let k = a; k <= z; k++) path.push(at(k, c)); }
    const word = path.map(x => x.textContent).join("");
    const W = HANAP_WORDS.find(x => !x.done && (x.w === word || x.w === [...word].reverse().join("")));
    if (W) {
      W.done = true; found++;
      sfx("correct");
      path.forEach(x => x.classList.add("found", `f${found}`));
      W.li.classList.add("done");
      W.li.querySelector("span").textContent = W.w.toLowerCase();
      stage.querySelector(".ws-count").textContent = found;
      say2(`✅ Tama! <b>${W.clue}</b> ↔ <b>${W.w.toLowerCase()}</b>`, "good");
      if (found === HANAP_WORDS.length) {
        say2("🎉 Nahanap mo lahat ng salita! Magaling!", "good");
        setTimeout(() => { exitFS(); onDone(); }, isFS() ? 1400 : 0);
      }
    } else {
      sfx("wrong");
      (path.length ? path : [b]).forEach(x => { x.classList.add("bad"); setTimeout(() => x.classList.remove("bad"), 450); });
      say2("❌ Hindi iyan. I-tap ang <b>UNANG</b> titik, saka ang <b>HULING</b> titik ng salita.", "bad");
    }
  });
}

// ---------------------------------------------------------------------
// PASA MENSAHE — basahin ang mensahe bago ito mawala, saka piliin ang
// eksaktong mensaheng ipapasa.
// ---------------------------------------------------------------------
function pasaMensahe(parent, rounds, onDone) {
  let i = 0;
  const area = el("div"); parent.appendChild(area);
  const next = () => {
    area.innerHTML = "";
    const R = rounds[i];
    area.appendChild(el("div", "counter", `Mensahe ${i + 1} / ${rounds.length}`));
    const card = el("div", "pm-card", `<span class="pm-tag">🤫 BASAHIN AT TANDAAN</span><p>${R.msg}</p><div class="pm-bar"><i></i></div>`);
    area.appendChild(card);
    const go = el("button", "btn btn-go", "✅ Natandaan ko na!");
    const row = el("div", "btn-row"); row.appendChild(go); area.appendChild(row);
    const hide = () => {
      clearTimeout(t);
      card.classList.add("hidden-msg");
      card.querySelector("p").textContent = "❓ ❓ ❓";
      row.remove();
      const opts = shuffle([R.msg, ...R.wrong]);
      mcq(area, { q: "📨 Alin ang <b>eksaktong mensahe</b> na ipapasa mo sa iyong kapangkat?", oneCol: true, opts,
        answer: opts.indexOf(R.msg),
        explain: "Tama! Naipasa mo nang <b>buo at wasto</b> ang mensahe.",
        hint: "Isipin muli ang bawat salita ng mensahe. May <b>nagbago</b> sa ibang pagpipilian!",
        onDone: () => { i++; if (i < rounds.length) continueBtn(area, "Susunod na Mensahe ▶", next); else onDone(); } });
    };
    const t = setTimeout(hide, 9000);
    go.onclick = () => { sfx("tap"); hide(); };
  };
  next();
}

// Maikling kuwento para sa "Ilahad ang Layunin" (kapalit ng bidyo sa DLL).
// Sinasagot nito ang mga gabay na tanong ng DLL, kasama ang
// "Ano ang hindi mo nagustuhan sa kanilang ginawa?" (ang pagtawa ni Popoy).
const INTRO_TITLE = "Si Lola Mameng at ang mga Bata";
const INTRO_STORY = [
  { art: "👵🛍️🍊🏠",
    text: "Isang hapon, pauwi si Lola Mameng mula sa palengke. Mabigat ang kaniyang bayong na puno ng dalandan, mangga, at gulay. Mabagal siyang naglalakad dahil masakit na ang kaniyang mga tuhod." },
  { art: "💥🍊🍊🥭",
    text: "Biglang natisod si Lola sa isang bato! Nahulog ang bayong at gumulong ang mga prutas sa daan. “Naku, ang mga dalandan ko!” sabi ni Lola habang hawak ang kaniyang tuhod." },
  { art: "🧒😂👉",
    text: "Nakita ito ni Popoy na naglalaro sa kanto. Sa halip na tumulong, itinuro niya si Lola at malakas na tumawa. “Ha-ha-ha! Ang bagal-bagal kasi!” sigaw niya." },
  { art: "👧🧒🏃🍊🤝",
    text: "Agad namang tumakbo palapit sina Ana at Ben. “Lola, tutulungan po namin kayo!” sabi ni Ana. Pinulot nila isa-isa ang mga prutas at ibinalik sa bayong. Binuhat ni Ben ang bayong, at inalalayan ni Ana si Lola hanggang sa kanilang bahay." },
  { art: "👵🙏💛🧒😳",
    text: "“Maraming salamat, mga anak. Pagpalain kayo ng Diyos,” nakangiting sabi ni Lola. Nahiya si Popoy sa kaniyang ginawa. Lumapit siya at nagsabing, “Patawad po, Lola.” Mula noon, si Popoy na rin ang unang tumutulong sa matatanda sa kanilang lugar." },
];
function introStory(parent, onDone) {
  const holder = el("div"); parent.appendChild(holder);
  let i = 0;
  const page = () => {
    holder.innerHTML = "";
    const P = INTRO_STORY[i];
    const st = el("div", "story");
    if (i === 0) st.innerHTML = `<div class="story-title">${INTRO_TITLE}</div><div class="story-author">Maikling Kuwento</div>`;
    st.innerHTML += `<span class="group-badge">📖 Bahagi ${i + 1} / ${INTRO_STORY.length}</span>
      <div class="story-art">${P.art}</div><p>${P.text}</p>`;
    holder.appendChild(st);
    sfx("pop");
    i++;
    if (i < INTRO_STORY.length) continueBtn(holder, "Susunod na Bahagi ▶", page);
    else onDone();
    setTimeout(() => st.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };
  page();
}

// Kahon ng Repleksiyon
function reflectBox(parent, items, onDone) {
  const saved = (() => { try { return JSON.parse(localStorage.getItem(K("reflect")) || "{}"); } catch (e) { return {}; } })();
  const tas = [];
  items.forEach((it, k) => {
    const box = el("div", "rf-box");
    box.appendChild(el("div", "rf-head", `${it.icon} ${it.starter}`));
    const ta = el("textarea", "write"); ta.rows = 2; ta.placeholder = "… (i-type o pumili ng ideya sa ibaba)"; ta.value = saved[k] || "";
    box.appendChild(ta);
    const chips = el("div", "chips small");
    it.ideas.forEach(t => { const c = el("button", "chip", t); c.onclick = () => { sfx("pop"); ta.value = t; }; chips.appendChild(c); });
    box.appendChild(chips);
    parent.appendChild(box); tas.push(ta);
  });
  const chk = el("label", "hw-drawn", `<input type="checkbox"> 🗣️ Ibinahagi ko nang pasalita / isinulat ko sa papel`);
  parent.appendChild(chk);
  const cb = chk.querySelector("input");
  const row = el("div", "btn-row");
  const btn = el("button", "btn btn-next", "✅ Tapos na ang aking Kahon ng Repleksiyon");
  btn.onclick = () => {
    const vals = tas.map(t => t.value.trim());
    if (vals.some(v => !v) && !cb.checked) { showToast("Punan ang lahat ng kahon, o lagyan ng tsek kung ibinahagi mo nang pasalita."); return; }
    localStorage.setItem(K("reflect"), JSON.stringify(vals));
    sfx("correct"); btn.disabled = true; tas.forEach(t => t.disabled = true); cb.disabled = true;
    onDone();
  };
  row.appendChild(btn); parent.appendChild(row);
}

// =====================================================================
// MGA HIMPILAN — "Ang Daan ng Mabuting Samaritano"
// =====================================================================
// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 6, icon: "🧑‍🏫", title: "Paano Hanapin ang Mensahe?",
  intro: "Pag-aralan pa natin nang <b>mabuti</b> kung paano hanapin ang <b>mensahe</b> ng teksto — hakbang-hakbang! 💌",
  steps: [
    { h: "Mensahe o Detalye?",
      cols: [
        { t: "💌 Mensahe", items: ["<b>aral</b> na para sa lahat", "magagamit natin sa <b>sariling buhay</b>", "Hal. Tumulong sa nangangailangan."] },
        { t: "📌 Detalye", items: ["<b>bahagi</b> lamang ng kuwento", "lugar, bagay, o oras", "Hal. Patungong Jeriko ang lalaki."] },
      ] },
    { h: "Mga Hakbang",
      list: [
        "<b>Unawain</b> ang nangyari sa kuwento.",
        "Tingnan ang <b>ginawa ng tauhan</b> at ang <b>bunga</b> nito — mabuti ba o hindi?",
        "Itanong: <b>“Ano ang nais ituro nito sa akin?”</b>",
        "Isulat ito bilang <b>payo</b>: “Dapat tayong…” o “Huwag tayong…”",
      ] },
    { h: "Halimbawa: Ang Mabuting Samaritano",
      ex: [
        { s: "Nilampasan lamang ng <mark>pari at Liveti</mark> ang sugatang lalaki.", n: "Hindi sila tumulong → hindi ito ang tamang gawin." },
        { s: "<mark>Tinulungan at ginamot</mark> siya ng Samaritano kahit hindi niya ito kakilala.", n: "💌 Mensahe: <b>Tumulong sa sinumang nangangailangan, kakilala man o hindi.</b>" },
      ] },
    { h: "Isa Pang Kuwento",
      html: "<i>“Nakita ni <b>Tess</b> na nahihirapan sa pagbasa ang bagong kaklase. Tinuruan niya ito tuwing reses. Makalipas ang isang buwan, mabilis nang bumasa ang kaklase at naging matalik silang magkaibigan.”</i>" },
    { h: "Subukan Natin", q: "Ano ang <b>mensahe</b> ng kuwento ni Tess?",
      opts: ["Tulungan ang kapuwa na nahihirapan", "Mabilis bumasa si Tess", "Isang buwan ang lumipas"], a: 0, oneCol: true,
      ex: "Ang mensahe ay <b>aral para sa lahat</b>: tulungan ang nahihirapan. Ang iba ay <b>detalye</b> lamang.", hint: "Alin ang aral na magagamit mo sa sariling buhay?" },
  ],
  tandaan: "Ang <b>mensahe</b> ay ang <b>aral o mahalagang ideya</b> ng teksto. Itanong: <i>“Ano ang nais ituro nito sa akin?”</i> Iba ito sa <b>detalye</b> na bahagi lamang ng kuwento.",
};
const BALIK_ARAL = {
  cards: [
    { icon: "🩹", t: "Ang Mabuting Samaritano", d: "Ginulpi at ninakawan ang isang lalaki. Nilampasan siya ng <b>pari</b> at ng <b>Liveti</b>, pero <b>tinulungan at ginamot</b> siya ng <b>Samaritano</b>." },
    { icon: "💌", t: "Mensahe", d: "Ang <b>mahalagang aral o ideya</b> na nais iparating ng teksto.", ex: "Tumulong sa sinumang nangangailangan." },
    { icon: "📌", t: "Detalye", d: "<b>Bahagi</b> lamang ng kuwento — lugar, bagay, o oras.", ex: "Patungong Jeriko ang lalaki." },
    { icon: "🤝", t: "Pagtulong", d: "Ang tunay na pagtulong ay <b>walang hinihinging kapalit</b>." },
  ],
  qs: [
    { q: "Sino ang tumulong sa sugatang lalaki?", opts: ["Ang Samaritano", "Ang pari", "Ang Liveti"], a: 0, ex: "Ang <b>Samaritano</b> ang naawa at tumulong." },
    { q: "Alin ang <b>mensahe</b>, hindi detalye?", oneCol: true,
      opts: ["Gawin sa iba ang nais mong gawin nila sa iyo", "Kumain siya sa ilalim ng punungkahoy", "May sako siya sa kaniyang balikat"], a: 0,
      ex: "Ito ay <b>aral para sa lahat</b> — mensahe." },
    { q: "Ano ang ginawa ng Samaritano sa sugat ng lalaki?", opts: ["Binindahan at ginamot", "Hinayaan lamang", "Pinagtawanan"], a: 0, ex: "<b>Binindahan</b> at <b>ginamot</b> niya ito." },
    { q: "Nakakita ka ng kaklaseng nadapa. Ano ang gagawin ng isang “mabuting Samaritano”?", oneCol: true,
      opts: ["Tutulungan siyang tumayo", "Tatawanan siya", "Lalampasan lang siya"], a: 0, ex: "<b>Tumulong</b> — tulad ng Samaritano!" },
  ],
};

const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🌅", kicker: "Isagawa · Balik-aral", title: "Simuno at Pasa Mensahe",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Magandang araw! 🌞 Balikan natin ang <b>simuno</b> — ang bahagi ng pangungusap na nagsasabi kung <b>sino o ano ang pinag-uusapan</b>.");
          why(b, "Inaalala natin ang simuno dahil kapag alam natin kung <b>sino ang pinag-uusapan</b>, mas madali nating makukuha ang <b>mensahe</b> ng kuwento — ang aralin natin ngayon!");
          simunoSeries(b, [
            { chunks: ["Ang Samaritano", "ay tumulong", "sa sugatan."], ans: 0 },
            { chunks: ["Napadaan", "sa daan", "ang pari."], ans: 2 },
            { chunks: ["Si Lola", "ay nagpasalamat", "sa mga bata."], ans: 0 },
          ], "Balik-aral", () => {
            owlSay("natatawa", "Magaling! 🎉 Naaalala mo pa ang <b>simuno</b>!");
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Laro tayo ng <b>“Pasa Mensahe”!</b> 📨 Basahin at <b>tandaan</b> ang mensahe bago ito mawala. Pagkatapos, piliin ang <b>eksaktong</b> mensaheng ipapasa mo!");
          why(b, "Sinasanay natin ang <b>pakikinig at pag-unawa</b>. Kapag naipasa natin ang mensahe nang <b>buo at wasto</b>, ibig sabihin ay <b>naintindihan</b> natin ito — ganito rin sa pagbabasa ng kuwento!");
          pasaMensahe(b, [
            { msg: "Ang mabuting kapuwa ay tumutulong sa nangangailangan.",
              wrong: ["Ang mabuting kapuwa ay tumutulong sa kaibigan lamang.", "Ang mabuting bata ay naglalaro sa nangangailangan."] },
            { msg: "Mahalin natin ang ating kapuwa gaya ng ating sarili.",
              wrong: ["Mahalin natin ang ating sarili nang higit sa lahat.", "Kilalanin natin ang ating kapuwa gaya ng ating guro."] },
          ], () => {
            panuto(b, "📋 SA KLASE: PASA MENSAHE", [
              "Pumila ang bawat <b>pangkat</b>.",
              "Ibubulong ng guro ang isang <b>mensahe</b> sa unang kasapi.",
              "<b>Ibulong</b> ito sa katabi hanggang sa huling kasapi.",
              "Sasabihin nang malakas ng huling kasapi ang mensahe. <b>Buo at wasto</b> ba ito?",
            ]);
            doneButton(b, "✅ Tapos na ang laro", () => { owlSay("natatawa", "Tandaan: para maipasa nang wasto ang mensahe, kailangang <b>makinig at umunawa</b>. 👂"); done(); });
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "🎯", kicker: "Ilahad ang Layunin", title: "Makinig at Pag-usapan",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "May maikli akong <b>kuwento</b> para sa inyo! 📖 Bago tayo magbasa, basahin muna ang mga <b>gabay na tanong</b>. Isipin ang mga ito habang nakikinig at nagbabasa!");
          b.appendChild(el("div", "task-list", `
            <div>1. Tungkol saan ang kuwento?</div>
            <div>2. Bakit tinulungan ng mga bata ang matanda?</div>
            <div>3. Kung ikaw ang nasa kalagayan nila, gagawin mo rin ba iyon?</div>
            <div>4. Ano ang hindi mo nagustuhan sa kanilang ginawa?</div>`));
          why(b, "Kapag may <b>tanong na hinahanapan ng sagot</b> habang nagbabasa, <b>mas nakatuon</b> tayo at <b>mas nauunawaan</b> natin ang nais iparating.");
          done();
        },
        (b, done) => {
          say(b, "owl", "masaya", `Pakinggan ang kuwentong <b>“${INTRO_TITLE}.”</b> Babasahin ito ng guro — sabayan ninyo ng tingin! I-tap ang <b>Susunod na Bahagi</b>. 👂`);
          introStory(b, () => { owlSay("natatawa", "Tapos na ang kuwento! Ngayon, sagutin natin ang mga <b>gabay na tanong</b>. 🤔"); done(); });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Sagutin natin ang mga <b>gabay na tanong</b>!");
          mcqSeries(b, [
            { q: "1. Tungkol saan ang kuwento?", oneCol: true, opts: ["Ang pagtulong ng mga bata sa matandang nangangailangan", "Ang paglalaro ng mga bata sa parke", "Ang pamimili ni Lola ng damit"], a: 0,
              ex: "Tungkol ito sa <b>pagtulong sa matandang nangangailangan</b>." },
            { q: "2. Bakit tinulungan ng mga bata si Lola?", oneCol: true, opts: ["Dahil naawa sila at kailangan ni Lola ng tulong", "Dahil gusto nila ng bayad", "Dahil inutusan sila ng pulis"], a: 0,
              ex: "Tumulong sila dahil sa <b>malasakit</b> — walang hinihinging kapalit." },
            { q: "4. Ano ang <b>hindi mo nagustuhan</b> sa kanilang ginawa?", oneCol: true, opts: ["Ang pagtawa ni Popoy kay Lola", "Ang pagpulot nina Ana at Ben ng prutas", "Ang pagpapasalamat ni Lola"], a: 0,
              ex: "Hindi tama ang <b>pagtawanan</b> ang taong nangangailangan. Mabuti at <b>humingi siya ng tawad</b> at tumulong din!" },
          ], "Tanong", () => {
            mcq(b, { q: "3. 🪞 <b>Kung ikaw ang nasa kalagayan nila</b>, gagawin mo rin ba iyon?", oneCol: true,
              opts: ["Oo, tutulungan ko rin si Lola", "Oo, at tatawag pa ako ng ibang tutulong", "Oo, pero hihingi muna ako ng tulong sa nakatatanda"],
              answer: null, reply: () => "Napakabuti ng iyong puso! 💛 Iyan ang tinatawag na <b>malasakit sa kapuwa</b>.", onDone: () => done() });
          });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Ngayong araw, may babasahin tayong <b>parabula</b> tungkol din sa <b>pagtulong</b>. Narito ang ating mga <b>layunin</b>:");
          const ul = el("ul", "obj-list");
          [
            "↔️ Makikilala ang kahulugan ng mga <b>salitang magkasalungat</b>.",
            "💌 Maibibigay ang <b>MENSAHE</b> ng parabula mula sa Banal na Aklat.",
            "📝 Makabubuod ng <b>tekstong naratibo</b> gamit ang <b>sariling salita</b>.",
            "🗣️ Mababasa nang may <b>tatas, damdamin, at tamang bilis</b> ang mga pangungusap.",
          ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.12}s`; ul.appendChild(li); });
          b.appendChild(ul);
          done();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "🔤", kicker: "Linangin ang Talasalitaan", title: "Hanap Salita", game: true,
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "<b>Hanap Salita!</b> 🔎 Hanapin sa palaisipan ang <b>KASALUNGAT</b> ng bawat salita. I-tap ang <b>unang titik</b>, saka ang <b>huling titik</b> ng salita. Pindutin ang <b>⛶ Buong Screen</b> para lumaki ang palaisipan!");
      why(body, "Ang limang salita sa kaliwa ay <b>makikita natin sa parabula</b>. Kapag alam natin ang <b>kasalungat</b> nila, <b>mas lumalalim</b> ang pag-unawa natin sa kahulugan ng bawat isa.");
      body.appendChild(el("div", "note", "↔️ Tandaan: ang <b>magkasalungat</b> ay mga salitang <b>magkabaligtad</b> ang kahulugan. Pahalang (➡️) o pababa (⬇️) ang mga salita."));
      hanapSalita(body, () => {
        say(body, "owl", "natatawa", "🎉 Nahanap mo lahat! Ngayon, <b>basahin nang malakas</b> ang bawat pares:");
        body.appendChild(el("div", "vocab-summary", HANAP_WORDS.map(W => `<span><b>${W.clue}</b> ↔ <b>${W.w.toLowerCase()}</b></span>`).join("")));
        mcqSeries(body, [
          { pre: "“<u>Mataas</u> pa rin ang araw.”", q: "Ano ang kasalungat ng <b>mataas</b>?", opts: ["mababa", "maliwanag", "malayo"], a: 0, ex: "<b>mataas ↔ mababa</b>" },
          { pre: "“…ginulpi siya at <u>inagaw</u> lahat ang kanyang mga dala.”", q: "Ano ang kasalungat ng <b>inagaw</b>?", opts: ["ibinigay", "itinago", "hinanap"], a: 0, ex: "<b>inagaw ↔ ibinigay</b>" },
        ], "Pagsusuri", () => complete());
        scrollDown(body);
      });
    } },

  // ---------------------------------------------------------------- 3
  { icon: "🙋", kicker: "Ihanda sa Pagbasa · “Tuklasin Natin”", title: "Sino ang Samaritano?",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "nag-iisip", "<b>Tuklasin Natin!</b> 🔍 Ano kaya ang ibig sabihin ng <b>SAMARITANO</b>?");
          mcq(b, { q: "🤔 Hula mo: Ano ang <b>Samaritano</b>?", oneCol: true, opts: ["Isang taong mula sa lugar na Samaria", "Isang uri ng pagkain", "Isang laro ng mga bata"],
            answer: 0, explain: "Ang <b>Samaritano</b> ay taong mula sa <b>Samaria</b>. Ngayon, ang <b>“mabuting samaritano”</b> ay tawag sa sinumang <b>tumutulong sa kapuwa nang walang hinihinging kapalit</b>.",
            onDone: () => {
              mcq(b, { q: "🙋 <b>Nakakita ka na ba</b> ng isang “mabuting samaritano”?", oneCol: true,
                opts: ["Oo — may tumulong sa isang nadapa", "Oo — may nagbigay sa nangangailangan", "Oo — ako mismo ay tumulong!", "Wala pa, pero gusto kong maging isa"],
                answer: null, reply: () => "Ang ganda niyan! 💛 Lahat tayo ay puwedeng maging <b>mabuting samaritano</b>.", onDone: () => done() });
            } });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Ang babasahin natin ay ang parabulang <b>“Ang Mabuting Samaritano.”</b> Kilalanin muna ang mga <b>tauhan</b>. I-tap ang bawat kard!");
          flipCards(b, [
            { big: "🤕", t: "ANG LALAKI", back: "Naglalakbay mula <b>Jerusalem</b> patungong <b>Jeriko</b>. Siya ang <b>nasaktan</b>." },
            { big: "🧔‍♂️", t: "ANG PARI at ANG LIVETI", back: "Mga taong <b>naglilingkod sa templo</b>. Sila ay <b>dumaan lamang</b>." },
            { big: "🧑‍🦰", t: "ANG SAMARITANO", back: "Taong mula sa <b>Samaria</b>. Siya ang <b>tumulong</b>." },
          ], () => {
            b.appendChild(el("div", "def-card", "🌟 <b>Ang Ginintuang Aral</b><br>“Gawin mo sa iba ang nais mong gawin nila sa iyo.”"));
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Tandaan ang ating <b>pamantayan sa pagbasa</b>. Habang nagbabasa, <b>ituon ang pansin</b> sa mahahalagang detalye at sa <b>mensahe</b> ng kuwento!");
          flipCards(b, [
            { big: "🗣️", t: "Tatas", back: "Basahin nang <b>tuloy-tuloy</b> at <b>malinaw</b>." },
            { big: "⏱️", t: "Tamang Bilis", back: "<b>Huminto</b> sa kuwit (,) at tuldok (.)." },
            { big: "💛", t: "Damdamin", back: "Iparinig ang <b>awa</b>, <b>lungkot</b>, at <b>kabutihan</b>." },
            { big: "🔎", t: "Hanapin ang Mensahe", back: "Itanong: <b>Ano ang nais ituro</b> ng kuwento?" },
          ], () => done());
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 4
  { icon: "📖", kicker: "Pagbasa", title: STORY_TITLE,
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Simulan na natin! Ang <b>unang bahagi</b> ay babasahin ko muna bilang <b>modelo</b>. Pansinin ang mga <span style='background:#ffe27a;padding:0 4px;border-radius:5px'>salitang may kasalungat</span>!");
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
      why(body, "Sinasagot natin ang mga tanong para <b>matiyak na naunawaan</b> natin ang mga pangyayari — dahil mula sa mga pangyayari natin <b>makukuha ang mensahe</b>.");
      mcqSeries(body, [
        { q: "🛣️ <b>Saan patungo</b> ang lalaki?", oneCol: true, opts: ["Sa Jeriko", "Sa lungsod ng Maynila", "Sa templo ng Jerusalem"], a: 0,
          ex: "Naglalakbay siya pababang <b>Jerusalem</b> at patungong <b>Jeriko</b>." },
        { q: "🦹 Ano ang <b>ginawa ng grupo</b> ng kalalakihan sa kaniya?", oneCol: true, opts: ["Ginulpi siya at inagaw lahat ang kanyang mga dala", "Tinulungan siya sa paglalakbay", "Binigyan siya ng pananghalian"], a: 0,
          ex: "<b>Ginulpi</b> siya at <b>inagaw</b> ang lahat ng kanyang dala — iniwan siyang halos wala nang buhay." },
        { q: "🧔‍♂️ Ano ang <b>ginawa ng pari</b>?", oneCol: true, opts: ["Napadaan at nilampasan lamang siya", "Binindahan ang kanyang sugat", "Tumawag ng tulong"], a: 0,
          ex: "<b>Nilampasan lamang</b> siya ng pari — ganoon din ang ginawa ng Liveti." },
        { q: "🧑‍🦰 Ano ang <b>ginawa ng Samaritano</b>?", oneCol: true, opts: ["Binindahan at ginamot ang sugat, binalot ng kumot, binigyan ng gamot, at ipinabantay sa may-ari ng tahanan", "Tiningnan lamang at umalis", "Inagaw rin ang natitirang gamit"], a: 0,
          ex: "Buong-pusong <b>tumulong</b> ang Samaritano — kahit <b>istranghero</b> sa kanya ang lalaki." },
        { q: "💌 Ano ang <b>mensaheng nais ipabatid</b> ng parabula?", oneCol: true, opts: ["Tumulong sa sinumang nangangailangan, kahit hindi natin kakilala", "Iwasan ang mga estranghero", "Tumulong lamang sa ating kaibigan"], a: 0,
          ex: "<b>Tumulong sa sinumang nangangailangan</b> — iyan ang tunay na <b>kapuwa</b>." },
      ], "Tanong", () => {
        body.appendChild(el("div", "compare-row three", `
          <div class="cmp bad"><span class="ico">🧔‍♂️</span><b>Ang Pari</b><small>Dumaan lamang</small><em>✖ Hindi tumulong</em></div>
          <div class="cmp bad"><span class="ico">🧑‍🦱</span><b>Ang Liveti</b><small>Nilampasan din siya</small><em>✖ Hindi tumulong</em></div>
          <div class="cmp good"><span class="ico">🧑‍🦰</span><b>Ang Samaritano</b><small>Naawa at kumilos</small><em>✔ Tunay na kapuwa</em></div>`));
        say(body, "owl", "kalmado", "Pansinin: Ang <b>inaasahang tutulong</b> ay hindi tumulong, ngunit ang <b>hindi inaasahan</b> — ang Samaritano — ang nagpakita ng <b>tunay na malasakit</b>.");
        complete();
        scrollDown(body);
      });
    } },

  // ---------------------------------------------------------------- 6
  { icon: "💌", kicker: "Aralin", title: "Ano ang Mensahe ng Teksto?",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Makinig mabuti — ito ang <b>pinakamahalagang bahagi</b> ng aralin ngayon! 💌");
          b.appendChild(el("div", "def-card", "💌 Ang <b>MENSAHE</b> ay ang <b>mahalagang aral o ideya</b><br>na nais iparating ng teksto sa mambabasa."));
          why(b, "Kapag naunawaan natin ang mensahe, <b>may natututuhan tayong magagamit sa sariling buhay</b> — hindi lang natin basta binasa ang kuwento.");
          say(b, "owl", "masaya", "Paano natin <b>matutukoy</b> ang mensahe? I-tap ang bawat kard!");
          flipCards(b, [
            { big: "1️⃣", t: "Unawain ang Pangyayari", back: "Ano ang <b>nangyari</b> sa kuwento?<br><i>Hal. May nasaktang lalaki.</i>" },
            { big: "2️⃣", t: "Tingnan ang Ginawa ng Tauhan", back: "Ano ang <b>ginawa</b> nila at ano ang <b>bunga</b>?<br><i>Hal. Tumulong ang Samaritano — nailigtas ang lalaki.</i>" },
            { big: "3️⃣", t: "Itanong sa Sarili", back: "<b>“Ano ang nais ituro nito sa akin?”</b><br><i>Hal. Tumulong sa nangangailangan.</i>" },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Alin ang <b>MENSAHE</b> at alin ang <b>DETALYE</b> lamang? I-tap ang tamang kahon!");
          b.appendChild(el("div", "note", "💌 <b>Mensahe</b> — aral na magagamit natin sa buhay.<br>📌 <b>Detalye</b> — bahagi lamang ng kuwento (lugar, bagay, pangyayari)."));
          sortBins(b, [
            { t: "Tumulong sa sinumang nangangailangan.", bin: 0 },
            { t: "Ang tunay na kapuwa ay nagmamalasakit.", bin: 0 },
            { t: "Gawin sa iba ang nais mong gawin nila sa iyo.", bin: 0 },
            { t: "Patungong Jeriko ang lalaki.", bin: 1 },
            { t: "Kumain siya sa ilalim ng punungkahoy.", bin: 1 },
            { t: "May sako siya sa kanyang balikat.", bin: 1 },
          ], ["💌 Mensahe", "📌 Detalye"], () => {
            owlSay("natatawa", "Mahusay! 🎉 Ang <b>mensahe</b> ay <b>aral para sa lahat</b>; ang <b>detalye</b> ay bahagi lamang ng kuwento.");
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Ngayon, <b>ibuod</b> natin ang parabula. Gamitin ang gabay: <b>Sino? Ano ang nangyari? Ano ang aral?</b>");
          b.appendChild(el("div", "guide-q", "👤 Sino? &nbsp;➜&nbsp; 🎬 Ano ang nangyari? &nbsp;➜&nbsp; 💡 Ano ang aral?"));
          const parts = [];
          const steps = [
            { q: "👤 <b>SINO?</b>", opts: ["Ang lalaking nasaktan, ang pari, ang Liveti, at ang Samaritano", "Sina Langgam at Tipaklong", "Si Lola at ang mga bata"], a: 0 },
            { q: "🎬 <b>ANO ANG NANGYARI?</b>", opts: ["Ginulpi at ninakawan ng isang grupo ang lalaki; nilampasan lamang siya ng pari at Liveti, pero tinulungan at ginamot siya ng Samaritano", "Kumain sila sa ilalim ng punungkahoy", "Naglaro sila sa burol"], a: 0 },
            { q: "💡 <b>ANO ANG ARAL?</b>", opts: ["Tumulong sa sinumang nangangailangan", "Iwasan ang ibang tao", "Tumulong lamang kung may kapalit"], a: 0 },
          ];
          let k = 0;
          const area = el("div"); b.appendChild(area);
          const next = () => {
            area.innerHTML = "";
            const S = steps[k], opts = shuffle(S.opts);
            mcq(area, { counter: `Bahagi ${k + 1} / 3`, q: S.q, oneCol: true, opts, answer: opts.indexOf(S.opts[S.a]), quiet: true,
              onDone: () => {
                parts.push(S.opts[S.a]); k++;
                if (k < steps.length) continueBtn(area, "Susunod ▶", next);
                else {
                  area.innerHTML = "";
                  b.appendChild(el("div", "buod-card", `<span class='bc-tag'>📝 BUOD NG PARABULA</span><p>${parts[1]}. Ang aral: <b>${parts[2].toLowerCase()}</b>.</p>`));
                  panuto(b, "✏️ SA SARILING SALITA", [
                    "Basahin ang buod sa itaas nang <b>sabay-sabay</b>.",
                    "Ngayon, isulat ang buod sa <b>papel</b> gamit ang <b>sarili mong salita</b> — hindi kailangang pareho!",
                    "Gamitin ang gabay: <b>Sino? Ano ang nangyari? Ano ang aral?</b>",
                  ]);
                  doneButton(b, "✅ Naisulat ko na ang aking buod", () => done());
                }
              } });
          };
          next();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 7
  { icon: "🖼️", kicker: "Palalimin · Pangkatan", title: "Larawang Pagsusuri",
    render(body, complete) {
      const G = [
        { badge: "👥 Pangkat 1", art: "🧒🤝👴🚦", cap: "Isang batang umaalalay sa lolo sa pagtawid ng kalsada.",
          good: "Igalang at tulungan ang matatanda.", opts: ["Igalang at tulungan ang matatanda.", "Magmadali sa pagtawid.", "Maglaro sa kalsada."] },
        { badge: "👥 Pangkat 2", art: "👧🍞👦", cap: "Isang batang nagbabahagi ng baon sa kaklaseng walang pagkain.",
          good: "Magbahagi sa mga nangangailangan.", opts: ["Magbahagi sa mga nangangailangan.", "Ubusin agad ang baon.", "Itago ang pagkain sa iba."] },
        { badge: "👥 Pangkat 3", art: "🧑‍🤝‍🧑🧹🏫", cap: "Mga batang sama-samang naglilinis ng silid-aralan.",
          good: "Magtulungan para sa ikabubuti ng lahat.", opts: ["Magtulungan para sa ikabubuti ng lahat.", "Hayaan ang iba ang gumawa.", "Magkalat sa silid."] },
        { badge: "👥 Pangkat 4", art: "👦🩹🐶", cap: "Isang batang nag-aalaga sa asong nasugatan sa daan.",
          good: "Magmalasakit sa lahat ng nilalang.", opts: ["Magmalasakit sa lahat ng nilalang.", "Takutin ang mga hayop.", "Huwag pansinin ang nasaktan."] },
      ];
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "<b>Larawang Pagsusuri!</b> 🖼️ Bawat pangkat ay may <b>larawan</b>. Tukuyin ang <b>mensaheng nais iparating</b> nito.");
          why(b, "Hindi lang kuwento ang may mensahe — pati <b>larawan</b>! Sinasanay natin ang pagtukoy ng mensahe sa <b>iba't ibang anyo</b>.");
          let g = 0;
          const area = el("div"); b.appendChild(area);
          const next = () => {
            area.innerHTML = "";
            const P = G[g];
            area.appendChild(el("span", "group-badge", P.badge));
            area.appendChild(el("div", "frame", `<div class="scene">${P.art}</div><div class="clue">${P.cap}</div>`));
            const opts = shuffle(P.opts);
            mcq(area, { q: "💌 Ano ang <b>mensahe</b> ng larawan?", oneCol: true, opts, answer: opts.indexOf(P.good),
              explain: "Ito ang <b>aral</b> na makukuha natin sa larawan!", hint: "Tingnan ang <b>ginagawa</b> ng tao sa larawan. Ano ang <b>mabuting aral</b> nito?",
              onDone: () => { g++; if (g < G.length) continueBtn(area, "Susunod na Pangkat ▶", next); else done(); } });
          };
          next();
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Pag-isipan natin ang ating ginawa:");
          mcqSeries(b, [
            { q: "🔍 <b>Paano</b> ninyo natukoy ang mensahe ng larawan?", oneCol: true,
              opts: ["Tiningnan namin ang ginagawa ng tao at ang mabuting bunga nito", "Hinulaan lang namin", "Tiningnan lang namin ang kulay"], a: 0,
              ex: "Tama! Tinitingnan natin ang <b>ginagawa</b> at ang <b>bunga</b> nito — tulad sa kuwento." },
            { q: "💡 <b>Bakit mahalaga</b> na maunawaan ang mensahe ng binabasang teksto?", oneCol: true,
              opts: ["Para matuto tayo ng aral na magagamit natin sa buhay", "Para matapos agad ang pagbasa", "Para lumaki ang ating marka lamang"], a: 0,
              ex: "Ang mensahe ay <b>gabay</b> para maging <b>mabuting tao</b>." },
          ], "Pagninilay", () => {
            b.appendChild(el("div", "remember-card", `
              <div>💌 <b>Mensahe</b> — ang mahalagang aral na nais iparating ng teksto.</div>
              <div>🔍 Paano? <b>Unawain ang pangyayari</b> → <b>tingnan ang ginawa at bunga</b> → <b>itanong: Ano ang nais ituro?</b></div>
              <div>📝 <b>Buod</b> — Sino? Ano ang nangyari? Ano ang aral? — sa <b>sariling salita</b>.</div>
              <div>🧑‍🦰 <b>Aral ng parabula:</b> Tumulong sa sinumang nangangailangan, kahit hindi natin kakilala.</div>`));
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 8
  { icon: "📦", kicker: "Gawain", title: "Kahon ng Repleksiyon",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "<b>Gawain: “Kahon ng Repleksiyon.”</b> 📦 Punan ang bawat kahon. Maaari ka munang <b>magbahagi nang pasalita</b> bago magsulat.");
          why(b, "Ang repleksiyon ay pagtingin sa <b>sariling damdamin at natutuhan</b>. Dito natin makikita kung <b>paano tayo binago</b> ng kuwento.");
          reflectBox(b, [
            { icon: "💛", starter: "Ang <b>naramdaman</b> ko sa parabula ay…", ideas: ["nalungkot ako sa sinapit ng lalaki", "natuwa ako sa kabutihan ng Samaritano", "naawa ako sa lalaking sugatan"] },
            { icon: "👍", starter: "Ang <b>nagustuhan</b> ko sa parabula ay…", ideas: ["ang pagtulong ng Samaritano kahit hindi niya kakilala ang lalaki", "ang pag-aalaga sa sugatan", "ang pagbabayad niya para sa lalaki"] },
            { icon: "💡", starter: "Ang <b>natutuhan</b> ko sa parabula ay…", ideas: ["dapat tumulong sa sinumang nangangailangan", "ang tunay na kapuwa ay may malasakit", "gawin sa iba ang nais mong gawin nila sa iyo"] },
          ], () => { owlSay("natatawa", "Napakagandang repleksiyon! 💛"); done(); });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Huling bahagi: Isulat sa <b>isang pangungusap</b> ang <b>mensahe</b> ng parabula.");
          b.appendChild(el("div", "task-help", `<div><b>💬 Sentence starter:</b><br>“Ang mensahe ng parabula ay ______.”<br>“Itinuturo ng parabula na ______.”</div>`));
          const ta = el("textarea", "write"); ta.rows = 2; ta.placeholder = "Ang mensahe ng parabula ay …";
          b.appendChild(ta);
          const row = el("div", "btn-row");
          const btn = el("button", "btn btn-next", "✅ Tapos na");
          btn.onclick = () => {
            const v = ta.value.trim();
            if (v.split(/\s+/).length < 4) { showToast("Sumulat ng isang buong pangungusap (kahit 4 na salita)."); return; }
            localStorage.setItem(K("mensahe"), v);
            sfx("correct"); btn.disabled = true; ta.disabled = true;
            setDone("gawain_done");
            say(b, "owl", "natatawa", `🎉 Mahusay! Basahin ito nang malakas: <b>“${v.replace(/</g, "&lt;")}”</b>`);
            done();
          };
          row.appendChild(btn); b.appendChild(row);
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 9
  { icon: "🧠", kicker: "Maikling Pagsusuri", title: "5-Item Formative Quiz",
    render(body, complete) {
      // EKSAKTONG pagsusulit mula sa DLL. Susi: 1-A, 2-B, 3-B, 4-A, 5-A
      const QUIZ = [
        { q: "Ano ang pangunahing mensahe ng Mabuting Samaritano?", opts: ["Tumulong sa kapuwa", "Pumili lamang ng tutulungan", "Iwasan ang estranghero"], ans: 0 },
        { q: "Ano ang ipinakita ng pagtulong ng samaritano?", opts: ["pagmamalaki", "pagmamalasakit", "pag-aaway"], ans: 1 },
        { q: "Ano ang maaaring mangyari sa sugatang lalaki kung walang tumulong?", opts: ["gagaling agad", "mawawalan ng buhay", "magiging guro"], ans: 1 },
        { q: "Alin ang mabuting paraan ng pagbibigay ng mensahe ng teksto?", opts: ["unawain ang pangyayari at aral", "hulaan lang", "basahin ang pamagat lamang"], ans: 0 },
        { q: "Ano ang dapat gawin kapag may nangangailangan?", opts: ["tulungan kung maaari", "pagtawanan", "iwan agad"], ans: 0 },
      ];
      const letters = "ABC";
      const picks = new Array(QUIZ.length).fill(null);
      body.innerHTML = "";
      say(body, "owl", "kalmado", "<b>Panuto:</b> Piliin ang <b>titik ng tamang sagot</b>. Sagutan ang <b>lahat</b>, saka pindutin ang <b>Ipasa</b>.");
      body.appendChild(el("div", "quiz-sheet-head", "Maikling Pagsusuri<br><span>Panuto: Piliin ang titik ng tamang sagot.</span>"));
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
          <div class="sub-text">Susi sa Pagwawasto: 1-A, 2-B, 3-B, 4-A, 5-A</div>`), sheet);
        say(body, "owl", score >= 3 ? "natatawa" : "kalmado",
          score >= 3 ? `🎉 Napakahusay! <b>${score}/5</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Tandaan: ang <b>mensahe</b> ay makukuha kapag <b>inunawa ang pangyayari at aral</b>.`);
        if (score >= 3) launchConfetti();
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 10
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Ang Pagtulong ay Walang Hinihinging Kapalit",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. Gawin ito sa iyong <b>kuwaderno</b>. 🏠");
      why(body, "Iniuugnay natin ang <b>mensahe</b> ng parabula sa <b>sarili mong buhay</b> — dahil ang tunay na pagkatuto ay kapag <b>isinasabuhay</b> natin ito.");
      body.appendChild(el("div", "def-card", "💬 “Ang pagtulong ay walang hinihinging kapalit.”"));
      panuto(body, "📋 PANUTO", [
        "Ipaliwanag sa iyong <b>kuwaderno</b> ang <b>mensaheng nais ipahayag</b> ng katagang nasa itaas.",
        "Maaaring magbigay ng <b>isang halimbawa</b> mula sa iyong <b>sariling karanasan</b>.",
      ]);
      body.appendChild(el("div", "task-help", `<div><b>📝 Halimbawa:</b><br>“Ang ibig sabihin nito ay tumutulong tayo nang hindi naghihintay ng bayad o gantimpala. Minsan, tinulungan ko ang kaklase kong nahulog ang mga aklat. Hindi ko hiningi ang anumang kapalit — masaya na akong nakatulong.”</div>`));
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      body.appendChild(el("label", "hw-label", "✏️ (Opsiyonal) I-type din dito ang iyong paliwanag:"));
      const ta = el("textarea", "write"); ta.rows = 4; ta.placeholder = "Ang ibig sabihin ng kataga ay …"; ta.value = saved.text || "";
      body.appendChild(ta);
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📓 Naisulat ko na ito sa aking kuwaderno`);
      body.appendChild(chk);
      const cb = chk.querySelector("input"); cb.checked = !!saved.written;
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        if (!ta.value.trim() && !cb.checked) { showToast("I-type ang iyong paliwanag, o lagyan ng tsek kung nasa kuwaderno na."); return; }
        localStorage.setItem(K("hw"), JSON.stringify({ text: ta.value.trim(), written: cb.checked }));
        setDone("assignment_done");
        sfx("correct");
        ta.disabled = true; cb.disabled = true; btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave! Tandaan: <b>maging mabuting samaritano</b> sa bawat araw. Pindutin ang <b>Tapusin</b>.");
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
    "title": "Ang Mabuting Samaritano",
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
    "title": "Ang Mensahe ng Teksto",
    "parts": [
      6,
      7
    ]
  },
  {
    "icon": "✏️",
    "kicker": "Himpilan 4 · Gawain",
    "title": "Kahon ng Repleksiyon",
    "parts": [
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
    showPopup("🎉 Tapos na ang Araw 3!\nNatutuhan mo kung paano hanapin ang MENSAHE ng teksto at bumuod gamit ang sariling salita. Maging mabuting samaritano araw-araw! Huwag kalimutan ang iyong takdang-aralin!", "Bumalik sa Linggo 5 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w5_d3" });
});
