// All site copy lives here so it can be edited without touching layout code.
// Text follows the Figma file (LitOptix › Desktop - 1).

export const nav = {
  links: [
    { label: "About", href: "#about" },
    { label: "Services", href: "#services" },
    { label: "Case Studies", href: "#case-studies" },
    { label: "Contact", href: "#contact" },
  ],
};

export const hero = {
  badge: "Built for Trial Attorneys",
  title: ["Trial Presentation and Visual Storytelling", "for high-stakes litigation"],
  body: [
    "Our involvement in cases presented before the United States Supreme Court underscores our capability to",
    "manage the most critical and complex legal proceedings at the highest echelon.",
  ],
  cta: { label: "Schedule a Case Consultation", href: "#contact" },
  // Looping hero film (placeholder AI clips for testing): war room, hard cut to board review, loop.
  // Swap the files in public/video/ to replace it; keep it muted, under ~8 MB.
  video: { mp4: "/video/hero.mp4", poster: "/video/hero-poster.jpg" } as null | { mp4: string; poster: string },
};

export const intro = {
  title: "Who We Are",
  columns: [
    "LitOptix specializes in trial presentation services that help attorneys deliver their cases with clarity, accuracy, and professionalism. With expertise in litigation graphics, 3D animations, and trial technology support. We ensure that evidence is presented in the most compelling way possible. We provide execution so legal teams can focus on winning their case.",
    "We have worked on high-profile cases in Federal, State, and Superior courts, ensuring that every trial runs smoothly with professional-grade visuals. LitOptix transforms complex legal arguments into clear, persuasive visuals that resonate with judges and juries. From interactive exhibits to real-time courtroom support, we ensure every piece of evidence is presented with maximum impact.",
  ],
};

// Services stack. Names match Figma; each layer explains what it adds to a case.
export const services = {
  title: "Every layer of your case, built into one presentation.",
  items: [
    {
      name: "Trial Exhibits",
      body: "Every exhibit organized, called out and on screen the moment you ask for it.",
      details: ["Exhibit lists and callouts", "Real-time retrieval in court", "Impeachment-ready clips"],
    },
    {
      name: "Courtroom Technology",
      body: "Displays, switching and remote testimony, set up and tested before day one.",
      details: ["Multi-screen setups", "Remote witnesses", "Backups and on-site support"],
    },
    {
      name: "Litigation Graphics",
      body: "Timelines, chronologies and data visuals that make complex facts easy to follow.",
      details: ["Timelines and chronologies", "Financial and technical charts", "3D and medical animation"],
    },
    {
      name: "Trial Strategy Consulting",
      body: "We work alongside your trial team to shape the visual story behind your argument.",
      details: ["Visual theme development", "Mock trials and rehearsals", "Opening and closing design"],
    },
    {
      name: "Support for Legal Teams",
      body: "A dedicated project manager and specialists who stay with you from prep to verdict.",
      details: ["One project manager per case", "Hot-seat trial specialists", "Expedited timelines"],
    },
  ],
  after: "One team connecting your strategy, graphics and courtroom technology.",
};

export const experienceHead = {
  title: "Proven where the stakes are highest",
  body: "Two decades in courtrooms across the country, from single-plaintiff matters to some of the most complex litigation in the U.S.",
};

export const experience = [
  {
    title: "Proven Experience",
    body: "LitOptix brings over two decades of experience supporting high-stakes litigation, with a track record built across complex cases and demanding trial environments.",
    image: "/images/proven-1.webp",
    alt: "Pencil sketch of a senior attorney reviewing an exhibit with colleagues in a law library",
  },
  {
    title: "+1,000 Cases Supported",
    body: "From Federal to State and Superior courts, LitOptix has successfully supported more than 1,000 cases, helping legal teams present with clarity and confidence.",
    image: "/images/proven-2.webp",
    alt: "Pencil sketch of a litigation team working around a table as a timeline is pinned to trial boards",
  },
  {
    title: "Courtroom-Level Execution",
    body: "Every engagement is designed to ensure your case is delivered clearly, visually, and without disruption, so your team can stay focused on the argument.",
    image: "/images/proven-3.webp",
    alt: "Pencil sketch of an attorney presenting an exhibit on a courtroom screen while a trial technician runs the laptop",
  },
] as const;

export const expertise = {
  eyebrow: "WHY CHOOSE US?",
  title: "Expertise You Can Trust",
  items: [
    {
      icon: "/icons/01-trial-presentations.svg",
      name: "Trial Presentations",
      body: "LitOptix delivers polished, courtroom-ready trial presentations that clearly and persuasively organize and present your case.",
    },
    {
      icon: "/icons/02-trial-strategy-consulting.svg",
      name: "Trial Strategy Consulting",
      body: "LitOptix works alongside your legal team to refine case strategy, ensuring every visual and narrative element supports your argument.",
    },
    {
      icon: "/icons/03-litigation-graphics.svg",
      name: "Litigation Graphics",
      body: "LitOptix creates clear, compelling graphics that simplify complex information and make key points easy for judges and juries to understand.",
    },
    {
      icon: "/icons/04-demonstrative-evidence.svg",
      name: "Demonstrative Evidence",
      body: "LitOptix develops visual exhibits that illustrate facts, timelines, and processes to strengthen comprehension and credibility.",
    },
    {
      icon: "/icons/05-courtroom-technology.svg",
      name: "Courtroom Technology",
      body: "LitOptix manages and operates courtroom technology to ensure seamless presentation delivery without technical disruption.",
    },
    {
      icon: "/icons/06-3d-animations.svg",
      name: "3D Animations",
      body: "LitOptix produces high-impact 3D animations that reconstruct events and concepts with precision to enhance storytelling and engagement.",
    },
  ],
};

export const process = {
  title: "From first call to final verdict",
  body: "One team and one project manager, from the first call to the last day of trial. Engage us 4-6 weeks before trial, or sooner if your timeline is tight.",
  steps: [
    {
      name: "01 · Consult",
      image: "/images/process-1.webp",
      alt: "Pencil sketch of hands taking notes across a desk over an open case file",
      body: "We learn your case, your audience and your deadlines, then scope exactly what you need with a clear proposal.",
    },
    {
      name: "02 · Plan",
      image: "/images/process-2.webp",
      alt: "Pencil sketch of hands arranging notes into a timeline on a table",
      body: "Your dedicated project manager maps out exhibits, graphics, equipment and logistics with your trial team.",
    },
    {
      name: "03 · Prepare",
      image: "/images/process-3.webp",
      alt: "Pencil sketch of a hand on a laptop beside stacked exhibit binders",
      body: "We build the graphics and animations, sync the deposition clips, and rehearse with your team until every exhibit lands.",
    },
    {
      name: "04 · Present",
      image: "/images/process-4.webp",
      alt: "Pencil sketch of a hand holding a presentation clicker in a courtroom",
      body: "We set up and test the courtroom, then run every exhibit live, in real time, from openings to closings.",
    },
  ],
};

export const faqs = [
  {
    q: "How does professional trial presentation enhance case outcomes?",
    a: "Clear visuals help jurors understand and remember the evidence. With a specialist handling the technology, exhibits appear instantly, delays disappear, and you stay focused on your argument.",
  },
  {
    q: "How does LitOptix handle demonstrative evidence and illustrative aids under the Federal Rules of Evidence?",
    a: "We design exhibits with the line between demonstrative evidence and illustrative aids in mind, including FRE 107 and Rule 1006 summaries, and support your team on foundation and limiting instructions.",
  },
  {
    q: "How does LitOptix prepare deposition videos for court?",
    a: "We sync video to the transcript by page and line, prepare clips for impeachment or unavailable witnesses, improve audio and picture quality, and control playback live at trial.",
  },
  {
    q: "What materials should I send you?",
    a: "As early as possible: exhibit lists and exhibits, deposition transcripts and video, pleadings, timelines, witness and expert materials, and trial briefs. We provide a secure transfer method and confirm receipt.",
  },
  {
    q: "How much notice does LitOptix need for trial support services?",
    a: "We recommend 4–6 weeks. We can work on shorter timelines, but complex cases with many exhibits or custom graphics benefit from an earlier start.",
  },
  {
    q: "How do we get started?",
    a: "Book a consultation. We assess your needs, send a proposal, hold a planning meeting with your team, and assign a dedicated project manager who stays with you through trial.",
  },
];

// Not in Figma yet: closing call to action and footer.
export const cta = {
  title: "Have a trial coming up?",
  body: "Tell us about your case. We'll show you how to make it clear.",
  button: { label: "Schedule a Case Consultation", href: "mailto:info@LitOptix.com" },
};

export const footer = {
  email: "info@LitOptix.com",
  phone: "(888) LIT-6682",
  phoneHref: "tel:+18885486682",
  location: "Wellington, Florida · Serving trial teams nationwide",
};

// Case studies (Harvey-style grid): the four matters from litoptix.com/case-studies.
// Tiles show the firm (or case) name as type. Real firm logos need each firm's permission:
// add `logo: "/logos/<file>.svg"` to an item and the tile shows the logo instead.
export const caseStudies = {
  title: "Legal teams trust LitOptix when the stakes are highest.",
  sub: "See how they bring complex cases into focus.",
  filters: [
    { key: "practice", label: "Practice Area" },
    { key: "court", label: "Court" },
    { key: "location", label: "Location" },
  ] as const,
  items: [
    {
      mark: "Grant & Eisenhofer",
      title: "Clarity for a Chicago Jury: Grant & Eisenhofer Secures a $14M Verdict",
      search: "Oyedapo University of Chicago Hospital",
      practice: "Medical Malpractice", // TODO confirm with LitOptix: the case page doesn't name the practice area
      court: "State",
      location: "Illinois",
      href: "https://litoptix.com/grant-eisenhofer-secures-14m-verdict-award/",
    },
    {
      mark: "Davis Polk",
      title: "Five Days in Court: Supporting Davis Polk at the Purdue Pharma Confirmation Hearing",
      search: "In re Purdue Pharma bankruptcy restructuring",
      practice: "Bankruptcy",
      court: "Federal",
      location: "New York",
      href: "https://litoptix.com/in-re-purdue-pharma-bankruptcy-confirmation-hearing/",
    },
    {
      mark: "Winston & Strawn",
      title: "From a 12-Day Trial to a 9–0 Supreme Court Ruling: Cox Communications v. Sony",
      search: "Sony Music Entertainment Cox Communications copyright",
      practice: "Copyright",
      court: "Federal",
      location: "Virginia",
      href: "https://litoptix.com/sony-v-cox-communications/",
    },
    {
      mark: "Zahau v. Shacknai",
      title: "Six Weeks in San Diego: Trial Presentation in Zahau v. Shacknai",
      search: "Rebecca Zahau Adam Shacknai wrongful death",
      practice: "Wrongful Death",
      court: "State",
      location: "California",
      href: "https://litoptix.com/rebecca-zahau-vs-adam-shacknai/",
    },
  ],
};
