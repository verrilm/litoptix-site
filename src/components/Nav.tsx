"use client";

import { useEffect, useState } from "react";
import LogoMark from "./LogoMark";
import Arrow from "./Arrow";
import { footer, nav } from "@/content";

const lock = (on: boolean) => {
  document.documentElement.classList.toggle("menu-open", on);
  window.dispatchEvent(new CustomEvent("litoptix:lock", { detail: on }));
};

/**
 * Transparent over the hero; becomes a light bar once the hero has scrolled past.
 * On phones the links move into a full-screen menu behind a two-line toggle (after Harvey).
 */
export default function Nav() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);

  // over the dark footer the bar turns dark too (after Harvey)
  useEffect(() => {
    const foot = document.querySelector(".footer");
    if (!foot) return;
    let io: IntersectionObserver | null = null;
    const watch = () => {
      io?.disconnect();
      io = new IntersectionObserver(([e]) => setDark(e.isIntersecting), {
        rootMargin: `0px 0px -${Math.max(0, window.innerHeight - 72)}px 0px`,
      });
      io.observe(foot);
    };
    watch();
    window.addEventListener("resize", watch);
    return () => {
      io?.disconnect();
      window.removeEventListener("resize", watch);
    };
  }, []);

  useEffect(() => {
    const hero = document.querySelector(".hero");
    if (!hero) return;
    const io = new IntersectionObserver(([e]) => setSolid(!e.isIntersecting), {
      rootMargin: "-72px 0px 0px 0px",
    });
    io.observe(hero);
    return () => io.disconnect();
  }, []);

  // close on Escape, and if the screen grows past phone size while open
  useEffect(() => {
    if (!open) return;
    const close = () => {
      setOpen(false);
      lock(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const mq = window.matchMedia("(min-width: 761px)");
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", close);
    return () => {
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", close);
    };
  }, [open]);

  const toggle = () => {
    lock(!open);
    setOpen(!open);
  };
  // unlock synchronously, before the page's anchor handler smooth-scrolls to the section
  const closeForLink = () => {
    lock(false);
    setOpen(false);
  };

  return (
    <>
      <header className={`nav ${solid && !dark ? "nav--solid" : ""} ${dark ? "nav--dark" : ""} ${open ? "nav--open" : ""}`}>
        <a href="#top" className="nav__logo" aria-label="LitOptix home" onClick={open ? closeForLink : undefined}>
          <LogoMark id="nav" />
        </a>
        <nav className="nav__links" aria-label="Main">
          {nav.links.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <a href="#contact" className="btn btn--nav">
          <span className="btn__label">Book a consultation</span>
          <Arrow />
        </a>
        <button
          type="button"
          className="nav__toggle"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="menu"
          onClick={toggle}
        >
          <span />
          <span />
        </button>
      </header>

      <div id="menu" className={`menu ${open ? "menu--open" : ""}`} aria-hidden={!open} inert={!open}>
        <nav className="menu__links" aria-label="Menu">
          {nav.links.map((l, i) => (
            <a key={l.href} href={l.href} onClick={closeForLink} style={{ ["--i" as string]: i }}>
              <span>{l.label}</span>
            </a>
          ))}
        </nav>
        <div className="menu__actions">
          <a href="#contact" className="menu__btn menu__btn--fill" onClick={closeForLink}>
            Book a consultation
          </a>
          <a href={footer.phoneHref} className="menu__btn">
            Call us
          </a>
        </div>
      </div>
    </>
  );
}
