// RigCheck - scroll animations (no libraries). Respects "reduce motion".
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

  // split hero title into words for the staggered entrance
  $$(".hero2 h1 [data-split]").forEach(el => {
    let i = +(el.dataset.start || 0);
    el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="w" style="--i:${i++}">${w}</span>`).join(" ");
  });

  // reveal on scroll (+ stagger inside groups)
  $$("[data-stagger]").forEach(g => [...g.children].forEach((c, i) => { c.classList.add("rv"); c.style.setProperty("--d", (i * 0.08) + "s"); }));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
    { threshold: 0.16, rootMargin: "0px 0px -6% 0px" });
  $$(".rv, .fan").forEach(el => reduce ? el.classList.add("in") : io.observe(el));
  // safety net: never leave on-screen content hidden
  setTimeout(() => $$(".rv:not(.in)").forEach(el => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add("in"); }), 1500);

  // count-up numbers
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, to = +el.dataset.count, suf = el.dataset.suffix || "", t0 = performance.now(), dur = 1400;
    const step = now => { const p = Math.min(1, (now - t0) / dur), v = Math.round(to * (1 - Math.pow(1 - p, 3))); el.textContent = v + suf; if (p < 1) requestAnimationFrame(step); };
    reduce ? (el.textContent = to + suf) : requestAnimationFrame(step);
  }), { threshold: 0.6 });
  $$("[data-count]").forEach(el => cio.observe(el));

  // sticky story: the step in the middle of the screen picks the screenshot
  const steps = $$(".step2"), shots = $$(".screen img"), dots = $$(".dots i");
  let cur = -1;
  const pickStep = () => {                       // the step closest to the middle of the screen wins
    if (!steps.length) return;
    const mid = innerHeight / 2;
    let best = 0, bd = Infinity;
    steps.forEach((s, k) => { const r = s.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - mid); if (d < bd) { bd = d; best = k; } });
    if (best === cur) return;
    cur = best;
    steps.forEach((s, k) => s.classList.toggle("on", k === best));
    shots.forEach((s, k) => s.classList.toggle("on", k === best));
    dots.forEach((s, k) => s.classList.toggle("on", k === best));
  };

  // ---- scroll-scrubbed effects (3.6 site) ----
  // progress of an element through the viewport: 0 when its top reaches `start` of the screen, 1 when it reaches `end`
  const prog = (el, start = 0.9, end = 0.3) => { const r = el.getBoundingClientRect(), a = innerHeight * start, b = innerHeight * end;
    return Math.min(1, Math.max(0, (a - r.top) / (a - b))); };
  // statement: words light up one by one
  const words = [];
  $$("[data-scrub-words]").forEach(el => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="sw">${w}</span>`).join(" ");
    words.push([el, [...el.querySelectorAll(".sw")]]);
  });
  // horizontal gallery pinned while you scroll down
  const hs = $$(".hs").map(sec => ({sec, track: sec.querySelector(".hs-track"), bar: sec.querySelector(".hs-bar i")}));
  // checklist ticks one by one
  const ticks = $$("[data-ticks]").map(ul => [ul, [...ul.children]]);
  // before & after numbers move with the scroll
  const fmt = (v, f) => f === "gb" ? v.toFixed(1) + " GB" : f === "s" ? Math.round(v) + " s" : f === "pct" ? Math.round(v) + "%" : String(Math.round(v));
  const ba = $$("[data-ba]").map(box => [box, [...box.querySelectorAll(".ba-row")]]);
  const para = $$("[data-parallax]");
  const narrow = matchMedia("(max-width: 860px)");
  const scrub = () => {
    words.forEach(([el, ws]) => { const p = reduce ? 1 : prog(el, 0.85, 0.35), n = p * ws.length;
      ws.forEach((w, i) => w.style.opacity = (0.16 + 0.84 * Math.min(1, Math.max(0, n - i))).toFixed(2)); });
    hs.forEach(({sec, track, bar}) => {
      if (!track) return;
      if (narrow.matches || reduce) { track.style.transform = ""; return; }
      const r = sec.getBoundingClientRect(), total = sec.offsetHeight - innerHeight, p = Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
      const dist = Math.max(0, track.scrollWidth - innerWidth);
      track.style.transform = `translate3d(${(-dist * p).toFixed(1)}px,0,0)`;
      if (bar) bar.style.transform = `scaleX(${p.toFixed(3)})`;
      [...track.children].forEach(c => { const cr = c.getBoundingClientRect(), mid = (cr.left + cr.width / 2) / innerWidth;
        c.style.setProperty("--f", Math.max(0, 1 - Math.abs(mid - 0.5) * 1.3).toFixed(3)); });
    });
    ticks.forEach(([ul, li]) => { const p = reduce ? 1 : prog(ul, 0.85, 0.4); li.forEach((x, i) => x.classList.toggle("on", p * li.length > i + 0.2)); });
    ba.forEach(([box, rows]) => { const p = reduce ? 1 : prog(box, 0.8, 0.3), e = 1 - Math.pow(1 - p, 3);
      box.classList.toggle("done", p >= 1);
      rows.forEach(row => { const a = +row.dataset.from, b = +row.dataset.to, max = +(row.dataset.max || 100), v = a + (b - a) * e;
        row.querySelector("b").textContent = fmt(v, row.dataset.fmt);
        row.querySelector("s").style.transform = `scaleX(${Math.min(1, v / max).toFixed(3)})`;
        row.classList.toggle("better", p >= 1); }); });
    if (!reduce) para.forEach(el => { const r = el.getBoundingClientRect(), c = (r.top + r.height / 2) / innerHeight - 0.5;
      el.style.transform = `translate3d(0,${(c * +el.dataset.parallax).toFixed(1)}px,0)`; });
  };

  // scroll-linked: progress bar, hero screenshot tilt, glowing orbs
  const bar = $(".progress"), tilt = $(".tilt"), orbs = $$(".orb");
  let ticking = false;
  const frame = () => {
    ticking = false;
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    pickStep();
    scrub();
    if (reduce) return;
    if (tilt) {
      const p = Math.min(1, Math.max(0, (y + innerHeight * 0.15) / (innerHeight * 0.75)));
      tilt.style.setProperty("--rx", (24 * (1 - p)).toFixed(2) + "deg");
      tilt.style.setProperty("--sc", (0.92 + 0.08 * p).toFixed(3));
    }
    orbs.forEach((o, i) => o.style.transform = `translate3d(0, ${(y * (i ? -0.12 : 0.18)).toFixed(1)}px, 0)`);
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener("resize", frame);
  frame();
})();
