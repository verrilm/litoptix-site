import {
  cta,
  experience,
  expertise,
  faqs,
  footer,
  hero,
  intro,
  nav,
  process,
} from "@/content";
import { asset } from "@/asset";

export function Logo() {
  // Exported from Figma layer "LitOptixLogo 1".
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="logo" src={asset("/images/litoptix-logo.png")} alt="LitOptix" width={193} height={70} />
  );
}

function Dot({ size }: { size: number }) {
  return (
    <span className="dot" style={{ width: size, height: size }} aria-hidden />
  );
}

export function Nav() {
  return (
    <header className="nav">
      <a href="#top" className="nav__logo" aria-label="LitOptix home">
        <Logo />
      </a>
      <nav className="nav__links" aria-label="Main">
        {nav.links.map((l) => (
          <a key={l.href} href={l.href}>
            {l.label}
          </a>
        ))}
      </nav>
    </header>
  );
}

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
          preload="metadata"
        >
          <source src={asset(hero.video.webm)} type="video/webm" />
          <source src={asset(hero.video.mp4)} type="video/mp4" />
        </video>
      )}
      <div className="hero__shade" />
      <div className="hero__content">
        <span className="chip">
          <Dot size={14} />
          {hero.badge}
        </span>
        <h1 className="hero__title">
          {hero.title[0]}
          <br />
          {hero.title[1]}
        </h1>
        <p className="hero__body">
          {hero.body[0]} <br className="br-desktop" />
          {hero.body[1]}
        </p>
        <a href={hero.cta.href} className="chip chip--button">
          {hero.cta.label}
          <Dot size={27} />
        </a>
      </div>
    </section>
  );
}

export function Intro() {
  return (
    <section className="intro wrap" id="about">
      <div className="intro__columns">
        {intro.columns.map((c) => (
          <p key={c.slice(0, 20)}>{c}</p>
        ))}
      </div>
      <div className="intro__media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="intro__photo"
          src={asset("/images/office.jpg")}
          alt="LitOptix office"
          width={536}
          height={536}
        />
      </div>
    </section>
  );
}

export function Experience() {
  return (
    <section className="experience" id="experience">
      {experience.map((row, i) => (
        <div
          key={row.title}
          className={`exp-row wrap ${i % 2 === 1 ? "exp-row--flip" : ""}`}
        >
          <div className={`exp-row__media exp-row__media--${row.media}`} />
          <div className="exp-row__text">
            <h2 className="h2">{row.title}</h2>
            <p>{row.body}</p>
          </div>
        </div>
      ))}
    </section>
  );
}

export function Expertise() {
  return (
    <section className="expertise">
      <div className="wrap">
        <div className="expertise__head">
          <p className="eyebrow">{expertise.eyebrow}</p>
          <h2 className="h2">{expertise.title}</h2>
        </div>
        <div className="expertise__grid">
          {expertise.items.map((item) => (
            <div key={item.name} className="feature">
              <span className="feature__icon" aria-hidden>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={asset(item.icon)} alt="" width={38} height={38} />
              </span>
              <div>
                <h3>{item.name}</h3>
                <p>{item.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Process() {
  return (
    <section className="process wrap">
      <div className="process__head">
        <h2 className="h2">{process.title}</h2>
        <p>{process.body}</p>
      </div>
      <ol className="process__steps">
        {process.steps.map((s) => (
          <li key={s.name} className="step">
            <div className="step__media" />
            <h3>{s.name}</h3>
            <p>{s.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Faq() {
  return (
    <section className="faq wrap">
      <h2 className="h2">FAQs</h2>
      <div className="faq__list">
        {faqs.map((f) => (
          <details key={f.q} className="faq__item">
            <summary>
              {f.q}
              <span className="faq__icon" aria-hidden />
            </summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function Cta() {
  return (
    <section className="cta" id="contact">
      <h2 className="h2">{cta.title}</h2>
      <p>{cta.body}</p>
      <a href={cta.button.href} className="chip chip--button">
        {cta.button.label}
        <Dot size={27} />
      </a>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer__top">
          <Logo />
          <nav aria-label="Footer">
            {nav.links.map((l) => (
              <a key={l.href} href={l.href}>
                {l.label}
              </a>
            ))}
          </nav>
          <div className="footer__contact">
            <a href={`mailto:${footer.email}`}>{footer.email}</a>
            <a href={footer.phoneHref}>{footer.phone}</a>
            <span>{footer.location}</span>
          </div>
        </div>
        <p className="footer__legal">© 2026 LitOptix. All rights reserved.</p>
      </div>
    </footer>
  );
}
