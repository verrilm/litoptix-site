import {
  cta,
  experience,
  experienceHead,
  expertise,
  faqs,
  footer,
  hero,
  intro,
  nav,
  process,
} from "@/content";
import { asset } from "@/asset";
import LogoMark from "./LogoMark";
import Arrow from "./Arrow";
import FaqItem from "./FaqItem";



export function Hero() {
  return (
    <section className="hero" id="top">
      {hero.video && (
        <video
          className="hero__video"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster={asset(hero.video.poster)}
        >
          <source src={asset(hero.video.mp4)} type="video/mp4" />
        </video>
      )}
      <div className="hero__shade" />
      <div className="hero__content">
        <span className="badge" data-reveal style={{ transitionDelay: "0ms" }}>
          <span className="badge__dot" aria-hidden />
          {hero.badge}
        </span>
        <h1 className="display" data-split style={{ ["--d" as string]: "80ms" }}>
          {hero.title[0]}
          <br />
          {hero.title[1]}
        </h1>
        <p className="hero__body" data-lines style={{ ["--d" as string]: "380ms" }}>
          {hero.body[0]} {hero.body[1]}
        </p>
        <a href={hero.cta.href} className="btn btn--light" data-reveal style={{ transitionDelay: "480ms" }}>
          <span className="btn__label">{hero.cta.label}</span>
          <Arrow />
        </a>
      </div>
    </section>
  );
}

/** Founder-letter layout from the reference: copy top right, large photo below. */
export function Intro() {
  return (
    <section className="about" id="about">
      <h2 className="about__title h2" data-split>
        {intro.title}
      </h2>
      <div className="about__left">
        <p className="lead" data-lines>{intro.columns[0]}</p>
      </div>
      <div className="about__right">
        <p className="body-copy" data-lines>
          {intro.columns[1]}
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="about__photo"
          src={asset("/images/office.jpg")}
          alt="LitOptix office"
          width={1072}
          height={1072}
          data-crop
        />
      </div>
    </section>
  );
}

/** Zigzag rows on dark: image and text alternate sides (the client's Figma layout). */
export function Experience() {
  return (
    <section className="experience" id="experience">
      <div className="section-head">
        <h2 className="h2" data-split>
          {experienceHead.title}
        </h2>
        <p className="lead" data-lines>
          {experienceHead.body}
        </p>
      </div>
      <div className="zigs">
        {experience.map((row, i) => (
          <div key={row.title} className={`zig ${i % 2 === 1 ? "zig--flip" : ""}`}>
            <div className="zig__media">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset(row.image)} alt={row.alt} width={1344} height={896} loading="lazy" decoding="async" />
            </div>
            <div className="zig__text">
              <h3 className="zig__title" data-split>
                {row.title}
              </h3>
              <p className="small-copy" data-lines style={{ ["--d" as string]: "120ms" }}>
                {row.body}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Dark band with a ruled grid, like the reference's compliance section. */
export function Expertise() {
  return (
    <section className="expertise">
      <div className="expertise__head">
        <p className="eyebrow" data-lines>{expertise.eyebrow}</p>
        <h2 className="h2" data-split>{expertise.title}</h2>
      </div>
      <div className="expertise__grid">
        {expertise.items.map((item, i) => (
          <div key={item.name} className="feature" data-reveal style={{ transitionDelay: `${(i % 3) * 80}ms` }}>
            <span className="feature__icon" aria-hidden>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset(item.icon)} alt="" width={32} height={32} />
            </span>
            <h3>{item.name}</h3>
            <p data-lines style={{ ["--d" as string]: `${(i % 3) * 80 + 140}ms` }}>{item.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Process() {
  return (
    <section className="cards-section">
      <div className="section-head">
        <h2 className="h2" data-split>{process.title}</h2>
        <p className="lead" data-lines>{process.body}</p>
      </div>
      <ol className="cards cards--4">
        {process.steps.map((s, i) => (
          <li key={s.name} className="card" data-reveal style={{ transitionDelay: `${i * 80}ms` }}>
            <div className="card__media" data-crop style={{ ["--d" as string]: `${i * 90}ms` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset(s.image)} alt={s.alt} width={960} height={1200} loading="lazy" decoding="async" />
            </div>
            <h3 className="h3">{s.name}</h3>
            <p className="small-copy" data-lines style={{ ["--d" as string]: `${i * 80 + 140}ms` }}>{s.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Faq() {
  return (
    <section className="faq">
      <h2 className="h2" data-split>
        FAQs
      </h2>
      <div className="faq__list">
        {faqs.map((f) => (
          <FaqItem key={f.q} q={f.q} a={f.a} />
        ))}
      </div>
    </section>
  );
}

export function Cta() {
  return (
    <section className="cta-wrap" id="contact">
      <div className="cta" data-reveal>
        <div className="cta__text">
          <h2 className="h2" data-split>{cta.title}</h2>
          <p className="lead" data-lines>{cta.body}</p>
          <a href={cta.button.href} className="btn btn--light">
            <span className="btn__label">{cta.button.label}</span>
            <Arrow />
          </a>
        </div>
        <div className="cta__mark" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset("/images/eye-icon.png")} alt="" width={240} height={240} data-crop />
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const cols = [
    { title: "Services", links: ["Trial Exhibits", "Courtroom Technology", "Litigation Graphics", "Trial Strategy", "3D Animation"] },
    { title: "Company", links: nav.links.map((l) => l.label) },
  ];
  return (
    <footer className="footer">
      <div className="footer__cols">
        {cols.map((c) => (
          <div key={c.title}>
            <p className="footer__title">{c.title}</p>
            {c.links.map((l) => (
              <a key={l} href={c.title === "Company" ? nav.links.find((n) => n.label === l)?.href : "#services"}>
                {l}
              </a>
            ))}
          </div>
        ))}
        <div>
          <p className="footer__title">Contact</p>
          <a href={`mailto:${footer.email}`}>{footer.email}</a>
          <a href={footer.phoneHref}>{footer.phone}</a>
          <span>{footer.location}</span>
        </div>
      </div>
      <LogoMark id="footer" className="footer__mark" />
      <div className="footer__legal">
        <span>© 2026 LitOptix. All rights reserved.</span>
        <span>Trial presentation · Litigation graphics · Courtroom technology</span>
      </div>
    </footer>
  );
}
