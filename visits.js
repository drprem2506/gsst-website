/* GSST visitor counter: no cookies, no personal data, no IP address or visitor ID.
   Records only the page, the website a visitor came from (if any), the device type,
   and whether this is the first page of a visit. Add ?nocount=1 to any address to stop
   counting your own visits on that browser (?nocount=0 to undo). */
(function () {
  try {
    var ENDPOINT = "https://script.google.com/macros/s/AKfycbw_pX-eAvm-QaGTLADu6RY6bb-65RiuWouXvSr3eJKB6TKcOi8VecgTOIo18xHAQvfL/exec";
    var q = location.search;
    if (/[?&]nocount=1/.test(q)) localStorage.setItem("gsst-nocount", "1");
    if (/[?&]nocount=0/.test(q)) localStorage.removeItem("gsst-nocount");
    if (localStorage.getItem("gsst-nocount") === "1") return;
    if (navigator.webdriver || /bot|crawl|spider|preview|headless/i.test(navigator.userAgent)) return;
    if (!/globalsystemsthinking\.org$/.test(location.hostname)) return;
    var ref = "";
    try { var r = document.referrer ? new URL(document.referrer).hostname : ""; if (r && r !== location.hostname) ref = r; } catch (e) {}
    var first = !sessionStorage.getItem("gsst-v");
    sessionStorage.setItem("gsst-v", "1");
    var body = JSON.stringify({
      type: "visit",
      page: location.pathname.split("/").pop() || "index.html",
      ref: ref,
      device: window.matchMedia("(max-width: 820px)").matches ? "mobile" : "desktop",
      first: first
    });
    fetch(ENDPOINT, { method: "POST", mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain" }, body: body }).catch(function () {});
  } catch (e) {}
})();
