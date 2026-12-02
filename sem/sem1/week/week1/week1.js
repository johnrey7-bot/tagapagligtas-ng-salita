const WEEK_NUM = 1;
const TOTAL_DAYS = 4;
const AVAILABLE_DAYS = 4; // ilang araw na ang may laman/topic — ang iba pa (kung meron) ay "Blangko pa" pa lamang

// ================= Progress helpers =================
function dayKey(d, part) { return `w${WEEK_NUM}_d${d}_${part}`; } // part: lecture_done | minigame_done | test_done | stars

function isDayTestDone(d)   { return localStorage.getItem(dayKey(d, "test_done")) === "1"; }
function isDayLectureDone(d){ return localStorage.getItem(dayKey(d, "lecture_done")) === "1"; }
function dayStars(d)        { return parseInt(localStorage.getItem(dayKey(d, "stars")) || "0", 10); }

function dayStageLabel(d, locked) {
  if (locked) return "Blangko pa";
  if (isDayTestDone(d)) return "Tapos ✔";
  if (isDayLectureDone(d)) return "Handa na";
  return "Bagong Aralin";
}

// ================= HUD =================
function renderHud() {
  const name = localStorage.getItem("playerName") || "Manlalaro";
  const icon = localStorage.getItem("playerIcon") || "🙂";
  document.getElementById("hudName").textContent = name;

  const iconEl = document.getElementById("hudIcon");
  if (icon.startsWith("http")) {
    iconEl.innerHTML = `<img src="${icon}" alt="${name}">`;
  } else if (icon.includes(".png") || icon.includes(".jpg")) {
    iconEl.innerHTML = `<img src="../../../../Assets/${icon}" alt="${name}">`;
  } else {
    iconEl.textContent = icon;
  }

  let total = 0;
  for (let d = 1; d <= TOTAL_DAYS; d++) total += dayStars(d);
  document.getElementById("hudStars").textContent = "⭐ " + total;
}

// ================= Build the 4-day path =================
function renderDays() {
  const track = document.getElementById("pathTrack");
  track.querySelectorAll(".day-stop").forEach(el => el.remove());

  let firstUnfinishedIdx = -1;

  for (let d = 1; d <= TOTAL_DAYS; d++) {
    const done = isDayTestDone(d);
    const locked = d > AVAILABLE_DAYS;
    const rowClass = (d % 2 === 1) ? "row-a" : "row-b";

    if (!locked && !done && firstUnfinishedIdx === -1) firstUnfinishedIdx = d;

    const stop = document.createElement("div");
    stop.className = `day-stop ${rowClass}${locked ? " locked" : ""}`;
    stop.dataset.day = d;

    const inner = document.createElement(locked ? "div" : "a");
    if (!locked) inner.href = `day/day${d}/day${d}.html`;
    inner.className = "day-node";
    inner.innerHTML = `
      <div class="day-badge">
        <span class="num">${d}</span>
        <span class="sub">ARAW</span>
      </div>
      <span class="day-label">Araw ${d}</span>
      <span class="day-stage">${dayStageLabel(d, locked)}</span>
    `;

    if (locked) {
      inner.addEventListener("click", () => showToast(`⚠ Wala pang laman ang Araw ${d} — malapit na ito!`));
    }

    stop.appendChild(inner);
    track.appendChild(stop);
  }

  drawPath();
  scrollToCurrent(firstUnfinishedIdx === -1 ? 1 : firstUnfinishedIdx);
}

// ================= Curvy connecting path =================
function drawPath() {
  const track = document.getElementById("pathTrack");
  const svg = document.getElementById("pathSvg");
  const stops = [...track.querySelectorAll(".day-stop")];
  if (!stops.length) return;

  const trackW = track.scrollWidth;
  const trackH = track.clientHeight;
  svg.setAttribute("viewBox", `0 0 ${trackW} ${trackH}`);
  svg.setAttribute("width", trackW);
  svg.setAttribute("height", trackH);

  const pts = stops.map(stop => {
    const badge = stop.querySelector(".day-badge");
    return {
      x: stop.offsetLeft + stop.offsetWidth / 2,
      y: badge.offsetTop + stop.offsetTop + badge.offsetHeight / 2
    };
  });

  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const cur = pts[i];
    const midX = (prev.x + cur.x) / 2;
    d += ` C ${midX} ${prev.y}, ${midX} ${cur.y}, ${cur.x} ${cur.y}`;
  }

  let path = svg.querySelector("path");
  if (!path) {
    path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    svg.appendChild(path);
  }
  path.setAttribute("d", d);
}

// ================= Scroll helpers =================
function scrollToCurrent(dayNum) {
  const wrap = document.getElementById("pathWrap");
  const stop = wrap.querySelector(`.day-stop[data-day="${dayNum}"]`);
  if (!stop) return;
  requestAnimationFrame(() => {
    const target = stop.offsetLeft + stop.offsetWidth / 2 - wrap.clientWidth / 2;
    wrap.scrollTo({ left: target, behavior: "instant" in window ? "instant" : "auto" });
    stop.classList.add("current");
  });
}

function nodeStep() {
  const track = document.getElementById("pathTrack");
  const stop = track.querySelector(".day-stop");
  if (!stop) return 220;
  return stop.offsetWidth + parseFloat(getComputedStyle(stop).marginRight || 0);
}

function setupArrows() {
  const wrap = document.getElementById("pathWrap");
  const left = document.getElementById("arrowLeft");
  const right = document.getElementById("arrowRight");

  left.addEventListener("click", () => wrap.scrollBy({ left: -nodeStep(), behavior: "smooth" }));
  right.addEventListener("click", () => wrap.scrollBy({ left: nodeStep(), behavior: "smooth" }));

  const updateArrows = () => {
    left.disabled = wrap.scrollLeft <= 4;
    right.disabled = wrap.scrollLeft >= wrap.scrollWidth - wrap.clientWidth - 4;
  };
  wrap.addEventListener("scroll", updateArrows, { passive: true });
  updateArrows();
}

function setupDragScroll() {
  const wrap = document.getElementById("pathWrap");
  let isDown = false, startX = 0, startScroll = 0;

  wrap.addEventListener("mousedown", (e) => {
    isDown = true;
    wrap.classList.add("dragging");
    startX = e.pageX;
    startScroll = wrap.scrollLeft;
  });
  window.addEventListener("mouseup", () => { isDown = false; wrap.classList.remove("dragging"); });
  window.addEventListener("mousemove", (e) => {
    if (!isDown) return;
    e.preventDefault();
    wrap.scrollLeft = startScroll - (e.pageX - startX);
  });

  wrap.addEventListener("wheel", (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      wrap.scrollLeft += e.deltaY;
      e.preventDefault();
    }
  }, { passive: false });
}

function showToast(msg, duration = 2400) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove("show"), duration);
}

function goBack() {
  window.location.href = "../../sem1.html";
}

function spawnAmbientSparkles() {
  // Hinahati ang screen sa isang grid (5 hanay x 2 hilera = 10 kahon)
  // at isang orb lang bawat kahon (na may jitter sa loob nito, may
  // padding sa gilid) — sinisiguro nitong hindi nagtatagpo/nagpapatong
  // ang mga orb sa isa't isa kahit gumagalaw sila.
  const cols = 5, rows = 2;
  const cellW = 100 / cols;
  const cellH = 88 / rows;
  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) cells.push({ r, c });
  }
  cells.forEach(cell => {
    const padW = cellW * 0.22;
    const padH = cellH * 0.22;
    const top = 6 + cell.r * cellH + padH + Math.random() * (cellH - 2 * padH);
    const left = cell.c * cellW + padW + Math.random() * (cellW - 2 * padW);
    const el = document.createElement("div");
    el.className = "ambient-orb";
    el.style.top = `${top}%`;
    el.style.left = `${left}%`;
    el.style.animationDuration = `${12 + Math.random() * 10}s`;
    el.style.animationDelay = `${Math.random() * 8}s`;
    document.body.insertBefore(el, document.body.firstChild);
  });
}

window.addEventListener("load", () => {
  document.body.classList.add("ready");
  if (window.WG) WG.init({ mode: "map", root: "../../../../" });
  spawnAmbientSparkles();
  renderHud();
  renderDays();
  setupArrows();
  setupDragScroll();
});

let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(drawPath, 150);
});

// ===== Parallax ng background =====
// Sa simula, kaliwang bahagi ng larawan ang makikita (kasama ang mga hayop).
// Habang nag-i-swipe pakanan ang mapa, dahan-dahang lumilipat ang background
// para makita rin ang kanang bahagi.
(function bgParallax() {
  const wrap = document.getElementById("pathWrap");
  if (!wrap) return;
  const update = () => {
    const max = wrap.scrollWidth - wrap.clientWidth;
    const pct = max > 4 ? Math.min(100, Math.max(0, (wrap.scrollLeft / max) * 100)) : 0;
    document.body.style.backgroundPosition = `${pct}% bottom`;
  };
  wrap.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  window.addEventListener("load", () => setTimeout(update, 50));
})();
