/* GSST "Help us improve" feedback box. Mount: <div class="fb" data-tool="sim"></div>, then GSSTFeedback.mount(el) or auto on load. */
(function () {
  var ENDPOINT = "https://script.google.com/macros/s/AKfycbw_pX-eAvm-QaGTLADu6RY6bb-65RiuWouXvSr3eJKB6TKcOi8VecgTOIo18xHAQvfL/exec";
  var PROMPTS = {
    health: "Did this help you see how your organisation thinks, learns and responds to challenges?",
    pattern: "Did this help you see where a recurring problem could be heading?",
    sim: "Did this change how you think about managing deadlines?",
    wog: "Did this help you see the value of whole-of-government thinking?",
    team: "Did this help your team see where its views differ and what to work on next?",
    general: "What would make GSST's resources more useful to you?"
  };
  var SCALE = ["Not useful", "Slightly useful", "Moderately useful", "Very useful", "Extremely useful"];
  var WHO = ["Organisation", "School or educational institution", "Government or public sector", "Individual", "Other"];
  var n = 0;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function mount(el) {
    if (!el || el.dataset.ready) return;
    el.dataset.ready = "1";
    var tool = PROMPTS[el.dataset.tool] ? el.dataset.tool : "general";
    var id = "fb" + (++n);
    var general = tool === "general";
    el.innerHTML =
      '<form class="fb-box" novalidate>' +
      '<h3>Help us improve</h3>' +
      '<p class="fb-intro">' + (general ? "Your feedback helps us develop more useful tools and resources for organisations, educational institutions and individuals." : esc(PROMPTS[tool]) + " Your feedback helps us develop more useful tools and resources. It takes about a minute, and every question is optional.") + '</p>' +
      '<fieldset><legend>1. How useful ' + (general ? "have you found our resources" : "was this resource") + '?</legend><div class="fb-scale">' +
      SCALE.map(function (s, i) { return '<label><input type="radio" name="' + id + 'u" value="' + (i + 1) + '"><span><b>' + (i + 1) + '</b>' + s + '</span></label>'; }).join("") +
      '</div></fieldset>' +
      '<fieldset><legend>2. Which best describes you?</legend><div class="fb-who">' +
      WHO.map(function (s) { return '<label><input type="radio" name="' + id + 'w" value="' + esc(s) + '"><span>' + s + '</span></label>'; }).join("") +
      '</div></fieldset>' +
      '<label class="fb-q" for="' + id + 't">3. ' + (general ? "What would make our resources more useful, or what challenge would you like us to help you explore?" : "What challenge or real-life situation would you like us to help you explore through a tool or resource?") + '</label>' +
      '<textarea id="' + id + 't" maxlength="600" rows="3" placeholder="For example, a problem that keeps coming back at work or in school"></textarea>' +
      '<div class="fb-contact"><label><input type="checkbox" class="fb-c"> I would like GSST to contact me about my feedback.</label>' +
      '<div class="fb-email" hidden><label for="' + id + 'e">Email address</label><input id="' + id + 'e" type="email" maxlength="120" autocomplete="email">' +
      '<p class="fb-small">We will use it only to reply about your feedback, not for newsletters or promotions.</p></div></div>' +
      '<p class="fb-small">No name is required. <a href="privacy.html#feedback">How we handle feedback</a></p>' +
      '<button type="submit" class="btn">Send feedback</button> <span class="fb-msg" role="status"></span>' +
      '<p class="fb-tag"><strong>You share. We learn. We improve.</strong> <a href="feedback.html#improved">See how your feedback shapes our tools</a></p>' +
      '</form>';
    var f = el.querySelector("form"), c = el.querySelector(".fb-c"), box = el.querySelector(".fb-email"), msg = el.querySelector(".fb-msg");
    c.addEventListener("change", function () { box.hidden = !c.checked; });
    f.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var u = f.querySelector('input[name="' + id + 'u"]:checked'), w = f.querySelector('input[name="' + id + 'w"]:checked');
      var t = f.querySelector("textarea").value.trim(), e = f.querySelector('input[type="email"]').value.trim();
      if (!u && !w && !t) { msg.textContent = "Please answer at least one question."; return; }
      if (c.checked && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) { msg.textContent = "Please enter a valid email address, or untick the contact box."; return; }
      var payload = { type: "feedback", tool: tool, page: location.pathname.split("/").pop() || "index.html",
        useful: u ? Number(u.value) : "", who: w ? w.value : "", text: t, contact: c.checked, email: c.checked ? e : "" };
      try { fetch(ENDPOINT, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(payload) }).catch(function () {}); } catch (x) {}
      el.innerHTML = '<div class="fb-box fb-done"><h3>Thank you</h3><p>Your feedback has been sent. We read every response and use it to decide which tools and resources to develop next.' + (c.checked ? " We will be in touch by email." : "") + '</p></div>';
    });
  }
  window.GSSTFeedback = { mount: mount };
  function init() { Array.prototype.forEach.call(document.querySelectorAll(".fb[data-tool]"), mount); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
