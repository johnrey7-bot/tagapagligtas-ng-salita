// =====================================================================
// PAG-USAD NG KLASE — buod ng lahat ng aralin (Linggo 1–10)
// Kapag may bagong linggo (hal. Linggo 9), idagdag ang mga pamagat nito
// sa WEEKS sa ibaba; lalabas ito nang kusa.
// =====================================================================
const WEEKS = [
  { week: 1, days: ["Ang Magkaibigang Baka", "Ang Pamatlig", "Damdamin ng Tauhan", "Pamatlig at Lugar"] },
  { week: 2, days: ["Alamat ng Pinya", "Salitang Naglalarawan", "Alamat ng Pakwan", "Salitang-Ugat"] },
  { week: 3, days: ["Ang Batang si Del", "Salitang Kilos", "Ang Kaarawan ni Nena", "Ang Hardin ni Galaw"] },
  { week: 4, days: ["Si Langgam at si Tipaklong", "Si Inong Pilipino", "Ang Kalabaw at ang Kabayo", "Ang Batang May K"] },
  { week: 5, days: ["Ang Pagmamahal sa Kapuwa", "Ang Simuno", "Ang Mabuting Samaritano", "Ang Panaguri"] },
  { week: 6, days: ["Ang Patalastas", "Ang Pagdadaglat", "Suliranin at Solusyon", "Mga Uri ng Ngalan"] },
  { week: 7, days: ["Babala at Ulat-Panahon", "Kongklusyon at Mensahe", "Pag-iisa-isang Paglalarawan", "Hudyat ng Pagsusunod-sunod"] },
  { week: 8, days: ["Mga Elemento ng Kuwento", "Dinaglat at Magalang na Pananalita", "Damdamin ng Tauhan", "Magalang na Usapan"] },
  { week: 9, days: ["Bakit Maraming Mata ang Pinya", "Pangatnig at Tambalang Pangungusap", "Si Matsing at si Pagong", "Samantala, Sapagkat, Subalit"] },
  { week: 10, days: ["Ang Alamat ng Ulan", "Sapagkat, Dahil, Kasi", "Iugnay ang Alamat sa Karanasan", "Salitang-Ugat at Pangako"] },
];
// Mga araw na iba ang bilang ng himpilan (karaniwan ay 5).
// Linggo 3 Araw 3–4: 11 + Talakayan + Balik-Aral (lesson-plus.js) = 13
const STATION_COUNT = { "3-3": 13, "3-4": 13 };

const $ = (s) => document.querySelector(s);
const get = (k) => localStorage.getItem(k);
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function dayInfo(w, d) {
  const k = (p) => `w${w}_d${d}_${p}`;
  let stations = [];
  try { stations = JSON.parse(get(k("stations5")) || get(k("stations")) || "[]"); } catch (e) { stations = []; }
  const total = STATION_COUNT[`${w}-${d}`] || 5;
  const done = get(k("test_done")) === "1";
  const step = parseInt(get(k("step5")) || get(k("step")) || "0", 10) || 0;
  const score = get(k("score"));
  const stars = parseInt(get(k("stars")) || "0", 10) || 0;
  const ms = parseInt(get(`wg_lesson_ms_w${w}_d${d}`) || "0", 10) || 0;
  const status = done ? "done" : (stations.length || step > 0) ? "started" : "new";
  return { w, d, done, status, stationsDone: Math.min(stations.length, total), total, score: score === null ? null : +score, stars, ms };
}
function fmtMin(ms) {
  if (!ms) return "";
  const m = Math.round(ms / 60000);
  return m >= 60 ? `${Math.floor(m / 60)} oras ${m % 60} min` : `${Math.max(1, m)} min`;
}
function dayUrl(w, d) { return `sem/sem1/week/week${w}/day/day${d}/day${d}.html`; }

function render() {
  const all = [];
  WEEKS.forEach(W => { if (W.days) W.days.forEach((t, i) => all.push({ ...dayInfo(W.week, i + 1), title: t })); });
  const doneDays = all.filter(x => x.done);
  const totalStars = all.reduce((a, x) => a + x.stars, 0);
  const scored = all.filter(x => x.score !== null && x.done);
  const avg = scored.length ? (scored.reduce((a, x) => a + x.score, 0) / scored.length) : null;
  const totalMs = parseInt(get("wg_total_ms") || "0", 10) || 0;

  $("#summary").innerHTML = [
    ["✅", "Natapos na Araw", `${doneDays.length} / ${all.length}`],
    ["⭐", "Bituin sa Pagsusulit", `${totalStars} / ${all.length * 3}`],
    ["📝", "Karaniwang Iskor", avg === null ? "—" : `${avg.toFixed(1)} tama`],
    ["⏱️", "Kabuuang Oras", fmtMin(totalMs) || "—"],
  ].map(([i, l, v]) => `<div class="pg-tile"><span class="i">${i}</span><span class="l">${l}</span><span class="v">${v}</span></div>`).join("");

  const next = all.find(x => !x.done);
  $("#actions").innerHTML = (next
    ? `<a class="pg-btn go" href="${dayUrl(next.w, next.d)}">▶ Ituloy: Linggo ${next.w} · Araw ${next.d} — ${esc(next.title)}</a>`
    : `<span class="pg-btn done">🎉 Tapos na ang lahat ng aralin!</span>`) +
    `<button class="pg-btn" onclick="window.print()">🖨️ I-print ang Ulat</button>`;

  $("#weeks").innerHTML = WEEKS.map(W => {
    if (!W.days) return `<article class="pg-week soon"><h2>Linggo ${W.week}</h2><div class="pg-soon">🔒 Malapit na</div></article>`;
    const rows = W.days.map((t, i) => {
      const x = dayInfo(W.week, i + 1);
      const chip = x.done ? `<span class="chip done">✅ Tapos</span>`
        : x.status === "started" ? `<span class="chip started">▶ ${x.stationsDone}/${x.total} himpilan</span>`
        : `<span class="chip new">○ Hindi pa</span>`;
      const res = x.done && x.score !== null
        ? `<span class="res"><b>${x.score}</b> tama <span class="stars">${"⭐".repeat(x.stars)}${"☆".repeat(Math.max(0, 3 - x.stars))}</span></span>`
        : `<span class="res muted">—</span>`;
      const time = x.ms ? `<span class="time">⏱ ${fmtMin(x.ms)}</span>` : "";
      return `<a class="pg-day ${x.status}" href="${dayUrl(W.week, i + 1)}" title="Buksan ang aralin">
        <span class="dn">Araw ${i + 1}</span><span class="dt">${esc(t)}</span>${chip}${res}${time}</a>`;
    }).join("");
    const n = W.days.filter((_, i) => dayInfo(W.week, i + 1).done).length;
    return `<article class="pg-week${n === W.days.length ? " complete" : ""}">
      <h2>Linggo ${W.week}<span class="wk-count">${n}/${W.days.length}</span></h2>
      <div class="pg-bar"><i style="width:${(n / W.days.length) * 100}%"></i></div>
      ${rows}</article>`;
  }).join("");
}

function goBack() { window.location.href = "main.html"; }

window.addEventListener("load", () => {
  render();
  document.body.classList.add("ready");
  if (window.WG) WG.init({ mode: "map", root: "" });
});
