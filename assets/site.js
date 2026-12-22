/* Guarda visitas y correos en la hoja de Google (Apps Script). */
(function () {
  var ENDPOINT = "https://script.google.com/macros/s/AKfycbzeoE1IOKvBfxOris90Yr_aCTrbr6Ymck3rpg9Fx7rVAPGmM7OQtesGxxbWxWxzUed5tA/exec";
  var lang = (document.documentElement.lang || "en").slice(0, 2);
  var ERR = lang === "es" ? "Revisa tu correo. Ejemplo: nombre@correo.com" : "Check your email. Example: name@email.com";
  var $ = function (id) { return document.getElementById(id); };

  var sid = "";
  try { sid = sessionStorage.getItem("sid") || Math.random().toString(36).slice(2, 10); sessionStorage.setItem("sid", sid); } catch (e) { sid = Math.random().toString(36).slice(2, 10); }
  var sent = {};
  var params = new URLSearchParams(location.search);
  var origin = params.get("src") || params.get("utm_source") || ("pg:" + location.pathname);

  function track(event, email) {
    if (event !== "email" && sent[event]) return Promise.resolve();
    sent[event] = true;
    if (!ENDPOINT) return Promise.resolve();
    var body = JSON.stringify({ event: event, email: email || "", sid: sid, src: origin, lang: navigator.language || "", ref: document.referrer || "" });
    return fetch(ENDPOINT, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: body }).catch(function () {});
  }
  track("visita");

  var demo = $("demo");
  if (demo) demo.addEventListener("play", function () { track("video"); });

  /* Preguntas: al abrir una, se cierran las demás. */
  var faq = Array.prototype.slice.call(document.querySelectorAll(".faq details"));
  faq.forEach(function (d) {
    d.addEventListener("toggle", function () {
      if (d.open) faq.forEach(function (o) { if (o !== d) o.open = false; });
    });
  });

  var go = $("go");
  if (!go) return;
  go.addEventListener("click", function () {
    track("clic");
    $("ctabox").innerHTML =
      '<span class="state">Coming January 2027</span>' +
      '<p class="msg">Join the waitlist</p>' +
      '<form id="f" novalidate>' +
      '<label class="sr" for="mail">Email</label>' +
      '<input id="mail" type="email" inputmode="email" autocomplete="email" placeholder="you@email.com" required>' +
      '<div class="err" id="err" role="alert"></div>' +
      '<button class="btn" id="send" type="submit" style="margin-top:0">Notify me</button>' +
      '</form>';
    $("mail").focus();
    $("f").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var v = $("mail").value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { $("err").textContent = ERR; $("mail").focus(); return; }
      $("send").disabled = true; $("send").textContent = "\u2026";
      track("email", v).then(function () {
        $("ctabox").innerHTML =
          '<div class="done"><svg width="30" height="30" viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="12" fill="none" stroke="#4FD1C5" stroke-width="2"/><path d="M7.5 13.5l3.7 3.7 7.3-7.9" fill="none" stroke="#4FD1C5" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          '<p>You\u2019re on the list.</p></div>';
      });
    });
  });
})();
