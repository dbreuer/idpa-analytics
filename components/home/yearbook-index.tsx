"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";

import { disciplinePath, seasonPath } from "@/lib/discipline-paths";
import type { DisciplineSlug } from "@/lib/disciplines";
import { formatNumber } from "@/lib/utils";

export interface YearbookDiscipline {
  slug: DisciplineSlug;
  name: string;
  published: boolean;
  logo?: { src: string; width: number; height: number; href: string };
  seasons: Array<{ year: number; competitions: number; results: number }>;
}

export function YearbookIndex({ disciplines }: { disciplines: YearbookDiscipline[] }) {
  const years = [...new Set(disciplines.flatMap((discipline) => discipline.seasons.map((season) => season.year)))]
    .sort((a, b) => b - a);
  const [selectedYear, setSelectedYear] = useState(years[0]);
  const available = disciplines.flatMap((discipline) => {
    const season = discipline.seasons.find((entry) => entry.year === selectedYear);
    return season ? [{ discipline, season }] : [];
  });
  const analytics = available.filter(({ discipline }) => discipline.published);

  return (
    <div className="yearbook-shell">
      <section className="yearbook-intro" aria-labelledby="home-title">
        <div>
          <h1 id="home-title">A szezonod.<br /><span>Számokban.</span></h1>
          <p>
            Versenyek, eredmények és szezonstatisztikák az MDLSZ hivatalos
            forrásai alapján. Minden szakág a saját szabályai szerint.
          </p>
          <a className="range-action" href="#yearbook-chapters">
            Az évkönyv megnyitása <ArrowDown aria-hidden="true" size={18} />
          </a>
        </div>
        <aside className="yearbook-season" aria-label="Szezon kiválasztása">
          {years.length ? (
            <>
              <label htmlFor="yearbook-year">Válassz szezont</label>
              <select id="yearbook-year" value={selectedYear} onChange={(event) => setSelectedYear(Number(event.target.value))}>
                {years.map((year) => <option key={year} value={year}>{year}</option>)}
              </select>
            </>
          ) : <p>Még nincs feldolgozott szezon.</p>}
          <p aria-live="polite">
            {years.length
              ? `${formatNumber(available.length)} szakág rendelkezik feldolgozott adattal a kiválasztott évben.`
              : "A szezonok a forrásadatok feldolgozása után jelennek meg."}
          </p>
          <a href="https://portal.mdlsz.com/racecalendar" target="_blank" rel="noreferrer" className="source-link">
            MDLSZ versenynaptár <ArrowUpRight aria-hidden="true" size={16} />
          </a>
        </aside>
      </section>

      <section id="yearbook-chapters" className="yearbook-chapters" aria-labelledby="chapters-title">
        <div className="yearbook-section-heading">
          <div>
            <h2 id="chapters-title">{selectedYear ? `${selectedYear}. évi évkönyv` : "Szezonévkönyv"}</h2>
            <p>A kiválasztott év forrásalapú fejezetei.</p>
          </div>
          <span>Az eredmények szakáganként elkülönülnek.</span>
        </div>
        <div className="yearbook-chapter-grid">
          <section aria-labelledby="yearbook-disciplines-title">
            <h3 id="yearbook-disciplines-title">Szakágak</h3>
            <p>Szezonok és rendelkezésre álló eredmények.</p>
            <ul>
              {available.map(({ discipline, season }) => (
                <li key={discipline.slug}>
                  <Link href={seasonPath(discipline.slug, season.year)}>
                    <span><strong>{discipline.name}</strong><small>{discipline.published ? "Szezonstatisztikák" : "Forráseredmények"}</small></span>
                    <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
            {!available.length && <p>Ebben az évben nincs elérhető szakági szezon.</p>}
          </section>
          <section aria-labelledby="yearbook-competitions-title">
            <h3 id="yearbook-competitions-title">Versenyek</h3>
            <p>Versenynaptár és eredményforrások.</p>
            <ul>
              {available.map(({ discipline, season }) => (
                <li key={discipline.slug}>
                  <Link href={seasonPath(discipline.slug, season.year, discipline.published ? "#competitions" : "")}>
                    <span><strong>{discipline.name}</strong><small>{formatNumber(season.competitions)} verseny</small></span>
                    <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
            {!available.length && <p>Nincsenek elérhető versenyadatok.</p>}
          </section>
          <section aria-labelledby="yearbook-people-title">
            <h3 id="yearbook-people-title">Versenyzők és egyesületek</h3>
            <p>A szezonok meglévő részvételi és versenyzői nézetei.</p>
            <ul>
              {analytics.map(({ discipline, season }) => (
                <li key={discipline.slug}>
                  <Link href={seasonPath(discipline.slug, season.year, "#details")}>
                    <span><strong>{discipline.name}</strong><small>{formatNumber(season.results)} eredménysor</small></span>
                    <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
            {!analytics.length && <p>Ebben az évben nincs elérhető versenyzői nézet.</p>}
            <p className="yearbook-identity-note">Az eredménysorok száma nem azonos a versenyzők számával; a névegyezés önmagában nem igazol személyazonosságot.</p>
          </section>
        </div>
      </section>

      <section id="disciplines" className="home-directory" aria-labelledby="disciplines-title">
        <div className="home-directory-heading">
          <h2 id="disciplines-title">Összes szakág</h2>
          <p>Az elérhető szezonok és források szakáganként.</p>
        </div>
        <ul className="home-discipline-list">
          {disciplines.map((discipline) => (
            <li key={discipline.slug} className="home-discipline-entry">
              {discipline.logo && (
                <a href={discipline.logo.href} target="_blank" rel="noreferrer" className="home-discipline-official" aria-label={`${discipline.name} hivatalos szakági oldala`}>
                  <span className="home-discipline-logo">
                    <Image src={discipline.logo.src} width={discipline.logo.width} height={discipline.logo.height} sizes="72px" alt="" className="h-auto w-auto max-h-full max-w-full object-contain" />
                  </span>
                  <span className="home-discipline-official-label">Hivatalos <ArrowUpRight aria-hidden="true" size={12} /></span>
                </a>
              )}
              <Link href={disciplinePath(discipline.slug)} className="home-discipline-link" aria-label={`${discipline.name} szakági oldal megnyitása`}>
                <span className="home-discipline-copy">
                  <h3>{discipline.name}</h3>
                  <p>{discipline.published ? "Eredmények és szezonstatisztikák" : discipline.seasons.length ? "Forrásalapú eredménykimutatás" : "Az adatfeldolgozás előkészítés alatt áll"}</p>
                </span>
                <ArrowRight aria-hidden="true" className="home-discipline-arrow" size={20} />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
