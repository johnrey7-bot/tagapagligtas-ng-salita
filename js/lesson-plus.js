// =====================================================================
// LESSON PLUS — mga pagbabago mula sa user testing ng mga guro
// (Linggo 1–5). Idagdag PAGKATAPOS ng teacher-format.js.
//   1) Musika sa mga LARO lamang — tahimik habang aralin/talakayan.
//   2) Wala na ang malaking guro sa gilid. May maliit na guro sa LOOB
//      ng card (nakadikit sa itaas ng gawain) na nagbibigay ng PANUTO.
//   3) Walang 👆 na pahiwatig. Kapag mali, lumalaki-lumiliit ang kahon
//      (hindi na yumuyugyog).
//   4) Mas malalaking titik (lesson-plus.css).
//   5) TALAKAYAN — mas masusing paliwanag ng aralin. Nilalaman: ARALIN_PLUS
//      sa dayN.js; isinisingit pagkatapos ng himpilang ARALIN_PLUS.after.
//   6) BALIK-ARAL bago ang pagsusulit. Nilalaman: BALIK_ARAL sa dayN.js.
// Laro ang isang bahagi kung "Laro"/"Mga Laro" ang kicker nito, o may
// `game: true` sa station sa dayN.js.
// =====================================================================
(function () {
  if (typeof STATIONS === "undefined") return;
  const stageBody = document.getElementById("stageBody");
  if (!stageBody) return;
  document.body.classList.add("lp-on", "no-tap-hint");

  const mk = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const textOf = (html) => { const d = document.createElement("div"); d.innerHTML = html; return d.textContent || ""; };
  const tap = () => { if (typeof window.sfx === "function") window.sfx("tap"); };
  const toBottom = () => setTimeout(() => { stageBody.scrollTop = stageBody.scrollHeight; }, 60);
  function nextBtn(parent, label, fn) {
    const row = mk("div", "btn-row");
    const b = mk("button", "btn btn-go", label);
    b.onclick = () => { tap(); row.remove(); fn(); };
    row.appendChild(b);
    parent.appendChild(row);
    toBottom();
    return b;
  }

  // =================================================================
  // 1) MUSIKA SA MGA LARO LAMANG
  // =================================================================
  const GAME_KICKER = /^(Mga )?Laro\b/i;
  const isGame = (S) => S.game === true || (S.game !== false && GAME_KICKER.test(S.kicker || ""));
  const gate = (open) => { if (window.WG && WG.setMusicGate) WG.setMusicGate(open); };
  gate(false);

  // =================================================================
  // 2) MALIIT NA GURO SA LOOB NG CARD
  // =================================================================
  const GURO = (() => {
    const F = (typeof FACES !== "undefined" && FACES.owl) ? FACES.owl : null;
    const dockImg = document.getElementById("dockOwl");
    const nameEl = document.querySelector("#dockBubble .guide-name");
    return {
      name: (F && F.name) || (nameEl && nameEl.textContent.trim()) || "Guro",
      emoji: (F && F.emoji) || "🧑‍🏫",
      img: (e) => (F && F.img) ? F.img(e) : (dockImg && dockImg.src) || "",
    };
  })();

  function strip() {
    let s = stageBody.querySelector(":scope > .lp-guro");
    if (s) return s;
    s = mk("div", "lp-guro");
    s.innerHTML =
      `<img class="lp-guro-face" alt="${esc(GURO.name)}">` +
      `<div class="lp-guro-box"><span class="lp-guro-tag">${esc(GURO.emoji)} ${esc(GURO.name)}</span>` +
      `<div class="lp-guro-text"></div><div class="kid-acts lp-guro-acts"></div><div class="lp-guro-hint"></div></div>`;
    const img = s.querySelector("img");
    img.onerror = () => { img.replaceWith(mk("div", "lp-guro-face emoji", esc(GURO.emoji))); };
    stageBody.insertBefore(s, stageBody.firstChild);
    return s;
  }
  function pulse(s, bad) {
    s.classList.remove("lp-pulse", "lp-bad"); void s.offsetWidth;
    s.classList.add("lp-pulse");
    if (bad) s.classList.add("lp-bad");
    clearTimeout(s._t);
    s._t = setTimeout(() => s.classList.remove("lp-pulse", "lp-bad"), 900);
  }
  function instruct(expr, html) {
    const s = strip();
    const face = s.querySelector("img.lp-guro-face");
    const src = GURO.img(expr || "masaya");
    if (face && src && face.getAttribute("src") !== src) face.src = src;
    const text = s.querySelector(".lp-guro-text");
    if (text.innerHTML === html) return;
    text.innerHTML = html;
    const acts = window.KID_ACTS ? window.KID_ACTS(html) : [];
    s.querySelector(".lp-guro-acts").innerHTML = acts.map((a, k) =>
      `<span class="kid-act" style="animation-delay:${0.15 + k * 0.1}s"><i>${a.ico}</i>${a.label}</span>`).join("");
    s.querySelector(".lp-guro-hint").innerHTML = "";
    pulse(s, false);
  }
  function hint(html) {
    const s = strip();
    s.querySelector(".lp-guro-hint").innerHTML = html;
  }

  // Feedback (tama/mali) — hindi na panuto, kaya hindi ipinapakita bilang
  // panuto. Ang may 💡 na tulong kapag mali ay ipinapakita sa ilalim ng panuto.
  let lastRight = 0, lastWrong = 0, forceSay = false;
  const FEEDBACK = /^\s*(✅|❌|🎉|Hmm|Tama|Magaling|Mahusay|Napakahusay|Ayos lang|Malapit na|Oops|Huwag sumuko|Hindi pa iyan)/i;
  if (typeof window.owlSay === "function") {
    const origSay = window.owlSay;
    window.owlSay = function (expr, html, ...rest) {
      const r = origSay.call(this, expr, html, ...rest);       // nakatago ang dock; para sa ibang add-on
      if (typeof html !== "string") return r;
      const now = Date.now();
      if (forceSay) { forceSay = false; instruct(expr, html); return r; }
      const wrong = now - lastWrong < 700, right = now - lastRight < 700;
      if (wrong) { const k = html.indexOf("💡"); if (k >= 0) hint(html.slice(k)); return r; }
      if (right || FEEDBACK.test(textOf(html))) return r;
      instruct(expr, html);
      return r;
    };
  }
  // say(parent, "owl", …) sa dayN.js = panuto ng guro
  if (typeof window.say === "function") {
    const origSayFn = window.say;
    window.say = function (parent, who, expr, html, ...rest) {
      if (who === "owl") { forceSay = true; window.owlSay(expr, html); forceSay = false; return stageBody.querySelector(":scope > .lp-guro"); }
      return origSayFn.call(this, parent, who, expr, html, ...rest);
    };
  }
  if (typeof window.sfx === "function") {
    const origSfx = window.sfx;
    window.sfx = function (name, ...rest) {
      const r = origSfx.call(this, name, ...rest);
      if (name === "wrong") {
        lastWrong = Date.now();
        const s = stageBody.querySelector(":scope > .lp-guro");
        if (s) pulse(s, true);
      } else if (name === "correct") {
        lastRight = Date.now();
        const h = stageBody.querySelector(":scope > .lp-guro .lp-guro-hint");
        if (h) h.innerHTML = "";
      }
      return r;
    };
  }

  // =================================================================
  // 5) TALAKAYAN — masusing paliwanag
  // ARALIN_PLUS = { after, icon?, title, intro, steps: [ … ], tandaan }
  //   step: { h, say?, html }                    — paliwanag
  //         { h, say?, list: [..] }              — mga hakbang/palatandaan
  //         { h, say?, ex: [{ s, n }] }          — mga halimbawa (may <mark>)
  //         { h, say?, cols: [{ t, items }] }    — paghahambing
  //         { h, say?, q, opts, a, ex, hint }    — subukan (tanong; ex = paliwanag)
  // =================================================================
  function talakayan(body, C, complete) {
    body.innerHTML = "";
    window.say(body, "owl", "masaya", C.intro || "Pag-aralan natin itong mabuti, <b>hakbang-hakbang</b>. 📖");
    const wrap = mk("div", "lp-steps");
    body.appendChild(wrap);
    let i = 0;
    const show = () => {
      const St = C.steps[i];
      const card = mk("div", "lp-step");
      card.appendChild(mk("div", "lp-step-h", `<span class="lp-step-n">${i + 1}</span>${St.h}`));
      if (St.html) card.appendChild(mk("div", "lp-step-p", St.html));
      if (St.list) card.appendChild(mk("ol", "lp-step-list", St.list.map(t => `<li>${t}</li>`).join("")));
      if (Array.isArray(St.ex)) card.appendChild(mk("div", "lp-ex", St.ex.map(x =>
        `<div class="lp-ex-row"><div class="lp-ex-s">${x.s}</div>${x.n ? `<div class="lp-ex-n">👉 ${x.n}</div>` : ""}</div>`).join("")));
      if (St.cols) card.appendChild(mk("div", "lp-cols", St.cols.map(c =>
        `<div class="lp-col"><div class="lp-col-t">${c.t}</div>${c.items.map(t => `<div class="lp-col-i">${t}</div>`).join("")}</div>`).join("")));
      wrap.appendChild(card);
      if (St.say) window.say(body, "owl", "nag-iisip", St.say);
      setTimeout(() => card.scrollIntoView({ behavior: "smooth", block: "nearest" }), 80);
      const after = () => {
        i++;
        if (i < C.steps.length) nextBtn(body, "Susunod na Paliwanag ▶", show);
        else end();
      };
      if (St.q) {
        window.mcq(card, { q: St.q, opts: St.opts, answer: St.a, explain: St.ex, hint: St.hint, oneCol: !!St.oneCol, quiet: true,
          onDone: after });
      } else after();
    };
    const end = () => {
      if (C.tandaan) body.appendChild(mk("div", "lp-tandaan", `<div class="lp-tandaan-h">📌 TANDAAN</div>${C.tandaan}`));
      window.say(body, "owl", "natatawa", "Magaling! Naunawaan na natin ang aralin. 🌟 Pindutin ang <b>Ituloy</b> kapag handa na.");
      toBottom();
      complete();
    };
    show();
  }

  // =================================================================
  // 6) BALIK-ARAL — bago ang pagsusulit
  // BALIK_ARAL = { cards: [{ icon, t, d, ex? }], qs: [{ q, opts, a, ex, hint?, oneCol? }] }
  // =================================================================
  function balikAral(body, B, complete) {
    body.innerHTML = "";
    window.say(body, "owl", "masaya", "Bago ang pagsusulit, <b>balikan</b> muna natin ang mga natutuhan ngayong araw! Itanong muna sa klase: <b>Ano ang natatandaan ninyo?</b> Saka i-tap ang bawat kard. 🔁");
    const grid = mk("div", "lp-ba-grid");
    body.appendChild(grid);
    let opened = 0;
    B.cards.forEach((C, k) => {
      const card = mk("button", "lp-ba-card",
        `<span class="lp-ba-icon">${C.icon || "📌"}</span><span class="lp-ba-t">${C.t}</span>` +
        `<span class="lp-ba-d">${C.d}${C.ex ? `<span class="lp-ba-ex">Halimbawa: ${C.ex}</span>` : ""}</span>` +
        `<span class="lp-ba-tap">👆 I-tap para makita</span>`);
      card.style.animationDelay = `${k * 0.08}s`;
      card.onclick = () => {
        if (card.classList.contains("open")) return;
        tap();
        card.classList.add("open");
        opened++;
        if (opened === B.cards.length) practice();
      };
      grid.appendChild(card);
    });
    function practice() {
      if (!B.qs || !B.qs.length) return finish();
      nextBtn(body, "🧩 Subukan Natin ▶", () => {
        window.say(body, "owl", "nag-iisip", "<b>Subukan natin!</b> Hindi pa ito ang pagsusulit — pagsasanay lamang. Basahin ang tanong at piliin ang tamang sagot. ✏️");
        const area = mk("div", "lp-ba-practice");
        body.appendChild(area);
        let i = 0;
        const one = () => {
          area.innerHTML = "";
          const Q = B.qs[i];
          window.mcq(area, { counter: `Pagsasanay ${i + 1} / ${B.qs.length}`, q: Q.q, opts: Q.opts, answer: Q.a,
            explain: Q.ex, hint: Q.hint, oneCol: !!Q.oneCol, quiet: true,
            onDone: () => {
              i++;
              if (i < B.qs.length) nextBtn(area, "Susunod ▶", one);
              else finish();
            } });
          setTimeout(() => area.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
        };
        one();
      });
    }
    function finish() {
      body.appendChild(mk("div", "lp-ba-ready", "✅ Handa na tayo sa <b>pagsusulit</b>! Tandaan ang mga natutuhan natin. 💪"));
      window.say(body, "owl", "natatawa", "Handa na tayo! 🌟 Pindutin ang <b>Ituloy</b> para sa <b>Pagsusulit</b>.");
      toBottom();
      complete();
    }
  }

  // =================================================================
  // PAGSINGIT NG TALAKAYAN AT BALIK-ARAL SA MGA HIMPILAN
  // =================================================================
  const grouped = typeof SUB_STATIONS !== "undefined" && typeof STATION_GROUPS !== "undefined";
  const LIST = grouped ? SUB_STATIONS : STATIONS;
  const groupOf = (p) => grouped ? STATION_GROUPS.findIndex(G => G.parts.includes(p)) : -1;
  function insertAt(pos, S, gi) {
    LIST.splice(pos, 0, S);
    if (!grouped) return;
    STATION_GROUPS.forEach(G => { G.parts = G.parts.map(p => p >= pos ? p + 1 : p); });
    const G = STATION_GROUPS[gi];
    G.parts.push(pos);
    G.parts.sort((a, b) => a - b);
  }

  if (typeof ARALIN_PLUS !== "undefined" && ARALIN_PLUS && LIST[ARALIN_PLUS.after]) {
    const at = ARALIN_PLUS.after;
    insertAt(at + 1, {
      icon: ARALIN_PLUS.icon || "🧑‍🏫", kicker: "Talakayan", title: ARALIN_PLUS.title,
      render(body, complete) { talakayan(body, ARALIN_PLUS, complete); },
    }, groupOf(at));
  }

  if (typeof BALIK_ARAL !== "undefined" && BALIK_ARAL) {
    const q = LIST.findIndex(S => /Maikling Pagsu(suri|sulit)/i.test(S.kicker || ""));
    if (q >= 0) {
      const gi = groupOf(q);
      insertAt(q, {
        icon: "🔁", kicker: "Balik-Aral", title: "Balikan ang Natutuhan",
        render(body, complete) { balikAral(body, BALIK_ARAL, complete); },
      }, gi);
      if (grouped && gi >= 0 && !/^Balik-Aral/.test(STATION_GROUPS[gi].title)) {
        STATION_GROUPS[gi].title = STATIONS[gi].title = `Balik-Aral, ${STATION_GROUPS[gi].title}`;
      }
    }
  }

  // Musika: bukas sa laro, sarado sa iba (pagkatapos ng pagsingit)
  LIST.forEach(S => {
    const render = S.render;
    S.render = function (body, complete) { gate(isGame(S)); return render.call(this, body, complete); };
  });

  // =================================================================
  // 7) TAPOS NA ANG LEKSYON — pagkatapos ng Takdang-Aralin (o "Tapusin"):
  //    ipinapakita ang iskor sa pagsusulit, saka pipili: Bumalik o Log Out.
  // =================================================================
  const key = (p) => (typeof K === "function" ? K(p) : p);

  // Itala ang kabuuang bilang ng tanong (hal. "4 / 5 ang tama!") pagka-grade
  new MutationObserver(() => {
    const s = stageBody.querySelector(".result .score");
    const m = s && s.textContent.match(/(\d+)\s*\/\s*(\d+)/);
    if (m) localStorage.setItem(key("score_total"), m[2]);
  }).observe(stageBody, { childList: true, subtree: true });

  function endOfDay() {
    if (!(window.WG && WG.confirm)) { if (typeof goBack === "function") goBack(); return; }
    const score = localStorage.getItem(key("score"));
    const total = localStorage.getItem(key("score_total")) || "5";
    const stars = Math.max(0, Math.min(3, parseInt(localStorage.getItem(key("stars")) || "0", 10) || 0));
    const scoreHtml = score === null
      ? `<div class="lp-end-score">📝 Hindi pa nasasagutan ang Pagsusulit.</div>`
      : `<div class="lp-end-score">📝 Iskor sa Pagsusulit<b>${esc(score)} / ${esc(total)}</b>` +
        `<span class="lp-end-stars">${"⭐".repeat(stars)}${"☆".repeat(3 - stars)}</span></div>`;
    WG.confirm({
      title: "🎉 Tapos na ang Leksyon!",
      message: `Tapos na ang leksyon sa araw na ito.${scoreHtml}` +
        `<span class='wg-sub'>Gusto mo bang mag-log out o bumalik sa mga araw?</span>`,
      yes: "🏠 Bumalik", no: "🚪 Log Out", lock: true,
      onYes: () => { if (typeof goBack === "function") goBack(); },
      onNo: () => { if (WG.logoutNow) WG.logoutNow(); else WG.logout(); },
    });
  }

  // Kapag natapos ang Takdang-Aralin
  if (typeof window.setDone === "function") {
    const origSetDone = window.setDone;
    window.setDone = function (part) {
      const r = origSetDone.apply(this, arguments);
      if (part === "assignment_done") setTimeout(endOfDay, 1600);
      return r;
    };
  }

  // Ang "Tapusin 🏠" sa huling himpilan ay pareho ring pagpipilian
  const nb = document.getElementById("nextBtn");
  if (nb && typeof nb.onclick === "function") {
    const origNext = nb.onclick;
    nb.onclick = function (e) {
      if (typeof current !== "undefined" && current === STATIONS.length - 1) { tap(); endOfDay(); return; }
      return origNext.call(this, e);
    };
  }
})();
