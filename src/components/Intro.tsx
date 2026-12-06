"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import LogoMark, { EYE, EYE_CENTER, VB } from "./LogoMark";

/**
 * Loading intro (about 3 s):
 * 1. The eye's square fills with black while the page loads.
 * 2. It squashes down, then cracks open: the top piece springs up, dragging the pupil up behind it.
 * 3. The pupil glances left as LIT rises into place, then right as PTIX rises. The logo stays put.
 * 4. The white screen slides down while the logo turns white and settles into the nav.
 */

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

const pageLoaded = () =>
  new Promise<void>((resolve) => {
    const done = () => (document.fonts?.ready ?? Promise.resolve()).then(() => resolve());
    if (document.readyState === "complete") done();
    else window.addEventListener("load", done, { once: true });
  });

export default function Intro() {
  const [done, setDone] = useState(false);
  const overlay = useRef<HTMLDivElement>(null);
  const bg = useRef<HTMLDivElement>(null);
  const logo = useRef<SVGSVGElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const count = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const svg = logo.current!;
    const q = (name: string) => svg.querySelector(`[data-part="${name}"]`)!;
    const [lit, ptix, track, fill, top, bottom, pupil] = [
      "lit", "ptix", "track", "fill", "eye-top", "eye-bottom", "pupil",
    ].map(q);

    html.classList.add("loader-running");
    window.scrollTo(0, 0);
    const finish = () => {
      html.classList.remove("loader-running");
      setDone(true);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = gsap.to(overlay.current, { opacity: 0, duration: 0.4, delay: 0.2, onComplete: finish });
      return () => {
        t.kill();
        html.classList.remove("loader-running");
      };
    }

    // Size: the eye is ~120px on desktop, smaller on phones.
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const s0 = Math.min(0.24, (vw * 0.7) / VB.w);
    const w0 = VB.w * s0;
    gsap.set(svg, {
      left: 0,
      top: 0,
      xPercent: 0,
      yPercent: 0,
      width: w0,
      height: VB.h * s0,
      x: vw / 2 - (EYE_CENTER.x - VB.x) * s0,
      y: vh / 2 - (EYE_CENTER.y - VB.y) * s0,
      transformOrigin: "0 0",
      color: "#000",
    });
    gsap.set([lit, ptix, top, bottom, pupil], { opacity: 0 });
    // letters start below their baseline, hidden by the clip, and rise into place
    gsap.set([lit, ptix], { y: 560, opacity: 1 });
    gsap.set(fill, { attr: { y: EYE.y + EYE.size, height: 0 } });

    // Counter on the right follows the fill: 000% → 100%.
    // Each digit is a 0-9 strip that rolls to its value (odometer), so numbers slide rather than flick.
    const strips = Array.from(count.current?.querySelectorAll<HTMLElement>(".odo__strip") ?? []);
    let shown = "";
    const showCount = () => {
      const h = Number(fill.getAttribute("height")) || 0;
      const v = String(Math.round((h / EYE.size) * 100)).padStart(3, "0");
      if (v === shown) return;
      shown = v;
      strips.forEach((el, i) => (el.style.transform = `translateY(${-Number(v[i]) * 10}%)`));
    };

    // The fill always takes at least ~0.7 s, so it reads as loading even on a fast connection.
    const loading = gsap.to(fill, {
      onUpdate: showCount,
      attr: { y: EYE.y + EYE.size * 0.15, height: EYE.size * 0.85 },
      duration: 0.7,
      ease: "power1.inOut",
    });
    const minFill = new Promise<void>((r) => loading.eventCallback("onComplete", () => r()));

    const tl = gsap.timeline({ paused: true, defaults: { overwrite: "auto" } });
    let cancelled = false;

    Promise.all([pageLoaded(), minFill]).then(() => {
      if (cancelled) return;
      tl.add(() => loading.kill())
        // finish loading
        .to(fill, { attr: { y: EYE.y, height: EYE.size }, duration: 0.18, ease: "power2.out", onUpdate: showCount })
        .to(track, { opacity: 0, duration: 0.2 }, "<")
        // loading labels slide down out of view
        .to([label.current, count.current], { yPercent: 110, duration: 0.45, ease: "power3.in" }, "<0.12")
        // squash down to the two pieces stacked
        .to(fill, {
          attr: { x: EYE.x - 12, width: EYE.size + 24, y: EYE.y + 214, height: 284 },
          duration: 0.26,
          ease: "power3.in",
        })
        .set(fill, { opacity: 0 })
        .set([top, bottom], { opacity: 1, scaleX: 1.048, transformOrigin: "50% 50%" })
        .set(top, { y: 214 })
        .set(pupil, { opacity: 1, y: 168 }) // top of the pupil touching the lifted lid's edge
        // crack open: top piece springs up, the pupil pops in
        .to(top, { y: 0, scaleX: 1, duration: 0.6, ease: "expo.out" })
        .to(bottom, { scaleX: 1, duration: 0.6, ease: "expo.out" }, "<")
        // the pupil hangs from the upper lid: dragged up a beat behind it, settling with a small give
        .to(pupil, { y: 0, duration: 0.8, ease: "back.out(1.6)" }, "<0.07")
        // glance left → LIT, glance right → PTIX
        .to(pupil, { x: -34, duration: 0.28, ease: "power3.inOut" }, "-=0.12")
        .to(lit, { y: 0, duration: 0.7, ease: "expo.out" }, "<0.04")
        .to(pupil, { x: 34, duration: 0.32, ease: "power3.inOut" }, "-=0.32")
        // the moment the eye looks right, the whole wordmark glides left so the full logo is centred
        .to(svg, { x: vw / 2 - w0 / 2, duration: 0.6, ease: "power3.out" }, "<")
        .to(ptix, { y: 0, duration: 0.7, ease: "expo.out" }, "<0.04")
        .to(pupil, { x: 0, duration: 0.3, ease: "power3.inOut" }, "-=0.3")
        // reveal the page; the logo settles into the nav
        .add(() => {
          const target = document.querySelector<SVGSVGElement>(".nav__logo svg");
          const r = target?.getBoundingClientRect();
          const end = r
            ? { x: r.left, y: r.top, scale: r.width / w0 }
            : { x: 20, y: 20, scale: 140 / w0 };
          tl.to(bg.current, { yPercent: 100, duration: 0.95, ease: "expo.inOut" }, ">")
            .to(svg, { ...end, color: "#fff", "--eye-weight": 0, duration: 0.95, ease: "expo.inOut" }, "<")
            .call(finish);
        }, "+=0.05");
      tl.play();
    });

    return () => {
      cancelled = true;
      tl.kill();
      loading.kill();
      html.classList.remove("loader-running");
    };
  }, []);

  if (done) return null;

  return (
    <div ref={overlay} className="loader" aria-hidden>
      <div ref={bg} className="loader__bg" />
      <div className="loader__meta">
        <span className="loader__mask">
          <span ref={label}>Loading...</span>
        </span>
        <span className="loader__mask">
          <span ref={count} className="odo" aria-label="Loading progress">
            {[0, 1, 2].map((i) => (
              <span key={i} className="odo__digit">
                <span className="odo__strip">
                  {DIGITS.map((d) => (
                    <span key={d}>{d}</span>
                  ))}
                </span>
              </span>
            ))}
            <span>%</span>
          </span>
        </span>
      </div>
      <LogoMark ref={logo} id="intro" animated className="loader__logo" />
    </div>
  );
}
