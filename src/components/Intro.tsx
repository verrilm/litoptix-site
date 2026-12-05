"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import LogoMark, { EYE, EYE_CENTER, LOGO_W } from "./LogoMark";

/**
 * Loading intro:
 * 1. White screen; the black square of the logo's eye fills up while the page loads.
 * 2. It squashes down, then splits: the top piece slides up, opening the eye.
 * 3. The pupil looks left (LIT appears) and right (PTIX appears).
 * 4. The white screen slides down while the logo turns white and flies to the nav.
 */

const WORD_LEFT = 414;
const WORD_RIGHT = 3500;
const WORD_CENTER_X = (WORD_LEFT + WORD_RIGHT) / 2;

const pageLoaded = () =>
  new Promise<void>((resolve) => {
    const done = () => {
      const fonts = document.fonts?.ready ?? Promise.resolve();
      fonts.then(() => resolve());
    };
    if (document.readyState === "complete") done();
    else window.addEventListener("load", done, { once: true });
  });

export default function Intro() {
  const [done, setDone] = useState(false);
  const overlay = useRef<HTMLDivElement>(null);
  const bg = useRef<HTMLDivElement>(null);
  const logo = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = logo.current!;
    const part = (name: string) => ({ current: el.querySelector(`[data-part="${name}"]`) });
    const root = logo;
    const [lit, ptix, frame, fill, top, bottom, seam, pupil] = [
      "lit", "ptix", "frame", "fill", "top", "bottom", "seam", "pupil",
    ].map(part);

    const html = document.documentElement;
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

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const s0 = Math.min(0.24, (vw * 0.78) / (WORD_RIGHT - WORD_LEFT));
    const eyeX = vw / 2 - EYE_CENTER.x * s0;
    const eyeY = vh / 2 - EYE_CENTER.y * s0;
    const wordX = vw / 2 - WORD_CENTER_X * s0;

    // Initial state
    gsap.set(root.current, { x: eyeX, y: eyeY, scale: s0, transformOrigin: "0 0", color: "#000" });
    gsap.set([lit.current, ptix.current], { opacity: 0 });
    gsap.set(lit.current, { x: 260 });
    gsap.set(ptix.current, { x: -260 });
    gsap.set(fill.current, { attr: { y: EYE.size, height: 0 } });
    gsap.set([top.current, bottom.current, seam.current, pupil.current], { opacity: 0 });
    gsap.set(pupil.current, { scale: 0, transformOrigin: "50% 50%" });

    let cancelled = false;
    const tl = gsap.timeline({ paused: true });

    // 1. Fill while loading (finishes once the page has loaded)
    const loading = gsap.to(fill.current, { attr: { y: 70, height: 428 }, duration: 1.1, ease: "power2.out" });

    pageLoaded().then(() => {
      if (cancelled) return;
      loading.kill();
      tl.to(fill.current, { attr: { y: 0, height: 498 }, duration: 0.35, ease: "power2.inOut" })
        .to(frame.current, { opacity: 0, duration: 0.2 }, "<")

        // 2. Squash down to the height of the two pieces stacked
        .to(fill.current, { attr: { x: -14, width: 526, y: 214, height: 284 }, duration: 0.38, ease: "power3.in" })
        .set(fill.current, { opacity: 0 })
        .set([top.current, bottom.current, seam.current], { opacity: 1 })
        .set(top.current, { y: 214 })
        .set(seam.current, { attr: { y: 300, height: 100 } })

        // 3. Split: top piece slides up, the eye opens, the pupil appears
        .to(top.current, { y: 0, duration: 0.7, ease: "power3.out" })
        .to(seam.current, { opacity: 0, duration: 0.12 }, "<")
        .to(pupil.current, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(2)" }, "<0.18")

        // 4. Look left: LIT; look right: PTIX
        .to(root.current, { x: wordX, duration: 1.4, ease: "power2.inOut" }, "+=0.1")
        .to(pupil.current, { x: -62, duration: 0.35, ease: "power2.inOut" }, "<")
        .to(lit.current, { opacity: 1, x: 0, duration: 0.55, ease: "power3.out" }, "<0.15")
        .to(pupil.current, { x: 62, duration: 0.45, ease: "power2.inOut" }, "+=0.2")
        .to(ptix.current, { opacity: 1, x: 0, duration: 0.55, ease: "power3.out" }, "<0.15")
        .to(pupil.current, { x: 0, duration: 0.35, ease: "power2.inOut" }, "+=0.2")

        // 5. White slides down, logo turns white and moves to the nav
        .add(() => {
          const target = document.querySelector<HTMLElement>(".nav__logo .logo");
          const r = target?.getBoundingClientRect();
          const sEnd = r ? r.width / LOGO_W : 0.048;
          tl.to(bg.current, { yPercent: 100, duration: 1, ease: "power3.inOut" }, ">")
            .to(
              root.current,
              {
                x: r?.left ?? 20,
                y: r?.top ?? 20,
                scale: sEnd,
                color: "#fff",
                ["--logo-cut" as string]: "#000",
                duration: 1,
                ease: "power3.inOut",
              },
              "<",
            )
            .call(finish);
        }, "+=0.15");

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
      <LogoMark ref={logo} className="loader__logo" />
    </div>
  );
}
