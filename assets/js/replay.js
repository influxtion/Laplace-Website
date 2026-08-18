/* The replay previews. Takes the saved Showdown battles and replays them with the
   real sprites. Only the card you're actually looking at animates, the rest sit
   still so this doesn't chew through CPU. */
(function () {
  "use strict";

  var GRID = document.getElementById("replay-grid");
  if (!GRID) return;

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var TIMING = {
    turn: 260, "in": 600, mv: 470, dmg: 380, heal: 380,
    faint: 700, tera: 560, st: 240, crit: 240, end: 2400
  };

  var TYPE_WORD = {
    brn: "was burned", psn: "was poisoned", tox: "was badly poisoned",
    par: "was paralysed", slp: "fell asleep", frz: "was frozen solid"
  };

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function hpClass(v) { return "hpfill" + (v <= 20 ? " low" : v <= 50 ? " mid" : ""); }

  /* ------------------------------------------------------------ card DOM */

  function buildCard(r) {
    var foeSide = r.me === "p1" ? "p2" : "p1";
    var lost = r.result === "Loss";

    // build each side's roster in the order they first got sent out
    var roster = { p1: [], p2: [] };
    r.events.forEach(function (e) {
      if (e.t !== "in") return;
      var list = roster[e.s];
      if (list.indexOf(e.sl) === -1) list.push(e.sl);
    });

    var card = el("article", "replay");

    var head = el("div", "replay-head");
    head.innerHTML =
      '<span class="vs">Laplace <span style="color:var(--fg-3)">vs</span> ' + esc(r.oppName) + "</span>" +
      '<span class="elo">' + r.oppRating + " Elo</span>" +
      "<span>" + r.turns + " turns</span>" +
      '<span class="res' + (lost ? " lost" : "") + '">' + (lost ? "Loss" : "Win") + "</span>";
    card.appendChild(head);

    var field = el("div", "field");
    field.innerHTML =
      '<div class="fgrid"></div>' +
      '<span class="turnchip">Turn 1</span>' +
      '<div class="slot slot-foe">' +
        '<div class="hpcard"><div class="hpcard-top"><b class="nm">&nbsp;</b><span class="lv"></span></div>' +
        '<div class="hptrack"><div class="hpfill" style="width:100%"></div></div></div>' +
        '<img class="sprite" alt="" width="82" loading="lazy">' +
        '<div class="plat"></div>' +
      "</div>" +
      '<div class="slot slot-ally">' +
        '<img class="sprite" alt="" width="124" loading="lazy">' +
        '<div class="plat"></div>' +
        '<div class="hpcard"><div class="hpcard-top"><b class="nm">&nbsp;</b><span class="lv"></span></div>' +
        '<div class="hptrack"><div class="hpfill" style="width:100%"></div></div></div>' +
      "</div>";
    card.appendChild(field);

    var log = el("div", "replay-log", '<span class="caret">&gt;</span><span class="txt"></span>');
    card.appendChild(log);

    var foot = el("div", "replay-foot");
    var rost = el("div", "roster");
    roster[r.me].forEach(function (sl) {
      var i = el("img");
      i.src = "assets/sprites/icon/" + sl + ".png";
      i.alt = "";
      i.width = 26; i.height = 26;
      i.loading = "lazy";
      rost.appendChild(i);
    });
    foot.appendChild(rost);
    foot.appendChild(el("span", "blurb muted", esc(r.blurb)));
    var link = el("a", null, "Full replay");
    link.href = "replays/" + r.file;
    link.target = "_blank";
    link.rel = "noopener";
    link.setAttribute("aria-label",
      "Open the full Showdown replay of Laplace versus " + r.oppName + " at " + r.oppRating + " Elo");
    foot.appendChild(link);
    card.appendChild(foot);

    return {
      root: card,
      foeSide: foeSide,
      slots: {
        p1: field.querySelector(r.me === "p1" ? ".slot-ally" : ".slot-foe"),
        p2: field.querySelector(r.me === "p2" ? ".slot-ally" : ".slot-foe")
      },
      chip: field.querySelector(".turnchip"),
      log: log.querySelector(".txt")
    };
  }

  /* -------------------------------------------------------------- player */

  function Player(r, ui) {
    this.r = r;
    this.ui = ui;
    this.i = 0;
    this.timer = null;
    this.running = false;
    this.names = {};
    this.names[r.me] = "Laplace";
    this.names[ui.foeSide] = r.oppName;
  }

  Player.prototype.side = function (s) {
    return s === this.r.me ? "ally" : "foe";
  };

  Player.prototype.say = function (text) {
    this.ui.log.textContent = text;
  };

  Player.prototype.setHp = function (s, v) {
    var bar = this.ui.slots[s].querySelector(".hpfill");
    bar.style.width = v + "%";
    bar.className = hpClass(v);
  };

  /* Draw the starting position without actually consuming those events. Keeps the
     field from flashing empty on load and again every time the loop restarts. */
  Player.prototype.seed = function () {
    var seen = {};
    for (var i = 0; i < this.r.events.length && !(seen.p1 && seen.p2); i++) {
      var e = this.r.events[i];
      if (e.t === "in" && !seen[e.s]) { seen[e.s] = true; this.apply(e); }
    }
    this.ui.slots.p1.classList.remove("fainted");
    this.ui.slots.p2.classList.remove("fainted");
    this.ui.chip.textContent = "Turn 1";
    this.i = 0;
  };

  Player.prototype.reset = function () {
    this.seed();
    this.say("Turn 1 of " + this.r.turns + ".");
  };

  Player.prototype.apply = function (e) {
    var slot = this.ui.slots[e.s];
    var who = this.side(e.s);

    switch (e.t) {
      case "turn":
        this.ui.chip.textContent = "Turn " + e.n;
        return TIMING.turn;

      case "in":
        slot.classList.remove("fainted");
        var img = slot.querySelector(".sprite");
        img.src = "assets/sprites/" + (who === "ally" ? "back" : "front") + "/" + e.sl + (e.ex || ".gif");
        img.alt = e.p;
        slot.querySelector(".nm").textContent = e.p;
        slot.querySelector(".lv").textContent = "L" + e.lv;
        this.setHp(e.s, e.hp);
        this.say(this.names[e.s] + " sent out " + e.p + ".");
        return TIMING["in"];

      case "mv":
        slot.classList.add("lunge-" + who);
        setTimeout(function () { slot.classList.remove("lunge-" + who); }, 340);
        this.say((e.by || this.names[e.s]) + " used " + e.m + ".");
        return TIMING.mv;

      case "dmg":
        this.setHp(e.s, e.hp);
        slot.classList.add("hit");
        setTimeout(function () { slot.classList.remove("hit"); }, 320);
        if (e.src) {
          this.say(slot.querySelector(".nm").textContent + " was hurt by " +
                   e.src.replace(/^(item|ability|move): /, "") + ".");
        }
        return TIMING.dmg;

      case "heal":
        this.setHp(e.s, e.hp);
        return TIMING.heal;

      case "faint":
        slot.classList.add("fainted");
        this.setHp(e.s, 0);
        this.say((e.p || slot.querySelector(".nm").textContent) + " fainted.");
        return TIMING.faint;

      case "tera":
        this.say(slot.querySelector(".nm").textContent + " terastallized into " + e.ty + "!");
        return TIMING.tera;

      case "st":
        this.say(slot.querySelector(".nm").textContent + " " + (TYPE_WORD[e.v] || e.v) + ".");
        return TIMING.st;

      case "crit":
        this.say("A critical hit!");
        return TIMING.crit;
    }
    return 0;
  };

  Player.prototype.step = function () {
    if (!this.running) return;

    if (this.i >= this.r.events.length) {
      this.say(this.r.result === "Loss"
        ? "Laplace loses in " + this.r.turns + " turns at its " + this.r.myRating + " Elo peak."
        : "Laplace wins in " + this.r.turns + " turns against " + this.r.oppRating + " Elo.");
      var self = this;
      this.timer = setTimeout(function () {
        self.reset();
        self.step();
      }, TIMING.end);
      return;
    }

    var wait = this.apply(this.r.events[this.i]);
    this.i += 1;
    var s = this;
    this.timer = setTimeout(function () { s.step(); }, wait || 60);
  };

  Player.prototype.play = function () {
    if (this.running) return;
    this.running = true;
    this.step();
  };

  Player.prototype.pause = function () {
    this.running = false;
    clearTimeout(this.timer);
  };

  /* ---------------------------------------------------------------- boot */

  var data = window.LAPLACE_REPLAYS;
  if (!data || !data.replays) {
    GRID.appendChild(el("p", "muted",
      "Replay previews could not load. The full replays are still in the " +
      "<code>replays/</code> folder of this site."));
    return;
  }

  var players = data.replays.map(function (r) {
    var ui = buildCard(r);
    GRID.appendChild(ui.root);
    var p = new Player(r, ui);
    p.reset();
    return p;
  });

  if (reduced) return;   // reduced motion: just leave turn 1 sitting there

  if (!("IntersectionObserver" in window)) {
    players.forEach(function (p) { p.play(); });
    return;
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      for (var i = 0; i < players.length; i++) {
        if (players[i].ui.root !== entry.target) continue;
        players[i].onScreen = entry.isIntersecting;
        if (entry.isIntersecting) { players[i].reset(); players[i].play(); }
        else players[i].pause();
        return;
      }
    });
  }, { threshold: 0.45 });

  players.forEach(function (p) { io.observe(p.ui.root); });

  document.addEventListener("visibilitychange", function () {
    players.forEach(function (p) {
      if (document.hidden) p.pause();
      else if (p.onScreen) { p.reset(); p.play(); }
    });
  });
})();
