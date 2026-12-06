"use client";

import dynamic from "next/dynamic";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { services } from "@/content";
import Arrow from "./Arrow";

const GlassStack = dynamic(() => import("./GlassStack"), { ssr: false });
import type { StackState } from "./GlassStack";
import LogoMark, { EYE, EYE_CENTER, VB } from "./LogoMark";

const ITEMS = services.items;
const N = ITEMS.length;
// N service layers, the lid, the logo finale (1.2 steps), then a short dwell.
const FINALE_START = N + 1.1;
const FINALE_LEN = 1.2;
const STEPS = FINALE_START + FINALE_LEN + 0.35;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (cb: () => void) => {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const getReduced = () => window.matchMedia(REDUCED).matches;

// Finale: the LitOptix eye closes around the stack (now its pupil), then LIT and PTIX rise.
function updateFinale(
  svg: SVGSVGElement | null,
  fade: HTMLElement | null,
  st: StackState,
  f: number,
) {
  if (fade) fade.style.opacity = String(1 - clamp01(f * 2.5));
  if (!svg) return;
  const box = svg.getBoundingClientRect();
  const parent = svg.parentElement!.getBoundingClientRect();
  const k = box.width / VB.w;
  st.openW = EYE.size * k;
  st.openH = EYE.size * k * 0.52;
  st.eyeDx = box.left + (EYE_CENTER.x - VB.x) * k - (parent.left + parent.width / 2);
  st.eyeDy = box.top + (EYE_CENTER.y - VB.y) * k - (parent.top + parent.height / 2);
  svg.style.visibility = f > 0 ? "visible" : "hidden";
  // order: stack shrinks (0–0.45), the eye closes around it (0.3–0.75), LIT then PTIX rise
  const lids = ease(clamp01((f - 0.22) / 0.45));
  const lit = ease(clamp01((f - 0.6) / 0.3));
  const ptix = ease(clamp01((f - 0.7) / 0.3));
  const q = (n: string) => svg.querySelector<SVGElement>(`[data-part="${n}"]`)!;
  // pieces slide in from the edges of the eye's square, like shutters closing on the stack
  q("eye-top").style.transform = `translateY(${-(1 - lids) * 150}px)`;
  q("eye-bottom").style.transform = `translateY(${(1 - lids) * 150}px)`;
  q("lit").style.transform = `translateY(${(1 - lit) * 560}px)`;
  q("ptix").style.transform = `translateY(${(1 - ptix) * 560}px)`;
}

export default function Services() {
  const pin = useRef<HTMLDivElement>(null);
  const state = useRef<StackState>({ steps: 0, finale: 0, openW: 0, openH: 0, eyeDx: 0, eyeDy: 0 });
  const finaleSvg = useRef<SVGSVGElement>(null);
  const fadeOut = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const bar = useRef<HTMLSpanElement>(null);
  const pills = useRef<(HTMLButtonElement | null)[]>([]);
  const rects = useRef<DOMRect[]>([]);
  const reduced = useSyncExternalStore(
    subscribeReduced,
    getReduced,
    () => false,
  );

  useEffect(() => {
    const mq = window.matchMedia(REDUCED);
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = pin.current;
      if (!el) return;
      if (mq.matches) {
        state.current.steps = N + 1;
        return;
      }
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const v = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 1;
      const steps = v * STEPS;
      const f = clamp01((steps - FINALE_START) / FINALE_LEN);
      state.current.steps = steps;
      state.current.finale = f;
      updateFinale(finaleSvg.current, fadeOut.current, state.current, f);
      // Progress bar and 3D read the value directly; React only re-renders when the active pill changes.
      if (bar.current)
        bar.current.style.transform = `scaleX(${Math.max(0.06, v)})`;
      window.dispatchEvent(new Event("litoptix:progress"));
      const next = Math.min(N, Math.floor(steps));
      setActive((a) => (a === next ? a : next));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // Morph: when the open pill changes, every pill animates from its old box to its new one
  // (size and position), so pills expand and collapse instead of jumping.
  useLayoutEffect(() => {
    const els = pills.current;
    const reduce = window.matchMedia(REDUCED).matches;
    // stop any morph in flight first, so we measure the real new layout
    els.forEach((el) => el?.getAnimations().forEach((a) => a.cancel()));
    els.forEach((el, i) => {
      if (!el) return;
      const now = el.getBoundingClientRect();
      const prev = rects.current[i];
      rects.current[i] = now;
      if (!prev || reduce) return;
      const dx = prev.left - now.left;
      const dy = prev.top - now.top;
      if (!dx && !dy && prev.width === now.width && prev.height === now.height)
        return;
      el.animate(
        [
          {
            transform: `translate(${dx}px, ${dy}px)`,
            width: `${prev.width}px`,
            height: `${prev.height}px`,
          },
          {
            transform: "none",
            width: `${now.width}px`,
            height: `${now.height}px`,
          },
        ],
        { duration: 620, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
    });
  }, [active]);

  const jumpTo = (i: number) => {
    const el = pin.current;
    if (!el) return;
    const total = el.offsetHeight - window.innerHeight;
    const top =
      el.getBoundingClientRect().top +
      window.scrollY +
      ((i + 0.5) / STEPS) * total;
    window.scrollTo({ top, behavior: "smooth" });
  };

  return (
    <section id="services" className="services">
      <div className="services__intro">
        <h2 className="display display--dark" data-split>
          {services.title}
        </h2>
      </div>

      <div
        ref={pin}
        className={`services__pin ${reduced ? "services__pin--static" : ""}`}
        style={{ height: reduced ? undefined : `${(STEPS + 0.6) * 100}vh` }}
      >
        <div className="services__sticky">
          <div className="services__canvas" aria-hidden>
            <GlassStack state={state} labels={ITEMS.map((s) => s.name)} />
            <LogoMark
              ref={finaleSvg}
              id="finale"
              className="finale"
              style={{
                transform: `translate(-50%, ${(-(EYE_CENTER.y - VB.y) / VB.h) * 100}%)`,
              }}
            />
          </div>
          <div ref={fadeOut} className="services__ui">
            <ul className="pills">
              {ITEMS.map((item, i) => {
                const open = reduced || i === active;
                return (
                  <li key={item.name}>
                    <button
                      ref={(el) => {
                        pills.current[i] = el;
                      }}
                      type="button"
                      className={`pill ${open ? "pill--open" : ""}`}
                      onClick={() => jumpTo(i)}
                      aria-expanded={open}
                    >
                      <span className="pill__name">{item.name}</span>
                      {!open && (
                        <span className="pill__plus" aria-hidden>
                          +
                        </span>
                      )}
                      {open && (
                        <span className="pill__more">
                          <span className="pill__body">{item.body}</span>
                          <span className="pill__details">
                            {item.details.map((d) => (
                              <span key={d}>{d}</span>
                            ))}
                          </span>
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
            {!reduced && (
              <div className="services__progress" aria-hidden>
                <span ref={bar} />
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="services__after" data-reveal>
        <p className="lead">{services.after}</p>
        <a href="#contact" className="btn btn--grey">
          <span className="btn__label">Schedule a Case Consultation</span>
          <Arrow />
        </a>
      </div>
    </section>
  );
}
