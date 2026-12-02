import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";

import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { disciplinePath } from "@/lib/discipline-paths";
import { disciplineDefinitions, getDisciplineMark } from "@/lib/disciplines";
import { getDisciplinesWithData, getPublishedDisciplines } from "@/lib/data";

export const metadata: Metadata = {
  title: "Range Journal Statistics | Magyar sportlövészeti eredmények és ranglisták",
  description: "Az MDLSZ szakágainak szezononkénti versenyeredményei és statisztikái, visszakövethető forrásadatokkal.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  const published = new Set(getPublishedDisciplines().map((discipline) => discipline.slug));
  const withSeasonData = new Set(getDisciplinesWithData().map((discipline) => discipline.slug));

  return (
    <>
      <SiteHeader />
      <main id="content" className="home-main">
        <div className="home-shell">
          <section className="home-intro" aria-labelledby="home-title">
            <div>
              <h1 id="home-title">A szezonod.<br /><span>Számokban.</span></h1>
              <p className="home-intro-copy">
                Szezonrangsorok és versenystatisztikák az MDLSZ hivatalos adatforrásai alapján. Minden szakág a saját eredményei és szabályrendszere szerint jelenik meg.
              </p>
              <a href="#disciplines" className="range-action">
                Szakág kiválasztása <ArrowDown aria-hidden="true" size={18} />
              </a>
            </div>
            <aside className="home-source-panel" aria-label="Az adatok háttere">
              <h2>Eredményekből<br />átlátható teljesítmény.</h2>
              <dl className="home-coverage">
                <div><dt>MDLSZ-szakág</dt><dd>{disciplineDefinitions.length}</dd></div>
                <div><dt>Statisztikai oldal</dt><dd>{published.size}</dd></div>
              </dl>
              <p>Hivatalos versenynaptár. Eredeti eredményjegyzékek. Visszakövethető számítások.</p>
              <a href="https://portal.mdlsz.com/racecalendar" target="_blank" rel="noreferrer" className="source-link">
                Az adatok forrása <ArrowUpRight aria-hidden="true" size={16} />
              </a>
            </aside>
          </section>
          <section id="disciplines" className="home-directory" aria-labelledby="disciplines-title">
            <div className="home-directory-heading">
              <h2 id="disciplines-title">Válassz szakágat</h2>
              <p>A saját sportod. A saját szabályai szerint.</p>
            </div>
            <ul className="home-discipline-list">
              {disciplineDefinitions.map((discipline) => {
                const mark = getDisciplineMark(discipline.slug);
                if (!mark) return null;
                const isPublished = published.has(discipline.slug);
                const content = (
                  <>
                      <span className="home-discipline-logo">
                        <Image
                          src={mark.logo}
                          width={mark.width}
                          height={mark.height}
                          sizes="72px"
                          alt=""
                          className="h-auto w-auto max-h-full max-w-full object-contain"
                        />
                      </span>
                      <span className="home-discipline-copy">
                          <h3>{discipline.name}</h3>
                          <p>
                            {isPublished
                              ? discipline.analytics === "ipsc" || discipline.analytics === "imssu" || discipline.analytics === "steel-challenge"
                                ? "Divíziórangsorok és szezonstatisztikák"
                                : discipline.analytics === "gyorskombinalt"
                                  ? "Részvételi statisztikák és forráseredmények"
                                : "Eredmények és szezonranglisták"
                              : withSeasonData.has(discipline.slug)
                                ? "Forrásalapú eredménykimutatás"
                                : "Az adatfeldolgozás előkészítés alatt áll"}
                          </p>
                      </span>
                      <ArrowRight aria-hidden="true" className="home-discipline-arrow" size={20} />
                  </>
                );

                return (
                  <li key={discipline.slug} className="min-w-0">
                    <Link
                      href={disciplinePath(discipline.slug)}
                      className="home-discipline-link"
                      aria-label={`${discipline.name} szakági oldal megnyitása`}
                    >
                      {content}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
