// ── Read active player from localStorage (set by landing.html) ──
function getActivePlayer() {
  const id = localStorage.getItem("activePlayerId");
  if (!id) return null;
  try {
    const players = JSON.parse(localStorage.getItem("players") || "[]");
    return players.find(p => p.id === id) || null;
  } catch(e) { return null; }
}

function renderHud() {
  const name = localStorage.getItem("playerName") || "Manlalaro";
  const icon = localStorage.getItem("playerIcon") || "🙂";
  document.getElementById("hudName").textContent = name;

  const iconEl = document.getElementById("hudIcon");
  if (icon.startsWith("http")) {
    iconEl.innerHTML = `<img src="${icon}" alt="${name}">`;
  } else if (icon.includes(".png") || icon.includes(".jpg")) {
    iconEl.innerHTML = `<img src="Assets/${icon}" alt="${name}">`;
  } else {
    iconEl.textContent = icon;
  }

  let total = 0;
  for (let w = 1; w <= 10; w++) {
    total += parseInt(localStorage.getItem("stars_level_" + w) || "0");
  }
  document.getElementById("hudStars").textContent = "⭐ " + total;
}

// ================= Alam kung saan may laman (topic) — dito lang
// titingnan ng "Magpatuloy" ang susunod na hindi pa tapos na aralin.
// Kapag may bagong linggo/araw na nabuo, idagdag lang dito. =================
const CONTENT_MAP = [
  { week: 1, days: 4 },
  { week: 2, days: 4 },
  { week: 3, days: 4 },
  { week: 4, days: 4 },
  { week: 5, days: 4 },
  { week: 6, days: 4 },
  { week: 7, days: 4 },
  { week: 8, days: 4 },
  { week: 9, days: 4 },
  { week: 10, days: 4 },
];

function dayPath(week, day) {
  return `sem/sem1/week/week${week}/day/day${day}/day${day}.html`;
}

// "Magpatuloy" — hanapin ang unang hindi pa tapos na araw sa mga
// linggo/araw na may laman; kung tapos na lahat, ipaalam sa user at
// dalhin sa Pumili ng Leksyon bilang fallback.
// May nasimulan na bang aralin ang manlalarong ito? (anumang susing "wN_dN_…")
function hasStartedAnyLesson() {
  for (let i = 0; i < localStorage.length; i++) {
    if (/^w\d+_d\d+_/.test(localStorage.key(i) || "")) return true;
  }
  return false;
}

function goContinue() {
  if (!hasStartedAnyLesson()) {
    const name = localStorage.getItem("playerName") || "Manlalaro";
    const msg = `Hindi ka pa nagsisimula ng aralin, ${name}.` +
      `<span class="wg-sub">Pindutin ang “Pumili ng Leksyon” para magsimula.</span>`;
    if (window.WG && WG.notice) WG.notice({ title: "📚 Wala pang Nasimulang Aralin", message: msg });
    else showToast(`Hindi ka pa nagsisimula ng aralin, ${name}.`);
    return;
  }
  for (const { week, days } of CONTENT_MAP) {
    for (let d = 1; d <= days; d++) {
      const doneKey = `w${week}_d${d}_test_done`;
      if (localStorage.getItem(doneKey) !== "1") {
        window.location.href = dayPath(week, d);
        return;
      }
    }
  }
  showToast("🎉 Tapos mo na ang lahat ng kasalukuyang aralin! Manatiling nakatutok para sa mga bago.");
  setTimeout(() => { window.location.href = "sem/sem1/sem1.html"; }, 1800);
}

function showToast(msg, duration = 2200) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove("show"), duration);
}

function bounce(el) {
  const inner = el.querySelector(".char-inner");
  inner.style.animation = "none";
  void inner.offsetWidth; // restart animation
  inner.style.animation = "";
}

function goBack() {
  window.location.href = "landing.html";
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("playerHud").addEventListener("click", () => {
    showToast("Settings menu — palawakin dito kung kailangan.");
  });
});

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
  if (window.WG) WG.init({ mode: "main", root: "" });
  spawnAmbientSparkles();
  renderHud();
});
