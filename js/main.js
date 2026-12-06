/* Alina Ten — site behaviour: language switching, navigation, course filter,
   contact form validation, scroll animations. No external libraries. */
(function () {
  "use strict";

  var T = window.TRANSLATIONS || {};
  var SUPPORTED = ["kk", "ru", "en"];
  var DEFAULT_LANG = "ru";
  var STORAGE_KEY = "site-lang";
  var CONTACT_EMAIL = "alinaten2103@gmail.com";
  var currentLang = DEFAULT_LANG;
  var REDUCE = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- safe storage (may be blocked in private mode) ---------- */
  function storeGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function storeSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* ignore */ } }

  function t(key) {
    var dict = T[currentLang] || {};
    if (dict[key] !== undefined) return dict[key];
    var fallback = T[DEFAULT_LANG] || {};
    return fallback[key] !== undefined ? fallback[key] : key;
  }

  /* ---------- language detection: ?lang= → saved → browser → default ---------- */
  function detectLang() {
    var param = new URLSearchParams(window.location.search).get("lang");
    if (param && SUPPORTED.indexOf(param) !== -1) return param;
    var saved = storeGet(STORAGE_KEY);
    if (saved && SUPPORTED.indexOf(saved) !== -1) return saved;
    var nav = (navigator.language || "").slice(0, 2).toLowerCase();
    if (nav === "kk") return "kk";
    if (nav === "en") return "en";
    return DEFAULT_LANG;
  }

  function applyLang(lang) {
    if (SUPPORTED.indexOf(lang) === -1) lang = DEFAULT_LANG;
    currentLang = lang;
    document.documentElement.lang = lang;

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    document.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
      el.getAttribute("data-i18n-attr").split(";").forEach(function (pair) {
        var parts = pair.split(":");
        if (parts.length === 2) el.setAttribute(parts[0].trim(), t(parts[1].trim()));
      });
    });

    document.querySelectorAll(".lang-switch button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
    });

    renderCourses();
    renderMarquee();
    startTyping();
    clearFormErrors();
    storeSet(STORAGE_KEY, lang);

    // keep the language in the URL so a shared link opens in the same language
    var url = new URL(window.location.href);
    url.searchParams.set("lang", lang);
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  }

  /* ---------- courses ---------- */
  var activeFilter = "all";
  function renderCourses() {
    var list = document.getElementById("course-list");
    if (!list) return;
    var items = t("courses.items");
    if (!Array.isArray(items)) return;
    var labels = { prog: t("courses.prog"), sys: t("courses.sys"), math: t("courses.math"), lang: t("courses.lang") };
    list.innerHTML = "";
    items.forEach(function (c, i) {
      var li = document.createElement("li");
      li.className = "course" + (activeFilter !== "all" && c.cat !== activeFilter ? " hidden" : "");
      li.dataset.cat = c.cat;
      var tag = document.createElement("span"); tag.className = "tag";
      tag.textContent = (i < 9 ? "0" : "") + (i + 1) + " — " + (labels[c.cat] || "");
      var h = document.createElement("h3"); h.textContent = c.title;
      var p = document.createElement("p"); p.textContent = c.desc;
      li.appendChild(tag); li.appendChild(h); li.appendChild(p);
      list.appendChild(li);
    });
  }

  function announceCount(n) {
    var out = document.getElementById("course-count");
    if (out) out.textContent = t("courses.count").replace("{n}", n);
  }

  function initFilters() {
    document.querySelectorAll(".filters .chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        activeFilter = chip.dataset.filter;
        document.querySelectorAll(".filters .chip").forEach(function (c) {
          var on = c === chip;
          c.classList.toggle("active", on);
          c.setAttribute("aria-pressed", String(on));
        });
        var shown = 0;
        document.querySelectorAll("#course-list .course").forEach(function (card) {
          var hide = activeFilter !== "all" && card.dataset.cat !== activeFilter;
          card.classList.toggle("hidden", hide);
          if (!hide) shown++;
        });
        announceCount(shown);
      });
    });
  }

  /* ---------- navigation ---------- */
  function initNav() {
    var toggle = document.querySelector(".menu-toggle");
    var links = document.getElementById("nav-links");
    var header = document.querySelector(".site-header");

    function closeMenu() {
      links.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    links.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", closeMenu); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });

    // header style + parallax on scroll
    var bar = document.getElementById("progress");
    var cut = document.getElementById("hero-cut");
    function onScroll() {
      var y = window.scrollY;
      header.classList.toggle("scrolled", y > 20);
      var max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
      if (!REDUCE && cut && y < window.innerHeight) cut.style.setProperty("--hy", (y * 0.18) + "px");
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // highlight current section in the menu
    if ("IntersectionObserver" in window) {
      var map = {};
      links.querySelectorAll("a").forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting && map[en.target.id]) {
            Object.keys(map).forEach(function (k) { map[k].classList.remove("active"); map[k].removeAttribute("aria-current"); });
            map[en.target.id].classList.add("active");
            map[en.target.id].setAttribute("aria-current", "location");
          }
        });
      }, { rootMargin: "-45% 0px -50% 0px" });
      document.querySelectorAll("main section[id]").forEach(function (s) { spy.observe(s); });
    }
  }

  /* ---------- stars & reveal animations ---------- */
  function initEffects() {
    var items = document.querySelectorAll(".reveal, .reveal-img");
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- typing effect in hero ---------- */
  var typeTimer = null;
  function startTyping() {
    var el = document.getElementById("typed");
    if (!el) return;
    clearTimeout(typeTimer);
    var phrases = t("hero.typing");
    if (!Array.isArray(phrases) || !phrases.length) phrases = [t("hero.sub")];
    if (REDUCE) { el.textContent = phrases[0]; return; }
    var pi = 0, ci = 0, deleting = false;
    (function step() {
      var full = phrases[pi];
      ci += deleting ? -1 : 1;
      el.textContent = full.slice(0, ci);
      var delay = deleting ? 30 : 65;
      if (!deleting && ci === full.length) { deleting = true; delay = 1800; }
      else if (deleting && ci === 0) { deleting = false; pi = (pi + 1) % phrases.length; delay = 350; }
      typeTimer = setTimeout(step, delay);
    })();
  }

  /* ---------- marquee ticker ---------- */
  function renderMarquee() {
    var track = document.getElementById("marquee");
    if (!track) return;
    var words = t("marquee");
    if (!Array.isArray(words)) return;
    track.innerHTML = "";
    for (var k = 0; k < 2; k++) {           // two copies for a seamless loop
      words.forEach(function (w) {
        var s = document.createElement("span"); s.textContent = w; track.appendChild(s);
      });
    }
  }

  /* ---------- 3D tilt on photos (mouse only) ---------- */
  function initTilt() {
    if (REDUCE || !window.matchMedia("(hover: hover)").matches) return;
    document.querySelectorAll(".tilt").forEach(function (el) {
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = "perspective(600px) rotateY(" + (x * 12) + "deg) rotateX(" + (-y * 12) + "deg) scale(1.03)";
      });
      el.addEventListener("mouseleave", function () { el.style.transform = ""; });
    });
  }

  /* ---------- cursor glow + magnetic buttons (mouse only) ---------- */
  function initPointerFx() {
    if (REDUCE || !window.matchMedia("(hover: hover)").matches) return;
    var glow = document.querySelector(".cursor-glow");
    window.addEventListener("mousemove", function (e) {
      if (glow) { glow.style.setProperty("--mx", e.clientX + "px"); glow.style.setProperty("--my", e.clientY + "px"); }
    }, { passive: true });
    document.querySelectorAll(".magnetic").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        b.style.transform = "translate(" + x * 0.25 + "px," + y * 0.35 + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* ---------- count-up numbers ---------- */
  function initCounters() {
    var els = document.querySelectorAll(".count");
    if (REDUCE || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var el = en.target, to = parseInt(el.dataset.to, 10), start = null;
        (function tick(ts) {
          if (!start) start = ts;
          var p = Math.min((ts - start) / 1200, 1);
          el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(tick);
        })(performance.now());
      });
    }, { threshold: 0.6 });
    els.forEach(function (el) { el.textContent = "0"; io.observe(el); });
  }

  /* ---------- contact form ---------- */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setError(input, msgKey) {
    var err = document.getElementById(input.id + "-err");
    if (msgKey) {
      input.setAttribute("aria-invalid", "true");
      err.textContent = t(msgKey);
    } else {
      input.removeAttribute("aria-invalid");
      err.textContent = "";
    }
  }

  function clearFormErrors() {
    var form = document.getElementById("contact-form");
    if (!form) return;
    form.querySelectorAll("input, textarea").forEach(function (i) { setError(i, null); });
    var status = document.getElementById("cf-status");
    status.textContent = ""; status.className = "form-status";
  }

  function validate(form) {
    var name = form.elements.name, email = form.elements.email, msg = form.elements.message;
    var nv = name.value.trim(), ev = email.value.trim(), mv = msg.value.trim();
    var firstBad = null;

    if (nv.length < 2) { setError(name, "err.name"); firstBad = firstBad || name; } else setError(name, null);
    if (!ev) { setError(email, "err.email"); firstBad = firstBad || email; }
    else if (!EMAIL_RE.test(ev)) { setError(email, "err.emailInvalid"); firstBad = firstBad || email; }
    else setError(email, null);
    if (!mv) { setError(msg, "err.message"); firstBad = firstBad || msg; }
    else if (mv.length < 10) { setError(msg, "err.messageShort"); firstBad = firstBad || msg; }
    else setError(msg, null);

    return firstBad;
  }

  function initForm() {
    var form = document.getElementById("contact-form");
    if (!form) return;
    var status = document.getElementById("cf-status");

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var bad = validate(form);
      if (bad) {
        status.textContent = t("form.fail");
        status.className = "form-status err";
        bad.focus();
        return;
      }
      var body = form.elements.message.value.trim() +
        "\n\n— " + form.elements.name.value.trim() + " <" + form.elements.email.value.trim() + ">";
      var href = "mailto:" + CONTACT_EMAIL +
        "?subject=" + encodeURIComponent(t("mail.subject")) +
        "&body=" + encodeURIComponent(body);
      status.textContent = t("form.ok");
      status.className = "form-status";
      // form is NOT reset: if no email app opens, the visitor keeps the text
      window.location.href = href;
    });

    // re-validate a field when the user leaves it after an error
    form.querySelectorAll("input, textarea").forEach(function (i) {
      i.addEventListener("blur", function () { if (i.getAttribute("aria-invalid") === "true") validate(form); });
    });
  }

  /* ---------- init ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll(".lang-switch button").forEach(function (b) {
      b.addEventListener("click", function () { applyLang(b.dataset.lang); });
    });
    var y = document.getElementById("year");
    if (y) y.textContent = new Date().getFullYear();

    initFilters();
    initNav();
    initEffects();
    initTilt();
    initPointerFx();
    initCounters();
    initForm();
    applyLang(detectLang());
  });
})();
