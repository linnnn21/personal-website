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
    items.forEach(function (c) {
      var li = document.createElement("li");
      li.className = "card" + (activeFilter !== "all" && c.cat !== activeFilter ? " hidden" : "");
      li.dataset.cat = c.cat;
      var tag = document.createElement("span"); tag.className = "tag"; tag.textContent = labels[c.cat] || "";
      var h = document.createElement("h3"); h.textContent = c.title;
      var p = document.createElement("p"); p.textContent = c.desc;
      li.appendChild(tag); li.appendChild(h); li.appendChild(p);
      list.appendChild(li);
    });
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
        document.querySelectorAll("#course-list .card").forEach(function (card) {
          card.classList.toggle("hidden", activeFilter !== "all" && card.dataset.cat !== activeFilter);
        });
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
    var hero = document.querySelector(".hero");
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.addEventListener("scroll", function () {
      var y = window.scrollY;
      header.classList.toggle("scrolled", y > 20);
      if (!reduce && hero && y < window.innerHeight) {
        hero.style.setProperty("--p1", (y * 0.25) + "px");
        hero.style.setProperty("--p2", (y * 0.12) + "px");
      }
    }, { passive: true });

    // highlight current section in the menu
    if ("IntersectionObserver" in window) {
      var map = {};
      links.querySelectorAll("a").forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting && map[en.target.id]) {
            Object.keys(map).forEach(function (k) { map[k].classList.remove("active"); map[k].removeAttribute("aria-current"); });
            map[en.target.id].classList.add("active");
            map[en.target.id].setAttribute("aria-current", "true");
          }
        });
      }, { rootMargin: "-45% 0px -50% 0px" });
      document.querySelectorAll("main section[id]").forEach(function (s) { spy.observe(s); });
    }
  }

  /* ---------- stars & reveal animations ---------- */
  function initEffects() {
    var stars = document.querySelector(".stars");
    if (stars) {
      var frag = document.createDocumentFragment();
      for (var i = 0; i < 90; i++) {
        var s = document.createElement("span");
        s.className = "star";
        s.style.left = (Math.random() * 100) + "%";
        s.style.top = (Math.random() * 65) + "%";
        var size = Math.random() < 0.15 ? 3 : (Math.random() < 0.5 ? 2 : 1);
        s.style.width = s.style.height = size + "px";
        s.style.setProperty("--d", (2 + Math.random() * 4) + "s");
        s.style.setProperty("--delay", (Math.random() * 4) + "s");
        frag.appendChild(s);
      }
      stars.appendChild(frag);
    }

    var items = document.querySelectorAll(".reveal");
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
      window.location.href = href;
      form.reset();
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
    initForm();
    applyLang(detectLang());
  });
})();
