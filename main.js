// Portfolio motion, built with GSAP + ScrollTrigger + SplitText + ScrollToPlugin.
// Everything is visible without JS; these tweens only animate *from* hidden states.
gsap.registerPlugin(ScrollTrigger, SplitText, ScrollToPlugin);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- Contribution-style grid in the hero ---------- */
const grid = $("#grid");
const isNarrow = window.matchMedia("(max-width: 860px)").matches;
const cols = isNarrow ? 18 : 14;
const rows = isNarrow ? 5 : 10;
for (let i = 0; i < cols * rows; i++) grid.appendChild(document.createElement("i"));
const cells = $$("i", grid);

/* ---------- Smooth anchor scrolling (works with or without motion) ---------- */
$$('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    const target = a.getAttribute("href");
    if (target.length < 2) return;
    e.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.to(window, { duration: reduce ? 0 : 1, scrollTo: { y: target, offsetY: 60 }, ease: "power3.inOut" });
  });
});

/* ---------- Nav: solid background + active link ---------- */
ScrollTrigger.create({
  start: 40,
  onUpdate: (self) => $("#nav").classList.toggle("is-solid", self.scroll() > 40),
});
$$("main section[id]").forEach((sec) => {
  const link = $(`.nav nav a[href="#${sec.id}"]`);
  if (!link) return;
  ScrollTrigger.create({
    trigger: sec,
    start: "top center",
    end: "bottom center",
    onToggle: (self) => link.classList.toggle("is-active", self.isActive),
  });
});

/* ---------- Motion (skipped for prefers-reduced-motion) ---------- */
const mm = gsap.matchMedia();

mm.add(
  {
    motion: "(prefers-reduced-motion: no-preference)",
    desktop: "(min-width: 861px)",
  },
  (ctx) => {
    const { motion, desktop } = ctx.conditions;
    if (!motion) {
      // Reduced motion: just tint a few grid cells so the hero still reads.
      cells.forEach((c, i) => { if (i % 7 === 0) c.style.background = "#2E86AB"; });
      return;
    }

    /* Hero intro */
    const nameSplit = SplitText.create(".hero__name .line", { type: "words,chars" });
    const intro = gsap.timeline({ defaults: { ease: "power4.out", duration: 1 } });
    intro
      .from(cells, {
        scale: 0, opacity: 0, duration: 0.6, ease: "back.out(2)",
        stagger: { grid: [rows, cols], from: "center", amount: 0.9 },
      })
      .from(nameSplit.chars, { yPercent: 115, stagger: 0.03, duration: 0.9 }, 0.2)
      .from(".hero__eyebrow", { y: 20, opacity: 0, duration: 0.6 }, 0.3)
      .from(".hero__role", { y: 24, opacity: 0 }, "-=0.6")
      .from(".hero__bar", { scaleX: 0, duration: 0.8, ease: "expo.out" }, "-=0.7")
      .from(".hero__cta .btn", { y: 20, opacity: 0, stagger: 0.1, duration: 0.6 }, "-=0.6")
      .from(".nav", { y: -30, opacity: 0, duration: 0.6 }, "-=0.6")
      .from(".hero__scroll", { opacity: 0, duration: 0.5 }, "-=0.3");

    gsap.to(".hero__scroll span", { y: 14, opacity: 0, duration: 1.2, repeat: -1, ease: "power2.in", delay: 2 });

    /* Ambient "commits" lighting up on the grid */
    const palette = ["#24597A", "#2E86AB", "#2E86AB", "#F2B33D"];
    let alive = true;
    const pulse = () => {
      if (!alive) return;
      const batch = gsap.utils.shuffle(cells.slice()).slice(0, 6);
      batch.forEach((cell, i) => {
        gsap.timeline({ delay: i * 0.08 })
          .to(cell, { backgroundColor: gsap.utils.random(palette), scale: 1.15, duration: 0.35, ease: "power2.out" })
          .to(cell, { backgroundColor: "#1C3A52", scale: 1, duration: 1.2, ease: "power2.inOut" }, "+=0.8");
      });
      gsap.delayedCall(0.9, pulse);
    };
    gsap.delayedCall(1.6, pulse);

    /* Grid parallax: follows the pointer, drifts on scroll */
    if (desktop) {
      const gx = gsap.quickTo(grid, "x", { duration: 0.8, ease: "power3" });
      const gy = gsap.quickTo(grid, "y", { duration: 0.8, ease: "power3" });
      const onMove = (e) => {
        gx((e.clientX / innerWidth - 0.5) * 30);
        gy((e.clientY / innerHeight - 0.5) * 30);
      };
      window.addEventListener("pointermove", onMove);
      ctx.add(() => () => window.removeEventListener("pointermove", onMove));
    }
    gsap.to(".hero__text", {
      yPercent: -18, opacity: 0.2, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
    });
    gsap.to(grid, {
      rotate: -6, scale: 0.9, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
    });

    /* Headings: words rise as they enter */
    $$(".split").forEach((el) => {
      const split = SplitText.create(el, { type: "words", mask: "words" });
      gsap.from(split.words, {
        yPercent: 110, duration: 0.9, ease: "power4.out", stagger: 0.04,
        scrollTrigger: { trigger: el, start: "top 85%" },
      });
    });

    /* Generic reveals, batched */
    gsap.set(".reveal", { y: 30, opacity: 0 });
    ScrollTrigger.batch(".reveal", {
      start: "top 88%",
      onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", stagger: 0.1, overwrite: true }),
    });

    /* Stat counters */
    $$(".stat b").forEach((b) => {
      const end = +b.dataset.count;
      const suffix = b.dataset.suffix || "";
      const obj = { v: 0 };
      gsap.to(obj, {
        v: end, duration: 1.4, ease: "power2.out",
        onUpdate: () => (b.textContent = Math.round(obj.v) + suffix),
        scrollTrigger: { trigger: b, start: "top 90%" },
      });
    });

    /* Projects: pinned horizontal scroll on desktop, staggered cards on mobile */
    const track = $("#track");
    if (desktop) {
      const distance = () => track.scrollWidth - document.documentElement.clientWidth + track.getBoundingClientRect().left * 2;
      const horiz = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: ".projects",
          start: "top top",
          end: () => "+=" + distance(),
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });
      $$(".card", track).forEach((card) => {
        gsap.from(card, {
          rotate: 4, y: 60, opacity: 0.3, ease: "none",
          scrollTrigger: { trigger: card, containerAnimation: horiz, start: "left 95%", end: "left 55%", scrub: true },
        });
      });
    } else {
      gsap.from(".card", {
        y: 50, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.12,
        scrollTrigger: { trigger: track, start: "top 85%" },
      });
    }

    /* Card spotlight follows the pointer */
    $$(".card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    });

    /* Skill chips pop in */
    gsap.from(".chips li", {
      scale: 0.6, opacity: 0, duration: 0.5, ease: "back.out(2.2)", stagger: 0.05,
      scrollTrigger: { trigger: ".skills__groups", start: "top 85%" },
    });

    /* Marquee: endless loop that speeds up with scroll velocity */
    const loop = gsap.to(".marquee__inner", { xPercent: -50, duration: 22, ease: "none", repeat: -1 });
    ScrollTrigger.create({
      trigger: ".marquee",
      onUpdate: (self) => {
        const boost = gsap.utils.clamp(-6, 6, self.getVelocity() / 300);
        gsap.to(loop, {
          timeScale: 1 + Math.abs(boost), duration: 0.2, overwrite: true,
          onComplete: () => gsap.to(loop, { timeScale: 1, duration: 1, overwrite: true }),
        });
      },
    });

    /* Magnetic contact button */
    $$(".magnetic").forEach((btn) => {
      const mx = gsap.quickTo(btn, "x", { duration: 0.5, ease: "elastic.out(1, 0.4)" });
      const my = gsap.quickTo(btn, "y", { duration: 0.5, ease: "elastic.out(1, 0.4)" });
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        mx((e.clientX - r.left - r.width / 2) * 0.35);
        my((e.clientY - r.top - r.height / 2) * 0.35);
      });
      btn.addEventListener("pointerleave", () => { mx(0); my(0); });
    });

    return () => { alive = false; };
  }
);
