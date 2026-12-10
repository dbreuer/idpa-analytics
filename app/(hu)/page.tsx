import type { Metadata } from "next";

import { YearbookIndex } from "@/components/home/yearbook-index";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { getAvailableYears, loadDashboardData } from "@/lib/data";
import { disciplineDefinitions, getDisciplineMark } from "@/lib/disciplines";
import "../yearbook.css";

export const metadata: Metadata = {
  title: "Range Journal Statistics | Magyar sportlövészeti eredmények és ranglisták",
  description: "Az MDLSZ szakágainak szezononkénti versenyeredményei és statisztikái, visszakövethető forrásadatokkal.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  const disciplines = disciplineDefinitions.map((discipline) => {
    const mark = getDisciplineMark(discipline.slug);
    return {
      slug: discipline.slug,
      name: discipline.name,
      published: discipline.published,
      logo: mark ? { src: mark.logo, width: mark.width, height: mark.height, href: mark.href } : undefined,
      seasons: getAvailableYears(discipline.slug).map((year) => {
        const data = loadDashboardData(discipline.slug, year);
        return {
          year,
          competitions: data.competitionsFile.competitions.length,
          results: data.resultsFile.results.length,
        };
      }),
    };
  });

  return (
    <>
      <SiteHeader />
      <main id="content" className="home-main">
        <YearbookIndex disciplines={disciplines} />
      </main>
      <SiteFooter />
    </>
  );
}
