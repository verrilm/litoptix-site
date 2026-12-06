"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { services } from "@/content";

const GlassStack = dynamic(() => import("./GlassStack"), { ssr: false });

const ITEMS = services.items;
const N = ITEMS.length;
// N service layers + 1 lid, plus half a step of dwell at the end.
const STEPS = N + 1.5;

const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (cb: () => void) => {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const getReduced = () => window.matchMedia(REDUCED).matches;

export default function Services() {
  const pin = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [active, setActive] = useState(0);
  const bar = useRef<HTMLSpanElement>(null);
  const reduced = useSyncExternalStore(subscribeReduced, getReduced, () => false);

  useEffect(() => {
    const mq = window.matchMedia(REDUCED);
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = pin.current;
      if (!el) return;
      if (mq.matches) {
        progress.current = 1;
        return;
      }
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const v = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 1;
      progress.current = v;
      // Progress bar and 3D read the value directly; React only re-renders when the active pill changes.
      if (bar.current) bar.current.style.transform = `scaleX(${Math.max(0.06, v)})`;
      window.dispatchEvent(new Event("litoptix:progress"));
      const next = Math.min(N, Math.floor(v * STEPS));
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

  const jumpTo = (i: number) => {
    const el = pin.current;
    if (!el) return;
    const total = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY + ((i + 0.5) / STEPS) * total;
    window.scrollTo({ top, behavior: "smooth" });
  };

  return (
    <section id="services" className="services">
      <div className="services__intro" data-reveal>
        <h2 className="display display--dark">{services.title}</h2>
      </div>

      <div
        ref={pin}
        className={`services__pin ${reduced ? "services__pin--static" : ""}`}
        style={{ height: reduced ? undefined : `${(N + 2) * 100}vh` }}
      >
        <div className="services__sticky">
          <div className="services__canvas" aria-hidden>
            <GlassStack progress={progress} labels={ITEMS.map((s) => s.name)} />
          </div>
          <ul className="pills">
            {ITEMS.map((item, i) => {
              const open = reduced || i === active;
              return (
                <li key={item.name}>
                  <button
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

      <div className="services__after" data-reveal>
        <p className="lead">{services.after}</p>
        <a href="#contact" className="btn btn--grey">
          Schedule a Case Consultation
          <span className="btn__arrow" aria-hidden>
            →
          </span>
        </a>
      </div>
    </section>
  );
}
