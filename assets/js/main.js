/* Laplace page behaviour: reveals, nav state, hero parallax, pipeline tabs,
   count-up figures and the typed terminal. No dependencies. */
(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ------------------------------------------------------------- reveals */

  var revealed = new WeakSet();

  function onReveal(el) {
    el.classList.add("is-seen");
    fillBars(el);
    $$("[data-count]", el).forEach(countUp);
    if (el.hasAttribute("data-count")) countUp(el);
  }

  var io = "IntersectionObserver" in window
    ? new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting || revealed.has(e.target)) return;
          revealed.add(e.target);
          onReveal(e.target);
          io.unobserve(e.target);
        });
      }, { threshold: 0.16, rootMargin: "0px 0px -8% 0px" })
    : null;

  var revealTargets = $$("[data-reveal]");
  if (io) {
    revealTargets.forEach(function (el) { io.observe(el); });
  } else {
    revealTargets.forEach(onReveal);
  }

  /* The pipeline figures live inside hidden panels, so reveal them per panel. */
  function primePanel(panel) {
    if (!panel || revealed.has(panel)) return;
    revealed.add(panel);
    panel.classList.add("is-seen");
    fillBars(panel);
  }

  /* ------------------------------------------------------------ count-up */

  function countUp(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    if (isNaN(target)) return;
    if (reduced) { el.textContent = String(target); return; }
    var dur = 1050, t0 = null;
    function frame(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1);
      // easeOutExpo: fast start, settles precisely on the real figure
      var e = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      el.textContent = String(Math.round(target * e));
      if (p < 1) requestAnimationFrame(frame);
    }
    el.textContent = "0";
    requestAnimationFrame(frame);
  }

  /* -------------------------------------------------------- candidate bars */

  // Bars inside a pipeline panel wait until that panel is actually on screen,
  // otherwise they finish their transition behind display:none.
  function fillBars(root) {
    $$("[data-bars] .cand-f", root).forEach(function (bar, i) {
      var panel = bar.closest ? bar.closest(".pipe-panel") : null;
      if (panel && !panel.classList.contains("is-on")) return;
      var w = bar.getAttribute("data-w");
      setTimeout(function () { bar.style.width = w + "%"; }, reduced ? 0 : 90 + i * 85);
    });
  }

  /* ---------------------------------------------------------- typed terminal */

  function typeTerminal(term) {
    var lines = $$(".l", term);
    if (reduced) {
      term.classList.add("is-typed");
      lines.forEach(function (l) { l.style.opacity = 1; });
      return;
    }
    term.classList.add("is-typed");
    lines.forEach(function (l, i) { l.style.animationDelay = (i * 0.075) + "s"; });
  }

  // Every terminal types itself once, independently of the reveal pass.
  var terms = $$(".term");
  if (!("IntersectionObserver" in window)) {
    terms.forEach(typeTerminal);
  } else {
    var termIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        typeTerminal(e.target);
        termIO.unobserve(e.target);
      });
    }, { threshold: 0.25 });
    terms.forEach(function (t) { termIO.observe(t); });
  }

  /* ------------------------------------------------------------ header */

  var top = $("#top");
  var progress = $("#progress");
  var navLinks = $$(".nav a[href^='#']");
  var sections = navLinks
    .map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); })
    .filter(Boolean);

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || window.pageYOffset;

      top.classList.toggle("is-stuck", y > 12);

      var h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? Math.min(y / h, 1) * 100 : 0) + "%";

      // active nav section
      var active = null;
      for (var i = 0; i < sections.length; i++) {
        if (sections[i].getBoundingClientRect().top <= 140) active = sections[i].id;
      }
      navLinks.forEach(function (a) {
        a.classList.toggle("is-active", a.getAttribute("href") === "#" + active);
      });

      parallax(y);
      ticking = false;
    });
  }

  /* ------------------------------------------- hero band: the two separate

     The band spans the full width, so it reads better if the combatants pull
     apart and the plate fades than if the whole block slides sideways. */

  var band = $("#band");
  var drifters = $$(".mon[data-drift]");
  var versus = $("#versus");
  var bandDone = false;

  function parallax(y) {
    if (!band || reduced) return;
    var h = band.offsetHeight + band.offsetTop;
    if (y > h * 1.4) {
      if (!bandDone) { bandDone = true; }      // stop writing styles once it is gone
      return;
    }
    bandDone = false;
    var p = Math.min(y / (h * 0.9), 1);
    var ease = p * p;

    drifters.forEach(function (el) {
      var dir = parseFloat(el.getAttribute("data-drift")) || 1;
      el.style.transform = "translate3d(" + (dir * ease * 46).toFixed(1) + "%, 0, 0)";
      el.style.opacity = String(Math.max(0, 1 - p * 1.15));
    });

    if (versus) {
      versus.style.transform =
        "translate(-50%, calc(-50% + " + (ease * 34).toFixed(1) + "px)) scale(" +
        (1 - ease * 0.12).toFixed(3) + ")";
      versus.style.opacity = String(Math.max(0, 1 - p * 1.6));
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------------------------------------------------------- pipeline */

  var steps = $$(".pipe-step");
  var panels = $$(".pipe-panel");

  function selectStep(n) {
    steps.forEach(function (s) {
      var on = s.getAttribute("data-step") === n;
      s.classList.toggle("is-on", on);
      s.setAttribute("aria-selected", on ? "true" : "false");
    });
    panels.forEach(function (p) {
      var on = p.getAttribute("data-panel") === n;
      p.classList.toggle("is-on", on);
      if (on) primePanel(p);
    });
  }

  steps.forEach(function (s) {
    s.addEventListener("click", function () {
      autoAdvance = false;                     // hand control to the reader
      selectStep(s.getAttribute("data-step"));
    });
  });

  // Walk the pipeline once on its own so the mechanism reads as a sequence,
  // then stop and leave it as a normal tab strip.
  var autoAdvance = !reduced;
  var pipe = $(".pipe");
  if (pipe && io) {
    var pipeIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        pipeIO.unobserve(e.target);
        var n = 1;
        var tick = setInterval(function () {
          if (!autoAdvance || n >= 5) { clearInterval(tick); return; }
          n += 1;
          selectStep(String(n));
        }, 3200);
      });
    }, { threshold: 0.4 });
    pipeIO.observe(pipe);
  }
  primePanel(panels[0]);

  /* --------------------------------------------- hero HP bar, idle drift */

  // A slow, small oscillation on the foe's bar so the stage is never fully static.
  var foeBar = document.querySelector(".mon-foe .hpfill");
  if (foeBar && !reduced) {
    var vals = [76, 64, 64, 51, 51, 76];
    var vi = 0;
    setInterval(function () {
      vi = (vi + 1) % vals.length;
      var v = vals[vi];
      foeBar.style.width = v + "%";
      foeBar.className = "hpfill" + (v <= 20 ? " low" : v <= 50 ? " mid" : "");
    }, 3400);
  }
})();
