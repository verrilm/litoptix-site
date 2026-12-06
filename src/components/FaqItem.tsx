"use client";

import { useRef } from "react";

/**
 * A <details> FAQ row whose answer slides open and closed instead of snapping.
 * The height animates between the question alone and question plus answer; the native
 * element still works (find-in-page, no-JS, keyboard), only the toggle is animated.
 */
export default function FaqItem({ q, a }: { q: string; a: string }) {
  const el = useRef<HTMLDetailsElement>(null);
  const anim = useRef<Animation | null>(null);

  const toggle = (e: React.MouseEvent) => {
    const d = el.current;
    if (!d || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    const summary = d.querySelector("summary")!;
    const from = d.offsetHeight;
    const opening = !d.open || d.dataset.closing === "1";
    anim.current?.cancel();
    d.style.overflow = "hidden";

    let to: number;
    if (opening) {
      delete d.dataset.closing;
      d.open = true;
      to = d.scrollHeight;
    } else {
      d.dataset.closing = "1";
      to = summary.offsetHeight;
    }
    const a = d.animate([{ height: `${from}px` }, { height: `${to}px` }], {
      duration: Math.min(620, 320 + Math.abs(to - from) * 1.2),
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    });
    anim.current = a;
    a.onfinish = () => {
      if (!opening) {
        d.open = false;
        delete d.dataset.closing;
      }
      d.style.overflow = "";
      anim.current = null;
    };
  };

  return (
    <details ref={el} className="faq__item" data-reveal>
      <summary onClick={toggle}>
        {q}
        <span className="faq__icon" aria-hidden />
      </summary>
      <p>{a}</p>
    </details>
  );
}
