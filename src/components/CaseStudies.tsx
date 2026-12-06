"use client";

import { useMemo, useState } from "react";
import { caseStudies } from "@/content";
import { asset } from "@/asset";

type Key = (typeof caseStudies.filters)[number]["key"];
type Item = (typeof caseStudies.items)[number] & { logo?: string };

/** Dark grid of case cards with search and filters, after Harvey's customer stories. */
export default function CaseStudies() {
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<Record<Key, string>>({ practice: "", court: "", location: "" });

  const options = useMemo(() => {
    const o = {} as Record<Key, string[]>;
    caseStudies.filters.forEach((f) => {
      o[f.key] = Array.from(new Set(caseStudies.items.map((i: Item) => i[f.key]))).sort();
    });
    return o;
  }, []);

  const q = query.trim().toLowerCase();
  const shown = caseStudies.items.filter(
    (i: Item) =>
      (!q || `${i.mark} ${i.title} ${i.search} ${i.practice} ${i.court} ${i.location}`.toLowerCase().includes(q)) &&
      caseStudies.filters.every((f) => !picked[f.key] || i[f.key] === picked[f.key]),
  );

  return (
    <section className="cases" id="case-studies">
      <h2 className="cases__title h2">
        <span data-split>{caseStudies.title}</span>{" "}
        <span className="cases__sub" data-split style={{ ["--d" as string]: "160ms" }}>
          {caseStudies.sub}
        </span>
      </h2>

      <div className="cases__filters" data-reveal>
        <label className="field field--search">
          <span className="sr-only">Search all case studies</span>
          <input
            type="search"
            placeholder="Search all case studies"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <svg viewBox="0 0 24 24" aria-hidden>
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="M15.5 15.5 20 20" />
          </svg>
        </label>
        {caseStudies.filters.map((f) => (
          <label key={f.key} className="field">
            <span className="sr-only">{f.label}</span>
            <select
              value={picked[f.key]}
              onChange={(e) => setPicked((p) => ({ ...p, [f.key]: e.target.value }))}
              data-empty={picked[f.key] ? undefined : ""}
            >
              <option value="">{f.label}</option>
              {options[f.key].map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="m7 10 5 5 5-5" />
            </svg>
          </label>
        ))}
      </div>

      <div className="cases__grid" data-crop-group>
        {shown.map((c: Item) => (
          <a key={c.title} href={c.href} className="case">
            <span className="case__tile">
              {c.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="case__logo" src={asset(c.logo)} alt={c.mark} />
              ) : (
                <span className="case__mark">{c.mark}</span>
              )}
              <span className="case__meta">
                {c.practice} · {c.court} · {c.location}
              </span>
            </span>
            <span className="case__title">{c.title}</span>
          </a>
        ))}
        {shown.length === 0 && <p className="cases__empty">No case studies match those filters.</p>}
      </div>
    </section>
  );
}
