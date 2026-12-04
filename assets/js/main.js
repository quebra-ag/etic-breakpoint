/* Briefing Breakpoint · Etic Training — Agência Quebra */
(function () {
  "use strict";

  var doc = document.documentElement;
  doc.classList.add("js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Menu mobile (sanduíche) ---------- */
  var navEl = $("#nav"), burger = $(".burger");
  if (navEl && burger) {
    function closeNav() {
      navEl.classList.remove("is-open");
      burger.setAttribute("aria-expanded", "false");
      burger.setAttribute("aria-label", "Abrir menu");
    }
    burger.addEventListener("click", function () {
      var open = navEl.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    });
    navEl.addEventListener("click", function (e) { if (e.target.closest("a")) closeNav(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeNav(); });
  }

  /* ---------- Barra de progresso, navegação ativa (padrão Vexty) ---------- */
  var bar = $("#progress");
  var navs = $$("[data-nav]"), terrs = $$("[data-terr]");
  var subs = $$("[data-sub]"), blocks = $$("[data-block]");
  function onScroll() {
    var h = doc, max = h.scrollHeight - h.clientHeight;
    if (bar) bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, h.scrollTop / max) : 0) + ")";
    var y = window.innerHeight * 0.35, cur = "", sub = "";
    terrs.forEach(function (t) { var r = t.getBoundingClientRect(); if (r.top <= y && r.bottom > y) cur = t.dataset.terr; });
    navs.forEach(function (a) { a.classList.toggle("is-active", a.dataset.nav === cur); });
    blocks.forEach(function (b) { var r = b.getBoundingClientRect(); if (r.top <= y + 40 && r.bottom > y) sub = b.id; });
    subs.forEach(function (a) { a.classList.toggle("is-active", a.dataset.sub === sub); });
  }
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(function () { onScroll(); ticking = false; }); }
  }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- Revelação ao rolar ---------- */
  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }
  /* escalonamento dentro de grupos */
  $$("[data-stagger]").forEach(function (group) {
    $$(".reveal", group).forEach(function (el, i) { el.style.setProperty("--delay", (i % 6) * 0.07 + "s"); });
  });

  /* ---------- Realce cruzado (ecossistema e território aninhado) ---------- */
  function linkHighlight(rootSel, itemSel, attr) {
    var root = $(rootSel);
    if (!root) return;
    $$(itemSel, root).forEach(function (item) {
      var key = item.getAttribute(attr);
      function on() {
        root.setAttribute("data-active", key);
        $$(itemSel, root).forEach(function (o) { o.classList.toggle("is-on", o === item); });
      }
      function off() {
        root.removeAttribute("data-active");
        item.classList.remove("is-on");
      }
      item.addEventListener("mouseenter", on);
      item.addEventListener("focus", on);
      item.addEventListener("mouseleave", off);
      item.addEventListener("blur", off);
      item.addEventListener("click", on);
    });
  }
  linkHighlight(".terr-nest", "[data-dim]", "data-dim");

  /* abre o <details> quando a âncora aponta para ele (ex.: Pontos a observar) */
  function openFromHash() {
    var t = location.hash && $(location.hash);
    if (t && t.tagName === "DETAILS") t.open = true;
  }
  window.addEventListener("hashchange", openFromHash);
  openFromHash();

  /* ---------- Escopo: cadeado da Temporada ---------- */
  (function () {
    var btn = $(".scope-lock");
    var body = $("#scopeTemporada");
    if (!btn || !body) return;
    btn.addEventListener("click", function () {
      var opening = body.hidden;
      body.hidden = !opening;
      btn.setAttribute("aria-expanded", String(opening));
      btn.classList.toggle("is-open", opening);
    });
  })();

  /* ---------- Benchmark: switcher de concorrentes ---------- */
  (function () {
    var wrap = $("#bm");
    if (!wrap) return;
    var copies = $$(".bm-copy", wrap);
    var items = $$(".bm-item", wrap);
    var n = copies.length;
    var current = 0;

    function setStep(i) {
      i = ((i % n) + n) % n;
      if (i === current) return;
      current = i;
      copies.forEach(function (c, idx) { c.classList.toggle("is-active", idx === i); });
      items.forEach(function (t, idx) {
        var on = idx === i;
        t.classList.toggle("is-active", on);
        t.setAttribute("aria-selected", String(on));
      });
    }
    items.forEach(function (t) {
      t.addEventListener("click", function () { setStep(parseInt(t.dataset.i, 10)); });
    });
  })();

  /* ---------- Linha do tempo: narrativa por scroll (sticky, cardbox único) ---------- */
  (function () {
    var wrap = $("#tl2");
    if (!wrap || reduce) return;
    var steps = $$(".tl2-step", wrap);
    var photos = $$(".tl2-photo", wrap);
    var ghost = $(".tl2-ghost", wrap);
    var counter = $(".tl2-counter b", wrap);
    var fill = $(".tl2-progress span", wrap);
    var n = steps.length;
    if (!n) return;
    var vhStep = 0.7; /* vh percorridos por etapa */

    function setHeight() {
      var vh = window.innerHeight;
      wrap.style.height = (vh + (n - 1) * vh * vhStep) + "px";
    }
    setHeight();
    window.addEventListener("resize", setHeight);

    var current = -1;
    function setStep(i) {
      i = Math.max(0, Math.min(n - 1, i));
      if (i === current) return;
      current = i;
      steps.forEach(function (s, idx) { s.classList.toggle("is-active", idx === i); });
      photos.forEach(function (m, idx) { m.classList.toggle("is-active", idx === i); });
      if (ghost) ghost.textContent = steps[i].querySelector(".tl2-year").textContent;
      if (counter) counter.textContent = String(i + 1).padStart(2, "0");
    }
    setStep(0);

    function onScroll() {
      var r = wrap.getBoundingClientRect();
      var total = r.height - window.innerHeight;
      var progress = total > 0 ? Math.min(Math.max(-r.top, 0), total) / total : 0;
      if (fill) fill.style.setProperty("--p", progress);
      setStep(Math.round(progress * (n - 1)));
    }
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(function () { onScroll(); ticking = false; }); }
    }, { passive: true });
    onScroll();
  })();

  /* ---------- Hero: entrada com GSAP, fundo é a foto (.hero-bg) ---------- */
  (function () {
    var hero = $(".hero");
    if (!hero) return;
    var hasGsap = typeof window.gsap !== "undefined";
    if (reduce || !hasGsap) return;
    var gsap = window.gsap;
    var targets = [".hero .kicker", ".hero h1", ".hero-read", ".door"];
    /* rede de segurança: se a aba estiver em segundo plano (ou o ticker não rodar),
       garante que o conteúdo do hero continue visível, nunca travado em opacity:0 */
    var safety = setTimeout(function () {
      gsap.set(targets.join(","), { clearProps: "opacity,transform" });
    }, 2500);
    gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: function () { clearTimeout(safety); } })
      .from(".hero-bg", { scale: 1.1, duration: 1.8, ease: "power2.out" }, 0)
      .from(".hero .kicker", { y: 16, opacity: 0, duration: 0.7 }, 0.2)
      .from(".hero h1", { y: 24, opacity: 0, duration: 1.1, ease: "expo.out" }, "-=0.4")
      .from(".hero-read", { y: 28, opacity: 0, duration: 0.9 }, "-=0.7")
      .from(".door", { y: 32, opacity: 0, duration: 0.8, stagger: 0.12, clearProps: "transform,opacity" }, "-=0.6");
  })();
})();
