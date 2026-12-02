// ================= Progress helpers =================
// A week is considered finished once Day 4's test for that week is passed.
function isWeekDone(weekNum) {
  return localStorage.getItem(`w${weekNum}_d4_test_done`) === "1";
}

function weekStarsTotal(weekNum) {
  let total = 0;
  for (let d = 1; d <= 4; d++) {
    total += parseInt(localStorage.getItem(`w${weekNum}_d${d}_stars`) || "0", 10);
  }
  return total; // out of 12 (3 stars x 4 days)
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
    iconEl.innerHTML = `<img src="../../Assets/${icon}" alt="${name}">`;
  } else {
    iconEl.textContent = icon;
  }

  let total = 0;
  for (let w = 1; w <= TOTAL_WEEKS; w++) total += weekStarsTotal(w);
  document.getElementById("hudStars").textContent = "⭐ " + total;
}

// ================= Build the 10-week path =================
const TOTAL_WEEKS = 10;
const WEEKS_WITH_CONTENT = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]; // linggong may tunay na laman/araw — idagdag dito kapag may bago

function renderWeeks() {
  const track = document.getElementById("pathTrack");
  const existing = track.querySelectorAll(".week-stop");
  existing.forEach(el => el.remove());

  let firstUnfinishedIdx = -1;

  for (let w = 1; w <= TOTAL_WEEKS; w++) {
    const done = isWeekDone(w);
    const locked = !WEEKS_WITH_CONTENT.includes(w);
    const stars = weekStarsTotal(w);
    const rowClass = (w % 2 === 1) ? "row-a" : "row-b";

    if (!locked && !done && firstUnfinishedIdx === -1) firstUnfinishedIdx = w;

    const stop = document.createElement("div");
    stop.className = `week-stop ${rowClass}${locked ? " locked" : ""}`;
    stop.dataset.week = w;

    const inner = document.createElement(locked ? "div" : "a");
    if (!locked) inner.href = `week/week${w}/week${w}.html`;
    inner.className = "week-node";
    inner.innerHTML = `
      <div class="week-badge">
        <span class="num">${w}</span>
        <span class="sub">${done ? "TAPOS" : "LINGGO"}</span>
      </div>
      <span class="week-label">Linggo ${w}</span>
      <span class="week-stars">${locked ? "Blangko pa" : (done ? "⭐".repeat(Math.min(3, Math.ceil(stars / 4))) + " Tapos!" : stars + "/12 ⭐")}</span>
    `;

    if (locked) {
      inner.addEventListener("click", () => showToast(`⚠ Wala pang laman ang Linggo ${w} — malapit na ito!`));
    }

    stop.appendChild(inner);
    track.appendChild(stop);
  }

  drawPath();
  scrollToCurrent(firstUnfinishedIdx === -1 ? 1 : firstUnfinishedIdx);
}

// ================= Curvy connecting path (candy-crush style) =================
function drawPath() {
  const track = document.getElementById("pathTrack");
  const svg = document.getElementById("pathSvg");
  const stops = [...track.querySelectorAll(".week-stop")];
  if (!stops.length) return;

  const trackW = track.scrollWidth;
  const trackH = track.clientHeight;
  svg.setAttribute("viewBox", `0 0 ${trackW} ${trackH}`);
  svg.setAttribute("width", trackW);
  svg.setAttribute("height", trackH);

  const pts = stops.map(stop => {
    const badge = stop.querySelector(".week-badge");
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
function scrollToCurrent(weekNum) {
  const wrap = document.getElementById("pathWrap");
  const stop = wrap.querySelector(`.week-stop[data-week="${weekNum}"]`);
  if (!stop) return;
  requestAnimationFrame(() => {
    const target = stop.offsetLeft + stop.offsetWidth / 2 - wrap.clientWidth / 2;
    wrap.scrollTo({ left: target, behavior: "instant" in window ? "instant" : "auto" });
    stop.classList.add("current");
  });
}

function nodeStep() {
  const track = document.getElementById("pathTrack");
  const stop = track.querySelector(".week-stop");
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

// ================= Mouse drag-to-scroll (touch already works natively) =================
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

  // Let vertical mouse wheel also move the horizontal path (desktop convenience)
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
  window.location.href = "../../main.html";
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
  if (window.WG) WG.init({ mode: "map", root: "../../" });
  spawnAmbientSparkles();
  renderHud();
  renderWeeks();
  setupArrows();
  setupDragScroll();
});

let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(drawPath, 150);
});
