/* AAYUSHI — Blush Pink Coquette invitation
   Envelope opening (GSAP), floating hearts, heart confetti, optional music-box sound. */
(() => {
  "use strict";

  document.documentElement.classList.add("js");

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const params = new URLSearchParams(location.search);
  if (params.has("still")) document.documentElement.classList.add("still"); // test hook

  /* ---------- Art ---------- */
  $("#defs").innerHTML = window.Art.DEFS;
  $("#cake").innerHTML = window.Art.cake();
  ["#frameFill", "#frameRibbon", "#frameRibbonHi"].forEach((id) => $(id).setAttribute("d", window.Art.FRAME));

  const body = document.body;
  const intro = $("#intro");
  const invite = $("#invite");
  const card = $("#card");
  const openBtn = $("#openBtn");
  const seal = $("#seal");
  const replayBtn = $("#replayBtn");
  const flap = $("#envFlap");
  const envCard = $("#envCard");
  const envelope = $("#envelope");
  const script = $("#scriptWord");
  const bows = $$(".bow", card);
  const reveals = $$("[data-reveal]", invite);
  const titleName = $(".title__name"), titleParty = $(".title__party");
  const rest = reveals.filter((el) => el !== titleName && el !== titleParty);

  const PALETTE = ["#8f1d2c", "#c6485b", "#f3aab5", "#f7d0d5", "#fbf6f0"];

  /* =======================================================
     Floating hearts & sparkles
     ======================================================= */
  const hearts = (() => {
    const canvas = $("#hearts");
    const ctx = canvas.getContext("2d");
    const heart = new Path2D(window.Art.HEART);
    const state = { boost: 0 };
    let w = 0, h = 0, items = [], raf = 0, running = false, last = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.round(Math.min(40, Math.max(16, (w * h) / 38000)));
      while (items.length < target) items.push(make(true));
      items.length = target;
    }
    function make(anywhere) {
      const isHeart = Math.random() < 0.55;
      return {
        isHeart,
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : h + 20,
        s: isHeart ? Math.random() * 0.9 + 0.6 : Math.random() * 1.4 + 0.6,
        vy: Math.random() * 0.25 + 0.12,
        sway: Math.random() * Math.PI * 2,
        rot: (Math.random() - 0.5) * 0.6,
        col: isHeart ? ["#e58f9b", "#f3aab5", "#c6485b", "#fbe3e6"][Math.floor(Math.random() * 4)] : "#ffffff",
        a: Math.random() * 0.35 + 0.35,
        tw: Math.random() * Math.PI * 2,
      };
    }
    function draw(t) {
      const dt = Math.min(48, t - (last || t)) / 16.67; last = t;
      ctx.clearRect(0, 0, w, h);
      const speed = 1 + state.boost * 5;
      for (const p of items) {
        p.y -= p.vy * speed * dt;
        p.sway += 0.012 * dt;
        p.tw += 0.04 * dt;
        if (p.y < -30) Object.assign(p, make(false));
        const x = p.x + Math.sin(p.sway) * 14;
        ctx.save();
        ctx.translate(x, p.y);
        if (p.isHeart) {
          ctx.rotate(p.rot + Math.sin(p.sway) * 0.15);
          ctx.scale(p.s, p.s);
          ctx.translate(-5.7, -5);
          ctx.globalAlpha = p.a;
          ctx.fillStyle = p.col;
          ctx.fill(heart);
        } else {
          // tiny four-point sparkle
          const a = p.a * (0.5 + 0.5 * Math.sin(p.tw));
          const L = p.s * 4;
          ctx.globalAlpha = a;
          ctx.fillStyle = "#fffaf6";
          ctx.beginPath();
          ctx.moveTo(0, -L); ctx.quadraticCurveTo(0, 0, L, 0); ctx.quadraticCurveTo(0, 0, 0, L);
          ctx.quadraticCurveTo(0, 0, -L, 0); ctx.quadraticCurveTo(0, 0, 0, -L);
          ctx.fill();
        }
        ctx.restore();
      }
      if (running) raf = requestAnimationFrame(draw);
    }
    function start() { if (running || reduceMotion) return; running = true; last = 0; raf = requestAnimationFrame(draw); }
    function stop() { running = false; cancelAnimationFrame(raf); }
    resize();
    window.addEventListener("resize", () => { resize(); if (!running) draw(performance.now()); });
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
    if (reduceMotion) draw(performance.now()); else start();
    return { state };
  })();

  /* =======================================================
     Music box: generated with Web Audio, off until turned on
     ======================================================= */
  const sound = (() => {
    const btn = $("#soundBtn");
    let ctx = null, master = null, bus = null, on = false, loop = 0, step = 0;
    const N = (n) => 440 * Math.pow(2, (n - 69) / 12);
    const CHORDS = [[53, 60, 65, 69], [50, 57, 62, 65], [46, 53, 62, 65], [48, 55, 64, 67]]; // F – Dm – Bb – C
    const MELODY = [77, 79, 81, 84, 86, 89, 91, 93];                                         // F-major pentatonic

    function init() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0;
      const comp = ctx.createDynamicsCompressor();
      bus = ctx.createGain();
      const delay = ctx.createDelay(1.5); delay.delayTime.value = 0.3;
      const fb = ctx.createGain(); fb.gain.value = 0.32;
      const tone = ctx.createBiquadFilter(); tone.type = "lowpass"; tone.frequency.value = 3000;
      bus.connect(master); bus.connect(delay);
      delay.connect(tone); tone.connect(fb); fb.connect(delay); tone.connect(master);
      master.connect(comp); comp.connect(ctx.destination);
      return true;
    }
    function tine(freq, t, vel = 0.1, len = 1.8) {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vel, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      [[1, 1], [4.01, 0.12], [2, 0.2]].forEach(([m, amp]) => {
        const o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = freq * m;
        const og = ctx.createGain(); og.gain.value = amp;
        o.connect(og); og.connect(g); o.start(t); o.stop(t + len + 0.05);
      });
      g.connect(bus);
    }
    function bar() {
      const t = ctx.currentTime + 0.05, beat = 0.5;
      const chord = CHORDS[step % CHORDS.length];
      tine(N(chord[0] + 12), t, 0.06, 2.4);
      for (let i = 0; i < 8; i++) {
        if (Math.random() < 0.3 && i % 2) continue;
        const pool = i % 2 ? MELODY : chord.map((n) => n + 24);
        tine(N(pool[Math.floor(Math.random() * pool.length)]), t + i * beat, 0.05 + Math.random() * 0.03, 1.6);
      }
      step++;
    }
    function set(next) {
      on = next;
      if (on && !ctx && !init()) on = false;
      btn.setAttribute("aria-pressed", String(on));
      btn.setAttribute("aria-label", on ? "Turn music off" : "Turn music on");
      if (!ctx) return;
      master.gain.cancelScheduledValues(ctx.currentTime);
      clearInterval(loop);
      if (on) {
        ctx.resume();
        master.gain.setTargetAtTime(0.9, ctx.currentTime, 0.4);
        bar(); loop = setInterval(bar, 4000);
      } else {
        master.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
      }
    }
    btn.addEventListener("click", () => set(!on));
    document.addEventListener("visibilitychange", () => {
      if (!ctx || !on) return;
      clearInterval(loop);
      if (document.hidden) ctx.suspend(); else { ctx.resume(); loop = setInterval(bar, 4000); }
    });
    return {
      chime() {
        if (!on) return;
        const t = ctx.currentTime + 0.02;
        [77, 81, 84, 89, 93, 96].forEach((n, i) => tine(N(n), t + i * 0.08, 0.09, 2.2));
      },
      tinkle() { if (on) tine(N(MELODY[2 + Math.floor(Math.random() * 6)]), ctx.currentTime + 0.01, 0.05, 1.2); },
    };
  })();

  /* =======================================================
     Heart confetti
     ======================================================= */
  const shoot = typeof window.confetti === "function"
    ? window.confetti.create(null, { resize: true, useWorker: false, disableForReducedMotion: true })
    : null;
  const heartShape = shoot && window.confetti.shapeFromPath ? window.confetti.shapeFromPath({ path: window.Art.HEART }) : "circle";

  function celebrate() {
    if (!shoot) return;
    const common = { colors: PALETTE, ticks: 280, gravity: 0.6, decay: 0.92, scalar: 1.1, shapes: [heartShape, "circle"] };
    shoot({ ...common, particleCount: 60, spread: 90, startVelocity: 40, origin: { x: 0.5, y: 0.55 } });
    setTimeout(() => {
      shoot({ ...common, particleCount: 35, angle: 60, spread: 55, startVelocity: 48, origin: { x: 0, y: 0.8 } });
      shoot({ ...common, particleCount: 35, angle: 120, spread: 55, startVelocity: 48, origin: { x: 1, y: 0.8 } });
    }, 180);
  }

  let lastTap = 0;
  invite.addEventListener("pointerdown", (e) => {
    if (!shoot || e.target.closest("a, button")) return;
    const now = performance.now();
    if (now - lastTap < 150) return;
    lastTap = now;
    shoot({
      particleCount: 10, spread: 360, startVelocity: 8, gravity: 0.3, decay: 0.9, ticks: 90, scalar: 0.8,
      shapes: [heartShape], colors: ["#c6485b", "#f3aab5", "#8f1d2c"],
      origin: { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight },
    });
    sound.tinkle();
  });

  /* =======================================================
     States
     ======================================================= */
  function setInviteHidden() {
    gsap.set(card, { opacity: 0, y: 40, scale: 0.94 });
    gsap.set(".card__frame", { opacity: 0 });
    gsap.set(bows, { scale: 0, opacity: 0 });
    gsap.set(reveals, { opacity: 0, y: 14 });
    gsap.set(script, { opacity: 0, clipPath: "inset(-20% 100% -30% -5%)" });
  }
  function setIntroReady() {
    gsap.set(intro, { autoAlpha: 1 });
    gsap.set(flap, { rotationX: 0, zIndex: 4 });
    gsap.set(seal, { opacity: 1, scale: 1, rotation: 0, xPercent: -50, yPercent: -50, x: 0, y: 0 });
    gsap.set(["#ribbonL", "#ribbonR"], { scaleX: 1, opacity: 1 });
    gsap.set("#envBow", { clearProps: "transform,opacity" });
    gsap.set(envCard, { yPercent: 0, scale: 1 });
    gsap.set(envelope, { y: 0 });
    gsap.set("[data-intro]", { clearProps: "opacity,transform" });
    gsap.set(".flash", { opacity: 0 });
    openBtn.disabled = false; seal.disabled = false;
  }

  function revealInvite(fast) {
    body.classList.add("is-open");
    body.classList.remove("is-intro");
    invite.setAttribute("aria-hidden", "false");
    intro.setAttribute("aria-hidden", "true");
    intro.inert = true; invite.inert = false;

    if (fast) {
      gsap.set([card, ".card__frame", ...bows, ...reveals, script], { clearProps: "all" });
      gsap.set([card, ".card__frame", ...bows, ...reveals, script], { opacity: 1 });
      return;
    }
    gsap.timeline({ defaults: { ease: "expo.out" } })
      .to(card, { opacity: 1, y: 0, scale: 1, duration: 1.2 })
      .to(".card__frame", { opacity: 1, duration: 0.8 }, 0)
      .to(bows, { scale: 1, opacity: 1, duration: 1, ease: "back.out(2.2)", stagger: 0.12 }, 0.25)
      .to(reveals[0], { opacity: 1, y: 0, duration: 0.9 }, 0.35)
      .to(titleName, { opacity: 1, y: 0, duration: 1 }, 0.5)
      .to(script, { opacity: 1, clipPath: "inset(-20% -5% -30% -5%)", duration: 1.5, ease: "power2.inOut" }, 0.75)
      .to(titleParty, { opacity: 1, y: 0, duration: 1 }, 1.3)
      .to(rest.slice(1), { opacity: 1, y: 0, duration: 0.9, stagger: 0.08 }, 1.5)
      .fromTo("#cake", { scale: 0.85, rotation: -4 }, { scale: 1, rotation: 0, duration: 1.2, ease: "back.out(1.8)", transformOrigin: "50% 100%" }, 1.7)
      .set(script, { clearProps: "clipPath" });
  }

  /* =======================================================
     Opening sequence
     ======================================================= */
  function openInvitation() {
    if (openBtn.disabled) return;
    openBtn.disabled = true; seal.disabled = true;

    if (reduceMotion) {
      gsap.to(intro, { autoAlpha: 0, duration: 0.4, onComplete: () => revealInvite(true) });
      return;
    }

    const tl = gsap.timeline({ defaults: { ease: "power3.inOut" } });
    openInvitation.tl = tl;
    tl
      .to([".intro__eyebrow", openBtn, ".intro__hint"], { opacity: 0, y: 10, duration: 0.4, ease: "power2.out" }, 0)
      // seal pops off
      .to(seal, { scale: 0.88, duration: 0.15, ease: "power2.in" }, 0.05)
      .add(() => sound.chime(), 0.2)
      .to(seal, { scale: 1.15, duration: 0.2, ease: "back.out(3)" }, 0.2)
      .to(seal, { y: -30, rotation: 20, scale: 0.6, opacity: 0, duration: 0.45, ease: "power2.in" }, 0.42)
      // ribbon unties
      .to("#envBow", { y: -60, x: -30, rotation: -40, opacity: 0, duration: 0.7, ease: "power2.in" }, 0.35)
      .to("#ribbonL", { scaleX: 0, duration: 0.55, ease: "power3.in" }, 0.5)
      .to("#ribbonR", { scaleX: 0, duration: 0.55, ease: "power3.in" }, 0.5)
      // flap opens
      .to(flap, { rotationX: 180, duration: 0.8, ease: "power2.inOut" }, 0.85)
      .set(flap, { zIndex: 1 }, 1.22)
      // card rises
      .to(envCard, { yPercent: -70, duration: 1.0, ease: "power3.out" }, 1.45)
      .to(envelope, { y: 46, duration: 1.0, ease: "power3.out" }, 1.45)
      .to(envCard, { scale: 1.08, duration: 0.45, ease: "power2.in" }, 2.2)
      .to(hearts.state, { boost: 1, duration: 0.4 }, 2.0)
      // soft bloom → reveal
      .to(".flash", { opacity: 1, duration: 0.35, ease: "power2.in" }, 2.3)
      .set(intro, { autoAlpha: 0 }, 2.65)
      .add(() => { setInviteHidden(); revealInvite(false); }, 2.65)
      .add(celebrate, 2.7)
      .to(".flash", { opacity: 0, duration: 1.1, ease: "power2.out" }, 2.65)
      .to(hearts.state, { boost: 0, duration: 2.4, ease: "power2.out" }, 3.0);
  }

  function replay() {
    body.classList.remove("is-open");
    body.classList.add("is-intro");
    invite.setAttribute("aria-hidden", "true");
    intro.setAttribute("aria-hidden", "false");
    intro.inert = false; invite.inert = true;
    window.scrollTo(0, 0);
    if (openInvitation.tl) openInvitation.tl.kill();
    gsap.killTweensOf([card, ...bows, ...reveals, script, flap, seal, envCard, envelope, hearts.state,
      ".flash", ".card__frame", "#cake", "#envBow", "#ribbonL", "#ribbonR", "[data-intro]"]);
    setInviteHidden();
    setIntroReady();
    gsap.set(hearts.state, { boost: 0 });
    $$("[data-intro]").forEach((el) => { el.style.animation = "none"; void el.offsetWidth; el.style.animation = ""; });
    openBtn.focus({ preventScroll: true });
  }

  /* =======================================================
     Boot
     ======================================================= */
  setInviteHidden();
  setIntroReady();
  invite.inert = true;
  openBtn.addEventListener("click", openInvitation);
  seal.addEventListener("click", openInvitation);
  replayBtn.addEventListener("click", replay);

  if (params.has("t")) {           // test hook: freeze the opening at a given second
    openInvitation();
    if (openInvitation.tl) openInvitation.tl.seek(parseFloat(params.get("t")) || 0, false).pause();
  } else if (params.has("open")) {
    gsap.set(intro, { autoAlpha: 0 });
    revealInvite(true);
  }
})();
