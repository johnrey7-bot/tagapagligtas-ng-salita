// ============================================================
//  MULTI-PLAYER SAVE SYSTEM — 100% localStorage, no Firebase.
//  Each player: { id, name, icon (emoji), gender, stars:{1..10} }
//  Active player tracked by "activePlayerId".
// ============================================================

function getAllPlayers() {
  try { return JSON.parse(localStorage.getItem("players") || "[]"); }
  catch(e) { return []; }
}
function savePlayers(arr) {
  localStorage.setItem("players", JSON.stringify(arr));
}
// ── Hiwalay na pag-usad bawat manlalaro ─────────────────────
// Ang mga aralin ay nagse-save sa mga susi tulad ng "w1_d1_stars".
// Kapag nagpalit ng manlalaro, itinatabi ang pag-usad ng dati sa
// "wg_save_<id>" at ibinabalik ang sa bago (blangko kung bago pa lang).
const PROGRESS_KEY = /^(w\d+_d\d+_|wg_lesson_ms_|stars_level_|level_done_|wg_ct_)|^(dialogueDone|wg_total_ms)$/;
const saveKey = (id) => "wg_save_" + id;

function progressKeys() {
  const keys = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && PROGRESS_KEY.test(k)) keys.push(k);
  }
  return keys;
}
function clearLiveProgress() {
  progressKeys().forEach(k => localStorage.removeItem(k));
}
function stashProgress(id) {
  const snap = {};
  progressKeys().forEach(k => { snap[k] = localStorage.getItem(k); });
  localStorage.setItem(saveKey(id), JSON.stringify(snap));
}
function restoreProgress(id) {
  let snap = {};
  try { snap = JSON.parse(localStorage.getItem(saveKey(id)) || "{}"); } catch (e) { snap = {}; }
  Object.keys(snap).forEach(k => localStorage.setItem(k, snap[k]));
}
function swapProgressTo(id) {
  const prevId = localStorage.getItem("activePlayerId");
  if (prevId === id) return;   // parehong manlalaro — walang palitan
  if (prevId && getAllPlayers().some(p => p.id === prevId)) stashProgress(prevId);
  clearLiveProgress();
  restoreProgress(id);
}

function setActivePlayer(player) {
  swapProgressTo(player.id);
  localStorage.setItem("activePlayerId", player.id);
  localStorage.setItem("playerId",   player.id);
  localStorage.setItem("playerName", player.name);
  localStorage.setItem("playerIcon", player.icon);
  // Mga lumang susi — lagyan lang ng simula kung wala pa sa naibalik na save
  const init = (k, v) => { if (localStorage.getItem(k) === null) localStorage.setItem(k, v); };
  for (let i = 1; i <= 10; i++) {
    init("stars_level_" + i, String((player.stars && player.stars[i]) || "0"));
  }
  init("dialogueDone", (player.progress && player.progress.dialogueDone) || "0");
  init("level_done_1", (player.progress && player.progress.level_done_1) || "0");
  init("level_done_2", (player.progress && player.progress.level_done_2) || "0");
  init("level_done_3", (player.progress && player.progress.level_done_3) || "0");
}

function getTotalStarsForPlayer(player) {
  if (!player.stars) return 0;
  return Object.values(player.stars).reduce((a, b) => a + b, 0);
}

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function showToast(msg, duration = 2500) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove("show"), duration);
}

function spawnParticles() {
  const cont = document.getElementById("particles");
  for (let i = 0; i < 18; i++) {
    const p = document.createElement("div");
    p.className = "particle";
    p.style.left = Math.random() * 100 + "vw";
    p.style.bottom = "-10px";
    const sz = (Math.random() * 8 + 8) + "px";
    p.style.width = sz; p.style.height = sz;
    p.style.animationDuration = (Math.random() * 10 + 8) + "s";
    p.style.animationDelay    = (Math.random() * 10) + "s";
    cont.appendChild(p);
  }
}

// ── VIEW: PLAYER SELECT ─────────────────────────────────────
function showSelectView() {
  document.getElementById("viewCreate").style.display = "none";
  document.getElementById("viewSelect").style.display = "block";
  renderPlayerSlots();
}

function renderPlayerSlots() {
  const players = getAllPlayers();
  const container = document.getElementById("playerSlots");
  container.innerHTML = "";

  if (players.length === 0) {
    container.innerHTML = `<p class="no-players">Walang manlalaro pa.<br>Gumawa ng bago!</p>`;
    return;
  }

  players.forEach(player => {
    const totalStars = getTotalStarsForPlayer(player);
    const maxStars   = 30;
    const pct        = Math.round((totalStars / maxStars) * 100);

    const slot = document.createElement("div");
    slot.className = "player-slot";
    slot.innerHTML = `
      <div class="slot-avatar-wrap">
        <div class="slot-avatar">${player.icon && player.icon.includes(".png") ? `<img src="Assets/${player.icon}" alt="${player.name}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">` : player.icon}</div>
      </div>
      <div class="slot-info">
        <span class="slot-name">${player.name}</span>
        <div class="slot-progress-bar">
          <div class="slot-progress-fill" style="width:${pct}%"></div>
        </div>
        <span class="slot-stars">⭐ ${totalStars} / ${maxStars}</span>
      </div>
      <button class="slot-delete" title="Burahin">✕</button>
    `;
    slot.querySelector(".slot-delete").addEventListener("click", (e) => askDelete(player.id, e));
    slot.addEventListener("click", () => selectPlayer(player.id));
    container.appendChild(slot);
  });
}

function selectPlayer(id) {
  const player = getAllPlayers().find(p => p.id === id);
  if (!player) return;
  setActivePlayer(player);
  fadeOut(() => { window.location.href = "main.html"; });
}

let pendingDeleteId = null;

function askDelete(id, e) {
  e.stopPropagation();
  pendingDeleteId = id;
  const player = getAllPlayers().find(p => p.id === id);
  document.getElementById("deletePlayerName").textContent = player ? player.name : "";
  document.getElementById("deleteOverlay").style.display = "flex";
}

function cancelDelete() {
  pendingDeleteId = null;
  document.getElementById("deleteOverlay").style.display = "none";
}

function confirmDelete() {
  if (!pendingDeleteId) return;
  let players = getAllPlayers().filter(p => p.id !== pendingDeleteId);
  savePlayers(players);
  localStorage.removeItem(saveKey(pendingDeleteId));
  if (localStorage.getItem("activePlayerId") === pendingDeleteId) {
    localStorage.removeItem("activePlayerId");
    localStorage.removeItem("playerId");
    localStorage.removeItem("playerName");
    localStorage.removeItem("playerIcon");
    localStorage.removeItem("classroomCode");
    clearLiveProgress();
  }
  pendingDeleteId = null;
  document.getElementById("deleteOverlay").style.display = "none";
  renderPlayerSlots();
  showToast("Nabura ang manlalaro.");
}

// ── VIEW: CREATE NEW PLAYER ─────────────────────────────────
let selectedGender = "";

function showCreateView() {
  document.getElementById("viewSelect").style.display = "none";
  document.getElementById("viewCreate").style.display = "block";
  document.getElementById("step1").style.display  = "block";
  document.getElementById("step2").style.display  = "none";
  document.getElementById("playerNameInput").value = "";
  selectedGender = "";
  document.querySelectorAll(".avatar-card").forEach(c => c.classList.remove("selected"));
  document.getElementById("dot1").classList.add("active");
  document.getElementById("dot2").classList.remove("active");
}

function goToStep2() {
  const name = document.getElementById("playerNameInput").value.trim();
  if (!name) {
    showToast("⚠ Pakilagay ang iyong pangalan!");
    document.getElementById("playerNameInput").focus();
    return;
  }
  const codeEl = document.getElementById("classroomCodeInput");
  if (codeEl && codeEl.value.trim()) {
    localStorage.setItem("classroomCode", codeEl.value.trim().toUpperCase());
  }
  const s1 = document.getElementById("step1");
  s1.style.opacity = "0"; s1.style.transition = "opacity 0.25s";
  setTimeout(() => {
    s1.style.display = "none"; s1.style.opacity = "";
    document.getElementById("step2").style.display = "block";
    document.getElementById("dot1").classList.remove("active");
    document.getElementById("dot2").classList.add("active");
  }, 250);
}

function goBackToStep1() {
  const s2 = document.getElementById("step2");
  s2.style.opacity = "0"; s2.style.transition = "opacity 0.25s";
  setTimeout(() => {
    s2.style.display = "none"; s2.style.opacity = "";
    document.getElementById("step1").style.display = "block";
    document.getElementById("dot2").classList.remove("active");
    document.getElementById("dot1").classList.add("active");
    selectedGender = "";
    document.querySelectorAll(".avatar-card").forEach(c => c.classList.remove("selected"));
  }, 250);
}

function selectGender(gender) {
  selectedGender = gender;
  document.getElementById("avatarBoy").classList.toggle("selected",  gender === "boy");
  document.getElementById("avatarGirl").classList.toggle("selected", gender === "girl");
}

function createPlayer() {
  const name = document.getElementById("playerNameInput").value.trim();
  if (!selectedGender) { showToast("⚠ Pumili ng iyong karakter!"); return; }

  const btn = document.querySelector("#step2 .btn-primary");
  btn.disabled = true;
  btn.querySelector(".btn-text").textContent = "NAGSISIMULA...";

  const icon = selectedGender === "boy" ? "boy.png" : "girl.png";

  // Saved straight to localStorage — no backend / Firebase involved
  const newPlayer = {
    id: genId(),
    name, icon, gender: selectedGender,
    classroomCode: localStorage.getItem("classroomCode") || "",
    createdAt: Date.now(),
    stars: {}
  };

  const players = getAllPlayers();
  players.push(newPlayer);
  savePlayers(players);
  setActivePlayer(newPlayer);

  showToast("🎉 Maligayang pagdating, " + name + "!");
  setTimeout(() => {
    fadeOut(() => { window.location.href = "main.html"; });
  }, 1200);
}

function fadeOut(cb) {
  document.body.classList.add("fade-out");
  setTimeout(cb, 800);
}

// ── BOOT ─────────────────────────────────────────────────────
window.addEventListener("load", () => {
  document.body.classList.add("fade-in");
  spawnParticles();

  document.getElementById("playerNameInput").addEventListener("keydown", e => {
    if (e.key === "Enter") goToStep2();
  });

  showSelectView();
});


// ============================================================
//  MUSIKA SA LANDING PAGE — morning.mp3, umuulit (loop).
//  Sinusunod ang setting na "wg_music_on" mula sa Settings.
// ============================================================
(function landingMusic() {
  if (localStorage.getItem("wg_music_on") === "0") return;
  const bgm = new Audio("Assets/audio/morning.mp3");
  bgm.loop = true;
  bgm.volume = 0.6;
  const start = () => {
    bgm.play().then(() => {
      document.removeEventListener("pointerdown", start);
      document.removeEventListener("keydown", start);
    }).catch(() => { /* hinihintay ang unang tap ng user */ });
  };
  start();
  document.addEventListener("pointerdown", start);
  document.addEventListener("keydown", start);
})();
