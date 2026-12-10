"use client";

import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowUpRight } from "lucide-react";

import { SectionChart } from "@/components/charts/section-chart";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { IpscListNavigation, IpscListSearch, useIpscList } from "@/components/dashboard/ipsc-list-controls";
import { IpscWrappedStudio } from "@/components/dashboard/ipsc-wrapped-studio";
import { SectionHeading } from "@/components/dashboard/section-heading";
import { SiteFooter } from "@/components/layout/site-footer";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import {
  axisStroke,
  chartPalette,
  gridStroke,
  tooltipStyle,
} from "@/lib/chart-theme";
import { methodologyPath } from "@/lib/discipline-paths";
import {
  rankIpscResults,
  type IpscDistributionEntry,
  type IpscLeaderboardEntry,
  type IpscMatchResult,
  type IpscStatistics,
} from "@/lib/ipsc-statistics";
import type {
  CompetitionDiscoveryFile,
  QualityFile,
  ResultsFile,
} from "@/lib/types";
import { formatDate, formatNumber } from "@/lib/utils";
import "./ipsc-dashboard.css";

interface IpscDashboardProps {
  year: number;
  availableYears: number[];
  competitionsFile: CompetitionDiscoveryFile;
  resultsFile: ResultsFile;
  qualityFile: QualityFile;
  statistics: IpscStatistics;
}

function machineDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : undefined;
}

function SeasonFact({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="hero-ledger-item">
      <dt className="hero-ledger-label">{label}</dt>
      <dd className="hero-ledger-value">
        {typeof value === "number" ? formatNumber(value) : value}
      </dd>
    </div>
  );
}

function FilteredLeaderboard({
  entries,
  onSelect,
  selectedKey,
}: {
  entries: IpscLeaderboardEntry[];
  onSelect: (entry: IpscLeaderboardEntry) => void;
  selectedKey: string | null;
}) {
  const list = useIpscList(entries, (entry) => `${entry.competitorName} ${entry.club ?? ""}`);
  const visible = list.visible;

  if (!entries.length) {
    return (
      <p
        className="border-y border-[var(--rule)] py-8 text-sm text-[var(--ink-muted)]"
        role="status"
      >
        Ehhez a szakághoz még nincs legalább két értékelhető, hivatalos
        helyezést tartalmazó eredménysor.
      </p>
    );
  }

  return (
    <>
      <IpscListSearch list={list} label="Versenyző vagy egyesület keresése" />
      {!visible.length && <p role="status" className="py-4 text-sm text-[var(--ink-muted)]">Nincs a keresésnek megfelelő versenyző.</p>}
      <ol
        className="ipsc-podium-grid"
        aria-label={`${entries[0].division} rangsorának élmezőnye`}
      >
        {visible.filter((entry) => entries.indexOf(entry) < 3).map((entry) => {
          const index = entries.indexOf(entry);
          return (
          <li key={entry.key}>
            <button
              type="button"
              onClick={() => onSelect(entry)}
              aria-label={`${index + 1}. hely a rangsorban: ${entry.competitorName}, ${formatNumber(entry.averagePercentile, 1)} százalékos átlagos helyezési percentilis. Értékelhető versenyek: ${entry.matchCount}; győzelmek: ${entry.wins}; dobogók: ${entry.podiums}; legjobb helyezés: ${entry.bestPlacement}.`}
              aria-pressed={selectedKey === entry.key}
              className={`ipsc-podium-card ipsc-podium-card-${index + 1}`}
            >
              <span className="ipsc-podium-place">
                Szezonranglista · {String(index + 1).padStart(2, "0")}
              </span>
              <span className="ipsc-podium-percentile">
                {formatNumber(entry.averagePercentile, 1)}%
              </span>
              <span className="ipsc-podium-score-label">
                Átlagos helyezési percentilis
              </span>
              <span className="ipsc-podium-competitor">
                {entry.competitorName}
              </span>
              <span className="ipsc-podium-club">
                {entry.club ?? "Nincs egyesületi adat"}
              </span>
              <span
                className="score-track ipsc-podium-track"
                aria-hidden="true"
              >
                <span
                  style={{
                    width: `${Math.max(0, Math.min(entry.averagePercentile, 100))}%`,
                  }}
                />
              </span>
              <span className="ipsc-podium-facts" aria-hidden="true">
                <span>
                  <span>Értékelhető versenyek</span>
                  <strong>{formatNumber(entry.matchCount)}</strong>
                </span>
                <span>
                  <span>Győzelmek</span>
                  <strong>{formatNumber(entry.wins)}</strong>
                </span>
                <span>
                  <span>Dobogók</span>
                  <strong>{formatNumber(entry.podiums)}</strong>
                </span>
                <span>
                  <span>Legjobb helyezés</span>
                  <strong>{entry.bestPlacement}.</strong>
                </span>
              </span>
            </button>
          </li>
          );
        })}
      </ol>
      {visible.some((entry) => entries.indexOf(entry) >= 3) ? (
        <ol
          className="ipsc-leaderboard-rest"
          aria-label="A rangsor további versenyzői"
        >
          {visible.filter((entry) => entries.indexOf(entry) >= 3).map((entry) => {
            const index = entries.indexOf(entry);
            return (
            <li key={entry.key}>
              <button
                type="button"
                onClick={() => onSelect(entry)}
                aria-label={`${index + 1}. hely a rangsorban: ${entry.competitorName}`}
                aria-pressed={selectedKey === entry.key}
                className="editorial-row ipsc-leaderboard-row w-full p-4 text-left"
              >
                <span className="flex items-start justify-between gap-4">
                  <span className="flex min-w-0 items-start gap-3">
                    <span className="rank-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-[var(--ink)]">
                        {entry.competitorName}
                      </span>
                      <span className="mt-0.5 block truncate text-sm text-[var(--ink-muted)]">
                        {entry.club ?? "Nincs egyesületi adat"}
                      </span>
                    </span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block font-display text-2xl font-bold leading-none tabular-nums">
                      {formatNumber(entry.averagePercentile, 1)}%
                    </span>
                    <span className="mt-1 block text-xs font-semibold uppercase tracking-[0.1em] text-[var(--ink-muted)]">
                      Átlagos helyezési percentilis
                    </span>
                  </span>
                </span>
                <span className="score-track mt-3 block" aria-hidden="true">
                  <span
                    style={{
                      width: `${Math.max(0, Math.min(entry.averagePercentile, 100))}%`,
                    }}
                  />
                </span>
                <span className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-[var(--ink-muted)] sm:grid-cols-4">
                  <span>
                    Értékelhető verseny{" "}
                    <strong className="text-[var(--ink)]">
                      {entry.matchCount}
                    </strong>
                  </span>
                  <span>
                    Győzelem{" "}
                    <strong className="text-[var(--ink)]">{entry.wins}</strong>
                  </span>
                  <span>
                    Dobogó{" "}
                    <strong className="text-[var(--ink)]">
                      {entry.podiums}
                    </strong>
                  </span>
                  <span>
                    Legjobb helyezés{" "}
                    <strong className="text-[var(--ink)]">
                      {entry.bestPlacement}.
                    </strong>
                  </span>
                </span>
              </button>
            </li>
            );
          })}
        </ol>
      ) : null}
      <IpscListNavigation list={list} label={`${entries[0].division} rangsora`} />
    </>
  );
}

function resultDisplay(result: IpscMatchResult) {
  if (result.resultPercentage !== undefined)
    return `${formatNumber(result.resultPercentage, 2)}%`;
  return result.rawResult || "Nincs közölt érték";
}

function DivisionRankings({
  divisions,
  entries,
  selectedKey,
  onSelect,
}: {
  divisions: string[];
  entries: IpscLeaderboardEntry[];
  selectedKey: string | null;
  onSelect: (entry: IpscLeaderboardEntry) => void;
}) {
  const list = useIpscList(divisions, (division) => division);
  return (
    <>
      <IpscListSearch list={list} label="Divízió keresése" />
      <div className="space-y-10">
        {list.visible.map((division) => (
          <section key={division} aria-labelledby={`division-${encodeURIComponent(division)}`}>
            <h3 id={`division-${encodeURIComponent(division)}`} className="mb-4 font-display text-3xl font-bold">
              {division}
            </h3>
            <FilteredLeaderboard
              entries={entries.filter((entry) => entry.division === division)}
              selectedKey={selectedKey}
              onSelect={onSelect}
            />
          </section>
        ))}
      </div>
      {!list.visible.length && <p role="status" className="py-4 text-sm text-[var(--ink-muted)]">Nincs a keresésnek megfelelő divízió.</p>}
      <IpscListNavigation list={list} label="Divíziók" />
    </>
  );
}

function QualityWarnings({ title, errors }: { title: string; errors: string[] }) {
  const list = useIpscList(errors, (error) => error);
  if (!errors.length) return null;
  return (
    <Card className="quality-warning mb-6">
      <CardTitle>{title}</CardTitle>
      <IpscListSearch list={list} label="Figyelmeztetések keresése" />
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
        {list.visible.map((error, index) => <li key={`${error}-${index}`}>{error}</li>)}
      </ul>
      {!list.visible.length && <p role="status" className="py-4 text-sm">Nincs a keresésnek megfelelő figyelmeztetés.</p>}
      <IpscListNavigation list={list} label={title} />
    </Card>
  );
}

function DistributionList({ title, items }: { title: string; items: IpscDistributionEntry[] }) {
  const list = useIpscList(items, (item) => item.value);
  return (
    <div className="min-w-0">
      <h4 className="mb-3 text-sm font-semibold text-[var(--ink)]">{title}</h4>
      <IpscListSearch list={list} label={`${title} keresése`} />
      <dl className="space-y-3">
        {list.visible.map((item) => (
          <div key={item.value} className="flex items-baseline justify-between gap-2 border-b border-[var(--rule)] pb-2 text-sm">
            <dt className="min-w-0 break-words text-[var(--ink-muted)]">{item.value}</dt>
            <dd className="shrink-0 tabular-nums">{formatNumber(item.entries)}</dd>
          </div>
        ))}
      </dl>
      {!list.visible.length && <p role="status" className="text-sm text-[var(--ink-muted)]">Nincs adat.</p>}
      <IpscListNavigation list={list} label={title} />
    </div>
  );
}

function CompetitionList({ competitions }: { competitions: IpscStatistics["competitions"] }) {
  const list = useIpscList(competitions, (competition) =>
    `${competition.name} ${competition.location ?? ""} ${competition.level ?? ""}`,
  );
  if (!competitions.length) {
    return <p className="border-y border-[var(--rule)] py-10 text-sm text-[var(--ink-muted)]">Ehhez a szezonhoz nem található versenyadat.</p>;
  }
  return (
    <>
      <IpscListSearch list={list} label="Verseny, helyszín vagy szint keresése" />
      <ol className="competition-list">
        {list.visible.map((competition) => (
          <li key={competition.id} className="competition-entry">
            <div className="competition-date"><time dateTime={machineDate(competition.date)}>{formatDate(competition.date)}</time></div>
            <div className="min-w-0 flex-1">
              <h3 className="competition-name">{competition.name}</h3>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">
                {[competition.location, competition.level].filter(Boolean).join(" · ") || "A verseny szintje nincs megadva"}
              </p>
              <dl className="competition-facts">
                <div><dt>Feldolgozott sorok</dt><dd>{formatNumber(competition.resultRows)}</dd></div>
                <div><dt>Rangsorba bevont sorok</dt><dd>{formatNumber(competition.eligibleRows)}</dd></div>
                <div><dt>Divíziók</dt><dd>{competition.divisions.join(", ") || "Nincs összehasonlítható adat"}</dd></div>
              </dl>
              {competition.downloadStatus && competition.downloadStatus !== "downloaded" && (
                <p className="mt-3 break-words text-sm font-medium text-[var(--signal)]">
                  {competition.downloadStatus === "failed" ? "Az eredmény-PDF letöltése sikertelen." : "A versenyhez nem érhető el feldolgozható eredmény-PDF."}
                  {competition.downloadError ? ` ${competition.downloadError}` : ""}
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                <a href={competition.sourceUrl} target="_blank" rel="noreferrer" className="source-link">Hivatalos versenyadatok <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" /></a>
                {competition.resultPdfUrl && <a href={competition.resultPdfUrl} target="_blank" rel="noreferrer" className="source-link">Eredmény-PDF <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" /></a>}
              </div>
            </div>
          </li>
        ))}
      </ol>
      {!list.visible.length && <p role="status" className="py-4 text-sm text-[var(--ink-muted)]">Nincs a keresésnek megfelelő verseny.</p>}
      <IpscListNavigation list={list} label="Versenyek" />
    </>
  );
}

function CompetitorProfile({ entry }: { entry: IpscLeaderboardEntry | null }) {
  const list = useIpscList(entry?.results ?? [], (result) => result.competitionName);
  return (
    <Card>
      <CardTitle className="font-display text-3xl">
        {entry?.competitorName ?? "Nincs kiválasztott versenyző"}
      </CardTitle>
      <CardDescription className="mt-1">
        {entry
          ? `${entry.division} · ${entry.club ?? "Nincs egyesületi adat"}`
          : "Válasszon egy versenyzőt a divíziórangsorban."}
      </CardDescription>
      {entry ? (
        <>
          <dl className="metric-grid mt-6">
            <div className="metric-value">
              <dt className="editorial-kicker">Helyezési percentilis átlaga</dt>
              <dd>{formatNumber(entry.averagePercentile, 2)}%</dd>
            </div>
            <div className="metric-value">
              <dt className="editorial-kicker">Értékelhető versenyek</dt>
              <dd>{formatNumber(entry.matchCount)}</dd>
            </div>
            <div className="metric-value">
              <dt className="editorial-kicker">Átlagos helyezés</dt>
              <dd>{formatNumber(entry.averagePlacement, 2)}.</dd>
            </div>
            <div className="metric-value">
              <dt className="editorial-kicker">Győzelmek / dobogók</dt>
              <dd>
                {entry.wins} / {entry.podiums}
              </dd>
            </div>
          </dl>
          <div className="mt-7">
            <IpscListSearch list={list} label="Verseny keresése az előzményekben" />
          </div>
          <div className="overflow-x-auto border-t border-[var(--rule)]">
            <table className="w-full min-w-[620px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--rule)] text-xs uppercase tracking-[0.1em] text-[var(--ink-muted)]">
                  <th scope="col" className="py-3 pr-4 font-semibold">
                    Verseny
                  </th>
                  <th scope="col" className="py-3 pr-4 font-semibold">
                    Helyezés
                  </th>
                  <th scope="col" className="py-3 pr-4 font-semibold">
                    Percentilis
                  </th>
                  <th scope="col" className="py-3 pr-4 font-semibold">
                    Eredmény
                  </th>
                  <th scope="col" className="py-3 font-semibold">
                    Forrás
                  </th>
                </tr>
              </thead>
              <tbody>
                {list.visible.map((result) => (
                  <tr
                    key={`${result.competitionId}-${result.division}`}
                    className="border-b border-[var(--rule)]"
                  >
                    <td className="py-3 pr-4">
                      <span className="block font-medium text-[var(--ink)]">
                        {result.competitionName}
                      </span>
                      <time
                        className="mt-0.5 block text-xs text-[var(--ink-muted)]"
                        dateTime={machineDate(result.competitionDate)}
                      >
                        {formatDate(result.competitionDate)}
                      </time>
                    </td>
                    <td className="py-3 pr-4 tabular-nums">
                      {result.placement}.
                    </td>
                    <td className="py-3 pr-4 tabular-nums">
                      {formatNumber(result.percentile, 2)}%
                    </td>
                    <td className="py-3 pr-4 tabular-nums">
                      {resultDisplay(result)}
                    </td>
                    <td className="py-3">
                      <a
                        href={result.resultPdfUrl ?? result.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="source-link"
                      >
                        Eredmény{" "}
                        <ArrowUpRight
                          aria-hidden="true"
                          className="h-3.5 w-3.5"
                        />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!list.visible.length && <p role="status" className="py-4 text-sm text-[var(--ink-muted)]">Nincs a keresésnek megfelelő eredmény.</p>}
          <IpscListNavigation list={list} label="Versenyzői előzmények" />
        </>
      ) : (
        <p className="mt-5 text-sm text-[var(--ink-muted)]">
          A szűrők módosításával jelenítsen meg értékelhető eredményeket.
        </p>
      )}
    </Card>
  );
}

export function IpscDashboard({
  year,
  availableYears,
  competitionsFile,
  resultsFile,
  qualityFile,
  statistics,
}: IpscDashboardProps) {
  const [competitionFilter, setCompetitionFilter] = useState("all");
  const [divisionFilter, setDivisionFilter] = useState("all");
  const [clubFilter, setClubFilter] = useState("all");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const divisionOptions = useMemo(
    () => ["all", ...statistics.divisions.map((division) => division.value)],
    [statistics.divisions],
  );
  const clubOptions = useMemo(
    () => [
      "all",
      ...new Set(
        statistics.leaderboard
          .map((entry) => entry.club)
          .filter((club): club is string => Boolean(club)),
      ),
    ],
    [statistics.leaderboard],
  );
  const filteredMatchResults = useMemo(
    () =>
      statistics.leaderboard
        .flatMap((entry) => entry.results)
        .filter(
          (result) =>
            (competitionFilter === "all" ||
              result.competitionId === competitionFilter) &&
            (divisionFilter === "all" || result.division === divisionFilter) &&
            (clubFilter === "all" || result.club === clubFilter),
        ),
    [statistics.leaderboard, competitionFilter, divisionFilter, clubFilter],
  );
  const filteredLeaderboard = useMemo(
    () => rankIpscResults(filteredMatchResults),
    [filteredMatchResults],
  );
  const divisionsToShow =
    divisionFilter === "all"
      ? statistics.divisions.map(({ value }) => value)
      : [divisionFilter];
  const selectedEntry =
    filteredLeaderboard.find((entry) => entry.key === selectedKey) ??
    filteredLeaderboard[0] ??
    null;

  const divisionChart = statistics.divisions.slice(0, 10);
  const competitionChart = statistics.competitions
    .filter((competition) => competition.eligibleRows > 0)
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((competition) => ({
      name:
        competition.name.length > 24
          ? `${competition.name.slice(0, 22)}…`
          : competition.name,
      date: competition.date,
      results: competition.eligibleRows,
    }));
  const categoryChart = statistics.categories.slice(0, 8);
  const busiestCompetition = statistics.competitions.reduce<typeof statistics.competitions[number] | null>(
    (best, competition) => competition.eligibleRows > (best?.eligibleRows ?? 0) ? competition : best,
    null,
  );
  const leadingDivision = statistics.divisions[0];

  return (
    <>
      <DashboardHeader
        disciplineSlug="ipsc"
        disciplineName="IPSC"
        year={year}
        availableYears={availableYears}
        competitionOptions={statistics.competitions.map(({ id, name }) => ({
          id,
          name,
        }))}
        divisionOptions={divisionOptions}
        clubOptions={clubOptions}
        competition={competitionFilter}
        division={divisionFilter}
        club={clubFilter}
        onCompetitionChange={setCompetitionFilter}
        onDivisionChange={setDivisionFilter}
        onClubChange={setClubFilter}
      />

      <div className="dashboard-main">
        <section
          id="overview"
          data-dashboard-section
          aria-labelledby="overview-title"
          className="season-hero ipsc-overview"
        >
          <div className="season-hero-inner">
            <div>
              <h1 id="overview-title" className="hero-title">
                IPSC
                <span className="hero-title-year">{year}. évi szezon</span>
              </h1>
              <p className="hero-description">
                Divíziónként elkülönített, versenyen belüli helyezésekből
                számított szezonkimutatás, hivatalos MDLSZ-eredményjegyzékekre
                visszavezetve.
              </p>
              <div className="hero-source-line">
                <span>
                  Adatfrissítés:{" "}
                  {competitionsFile.generatedAt
                    ? formatDate(competitionsFile.generatedAt)
                    : "a dátum nem ismert"}
                </span>
                <span>
                  Összehasonlítható verseny-divízió mezők:{" "}
                  {formatNumber(statistics.comparableMatchDivisions)}
                </span>
                <span>
                  Rangsorba bevont eredménysorok:{" "}
                  {formatNumber(statistics.comparableResultRows)}
                </span>
              </div>
            </div>
            <dl
              className="hero-ledger"
              aria-label={`A ${year}. évi IPSC-szezon összesítése`}
            >
              <SeasonFact
                label="Versenyek a naptárban"
                value={statistics.competitionCount}
              />
              <SeasonFact
                label="Level 1–3 versenyek rangsorral"
                value={statistics.levelMatchCount}
              />
              <SeasonFact
                label="Rangsorolt versenyzők"
                value={
                  new Set(
                    statistics.leaderboard.map((entry) => entry.competitorKey),
                  ).size
                }
              />
              <SeasonFact
                label="Értékelhető eredmények"
                value={statistics.comparableResultRows}
              />
              <SeasonFact
                label="Divíziók"
                value={statistics.divisions.length}
              />
              <SeasonFact
                label="Képviselt egyesületek"
                value={statistics.representedClubs}
              />
            </dl>
          </div>
          <div className="ipsc-overview-highlights">
            <div className="ipsc-overview-head">
              <h2>Szezonkiemelések</h2>
              <p>Az egész szezon feldolgozott adatainak áttekintése, a jelenlegi szűrőktől függetlenül.</p>
            </div>
            <div className="ipsc-overview-stories">
              <div>
                <span>Legtöbb értékelhető eredmény egy versenyen</span>
                <strong>{busiestCompetition?.name ?? "Nincs értékelhető verseny"}</strong>
                <p>{busiestCompetition ? `${formatNumber(busiestCompetition.eligibleRows)} értékelhető eredménysor` : "Nincs összehasonlítható adat."}</p>
              </div>
              <div>
                <span>Legtöbb összehasonlítható eredménysor egy divízióban</span>
                <strong>{leadingDivision?.value ?? "Nincs divízióadat"}</strong>
                <p>{leadingDivision ? `${formatNumber(leadingDivision.entries)} eredménysor` : "Nincs összehasonlítható adat."}</p>
              </div>
              <div>
                <span>Eredményforrások feldolgozása</span>
                <strong>{formatNumber(qualityFile.quality.successfullyProcessedPdfs)} / {formatNumber(qualityFile.quality.totalPdfsDiscovered)}</strong>
                <p>feldolgozott / talált PDF · {formatNumber(qualityFile.quality.failedPdfs)} sikertelen</p>
              </div>
            </div>
            <dl className="ipsc-overview-facts">
              <div><dt>Összehasonlítható verseny-divízió mezők</dt><dd>{formatNumber(statistics.comparableMatchDivisions)}</dd></div>
              <div><dt>Rangsorba vont eredménysorok</dt><dd>{formatNumber(statistics.comparableResultRows)}</dd></div>
              <div><dt>Forrásban közölt százalék</dt><dd>{formatNumber(statistics.resultPercentagesAvailable)}</dd></div>
              <div><dt>Összevont ismétlődő sorok</dt><dd>{formatNumber(statistics.duplicateIdentityRows)}</dd></div>
            </dl>
            <p className="ipsc-overview-note">A rangsor leíró összehasonlítás, nem hivatalos bajnoki cím. A névegyezés önmagában nem igazol személyazonosságot.</p>
          </div>
        </section>

        <main id="content" tabIndex={-1} className="dashboard-content">
          <section
            id="rankings"
            data-dashboard-section
            className="dashboard-section"
            aria-labelledby="rankings-title"
          >
            <SectionHeading
              id="rankings-title"
              title="Divíziórangsorok"
              description="A sorrendet az egyes versenyek és divíziók eredménymezőjében elért helyezésből számított percentilisek átlaga adja. A divíziók eredményei külön listákban szerepelnek; ez leíró szezonrangsor, nem hivatalos bajnoki cím."
              aside={
                <a href={methodologyPath("ipsc")} className="source-link">
                  A rangsor módszertana
                </a>
              }
            />
            {divisionsToShow.length ? (
              <DivisionRankings
                key={`${competitionFilter}:${divisionFilter}:${clubFilter}`}
                divisions={divisionsToShow}
                entries={filteredLeaderboard}
                selectedKey={selectedKey}
                onSelect={(entry) => setSelectedKey(entry.key)}
              />
            ) : (
              <Card>
                <CardTitle>Nincs rangsorolható IPSC-eredmény</CardTitle>
                <CardDescription className="mt-2 leading-6">
                  A rangsor csak Level 1–3 versenyen, azonos divízióban legalább
                  két versenyző érvényes helyezéséből készül.
                </CardDescription>
              </Card>
            )}
          </section>

          <section
            id="analytics"
            data-dashboard-section
            className="dashboard-section"
            aria-labelledby="analytics-title"
          >
            <SectionHeading
              id="analytics-title"
              title="Szezonstatisztikák"
              description="A diagramok feldolgozott versenyeredményeket összesítenek; a különböző versenyek pontértékei nem kerülnek közös skálára."
            />
            <div className="grid gap-6 lg:grid-cols-2">
              <SectionChart
                title="Eredmények divíziónként"
                description="Összehasonlítható eredménysorok száma a divíziók mezőiben."
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={divisionChart}
                    margin={{ top: 12, right: 12, bottom: 28, left: 0 }}
                  >
                    <CartesianGrid stroke={gridStroke} vertical={false} />
                    <XAxis
                      dataKey="value"
                      stroke={axisStroke}
                      angle={-25}
                      textAnchor="end"
                      interval={0}
                      tick={{ fontSize: 10 }}
                    />
                    <YAxis
                      stroke={axisStroke}
                      allowDecimals={false}
                      tick={{ fontSize: 11 }}
                    />
                    <Tooltip
                      formatter={(value) => formatNumber(Number(value))}
                      contentStyle={tooltipStyle}
                    />
                    <Bar
                      dataKey="entries"
                      name="Eredménysor"
                      fill={chartPalette[0]}
                      radius={[2, 2, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </SectionChart>
              <SectionChart
                title="Értékelhető indulások versenyenként"
                description="Azok a versenyzői eredmények, amelyek érvényes helyezéssel és azonosítható divízióval rendelkeznek."
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={competitionChart}
                    margin={{ top: 12, right: 16, bottom: 48, left: 0 }}
                  >
                    <CartesianGrid stroke={gridStroke} vertical={false} />
                    <XAxis
                      dataKey="name"
                      stroke={axisStroke}
                      angle={-32}
                      textAnchor="end"
                      interval="preserveStartEnd"
                      tick={{ fontSize: 9 }}
                    />
                    <YAxis
                      stroke={axisStroke}
                      allowDecimals={false}
                      tick={{ fontSize: 11 }}
                    />
                    <Tooltip
                      labelFormatter={(_, payload) =>
                        payload?.[0]?.payload?.name ?? ""
                      }
                      formatter={(value) => formatNumber(Number(value))}
                      contentStyle={tooltipStyle}
                    />
                    <Line
                      type="monotone"
                      dataKey="results"
                      name="Értékelhető eredmény"
                      stroke={chartPalette[1]}
                      strokeWidth={2.5}
                      dot={{ r: 2.5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </SectionChart>
              <SectionChart
                title="Kategória szerinti eredmények"
                description="A hivatalos eredménylistában közölt kategória megoszlása."
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={categoryChart}
                    margin={{ top: 12, right: 12, bottom: 12, left: 0 }}
                  >
                    <CartesianGrid stroke={gridStroke} vertical={false} />
                    <XAxis
                      dataKey="value"
                      stroke={axisStroke}
                      tick={{ fontSize: 10 }}
                    />
                    <YAxis
                      stroke={axisStroke}
                      allowDecimals={false}
                      tick={{ fontSize: 11 }}
                    />
                    <Tooltip
                      formatter={(value) => formatNumber(Number(value))}
                      contentStyle={tooltipStyle}
                    />
                    <Bar
                      dataKey="entries"
                      name="Eredménysor"
                      radius={[2, 2, 0, 0]}
                    >
                      {categoryChart.map((entry, index) => (
                        <Cell
                          key={entry.value}
                          fill={chartPalette[index % chartPalette.length]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </SectionChart>
              <Card className="h-full">
                <div className="mb-4">
                  <CardTitle>Osztály és erőfaktor</CardTitle>
                  <CardDescription>A forrásból kinyert IPSC-osztályozás és erőfaktor-mezők előfordulása.</CardDescription>
                </div>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <DistributionList title="Osztály" items={statistics.classifications} />
                  <DistributionList title="Erőfaktor" items={statistics.powerFactors} />
                </div>
              </Card>
            </div>
          </section>

          <IpscWrappedStudio
            year={year}
            entries={filteredLeaderboard}
            coverage={{
              discoveredPdfs: qualityFile.quality.totalPdfsDiscovered,
              processedPdfs: qualityFile.quality.successfullyProcessedPdfs,
              failedPdfs: qualityFile.quality.failedPdfs,
            }}
          />

          <section
            id="details"
            data-dashboard-section
            className="dashboard-section"
            aria-labelledby="details-title"
          >
            <SectionHeading
              id="details-title"
              title="Versenyzői adatlap és szezonelőzmények"
              description="Válasszon versenyzőt a rangsorból a helyezések, a versenyen belüli percentilisek és az eredményforrások megtekintéséhez."
            />
            <CompetitorProfile key={selectedEntry?.key ?? "none"} entry={selectedEntry} />
          </section>

          <section id="competitions" data-dashboard-section className="dashboard-section" aria-labelledby="competitions-title">
            <SectionHeading
              id="competitions-title"
              title={`${year}. évi IPSC-versenyek`}
              description="Versenyenként feltüntetjük a feldolgozott eredménysorokat, a rangsorba bevont sorokat és az elérhető hivatalos forrásokat."
              aside={<a className="source-link" href={competitionsFile.sourceUrl} target="_blank" rel="noreferrer">MDLSZ-versenynaptár <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></a>}
            />
            <CompetitionList key={competitionFilter} competitions={competitionFilter === "all" ? statistics.competitions : statistics.competitions.filter((competition) => competition.id === competitionFilter)} />
          </section>

          <section
            id="insights"
            data-dashboard-section
            className="dashboard-section"
            aria-labelledby="insights-title"
          >
            <SectionHeading
              id="insights-title"
              title="Szezonkiemelések"
              description="Az alábbi értékek leíró összesítések a divíziónkénti eredményekről, nem hivatalos IPSC-bajnoki címek."
            />
            <Card className="editorial-panel">
              <dl className="insights-list">
                <div className="insight-entry">
                  <dt>Legtöbb összehasonlítható divízióverseny</dt>
                  <dd>{formatNumber(statistics.comparableMatchDivisions)}</dd>
                </div>
                <div className="insight-entry">
                  <dt>Rangsorba vont versenyzői eredmények</dt>
                  <dd>{formatNumber(statistics.comparableResultRows)}</dd>
                </div>
                <div className="insight-entry">
                  <dt>Eredményjegyzékben közölt százalék</dt>
                  <dd>{formatNumber(statistics.resultPercentagesAvailable)}</dd>
                </div>
                <div className="insight-entry">
                  <dt>
                    Azonos versenyzőazonosítóhoz összevont ismétlődő sorok
                  </dt>
                  <dd>{formatNumber(statistics.duplicateIdentityRows)}</dd>
                </div>
              </dl>
              <p className="mt-6 border-t border-[var(--rule)] pt-4 text-sm leading-6 text-[var(--ink-muted)]">
                A rangsorok csak azonos divíziókban és Level 1–3 versenyeken
                elért helyezéseket veszik figyelembe. A licencvizsgák és a
                hiányos eredményadatok nem befolyásolják a versenystatisztikát.
              </p>
            </Card>
          </section>

          <section
            id="data-quality"
            data-dashboard-section
            className="dashboard-section"
            aria-labelledby="quality-title"
          >
            <SectionHeading
              id="quality-title"
              title="Adatminőség és visszakövethetőség"
              description="A hiányos verseny-, divízió- és helyezésadatok nyíltan megjelennek, nem kerülnek találgatással rangsorba."
            />
            <QualityWarnings title="Versenynaptár-feldolgozási figyelmeztetések" errors={competitionsFile.errors} />
            <QualityWarnings title="PDF-feldolgozási figyelmeztetések" errors={qualityFile.errors} />
            <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
              <Card>
                <CardTitle className="font-display text-3xl">
                  Feldolgozási minőség
                </CardTitle>
                <CardDescription className="mt-1">
                  A szezon adatkinyerési folyamatának ellenőrző számai.
                </CardDescription>
                <dl className="quality-grid mt-5">
                  {[
                    ["Talált PDF-ek", qualityFile.quality.totalPdfsDiscovered],
                    [
                      "Sikeresen feldolgozott PDF-ek",
                      qualityFile.quality.successfullyProcessedPdfs,
                    ],
                    [
                      "Sikertelen PDF-feldolgozások",
                      qualityFile.quality.failedPdfs,
                    ],
                    [
                      "Kinyert adatsorok",
                      qualityFile.quality.totalExtractedRows,
                    ],
                    [
                      "Feldolgozási hibás sorok",
                      resultsFile.parsingErrors.length,
                    ],
                    [
                      "Bizonytalan névazonosítások",
                      resultsFile.ambiguousCompetitors.length,
                    ],
                  ].map(([label, value]) => (
                    <div className="metric-value" key={label as string}>
                      <dt className="editorial-kicker">{label as string}</dt>
                      <dd>{formatNumber(value as number)}</dd>
                    </div>
                  ))}
                </dl>
              </Card>
              <Card>
                <CardTitle className="font-display text-3xl">
                  Rangsorolási kizárások
                </CardTitle>
                <CardDescription className="mt-1">
                  Ezek az adatok a forrásokban megmaradnak, de a
                  divíziórangsorhoz nem elégségesek.
                </CardDescription>
                <dl className="quality-grid mt-5">
                  <div className="metric-value">
                    <dt className="editorial-kicker">
                      Nem Level 1–3 eredménysorok
                    </dt>
                    <dd>{formatNumber(statistics.rowsOutsideLevelMatches)}</dd>
                  </div>
                  <div className="metric-value">
                    <dt className="editorial-kicker">Hiányzó divízióadat</dt>
                    <dd>{formatNumber(statistics.resultsWithoutDivision)}</dd>
                  </div>
                  <div className="metric-value">
                    <dt className="editorial-kicker">
                      Hiányzó vagy érvénytelen helyezés
                    </dt>
                    <dd>{formatNumber(statistics.resultsWithoutPlacement)}</dd>
                  </div>
                  <div className="metric-value">
                    <dt className="editorial-kicker">
                      Összehasonlításra alkalmatlan mező
                    </dt>
                    <dd>
                      {formatNumber(statistics.matchDivisionsWithoutComparison)}
                    </dd>
                  </div>
                </dl>
              </Card>
            </div>
          </section>
        </main>
        <SiteFooter disciplineSlug="ipsc" year={year} />
      </div>
    </>
  );
}
