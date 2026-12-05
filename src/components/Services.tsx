"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { services } from "@/content";

const GlassStack = dynamic(() => import("./GlassStack"), { ssr: false });

const N = services.length;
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
  const section = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [active, setActive] = useState(0);
  const reduced = useSyncExternalStore(subscribeReduced, getReduced, () => false);

  useEffect(() => {
    const mq = window.matchMedia(REDUCED);

    let frame = 0;
    const update = () => {
      frame = 0;
      const el = section.current;
      if (!el) return;
      if (mq.matches) {
        progress.current = 1;
        return;
      }
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 1;
      progress.current = p;
      setActive(Math.min(N, Math.floor(p * STEPS)));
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
    const el = section.current;
    if (!el) return;
    const total = el.offsetHeight - window.innerHeight;
    const top = el.offsetTop + ((i + 0.5) / STEPS) * total;
    window.scrollTo({ top, behavior: "smooth" });
  };

  return (
    <section
      id="services"
      ref={section}
      className={`services ${reduced ? "services--static" : ""}`}
      style={{ height: reduced ? undefined : `${(N + 2) * 100}vh` }}
    >
      <div className="services__sticky">
        <div className="services__copy">
          <h2 className="sr-only">Services</h2>
          <ul className="pills">
            {services.map((item, i) => {
              const open = reduced || i === active;
              return (
                <li key={item.name}>
                  <button
                    type="button"
                    className={`pill ${open ? "pill--open" : ""} ${i < active ? "pill--done" : ""}`}
                    onClick={() => jumpTo(i)}
                    aria-expanded={open}
                  >
                    <span className="pill__name">{item.name}</span>
                    {!open && <span className="pill__dot" aria-hidden />}
                    {open && <span className="pill__body">{item.body}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
          <p className={`services__summary ${active >= N ? "is-visible" : ""}`}>
            One team, every layer of your case.
          </p>
        </div>
        <div className="services__canvas" aria-hidden>
          <GlassStack progress={progress} labels={services.map((s) => s.name)} />
        </div>
        {!reduced && (
          <div className="services__progress" aria-hidden>
            <span style={{ width: `${Math.min(100, ((active + 1) / (N + 1)) * 100)}%` }} />
          </div>
        )}
      </div>
    </section>
  );
}
