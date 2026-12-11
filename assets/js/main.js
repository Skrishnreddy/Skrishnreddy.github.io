(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("js");

  /* Theme toggle */
  var toggle = document.getElementById("theme-toggle");
  function setTheme(t) {
    root.setAttribute("data-theme", t);
    try { localStorage.setItem("theme", t); } catch (e) {}
    if (toggle) toggle.setAttribute("aria-label", t === "dark" ? "Switch to light theme" : "Switch to dark theme");
  }
  if (toggle) {
    setTheme(root.getAttribute("data-theme") || "dark");
    toggle.addEventListener("click", function () {
      setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
    });
  }

  /* Year */
  var y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());

  /* Nav border on scroll */
  var nav = document.querySelector(".nav");
  function onScroll() { if (nav) nav.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var hasIO = "IntersectionObserver" in window;

  /* Active nav link */
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav__links a"));
  if (hasIO && links.length) {
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && byId[e.target.id]) {
          links.forEach(function (a) { a.removeAttribute("aria-current"); });
          byId[e.target.id].setAttribute("aria-current", "true");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(byId).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) navIO.observe(el);
    });
  }

  /* Subtle reveal; skipped when reduced motion is requested */
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (hasIO && !reduce) {
    var targets = document.querySelectorAll(".section__head, .case, .more, .story, .role, .skill, .rec__col, .contact__inner, .flow__steps li");
    var revIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); revIO.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    Array.prototype.forEach.call(targets, function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight) return; // already on screen: never hide it
      el.classList.add("reveal");
      revIO.observe(el);
    });
  }

  /* Live GitHub repositories (progressive enhancement; section stays hidden on failure) */
  var USER = "Skrishnreddy";
  var SKIP = { "skrishnreddy": 1, "skrishnreddy.github.io": 1, "aegisops-demo-vulnerable-app": 1, "saikrishnag.github.io": 1, "mynewapp": 1, "aws-devops-assignment": 1 };
  var box = document.getElementById("github-live");
  var list = document.getElementById("github-list");
  if (!box || !list || !window.fetch) return;

  function rel(iso) {
    var d = (Date.now() - new Date(iso).getTime()) / 86400000;
    if (d < 1) return "today";
    if (d < 2) return "yesterday";
    if (d < 30) return Math.floor(d) + " days ago";
    if (d < 365) { var m = Math.floor(d / 30); return m + (m === 1 ? " month ago" : " months ago"); }
    var yr = Math.floor(d / 365); return yr + (yr === 1 ? " year ago" : " years ago");
  }

  function render(repos) {
    var picked = repos.filter(function (r) {
      return !r.fork && !r.archived && !SKIP[r.name.toLowerCase()] && r.description;
    }).sort(function (a, b) {
      return new Date(b.pushed_at) - new Date(a.pushed_at);
    }).slice(0, 3);
    if (!picked.length) return;
    list.textContent = "";
    picked.forEach(function (r) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = r.html_url;
      var n = document.createElement("span"); n.className = "live__name"; n.textContent = r.name;
      var d = document.createElement("span"); d.className = "live__desc"; d.textContent = r.description;
      var m = document.createElement("span"); m.className = "live__meta";
      m.textContent = (r.language ? r.language + " · " : "") + "pushed " + rel(r.pushed_at);
      a.appendChild(n); a.appendChild(d); a.appendChild(m);
      li.appendChild(a); list.appendChild(li);
    });
    box.hidden = false;
  }

  var KEY = "gh-repos-v2";
  try {
    var cached = JSON.parse(sessionStorage.getItem(KEY) || "null");
    if (cached && Date.now() - cached.t < 30 * 60 * 1000) { render(cached.d); return; }
  } catch (e) {}

  fetch("https://api.github.com/users/" + USER + "/repos?per_page=100&sort=pushed", {
    headers: { "Accept": "application/vnd.github+json" }
  }).then(function (res) {
    if (!res.ok) throw new Error("GitHub " + res.status);
    return res.json();
  }).then(function (data) {
    if (!Array.isArray(data)) return;
    var slim = data.map(function (r) {
      return { name: r.name, html_url: r.html_url, description: r.description, language: r.language,
               pushed_at: r.pushed_at, fork: r.fork, archived: r.archived };
    });
    try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), d: slim })); } catch (e) {}
    render(slim);
  }).catch(function () { /* leave the section hidden */ });
})();

/* Copy-to-clipboard for the email address */
(function () {
  var btns = document.querySelectorAll("[data-copy]");
  Array.prototype.forEach.call(btns, function (b) {
    b.addEventListener("click", function () {
      var v = b.getAttribute("data-copy");
      var done = function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy"; }, 1800); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(done, function () {});
    });
  });
})();

/* Cursor spotlight on project cards (pointer devices only) */
(function () {
  if (!window.matchMedia || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  Array.prototype.forEach.call(document.querySelectorAll(".case"), function (c) {
    c.addEventListener("pointermove", function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty("--mx", (e.clientX - r.left) + "px");
      c.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });
})();
