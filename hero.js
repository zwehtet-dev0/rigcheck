// VerdictPC home hero: scan the app, pop the results, stamp the grade. Embers, spotlight and mouse tilt.
(() => {
  const hx = document.querySelector(".hx");
  if (!hx) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stage = hx.querySelector(".hx-stage"), seal = hx.querySelector(".hx-seal"),
        chips = [...hx.querySelectorAll(".hx-chip")];
  const scanTo = p => stage.style.setProperty("--scan", (p * 100).toFixed(2) + "%");
  let timers = [], raf = 0;

  const finish = () => { scanTo(1); chips.forEach(c => c.classList.add("on")); seal.classList.add("on"); };
  const play = () => {
    timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf);
    hx.classList.remove("stamped"); seal.classList.remove("on"); chips.forEach(c => c.classList.remove("on"));
    scanTo(0); hx.classList.add("ready", "scanning");
    const t0 = performance.now(), dur = 2400, marks = [0.2, 0.5, 0.8];
    const step = now => {
      const p = Math.min(1, Math.max(0, (now - t0) / dur));
      scanTo(p);
      chips.forEach((c, i) => {
        if (p < marks[i] || c.classList.contains("on")) return;
        c.classList.add("on");
        const el = c.querySelector("[data-up]"), to = +el.dataset.up, s = performance.now();
        const up = n => { const k = Math.min(1, (n - s) / 700); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(up); };
        requestAnimationFrame(up);
      });
      if (p < 1) { raf = requestAnimationFrame(step); return; }
      hx.classList.remove("scanning");
      timers.push(setTimeout(() => { seal.classList.add("on"); void hx.offsetWidth; hx.classList.add("stamped"); }, 250));
    };
    raf = requestAnimationFrame(step);
  };

  if (reduce) { finish(); return; }
  hx.classList.add("ready"); scanTo(0);
  const img = hx.querySelector(".hx-screen img");
  // start when the screenshot is actually on screen (on phones it is below the fold)
  const start = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; start.disconnect();
    img.decode().catch(() => {}).then(() => timers.push(setTimeout(play, 700)));
    // never leave the screenshot dark if animation frames do not run
    setTimeout(() => { if (!hx.classList.contains("stamped")) finish(); }, 9000);
  }), { threshold: 0.45 });
  start.observe(stage);
  seal.addEventListener("click", play);

  // spotlight and 3D tilt follow the mouse
  if (matchMedia("(hover: hover) and (min-width: 601px)").matches) {
    hx.addEventListener("pointermove", e => {
      const r = hx.getBoundingClientRect();
      hx.style.setProperty("--sx", (e.clientX - r.left) + "px"); hx.style.setProperty("--sy", (e.clientY - r.top) + "px");
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      stage.style.setProperty("--ty", (-5 + x * 12).toFixed(2) + "deg"); stage.style.setProperty("--tx", (2 - y * 9).toFixed(2) + "deg");
    });
    hx.addEventListener("pointerleave", () => { stage.style.removeProperty("--tx"); stage.style.removeProperty("--ty"); });
  }

  // rising embers, only while the hero is on screen
  const cv = hx.querySelector("canvas"), g = cv.getContext("2d");
  let W = 0, H = 0, dots = [], on = false, loop = 0;
  const size = () => {
    const d = Math.min(2, devicePixelRatio || 1); W = hx.clientWidth; H = hx.clientHeight;
    cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    dots = Array.from({ length: Math.round(Math.min(90, W / 16)) }, () => ({ x: Math.random() * W, y: Math.random() * H,
      r: Math.random() * 1.8 + 0.4, v: Math.random() * 0.45 + 0.12, a: Math.random() * 6.28 }));
  };
  const draw = () => {
    g.clearRect(0, 0, W, H);
    dots.forEach(p => {
      p.y -= p.v; p.a += 0.012; p.x += Math.sin(p.a) * 0.25;
      if (p.y < -4) { p.y = H + 4; p.x = Math.random() * W; }
      g.fillStyle = `rgba(255,${150 + (p.r * 40 | 0)},80,${0.18 + 0.4 * Math.abs(Math.sin(p.a * 2))})`;
      g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.283); g.fill();
    });
    if (on) loop = requestAnimationFrame(draw);
  };
  size(); addEventListener("resize", size);
  new IntersectionObserver(es => es.forEach(e => { on = e.isIntersecting; cancelAnimationFrame(loop); if (on) loop = requestAnimationFrame(draw); })).observe(hx);
})();

