import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";

import { EnglishFooter, EnglishHeader } from "@/components/layout/english-shell";
import { getDisciplinesWithData, getPublishedDisciplines } from "@/lib/data";
import { canonicalUrl, disciplinePath } from "@/lib/discipline-paths";
import { disciplineDefinitions, getDisciplineMark } from "@/lib/disciplines";
import { englishHome as t } from "@/lib/i18n";

export const metadata: Metadata = {
  title: t.title,
  description: t.description,
  alternates: {
    canonical: canonicalUrl("/en"),
    languages: { hu: canonicalUrl("/"), en: canonicalUrl("/en") },
  },
};

export default function EnglishHomePage() {
  const published = new Set(getPublishedDisciplines().map((discipline) => discipline.slug));
  const withData = new Set(getDisciplinesWithData().map((discipline) => discipline.slug));
  const number = new Intl.NumberFormat("en");

  return (
    <>
      <EnglishHeader />
      <main id="content" className="home-main">
        <div className="home-shell">
          <section className="home-intro" aria-labelledby="home-title">
            <div>
              <h1 id="home-title">{t.heading}<br /><span>{t.headingAccent}</span></h1>
              <p className="home-intro-copy">{t.intro}</p>
              <a href="#disciplines" className="range-action">
                {t.choose} <ArrowDown aria-hidden="true" size={18} />
              </a>
            </div>
            <aside className="home-source-panel" aria-label={t.sourceLabel}>
              <h2>{t.sourceHeading}</h2>
              <dl className="home-coverage">
                <div><dt>{t.disciplineCount}</dt><dd>{number.format(disciplineDefinitions.length)}</dd></div>
                <div><dt>{t.publishedCount}</dt><dd>{number.format(published.size)}</dd></div>
              </dl>
              <p>{t.sourceCopy}</p>
              <a href="https://portal.mdlsz.com/racecalendar" target="_blank" rel="noreferrer" className="source-link">
                {t.sourceLink} <ArrowUpRight aria-hidden="true" size={16} />
              </a>
            </aside>
          </section>
          <section id="disciplines" className="home-directory" aria-labelledby="disciplines-title">
            <div className="home-directory-heading">
              <h2 id="disciplines-title">{t.directoryHeading}</h2>
              <p>{t.directoryCopy}</p>
            </div>
            <p className="mb-6">{t.languageNotice}</p>
            <ul className="home-discipline-list">
              {disciplineDefinitions.map((discipline) => {
                const mark = getDisciplineMark(discipline.slug);
                if (!mark) throw new Error(`Missing official mark for ${discipline.name}.`);
                return (
                  <li key={discipline.slug} className="home-discipline-entry">
                    <a href={mark.href} target="_blank" rel="noreferrer" className="home-discipline-official" aria-label={`${discipline.name} official discipline page`}>
                      <span className="home-discipline-logo">
                        <Image src={mark.logo} width={mark.width} height={mark.height} sizes="72px" alt="" className="h-auto w-auto max-h-full max-w-full object-contain" />
                      </span>
                      <span className="home-discipline-official-label">Official <ArrowUpRight aria-hidden="true" size={12} /></span>
                    </a>
                    <Link href={disciplinePath(discipline.slug)} hrefLang="hu" className="home-discipline-link" aria-label={`${t.openHungarian}: ${discipline.name}`}>
                      <span className="home-discipline-copy">
                        <h3 lang="hu">{discipline.name}</h3>
                        <p>{published.has(discipline.slug) ? t.published : withData.has(discipline.slug) ? t.sourceOnly : t.pending}</p>
                      </span>
                      <ArrowRight aria-hidden="true" className="home-discipline-arrow" size={20} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </main>
      <EnglishFooter />
    </>
  );
}
