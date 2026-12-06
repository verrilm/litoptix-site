"use client";

import { useEffect, useState } from "react";
import LogoMark from "./LogoMark";
import Arrow from "./Arrow";
import { nav } from "@/content";

/** Transparent over the hero; becomes a light bar once the hero has scrolled past. */
export default function Nav() {
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const hero = document.querySelector(".hero");
    if (!hero) return;
    const io = new IntersectionObserver(([e]) => setSolid(!e.isIntersecting), {
      rootMargin: "-72px 0px 0px 0px",
    });
    io.observe(hero);
    return () => io.disconnect();
  }, []);

  return (
    <header className={`nav ${solid ? "nav--solid" : ""}`}>
      <a href="#top" className="nav__logo" aria-label="LitOptix home">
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
    </header>
  );
}
