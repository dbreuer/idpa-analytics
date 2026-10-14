"use client";

import { useState, useSyncExternalStore } from "react";
import { ArrowDownToLine, ArrowUpRight, Copy, Printer, Search } from "lucide-react";

import { SectionHeading } from "@/components/dashboard/section-heading";
import { Button } from "@/components/ui/button";
import { publicIpscResultSignature, type IpscLeaderboardEntry } from "@/lib/ipsc-statistics";
import { formatNumber } from "@/lib/utils";

const themes = [
  { id: "signal", name: "Signal", background: "--background", panel: "--paper", accent: "--signal", secondary: "--secondary" },
  { id: "podium", name: "Dobogó", background: "--background", panel: "--paper-raised", accent: "--tertiary", secondary: "--signal-dark" },
  { id: "optics", name: "Optics", background: "--paper-deep", panel: "--paper", accent: "--secondary", secondary: "--tertiary" },
  { id: "carbon", name: "Carbon", background: "--background", panel: "--paper-raised", accent: "--ink-muted", secondary: "--signal" },
] as const;

type ThemeId = (typeof themes)[number]["id"];
type ExportFormat = "story" | "banner";

interface WrappedCoverage {
  discoveredPdfs: number;
  processedPdfs: number;
  failedPdfs: number;
}

function subscribeToShareUrl(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
}

function getShareUrlSnapshot() {
  const params = new URLSearchParams(window.location.search);
  return JSON.stringify([
    params.get("wrapped"),
    params.get("division"),
    params.get("wrappedClub"),
    params.get("wrappedResults"),
    params.get("theme"),
  ]);
}

function cssColor(variable: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
}

function rgbaColor(color: string, alpha: number) {
  const hex = color.match(/^#([0-9a-f]{6})$/i)?.[1];
  if (hex) {
    const channels = [0, 2, 4].map((start) => Number.parseInt(hex.slice(start, start + 2), 16));
    return `rgba(${channels[0]}, ${channels[1]}, ${channels[2]}, ${alpha})`;
  }
  const channels = color.match(/[\d.]+/g)?.map(Number);
  if (!channels || channels.length < 3) {
    throw new Error("A kártyaszín nem olvasható a böngésző stílusbeállításaiból.");
  }
  return `rgba(${channels[0]}, ${channels[1]}, ${channels[2]}, ${alpha})`;
}

function wrapText(context: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && context.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    let lastLine = lines[maxLines - 1];
    while (lastLine && context.measureText(`${lastLine}…`).width > maxWidth) {
      lastLine = lastLine.slice(0, -1);
    }
    lines[maxLines - 1] = `${lastLine.trimEnd()}…`;
  }
  return lines;
}

function drawWrappedText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number,
) {
  const lines = wrapText(context, text, maxWidth, maxLines);
  lines.forEach((line, index) => context.fillText(line, x, y + index * lineHeight));
  return y + lines.length * lineHeight;
}

function drawWrappedCard(
  entry: IpscLeaderboardEntry,
  year: number,
  themeId: ThemeId,
  format: ExportFormat,
  coverage: WrappedCoverage,
) {
  const theme = themes.find((item) => item.id === themeId) ?? themes[0];
  const background = cssColor(theme.background);
  const panel = cssColor(theme.panel);
  const accent = cssColor(theme.accent);
  const secondary = cssColor(theme.secondary);
  const ink = cssColor("--ink");
  const muted = cssColor("--ink-muted");
  const canvas = document.createElement("canvas");
  canvas.width = format === "story" ? 1080 : 1920;
  canvas.height = format === "story" ? 1920 : 1080;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("A böngésző nem tudta előkészíteni a megosztható képet.");

  const { width, height } = canvas;
  const margin = width * 0.085;
  const contentWidth = width - margin * 2;
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);

  const glow = context.createRadialGradient(width * 0.84, height * 0.12, 0, width * 0.84, height * 0.12, width * 0.7);
  glow.addColorStop(0, rgbaColor(accent, 0.19));
  glow.addColorStop(1, rgbaColor(background, 0));
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);

  context.fillStyle = panel;
  context.fillRect(margin, margin, contentWidth, height - margin * 2);
  context.fillStyle = accent;
  context.fillRect(margin, margin, 9, height - margin * 2);

  context.textBaseline = "top";
  context.fillStyle = secondary;
  context.font = "700 24px Inter, sans-serif";
  context.fillText(`LÖVÉSZNAPLÓ   /   ${year} IPSC WRAPPED`, margin + 52, margin + 48);
  context.fillStyle = ink;
  context.font = "800 74px Outfit, sans-serif";
  let titleBottom: number;

  if (format === "story") {
    titleBottom = drawWrappedText(context, entry.competitorName, margin + 52, margin + 132, contentWidth - 104, 82, 2);
  } else {
    titleBottom = drawWrappedText(context, entry.competitorName, margin + 52, margin + 132, contentWidth * 0.57, 82, 2);
  }

  context.fillStyle = muted;
  context.font = "500 29px Inter, sans-serif";
  drawWrappedText(
    context,
    `${entry.division.toUpperCase()}  ·  ${entry.club ?? "NINCS EGYESÜLETI ADAT"}`,
    margin + 52,
    titleBottom + 16,
    format === "story" ? contentWidth - 104 : contentWidth * 0.57,
    36,
    1,
  );

  const scoreX = format === "story" ? margin + 52 : width - margin - contentWidth * 0.34;
  const scoreY = format === "story" ? titleBottom + 150 : margin + 168;
  context.fillStyle = accent;
  context.font = "900 164px Outfit, sans-serif";
  const scoreText = formatNumber(entry.averagePercentile, 1);
  context.fillText(scoreText, scoreX, scoreY);
  const scoreWidth = context.measureText(scoreText).width;
  context.font = "700 58px Outfit, sans-serif";
  context.fillText("%", scoreX + scoreWidth + 10, scoreY + 54);

  context.fillStyle = ink;
  context.font = "700 25px Inter, sans-serif";
  context.fillText("ÁTLAGOS HELYEZÉSI PERCENTILIS", scoreX, scoreY + 178);
  context.fillStyle = muted;
  context.font = "400 25px Inter, sans-serif";
  context.fillText("A divízión belüli versenyhelyezésekből számítva.", scoreX, scoreY + 220);

  const statsY = format === "story" ? scoreY + 340 : height * 0.59;
  const columns = format === "story" ? 2 : 4;
  const stats = [
    ["ÉRTÉKELHETŐ VERSENY", formatNumber(entry.matchCount)],
    ["GYŐZELEM", formatNumber(entry.wins)],
    ["DOBÓGÓ", formatNumber(entry.podiums)],
    ["LEGJOBB HELYEZÉS", `${formatNumber(entry.bestPlacement)}.`],
  ];
  const gap = 26;
  const cellWidth = (contentWidth - 104 - gap * (columns - 1)) / columns;
  const rows = Math.ceil(stats.length / columns);
  const cellHeight = format === "story" ? 170 : 150;

  stats.forEach(([label, value], index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const x = margin + 52 + column * (cellWidth + gap);
    const y = statsY + row * (cellHeight + 22);
    context.fillStyle = cssColor("--paper-raised");
    context.fillRect(x, y, cellWidth, cellHeight);
    context.fillStyle = muted;
    context.font = "700 19px Inter, sans-serif";
    drawWrappedText(context, label, x + 22, y + 24, cellWidth - 44, 24, 2);
    context.fillStyle = ink;
    context.font = "800 48px Outfit, sans-serif";
    context.fillText(value, x + 22, y + 78);
  });

  const footerY = statsY + rows * cellHeight + (rows - 1) * 22 + 24;
  context.fillStyle = secondary;
  context.fillRect(margin + 52, footerY, contentWidth - 104, 2);
  context.fillStyle = ink;
  context.font = "600 20px Inter, sans-serif";
  context.fillText(`${entry.matchCount} értékelhető verseny · ${year}. szezon`, margin + 52, footerY + 25);
  context.fillStyle = muted;
  context.font = "400 17px Inter, sans-serif";
  drawWrappedText(
    context,
    `Adatfedettség: ${formatNumber(coverage.processedPdfs)}/${formatNumber(coverage.discoveredPdfs)} PDF feldolgozva${coverage.failedPdfs ? ` · ${formatNumber(coverage.failedPdfs)} hibás` : ""}.`,
    margin + 52,
    footerY + 53,
    contentWidth - 104,
    23,
    2,
  );
  context.font = "400 16px Inter, sans-serif";
  drawWrappedText(
    context,
    "Tájékoztató összesítés, nem hivatalos bajnoki cím. A helyezési percentilis a divízió versenymezőnyéhez viszonyít.",
    margin + 52,
    footerY + 100,
    contentWidth - 104,
    22,
    2,
  );
  return canvas;
}

export function IpscWrappedStudio({
  year,
  entries,
  coverage,
}: {
  year: number;
  entries: IpscLeaderboardEntry[];
  coverage: WrappedCoverage;
}) {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [themeOverride, setThemeOverride] = useState<ThemeId | null>(null);
  const [exportingFormat, setExportingFormat] = useState<ExportFormat | null>(null);
  const [status, setStatus] = useState("");
  const shareUrlSnapshot = useSyncExternalStore(subscribeToShareUrl, getShareUrlSnapshot, () => "[]");
  const [sharedName, sharedDivision, sharedClub, sharedResults, sharedTheme] =
    JSON.parse(shareUrlSnapshot) as [string | null, string | null, string | null, string | null, string | null];
  const shareRequested = sharedName !== null;
  const publicIdentityMatches = shareRequested
    ? entries.filter((entry) =>
      entry.normalizedCompetitorName === sharedName
      && (!sharedDivision || entry.division === sharedDivision)
      && (!sharedClub || entry.club === sharedClub),
    )
    : [];
  const signatureMatches = sharedResults
    ? publicIdentityMatches.filter((entry) => publicIpscResultSignature(entry) === sharedResults)
    : publicIdentityMatches;
  const shareChoices = signatureMatches.length ? signatureMatches : publicIdentityMatches;
  const sharedEntry = signatureMatches.length === 1
    ? signatureMatches[0]
    : !signatureMatches.length && publicIdentityMatches.length === 1
      ? publicIdentityMatches[0]
      : null;
  const themeId = themeOverride ?? themes.find((theme) => theme.id === sharedTheme)?.id ?? "signal";
  const selectedEntry = entries.find((entry) => entry.key === selectedKey)
    ?? (shareRequested ? sharedEntry : entries[0])
    ?? null;
  const matches = query.trim()
    ? entries.filter((entry) => `${entry.competitorName} ${entry.division} ${entry.club ?? ""}`.toLocaleLowerCase("hu").includes(query.trim().toLocaleLowerCase("hu"))).slice(0, 6)
    : [];

  async function copyShareLink() {
    if (!selectedEntry) return;
    const url = new URL(window.location.href);
    url.searchParams.set("wrapped", selectedEntry.normalizedCompetitorName);
    url.searchParams.set("division", selectedEntry.division);
    if (selectedEntry.club) url.searchParams.set("wrappedClub", selectedEntry.club);
    else url.searchParams.delete("wrappedClub");
    url.searchParams.set("wrappedResults", publicIpscResultSignature(selectedEntry));
    url.searchParams.set("theme", themeId);
    try {
      await navigator.clipboard.writeText(url.toString());
      setStatus("A személyes Wrapped-link a vágólapra került.");
    } catch (error) {
      setStatus(error instanceof Error
        ? `A link másolása sikertelen: ${error.message}`
        : "A link másolása sikertelen. Ellenőrizze a böngésző vágólapengedélyét.");
    }
  }

  async function downloadCard(format: ExportFormat) {
    if (!selectedEntry || exportingFormat) return;
    setExportingFormat(format);
    try {
      await document.fonts.ready;
      const canvas = drawWrappedCard(selectedEntry, year, themeId, format, coverage);
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((result) => result ? resolve(result) : reject(new Error("A böngésző nem tudta létrehozni a PNG-fájlt.")), "image/png");
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const filename = selectedEntry.competitorName
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .toLocaleLowerCase("en");
      link.href = url;
      link.download = `ipsc-${year}-wrapped-${filename || "versenyzo"}-${format}.png`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatus(format === "story" ? "A függőleges Wrapped-kártya letöltése elindult." : "A fekvő Wrapped-kártya letöltése elindult.");
    } catch (error) {
      setStatus(error instanceof Error
        ? `A Wrapped-kártya elkészítése sikertelen: ${error.message}`
        : "A Wrapped-kártya elkészítése sikertelen.");
    } finally {
      setExportingFormat(null);
    }
  }

  function printCard() {
    if (selectedEntry) window.print();
  }

  const firstSource = selectedEntry?.results[0];
  const coverageDescription = coverage.discoveredPdfs
    ? `${formatNumber(coverage.processedPdfs)}/${formatNumber(coverage.discoveredPdfs)} PDF feldolgozva${coverage.failedPdfs ? ` · ${formatNumber(coverage.failedPdfs)} hibás` : ""}`
    : "A PDF-lefedettség nem ismert";

  return (
    <section id="wrapped" data-dashboard-section className="dashboard-section scroll-mt-[10rem]" aria-labelledby="wrapped-title">
      <SectionHeading
        id="wrapped-title"
        title="Készítsd el a szezon-Wrappeded"
        description="Válassz versenyzőt és színvilágot, majd tölts le egy megosztható kártyát a közzétett IPSC-eredményekből."
      />
      <div className="grid items-start gap-8 xl:grid-cols-[minmax(280px,0.8fr)_minmax(0,1.2fr)]">
        <div className="mx-auto w-full max-w-[360px]">
          <div
            className="relative aspect-[9/16] overflow-hidden border border-white/10 p-6 shadow-[0_18px_50px_rgba(0,0,0,0.3)]"
            style={{ background: `radial-gradient(ellipse at 90% 10%, color-mix(in srgb, var(${themes.find((theme) => theme.id === themeId)?.accent}) 24%, transparent), transparent 52%), var(${themes.find((theme) => theme.id === themeId)?.panel})` }}
            aria-label={selectedEntry ? `${selectedEntry.competitorName} Wrapped-kártya előnézete` : "Wrapped-kártya előnézete"}
          >
            {selectedEntry ? (
              <div className="flex h-full flex-col">
                <div className="mb-8 flex items-center justify-between border-b border-white/10 pb-4 text-[10px] font-bold tracking-[0.16em] text-[var(--secondary)]">
                  <span>LÖVÉSZNAPLÓ</span><span>{year} · IPSC</span>
                </div>
                <p className="break-words font-display text-3xl font-extrabold leading-tight text-[var(--ink)]">{selectedEntry.competitorName}</p>
                <p className="mt-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]">{selectedEntry.division}</p>
                <p className="mt-1 truncate text-sm text-[var(--ink-muted)]">{selectedEntry.club ?? "Nincs egyesületi adat"}</p>
                <div className="my-auto py-8">
                  <p className="font-display text-7xl font-black leading-none tabular-nums" style={{ color: `var(${themes.find((theme) => theme.id === themeId)?.accent})` }}>
                    {formatNumber(selectedEntry.averagePercentile, 1)}%
                  </p>
                  <p className="mt-4 max-w-[20ch] text-xs font-bold uppercase leading-5 tracking-[0.08em] text-[var(--ink)]">
                    Átlagos helyezési percentilis
                  </p>
                  <p className="mt-2 text-xs leading-5 text-[var(--ink-muted)]">Divízión belüli eredményekből számítva.</p>
                </div>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-5 border-t border-white/10 pt-5">
                  {[
                    ["Értékelhető verseny", selectedEntry.matchCount],
                    ["Győzelem", selectedEntry.wins],
                    ["Dobogó", selectedEntry.podiums],
                    ["Legjobb helyezés", `${selectedEntry.bestPlacement}.`],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--ink-muted)]">{label}</dt>
                      <dd className="mt-1 font-display text-2xl font-bold text-[var(--ink)]">{value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-6 border-t border-white/10 pt-4 text-[10px] leading-4 text-[var(--ink-muted)]">
                  Tájékoztató szezonösszesítés · nem hivatalos bajnoki cím
                </div>
              </div>
            ) : (
              <div className="flex h-full items-center justify-center text-center text-sm leading-6 text-[var(--ink-muted)]">
                Válassz keresési találatot a kártya előnézetéhez.
              </div>
            )}
          </div>
          {firstSource ? (
            <a
              className="source-link mt-4 inline-flex text-xs"
              href={firstSource.resultPdfUrl ?? firstSource.sourceUrl}
              target="_blank"
              rel="noreferrer"
            >
              Elsődleges hivatalos eredményforrás <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
            </a>
          ) : null}
          <p className="mt-2 text-xs text-[var(--ink-muted)]">Szezonlefedettség: {coverageDescription}</p>
        </div>

        <div className="min-w-0 space-y-8">
          {shareRequested && !selectedEntry ? (
            <div className="border-y border-[var(--rule)] py-4" aria-live="polite">
              <p className="text-sm font-semibold text-[var(--ink)]" role="status">
                {shareChoices.length
                  ? "Ez a megosztott név több versenyzőhöz tartozhat. Válaszd ki a megfelelő eredményprofilt."
                  : "A megosztott versenyző nem található a jelenlegi szűrésben. Keress rá a névre az alábbi mezőben."}
              </p>
              {shareChoices.length ? (
                <ul className="mt-3 divide-y divide-white/10 border-y border-white/10">
                  {shareChoices.map((entry) => (
                    <li key={entry.key}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedKey(entry.key);
                          setStatus("");
                        }}
                        className="flex w-full items-center justify-between gap-4 py-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--secondary)]"
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-[var(--ink)]">{entry.competitorName}</span>
                          <span className="mt-1 block truncate text-xs text-[var(--ink-muted)]">
                            {entry.division} · {entry.club ?? "Nincs egyesületi adat"} · {formatNumber(entry.matchCount)} verseny
                          </span>
                        </span>
                        <span className="shrink-0 font-display text-lg font-bold tabular-nums text-[var(--ink)]">
                          {formatNumber(entry.averagePercentile, 1)}%
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}
          <div>
            <label htmlFor="wrapped-search" className="mb-2 block text-sm font-semibold text-[var(--ink)]">
              Versenyző keresése
            </label>
            <div className="relative">
              <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
              <input
                id="wrapped-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Név, divízió vagy egyesület"
                className="w-full rounded-lg border border-white/15 bg-[var(--paper)] py-3 pl-10 pr-4 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--secondary)] focus:outline-none"
                aria-describedby="wrapped-search-help"
              />
            </div>
            <p id="wrapped-search-help" className="mt-2 text-xs leading-5 text-[var(--ink-muted)]">
              Csak az aktuális szezon szűrőinek megfelelő, rangsorolható IPSC-adatok jelennek meg.
            </p>
            {query.trim() ? (
              <ul className="mt-3 divide-y divide-white/10 border-y border-white/10">
                {matches.map((entry) => (
                  <li key={entry.key}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedKey(entry.key);
                        setQuery("");
                        setStatus("");
                      }}
                      aria-pressed={selectedEntry?.key === entry.key}
                      className="flex w-full items-center justify-between gap-4 py-3 text-left transition-colors hover:text-[var(--secondary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--secondary)]"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-[var(--ink)]">{entry.competitorName}</span>
                        <span className="mt-1 block truncate text-xs text-[var(--ink-muted)]">{entry.division} · {entry.club ?? "Nincs egyesületi adat"}</span>
                      </span>
                      <span className="shrink-0 font-display text-xl font-bold tabular-nums text-[var(--ink)]">{formatNumber(entry.averagePercentile, 1)}%</span>
                    </button>
                  </li>
                ))}
                {!matches.length ? <li className="py-4 text-sm text-[var(--ink-muted)]">Nincs egyező, rangsorolható versenyző.</li> : null}
              </ul>
            ) : null}
          </div>

          <fieldset>
            <legend className="mb-3 text-sm font-semibold text-[var(--ink)]">Kártya színvilága</legend>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {themes.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => {
                    setThemeOverride(theme.id);
                    setStatus("");
                  }}
                  aria-pressed={themeId === theme.id}
                  className="flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--secondary)]"
                  style={{
                    borderColor: themeId === theme.id ? `var(${theme.accent})` : "var(--rule)",
                    backgroundColor: themeId === theme.id ? "var(--signal-wash)" : "var(--paper)",
                    color: "var(--ink)",
                  }}
                >
                  <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: theme.accent }} aria-hidden="true" />
                  {theme.name}
                </button>
              ))}
            </div>
          </fieldset>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-[var(--ink)]">Letölthető formátumok</h3>
            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                onClick={() => void downloadCard("story")}
                disabled={!selectedEntry || Boolean(exportingFormat)}
                aria-busy={exportingFormat === "story"}
              >
                <ArrowDownToLine aria-hidden="true" className="mr-2 h-4 w-4" />
                {exportingFormat === "story" ? "Előkészítés…" : "Story PNG"}
              </Button>
              <Button
                type="button"
                onClick={() => void downloadCard("banner")}
                disabled={!selectedEntry || Boolean(exportingFormat)}
                aria-busy={exportingFormat === "banner"}
                className="border border-white/15 bg-[var(--paper-raised)] text-[var(--ink)] hover:bg-[var(--paper)]"
              >
                <ArrowDownToLine aria-hidden="true" className="mr-2 h-4 w-4" />
                {exportingFormat === "banner" ? "Előkészítés…" : "Fekvő PNG"}
              </Button>
              <Button
                type="button"
                onClick={printCard}
                disabled={!selectedEntry || Boolean(exportingFormat)}
                className="border border-white/15 bg-[var(--paper-raised)] text-[var(--ink)] hover:bg-[var(--paper)]"
              >
                <Printer aria-hidden="true" className="mr-2 h-4 w-4" />A4 / PDF
              </Button>
              <Button
                type="button"
                onClick={() => void copyShareLink()}
                disabled={!selectedEntry || Boolean(exportingFormat)}
                className="border border-white/15 bg-transparent text-[var(--ink)] hover:bg-white/5"
              >
                <Copy aria-hidden="true" className="mr-2 h-4 w-4" />Link másolása
              </Button>
            </div>
            {exportingFormat || status ? (
              <p className="mt-3 text-sm text-[var(--ink-muted)]" role="status" aria-live="polite">
                {exportingFormat ? "A kártya előkészítése folyamatban…" : status}
              </p>
            ) : null}
            <p className="mt-4 max-w-prose text-xs leading-5 text-[var(--ink-muted)]">
              Az összesítés az értékelhető Level 1–3 versenyek divízión belüli helyezéseiből készül. A percentilis nem hivatalos IPSC-pontszám vagy bajnoki cím; a megosztható kártya a szezon adatfedettségét is feltünteti.
            </p>
          </div>
        </div>
      </div>
      {selectedEntry ? (
        <div className="wrapped-print-only" aria-hidden="true">
          <article className="wrapped-print-sheet">
            <header className="wrapped-print-header">
              <p>LÖVÉSZNAPLÓ STATISZTIKA · IPSC</p>
              <p>{year}. évi szezonösszesítő</p>
            </header>
            <h1>{selectedEntry.competitorName}</h1>
            <p className="wrapped-print-identity">
              {selectedEntry.division} · {selectedEntry.club ?? "Nincs egyesületi adat"}
            </p>
            <dl className="wrapped-print-metrics">
              <div><dt>Átlagos helyezési percentilis</dt><dd>{formatNumber(selectedEntry.averagePercentile, 2)}%</dd></div>
              <div><dt>Értékelhető versenyek</dt><dd>{formatNumber(selectedEntry.matchCount)}</dd></div>
              <div><dt>Győzelem / dobogó</dt><dd>{formatNumber(selectedEntry.wins)} / {formatNumber(selectedEntry.podiums)}</dd></div>
              <div><dt>Legjobb helyezés</dt><dd>{formatNumber(selectedEntry.bestPlacement)}.</dd></div>
            </dl>
            <p className="wrapped-print-coverage">Adatfedettség: {coverageDescription}.</p>
            <p className="wrapped-print-method">
              A percentilisek a versenyenkénti, azonos divízióban elért helyezésekből készülnek. Ez tájékoztató szezonösszesítés; nem hivatalos IPSC-pontszám vagy bajnoki cím.
            </p>
            <h2>Versenyeredmények és források</h2>
            <ol className="wrapped-print-results">
              {selectedEntry.results.map((result) => {
                const sourceUrl = result.resultPdfUrl ?? result.sourceUrl;
                const publishedResult = result.resultPercentage !== undefined
                  ? `${formatNumber(result.resultPercentage, 2)}%`
                  : result.rawResult || "Nincs közölt érték";
                return (
                  <li key={result.competitionId}>
                    <h3>{result.competitionName}</h3>
                    <p>
                      <time dateTime={result.competitionDate}>{result.competitionDate}</time>
                      {" · "}Helyezés: {formatNumber(result.placement)}.
                      {" · "}Percentilis: {formatNumber(result.percentile, 2)}%
                      {" · "}Közölt eredmény: {publishedResult}
                    </p>
                    <a href={sourceUrl}>Hivatalos eredményforrás</a>
                    <span className="wrapped-print-url">{sourceUrl}</span>
                  </li>
                );
              })}
            </ol>
          </article>
        </div>
      ) : null}
    </section>
  );
}
