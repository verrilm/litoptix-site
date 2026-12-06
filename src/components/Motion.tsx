"use client";

import { useEffect } from "react";
import Lenis from "lenis";

/**
 * Site-wide motion:
 * - Lenis smooth scrolling
 * - [data-split]: headings whose words slide up from behind a mask, one after another
 * - [data-reveal]: blocks that fade up
 * - [data-crop] / [data-crop-group]: pictures revealed by a crop that rises from the bottom edge
 * Starts after the loading intro, so the hero animates in as the intro hands over.
 * Everything is off for visitors who prefer reduced motion.
 */

function splitWords(el: HTMLElement) {
  if (el.dataset.splitDone) return;
  el.dataset.splitDone = "1";
  let i = 0;
  const walk = (node: Node) => {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const parts = (child.textContent ?? "").split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.append(document.createTextNode(part));
            return;
          }
          const outer = document.createElement("span");
          outer.className = "sw";
          const inner = document.createElement("span");
          inner.className = "swi";
          inner.style.setProperty("--i", String(i++));
          inner.textContent = part;
          outer.append(inner);
          frag.append(outer);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === Node.ELEMENT_NODE && (child as Element).tagName !== "BR") {
        walk(child);
      }
    });
  };
  walk(el);
}

export default function Motion() {
  useEffect(() => {
    const html = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const splits = Array.from(document.querySelectorAll<HTMLElement>("[data-split]"));
    const reveals = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal], [data-crop], [data-crop-group]"));
    if (reduce) {
      [...splits, ...reveals].forEach((el) => el.classList.add("is-in"));
      return;
    }

    splits.forEach(splitWords);
    html.classList.add("motion");

    const lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9 });
    let raf = requestAnimationFrame(function loop(t) {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    });

    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const target = document.querySelector(a.getAttribute("href")!);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target as HTMLElement, { offset: -72 });
    };
    document.addEventListener("click", onClick);

    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -8% 0px" },
    );
    const start = () => [...splits, ...reveals].forEach((el) => io.observe(el));

    // Hold the reveals until the intro hands over (it removes .loader-running).
    let mo: MutationObserver | undefined;
    if (html.classList.contains("loader-running")) {
      mo = new MutationObserver(() => {
        if (!html.classList.contains("loader-running")) {
          mo?.disconnect();
          start();
        }
      });
      mo.observe(html, { attributes: true, attributeFilter: ["class"] });
    } else start();

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      io.disconnect();
      mo?.disconnect();
      document.removeEventListener("click", onClick);
    };
  }, []);

  return null;
}
