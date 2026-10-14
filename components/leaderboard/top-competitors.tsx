"use client";

import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import type { CompetitorStanding } from "@/lib/types";
import { formatNullableNumber, formatNumber } from "@/lib/utils";

interface TopCompetitorsProps {
  disciplineName: string;
  year: number;
  competitors: CompetitorStanding[];
  onSelect: (competitor: CompetitorStanding) => void;
  idpaPodium: boolean;
  selectedCompetitorName: string | null;
}

interface IdpaCompetitorEntryProps {
  competitor: CompetitorStanding;
  rank: number;
  maxScore: number;
  selected: boolean;
  onSelect: (competitor: CompetitorStanding) => void;
}

function IdpaPodiumCard({ competitor, rank, maxScore, selected, onSelect }: IdpaCompetitorEntryProps) {
  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(competitor)}
        aria-label={`Szezonranglista, ${rank}. hely: ${competitor.competitorName}; ${formatNumber(competitor.overallScore, 0)} teljesítménypont; győzelmek: ${competitor.wins}; dobogók: ${competitor.podiums}; versenyek: ${competitor.uniqueCompetitions}; legjobb idő: ${formatNullableNumber(competitor.fastestTime, 2)}.`}
        aria-pressed={selected}
        className={`idpa-podium-card idpa-podium-card-${rank}`}
      >
        <span className="idpa-podium-place">Szezonranglista · {String(rank).padStart(2, "0")}</span>
        <span className="idpa-podium-score">{formatNumber(competitor.overallScore, 0)}</span>
        <span className="idpa-podium-score-label">Teljesítménypontszám</span>
        <span className="idpa-podium-competitor">{competitor.competitorName}</span>
        <span className="idpa-podium-club">{competitor.club ?? "Nincs egyesületi adat"}</span>
        <span className="score-track idpa-podium-track" aria-hidden="true">
          <span style={{ width: `${Math.max(0, Math.min((competitor.overallScore / maxScore) * 100, 100))}%` }} />
        </span>
        <span className="idpa-podium-facts" aria-hidden="true">
          <span><span>Győzelmek</span><strong>{competitor.wins}</strong></span>
          <span><span>Dobogók</span><strong>{competitor.podiums}</strong></span>
          <span><span>Versenyek</span><strong>{competitor.uniqueCompetitions}</strong></span>
          <span><span>Legjobb idő</span><strong>{formatNullableNumber(competitor.fastestTime, 2)}</strong></span>
        </span>
      </button>
    </li>
  );
}

function IdpaContinuationRow({ competitor, rank, maxScore, selected, onSelect }: IdpaCompetitorEntryProps) {
  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(competitor)}
        aria-label={`${rank}. helyezett: ${competitor.competitorName}, ${formatNumber(competitor.overallScore, 0)} teljesítménypont`}
        aria-pressed={selected}
        className="editorial-row idpa-leaderboard-row w-full p-4 text-left"
      >
        <span className="flex items-start justify-between gap-3">
          <span className="flex min-w-0 items-start gap-3">
            <span className="rank-number">{String(rank).padStart(2, "0")}</span>
            <span className="min-w-0">
              <span className="block truncate font-semibold text-[var(--ink)]">{competitor.competitorName}</span>
              <span className="mt-0.5 block truncate text-sm text-[var(--ink-muted)]">
                {competitor.club ?? "Nincs egyesületi adat"}
              </span>
            </span>
          </span>
          <span className="shrink-0 text-right">
            <span className="block font-display text-2xl font-bold leading-none tabular-nums">
              {formatNumber(competitor.overallScore, 0)}
            </span>
            <span className="mt-1 block text-xs font-semibold uppercase tracking-[0.1em] text-[var(--ink-muted)]">
              Pontszám
            </span>
          </span>
        </span>
        <span className="score-track mt-3 block" aria-hidden="true">
          <span style={{ width: `${Math.max(0, Math.min((competitor.overallScore / maxScore) * 100, 100))}%` }} />
        </span>
        <span className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-[var(--ink-muted)] sm:grid-cols-4">
          <span>Győzelmek <strong className="text-[var(--ink)]">{competitor.wins}</strong></span>
          <span>Dobogók <strong className="text-[var(--ink)]">{competitor.podiums}</strong></span>
          <span>Versenyek <strong className="text-[var(--ink)]">{competitor.uniqueCompetitions}</strong></span>
          <span>Legjobb idő <strong className="text-[var(--ink)]">{formatNullableNumber(competitor.fastestTime, 2)}</strong></span>
        </span>
      </button>
    </li>
  );
}

export function TopCompetitors({
  disciplineName,
  year,
  competitors,
  onSelect,
  idpaPodium,
  selectedCompetitorName,
}: TopCompetitorsProps) {
  const maxScore = Math.max(competitors[0]?.overallScore ?? 0, 1);

  return (
    <Card className="competitor-panel">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <CardTitle className="font-display text-3xl">Élen álló versenyzők</CardTitle>
          <CardDescription className="mt-1">Magyarországi {disciplineName}-versenyek · {year}</CardDescription>
        </div>
        <p className="hidden text-right text-xs text-[var(--ink-muted)] sm:block">Összesített<br />teljesítmény</p>
      </div>
      {competitors.length ? (
        idpaPodium ? (
          <>
            <ol className="idpa-podium-grid" aria-label="A szezonranglista élmezőnye">
              {competitors.slice(0, 3).map((competitor, index) => (
                <IdpaPodiumCard
                  key={competitor.normalizedCompetitorName}
                  competitor={competitor}
                  rank={index + 1}
                  maxScore={maxScore}
                  selected={selectedCompetitorName === competitor.normalizedCompetitorName}
                  onSelect={onSelect}
                />
              ))}
            </ol>
            {competitors.length > 3 ? (
              <ol className="idpa-leaderboard-rest" start={4} aria-label="A rangsor további versenyzői">
                {competitors.slice(3).map((competitor, index) => (
                  <IdpaContinuationRow
                    key={competitor.normalizedCompetitorName}
                    competitor={competitor}
                    rank={index + 4}
                    maxScore={maxScore}
                    selected={selectedCompetitorName === competitor.normalizedCompetitorName}
                    onSelect={onSelect}
                  />
                ))}
              </ol>
            ) : null}
          </>
        ) : (
          <ol className="m-0 list-none p-0">
            {competitors.map((competitor, index) => (
              <li key={competitor.normalizedCompetitorName}>
                <button
                  type="button"
                  onClick={() => onSelect(competitor)}
                  aria-label={`${competitor.competitorName} adatlapja: ${formatNumber(competitor.overallScore, 0)} teljesítménypont`}
                  className="competitor-row editorial-row w-full p-4 text-left"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className={`rank-number ${index < 3 ? "rank-number-podium" : ""}`}>{String(index + 1).padStart(2, "0")}</span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[var(--ink)]">{competitor.competitorName}</p>
                        <p className="mt-0.5 truncate text-sm text-[var(--ink-muted)]">{competitor.club ?? "Nincs egyesületi adat"}</p>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-display text-2xl font-bold leading-none tabular-nums">{formatNumber(competitor.overallScore, 0)}</p>
                      <p className="mt-1 text-[0.62rem] font-semibold uppercase tracking-[0.1em] text-[var(--ink-muted)]">Pontszám</p>
                    </div>
                  </div>
                  <span className="score-track mt-3 block" aria-hidden="true">
                    <span style={{ width: `${Math.min((competitor.overallScore / maxScore) * 100, 100)}%` }} />
                  </span>
                  <span className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-[var(--ink-muted)] sm:grid-cols-4">
                    <span>Győzelmek <strong className="text-[var(--ink)]">{competitor.wins}</strong></span>
                    <span>Dobogók <strong className="text-[var(--ink)]">{competitor.podiums}</strong></span>
                    <span>Versenyek <strong className="text-[var(--ink)]">{competitor.uniqueCompetitions}</strong></span>
                    <span>Legjobb idő <strong className="text-[var(--ink)]">{formatNullableNumber(competitor.fastestTime, 2)}</strong></span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        )
      ) : (
        <p className="border-y border-[var(--rule)] py-8 text-sm text-[var(--ink-muted)]" role="status">
          A megadott szűrőknek egyetlen versenyző sem felel meg. A szezonrangsor megjelenítéséhez módosítsa a fenti szűrőket.
        </p>
      )}
    </Card>
  );
}
