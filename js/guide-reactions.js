// =====================================================================
// GUIDE REACTIONS — idagdag PAGKATAPOS ng dayN.js
//   1) May sinasabi ang guro (guide dock) kapag MALI ang sagot.
//   2) Nagtatanong muna bago umalis sa araling hindi pa tapos
//      (tingnan ang inLecture sa common.js).
// Walang focus mode at walang fullscreen dito.
// =====================================================================
(function () {
  window.WG_CONFIRM_LEAVE = true;

  const OOPS = [
    "Hmm, hindi pa iyan ang tamang sagot. Subukan muli! 💪",
    "Malapit na! Basahin muli nang mabuti at subukan ulit. 🔎",
    "Ayos lang magkamali — diyan tayo natututo! Isa pa! 💛",
    "Oops! Balikan ang teksto at hanapin ang tamang sagot. 📖",
    "Huwag sumuko! Pag-isipan muli — kaya mo iyan! 🌟",
    "Hindi pa iyan. Tingnan muli ang mga palatandaan. 🧐",
  ];
  let lastSay = 0, lastOops = -1;
  function pickOops() {
    let k; do { k = Math.floor(Math.random() * OOPS.length); } while (k === lastOops && OOPS.length > 1);
    lastOops = k; return OOPS[k];
  }

  if (typeof window.owlSay === "function") {
    const orig = window.owlSay;
    const GENERIC = /^Hmm, hindi iyan\. Subukan muli! 💪$/;
    window.owlSay = function (...args) {
      lastSay = Date.now();
      // Palitan ang pare-parehong linya ng iba't ibang pampalakas-loob
      if (typeof args[1] === "string" && GENERIC.test(args[1].trim())) args[1] = pickOops();
      return orig.apply(this, args);
    };
  }

  if (typeof window.sfx === "function") {
    const orig = window.sfx;
    window.sfx = function (name, ...rest) {
      const r = orig.call(this, name, ...rest);
      if (name === "wrong") {
        const t = Date.now();
        setTimeout(() => {
          const bubble = document.getElementById("dockBubble");
          if (bubble) {
            bubble.classList.remove("oops"); void bubble.offsetWidth; bubble.classList.add("oops");
            clearTimeout(bubble._oopsT); bubble._oopsT = setTimeout(() => bubble.classList.remove("oops"), 1400);
          }
          if (lastSay >= t) return;        // may sariling pahiwatig na ang gawain
          window.owlSay("nag-iisip", pickOops());
        }, 40);
      }
      return r;
    };
  }
})();
