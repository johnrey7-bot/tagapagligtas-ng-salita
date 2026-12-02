(function () {
  if (!("serviceWorker" in navigator) || !/^https?:$/.test(location.protocol)) return;
  const me = document.currentScript && document.currentScript.src;
  const root = me ? me.replace(/js\/pwa\.js(?:[?#].*)?$/, "") : "./";
  window.addEventListener("load", () => {
    navigator.serviceWorker.register(root + "sw.js", { scope: root }).catch(() => {});
    // Huwag burahin ng browser ang naka-save na offline na kopya
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    // May internet → kumpletuhin ang mga file na kulang pa sa offline na kopya
    navigator.serviceWorker.ready.then((reg) => {
      if (navigator.onLine && reg.active) reg.active.postMessage("fill");
    }).catch(() => {});
  });
})();
