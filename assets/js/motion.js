/* Motion layer for skrishnreddy.github.io. Progressive enhancement only:
   without this file (or with reduced motion requested) the page is complete and static. */
(function () {
  "use strict";
  var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  if (mq && mq.matches) return;

  var doc = document, root = doc.documentElement;
  var hasIO = "IntersectionObserver" in window;
  var finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  function cssVar(name, fallback) {
    var v = getComputedStyle(root).getPropertyValue(name).trim();
    return v || fallback;
  }
  function whenVisible(el, onIn, onOut, margin) {
    if (!hasIO) { onIn(); return; }
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) onIn(); else if (onOut) onOut(); });
    }, { rootMargin: margin || "0px", threshold: 0.15 }).observe(el);
  }

  /* ---------- Scroll progress ---------- */
  var bar = doc.createElement("div");
  bar.className = "progress"; bar.setAttribute("aria-hidden", "true");
  doc.body.appendChild(bar);
  var ticking = false;
  function paintProgress() {
    var max = root.scrollHeight - window.innerHeight;
    bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ")";
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(paintProgress); }
  }, { passive: true });
  paintProgress();

  /* ---------- Hero: headline words + staggered rise ---------- */
  var hero = doc.querySelector(".hero");
  var title = doc.querySelector(".hero__title");
  if (hero && title) {
    var wordIndex = 0;
    (function split(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var parts = child.textContent.split(/(\s+)/);
          var frag = doc.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(doc.createTextNode(p)); return; }
            var s = doc.createElement("span");
            s.className = "m-word";
            s.style.transitionDelay = (0.08 + wordIndex * 0.045).toFixed(3) + "s";
            s.textContent = p;
            wordIndex++;
            frag.appendChild(s);
          });
          child.parentNode.replaceChild(frag, child);
        } else if (child.nodeType === 1) {
          /* Keep a highlighted phrase whole, and glue any punctuation that follows it. */
          var wrap = doc.createElement("span");
          wrap.className = "m-word m-word--phrase";
          wrap.style.transitionDelay = (0.08 + wordIndex * 0.045).toFixed(3) + "s";
          wordIndex += 2;
          child.parentNode.insertBefore(wrap, child);
          wrap.appendChild(child);
          var next = wrap.nextSibling;
          if (next && next.nodeType === 3) {
            var m = next.textContent.match(/^[,.;:!?]+/);
            if (m) {
              wrap.appendChild(doc.createTextNode(m[0]));
              next.textContent = next.textContent.slice(m[0].length);
            }
          }
        }
      });
    })(title);

    var base = 0.15 + wordIndex * 0.045;
    [".hero .eyebrow", ".hero__lead", ".hero__cta", ".hero__contact", ".facts"].forEach(function (sel, i) {
      var el = doc.querySelector(sel);
      if (!el) return;
      el.classList.add("m-rise");
      el.style.transitionDelay = (sel === ".hero .eyebrow" ? 0 : base + i * 0.1).toFixed(2) + "s";
    });
    requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add("is-revealed"); }); });
  }

  /* ---------- Hero: network of nodes with packets ---------- */
  if (hero && window.HTMLCanvasElement) {
    var canvas = doc.createElement("canvas");
    canvas.className = "hero__net"; canvas.setAttribute("aria-hidden", "true");
    hero.insertBefore(canvas, hero.firstChild);
    var ctx = canvas.getContext("2d");
    var W = 0, H = 0, dpr = 1, nodes = [], edges = [], packets = [], running = false, raf = 0, last = 0;
    var colors = {};

    function readColors() {
      colors.accent = cssVar("--accent", "#5eead4");
      colors.amber = cssVar("--amber", "#f5b85a");
      colors.line = cssVar("--line-strong", "#323a46");
      colors.dot = cssVar("--faint", "#6b7480");
    }
    function build() {
      var r = hero.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.min(70, Math.max(22, (W * H) / 16000)));
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * W, y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.12, vy: (Math.random() - 0.5) * 0.12,
          r: Math.random() < 0.12 ? 2.4 : 1.4
        });
      }
      packets = [];
    }
    function link(maxD) {
      edges = [];
      for (var i = 0; i < nodes.length; i++) {
        for (var j = i + 1; j < nodes.length; j++) {
          var dx = nodes[i].x - nodes[j].x, dy = nodes[i].y - nodes[j].y;
          var d = Math.sqrt(dx * dx + dy * dy);
          if (d < maxD) edges.push([i, j, d]);
        }
      }
    }
    function spawn() {
      if (!edges.length || packets.length > 9) return;
      var e = edges[(Math.random() * edges.length) | 0];
      var flip = Math.random() < 0.5;
      packets.push({ a: flip ? e[1] : e[0], b: flip ? e[0] : e[1], t: 0,
        speed: 0.004 + Math.random() * 0.006, warn: Math.random() < 0.15 });
    }
    function frame(ts) {
      if (!running) return;
      var dt = Math.min(48, ts - (last || ts)); last = ts;
      var maxD = Math.min(170, Math.max(110, W / 9));
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        n.x += n.vx * dt; n.y += n.vy * dt;
        if (n.x < -20) n.x = W + 20; if (n.x > W + 20) n.x = -20;
        if (n.y < -20) n.y = H + 20; if (n.y > H + 20) n.y = -20;
      }
      link(maxD);
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1;
      for (var k = 0; k < edges.length; k++) {
        var e = edges[k], p = nodes[e[0]], q = nodes[e[1]];
        ctx.globalAlpha = 0.55 * (1 - e[2] / maxD);
        ctx.strokeStyle = colors.line;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
      }
      ctx.globalAlpha = 0.9;
      for (var m = 0; m < nodes.length; m++) {
        var nd = nodes[m];
        ctx.fillStyle = nd.r > 2 ? colors.accent : colors.dot;
        ctx.beginPath(); ctx.arc(nd.x, nd.y, nd.r, 0, Math.PI * 2); ctx.fill();
      }
      if (Math.random() < 0.06) spawn();
      for (var s = packets.length - 1; s >= 0; s--) {
        var pk = packets[s], A = nodes[pk.a], B = nodes[pk.b];
        pk.t += pk.speed * (dt / 16);
        if (pk.t >= 1) { packets.splice(s, 1); continue; }
        var x = A.x + (B.x - A.x) * pk.t, y = A.y + (B.y - A.y) * pk.t;
        var c = pk.warn ? colors.amber : colors.accent;
        ctx.globalAlpha = 0.25; ctx.fillStyle = c;
        ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    }
    function start() { if (running || doc.hidden) return; running = true; last = 0; raf = requestAnimationFrame(frame); }
    function stop() { running = false; cancelAnimationFrame(raf); }

    readColors(); build();
    requestAnimationFrame(function () { canvas.classList.add("is-on"); });
    whenVisible(hero, start, stop);
    doc.addEventListener("visibilitychange", function () { if (doc.hidden) stop(); else start(); });
    var rt = 0;
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(build, 200); });
    new MutationObserver(readColors).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  }

  /* ---------- Pipeline: run stages one by one ---------- */
  var steps = doc.querySelector(".flow__steps");
  var status = doc.querySelector(".flow__status");
  if (steps) {
    var items = Array.prototype.slice.call(steps.children);
    var label = null;
    if (status) {
      Array.prototype.slice.call(status.childNodes).forEach(function (n) {
        if (n.nodeType === 3 && n.textContent.trim()) {
          label = doc.createElement("span"); label.className = "m-status"; label.textContent = n.textContent.trim();
          status.replaceChild(label, n);
        }
      });
    }
    steps.classList.add("m-run");
    var pipeTimer = 0, pipeOn = false;
    function setStatus(text, runningNow) {
      if (!status) return;
      status.classList.toggle("is-running", runningNow);
      if (label) label.textContent = text;
    }
    function runFrom(i) {
      if (!pipeOn) return;
      if (i === 0) items.forEach(function (li) { li.classList.remove("is-done", "is-running"); });
      if (i >= items.length) {
        setStatus("all stages passing", false);
        pipeTimer = setTimeout(function () { runFrom(0); }, 4200);
        return;
      }
      var li = items[i], h = li.querySelector("h3");
      li.classList.add("is-running");
      setStatus("running · stage " + ("0" + (i + 1)).slice(-2) + " " + (h ? h.textContent.toLowerCase() : ""), true);
      pipeTimer = setTimeout(function () {
        li.classList.remove("is-running"); li.classList.add("is-done");
        runFrom(i + 1);
      }, 850);
    }
    whenVisible(steps, function () { if (!pipeOn) { pipeOn = true; runFrom(0); } },
      function () { pipeOn = false; clearTimeout(pipeTimer); items.forEach(function (li) { li.classList.remove("is-running"); li.classList.add("is-done"); }); setStatus("all stages passing", false); });
  }

  /* ---------- Architecture strips: trace a request through each tier ---------- */
  Array.prototype.forEach.call(doc.querySelectorAll(".arch"), function (arch) {
    var chips = Array.prototype.slice.call(arch.children);
    if (chips.length < 2) return;
    arch.classList.add("m-trace");
    var idx = -1, timer = 0, on = false;
    function tick() {
      if (!on) return;
      chips.forEach(function (c) { c.classList.remove("is-lit"); });
      idx++;
      if (idx >= chips.length) { idx = -1; timer = setTimeout(tick, 1100); return; }
      chips[idx].classList.add("is-lit");
      timer = setTimeout(tick, 620);
    }
    whenVisible(arch, function () { if (!on) { on = true; idx = -1; tick(); } },
      function () { on = false; clearTimeout(timer); chips.forEach(function (c) { c.classList.remove("is-lit"); }); });
  });

  /* ---------- Section kickers: decode on first view ---------- */
  var GLYPHS = "01<>/{}[]#$%&*+=?";
  Array.prototype.forEach.call(doc.querySelectorAll(".section .kicker, .flow .kicker"), function (k) {
    var finalText = k.textContent;
    if (!finalText.trim()) return;
    k.classList.add("m-decode");
    k.setAttribute("aria-label", finalText);
    var done = false;
    whenVisible(k, function () {
      if (done) return; done = true;
      var startT = 0, dur = 700;
      function step(ts) {
        if (!startT) startT = ts;
        var p = Math.min(1, (ts - startT) / dur);
        var reveal = Math.floor(p * finalText.length);
        var out = "";
        for (var i = 0; i < finalText.length; i++) {
          var ch = finalText[i];
          out += (i < reveal || ch === " ") ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        }
        k.textContent = out;
        if (p < 1) requestAnimationFrame(step); else k.textContent = finalText;
      }
      requestAnimationFrame(step);
    }, null, "0px 0px -10% 0px");
  });

  /* ---------- Project cards: gentle 3D tilt ---------- */
  if (finePointer) {
    Array.prototype.forEach.call(doc.querySelectorAll(".case"), function (c) {
      c.classList.add("m-tilt");
      c.addEventListener("pointermove", function (e) {
        var r = c.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(1100px) rotateX(" + (-py * 3).toFixed(2) + "deg) rotateY(" + (px * 3.5).toFixed(2) + "deg) translateY(-2px)";
      });
      c.addEventListener("pointerleave", function () { c.style.transform = ""; });
    });
  }
})();
