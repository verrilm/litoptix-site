"use client";

import { useEffect } from "react";
import Lenis from "lenis";

/**
 * Site-wide motion:
 * - Lenis smooth scrolling
 * - [data-split]: headings whose words slide up from behind a mask, one after another
 * - [data-lines]: paragraphs whose lines slide up one after another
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

/**
 * Paragraphs ([data-lines]) are split into their rendered lines so each line can slide up
 * from its own mask. All paragraphs are done in one batch: write word spans, read every
 * word's offsetTop in a single layout pass, then write the lines. Plain-text paragraphs only.
 */
function splitLines(els: HTMLElement[]) {
  const jobs = els
    .filter((el) => el.childElementCount === 0 || el.dataset.text)
    .map((el) => {
      const text = (el.dataset.text ??= (el.textContent ?? "").replace(/\s+/g, " ").trim());
      const words = text.split(" ");
      el.replaceChildren(
        ...words.flatMap((w, i) => {
          const span = document.createElement("span");
          span.textContent = w;
          return i ? [document.createTextNode(" "), span] : [span];
        }),
      );
      return { el, words };
    });
  // read: one layout for every paragraph
  const tops = jobs.map(({ el }) => Array.from(el.children, (c) => (c as HTMLElement).offsetTop));
  // write
  jobs.forEach(({ el, words }, j) => {
    const lines: string[][] = [];
    let last = -Infinity;
    words.forEach((w, i) => {
      if (tops[j][i] > last + 2) lines.push([]);
      last = Math.max(last, tops[j][i]);
      lines[lines.length - 1].push(w);
    });
    el.replaceChildren(
      ...lines.map((ws, i) => {
        const outer = document.createElement("span");
        outer.className = "ln";
        const inner = document.createElement("span");
        inner.className = "lni";
        inner.style.setProperty("--l", String(i));
        inner.textContent = ws.join(" ");
        outer.append(inner);
        return outer;
      }),
    );
  });
}

export default function Motion() {
  useEffect(() => {
    const html = document.documentElement;
    // always start at the hero (the router can re-apply a #hash after the inline reset in <head>)
    if (location.hash) history.replaceState(history.state, "", location.pathname + location.search);
    window.scrollTo(0, 0);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const splits = Array.from(document.querySelectorAll<HTMLElement>("[data-split]"));
    const lines = Array.from(document.querySelectorAll<HTMLElement>("[data-lines]"));
    const reveals = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal], [data-crop], [data-crop-group]"));
    if (reduce) {
      [...splits, ...reveals].forEach((el) => el.classList.add("is-in"));
      return;
    }

    splits.forEach(splitWords);
    html.classList.add("motion");
    splitLines(lines);
    // line breaks depend on the font and width: redo once the webfont is in, and when the width changes
    let width = window.innerWidth;
    let resizeTimer = 0;
    const onResize = () => {
      if (window.innerWidth === width) return; // ignore mobile URL-bar height changes
      width = window.innerWidth;
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => splitLines(lines), 180);
    };
    window.addEventListener("resize", onResize, { passive: true });
    document.fonts?.ready.then(() => splitLines(lines));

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
    // the phone menu freezes the page while it is open
    const onLock = (e: Event) => ((e as CustomEvent<boolean>).detail ? lenis.stop() : lenis.start());
    window.addEventListener("litoptix:lock", onLock);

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
    const start = () => [...splits, ...lines, ...reveals].forEach((el) => io.observe(el));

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
      window.removeEventListener("litoptix:lock", onLock);
      window.removeEventListener("resize", onResize);
      clearTimeout(resizeTimer);
    };
  }, []);

  return null;
}
