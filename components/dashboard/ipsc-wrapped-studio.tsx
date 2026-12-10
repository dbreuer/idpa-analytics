"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ChangeEvent } from "react";
import { ArrowDownToLine, ArrowUpRight, Copy, Printer, Search } from "lucide-react";

import { SectionHeading } from "@/components/dashboard/section-heading";
import { IpscListNavigation, IpscListSearch, useIpscList } from "@/components/dashboard/ipsc-list-controls";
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
  lines.forEach((line, index) => context.fillText(line, x, y + index * lineHeight, maxWidth));
  return y + lines.length * lineHeight;
}

function drawWrappedCard(
  entry: IpscLeaderboardEntry,
  year: number,
  themeId: ThemeId,
  format: ExportFormat,
  coverage: WrappedCoverage,
  photo: HTMLImageElement | null,
) {
  const theme = themes.find((item) => item.id === themeId) ?? themes[0];
  const background = cssColor(theme.background);
  const panel = cssColor(theme.panel);
  const accent = cssColor(theme.accent);
  const ink = cssColor("--ink");
  const muted = cssColor("--ink-muted");
  const canvas = document.createElement("canvas");
  canvas.width = format === "story" ? 1080 : 1920;
  canvas.height = format === "story" ? 1920 : 1080;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("A böngésző nem tudta előkészíteni a megosztható képet.");

  const { width, height } = canvas;
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);
  const scale = format === "story" ? 1.12 : 0.76;
  const cardWidth = 800;
  const cardHeight = 1200;
  const cardX = format === "story" ? (width - cardWidth * scale) / 2 : 130;
  const cardY = (height - cardHeight * scale) / 2;
  context.save();
  context.translate(cardX, cardY);
  context.scale(scale, scale);
  context.fillStyle = ink;
  context.beginPath();
  context.roundRect(0, 0, cardWidth, cardHeight, 42);
  context.fill();
  context.fillStyle = cssColor("--paper-deep");
  context.beginPath();
  context.roundRect(15, 15, cardWidth - 30, cardHeight - 30, 30);
  context.fill();
  context.save();
  context.beginPath();
  context.roundRect(28, 28, cardWidth - 56, cardHeight - 56, 22);
  context.clip();
  context.fillStyle = panel;
  context.fillRect(28, 28, 744, 1144);
  context.fillStyle = cssColor("--paper-deep");
  context.fillRect(28, 28, 744, 325);
  context.fillRect(28, 785, 744, 387);

  context.save();
  context.beginPath();
  context.rect(28, 305, 744, 515);
  context.clip();
  context.fillStyle = background;
  context.fillRect(28, 305, 744, 515);
  for (let index = 0; index < 14; index += 1) {
    const angle = (index / 14) * Math.PI * 2;
    context.fillStyle = index % 2 ? accent : cssColor("--paper-raised");
    context.globalAlpha = index % 2 ? 0.6 : 0.8;
    context.beginPath();
    context.moveTo(420, 560);
    context.lineTo(420 + Math.cos(angle) * 950, 560 + Math.sin(angle) * 950);
    context.lineTo(420 + Math.cos(angle + 0.16) * 950, 560 + Math.sin(angle + 0.16) * 950);
    context.closePath();
    context.fill();
  }
  context.globalAlpha = 1;
  if (photo) {
    const imageScale = Math.max(744 / photo.naturalWidth, 515 / photo.naturalHeight);
    const imageWidth = photo.naturalWidth * imageScale;
    const imageHeight = photo.naturalHeight * imageScale;
    context.drawImage(photo, 400 - imageWidth / 2, 562.5 - imageHeight / 2, imageWidth, imageHeight);
  } else {
    context.fillStyle = ink;
    context.globalAlpha = 0.12;
    context.font = "900 215px Orbitron, Montserrat, sans-serif";
    context.fillText("IPSC", 100, 495);
    context.globalAlpha = 1;
  }
  const imageShade = context.createLinearGradient(0, 620, 0, 820);
  imageShade.addColorStop(0, "rgba(27,31,34,0)");
  imageShade.addColorStop(1, "rgba(27,31,34,0.96)");
  context.fillStyle = imageShade;
  context.fillRect(28, 620, 744, 200);
  context.restore();

  context.textBaseline = "top";
  context.fillStyle = accent;
  context.font = "700 24px Montserrat, sans-serif";
  context.fillText(`RANGE JOURNAL  /  ${year} IPSC`, 60, 65);
  context.fillStyle = ink;
  context.font = "800 58px Orbitron, Montserrat, sans-serif";
  const titleBottom = drawWrappedText(context, entry.competitorName, 60, 112, 680, 70, 2);
  context.fillStyle = muted;
  context.font = "600 24px Montserrat, sans-serif";
  drawWrappedText(context, `${entry.division} · ${entry.club ?? "Nincs egyesületi adat"}`, 60, titleBottom + 10, 680, 30, 1);
  context.fillStyle = ink;
  context.font = "800 64px Orbitron, Montserrat, sans-serif";
  context.fillText(`${formatNumber(entry.averagePercentile, 1)}%`, 60, 680, 650);
  context.fillStyle = accent;
  context.font = "700 21px Montserrat, sans-serif";
  context.fillText("ÁTLAGOS HELYEZÉSI PERCENTILIS", 60, 760);
  const stats = [
    ["ÉRTÉKELHETŐ VERSENY", formatNumber(entry.matchCount)],
    ["GYŐZELEM", formatNumber(entry.wins)],
    ["DOBÓGÓ", formatNumber(entry.podiums)],
    ["LEGJOBB HELYEZÉS", `${formatNumber(entry.bestPlacement)}.`],
  ];
  stats.forEach(([label, value], index) => {
    const x = 60 + (index % 2) * 340;
    const y = 825 + Math.floor(index / 2) * 100;
    context.fillStyle = muted;
    context.font = "700 18px Montserrat, sans-serif";
    context.fillText(label, x, y, 315);
    context.fillStyle = ink;
    context.font = "800 42px Orbitron, Montserrat, sans-serif";
    context.fillText(value, x, y + 30);
  });
  context.fillStyle = muted;
  context.font = "500 17px Montserrat, sans-serif";
  const coverageText = coverage.discoveredPdfs
    ? `${formatNumber(coverage.processedPdfs)}/${formatNumber(coverage.discoveredPdfs)} PDF feldolgozva${coverage.failedPdfs ? ` · ${formatNumber(coverage.failedPdfs)} hibás` : ""}`
    : "A PDF-lefedettség nem ismert";
  drawWrappedText(context, `Adatfedettség: ${coverageText}`, 60, 1050, 680, 23, 2);
  drawWrappedText(context, "Divízión belüli helyezésekből számítva · nem hivatalos bajnoki cím", 60, 1105, 680, 23, 2);
  context.restore();
  context.restore();

  if (format === "banner") {
    context.textBaseline = "top";
    context.fillStyle = accent;
    context.font = "700 32px Montserrat, sans-serif";
    context.fillText(`RANGE JOURNAL  /  ${year} IPSC`, 840, 265);
    context.fillStyle = ink;
    context.font = "800 76px Orbitron, Montserrat, sans-serif";
    drawWrappedText(context, entry.competitorName, 840, 340, 950, 95, 2);
    context.fillStyle = muted;
    context.font = "500 30px Montserrat, sans-serif";
    drawWrappedText(context, `${entry.division} · ${entry.club ?? "Nincs egyesületi adat"}`, 840, 565, 950, 40, 2);
    context.fillStyle = accent;
    context.font = "800 100px Orbitron, Montserrat, sans-serif";
    context.fillText(`${formatNumber(entry.averagePercentile, 1)}%`, 840, 690, 950);
    context.fillStyle = ink;
    context.font = "700 24px Montserrat, sans-serif";
    context.fillText("ÁTLAGOS HELYEZÉSI PERCENTILIS", 840, 825);
  }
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
  const [themeOverride, setThemeOverride] = useState<ThemeId | null>(null);
  const [exportingFormat, setExportingFormat] = useState<ExportFormat | null>(null);
  const [status, setStatus] = useState("");
  const [photo, setPhoto] = useState<{ url: string; image: HTMLImageElement; entryKey: string } | null>(null);
  const [generatedArt, setGeneratedArt] = useState<{ url: string; image: HTMLImageElement; entryKey: string; photoUrl: string | null } | null>(null);
  const [photoConsent, setPhotoConsent] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generationStatus, setGenerationStatus] = useState("");
  const photoRequest = useRef(0);
  const generationRequest = useRef<AbortController | null>(null);
  useEffect(() => {
    return () => {
      if (photo) URL.revokeObjectURL(photo.url);
    };
  }, [photo]);
  useEffect(() => () => {
    if (generatedArt) URL.revokeObjectURL(generatedArt.url);
  }, [generatedArt]);
  useEffect(() => () => { photoRequest.current += 1; }, []);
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
  const shareList = useIpscList(shareChoices, (entry) => `${entry.competitorName} ${entry.division} ${entry.club ?? ""}`);
  const sharedEntry = signatureMatches.length === 1
    ? signatureMatches[0]
    : !signatureMatches.length && publicIdentityMatches.length === 1
      ? publicIdentityMatches[0]
      : null;
  const themeId = themeOverride ?? themes.find((theme) => theme.id === sharedTheme)?.id ?? "signal";
  const selectedEntry = entries.find((entry) => entry.key === selectedKey)
    ?? (shareRequested ? sharedEntry : entries[0])
    ?? null;
  const selectedPhoto = photo?.entryKey === selectedEntry?.key ? photo : null;
  const selectedArt = generatedArt && generatedArt.entryKey === selectedEntry?.key && generatedArt.photoUrl === (selectedPhoto?.url ?? null)
    ? generatedArt
    : null;
  useEffect(() => () => { generationRequest.current?.abort(); }, [selectedEntry?.key, selectedPhoto?.url]);
  const searchList = useIpscList(entries, (entry) => `${entry.competitorName} ${entry.division} ${entry.club ?? ""}`);
  const query = searchList.query;
  const matches = query.trim() ? searchList.visible : [];

  function clearPhoto() {
    photoRequest.current += 1;
    generationRequest.current?.abort();
    setPhoto(null);
    setPhotoConsent(false);
    setGeneratedArt(null);
    setGenerationStatus("");
  }

  async function selectPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file || !selectedEntry) return;
    generationRequest.current?.abort();
    setPhotoConsent(false);
    setGeneratedArt(null);
    const entryKey = selectedEntry.key;
    const request = ++photoRequest.current;
    const url = URL.createObjectURL(file);
    try {
      if (!file.type.startsWith("image/")) throw new Error("Válassz képfájlt.");
      const image = new Image();
      image.src = url;
      await image.decode();
      if (request !== photoRequest.current) {
        URL.revokeObjectURL(url);
        return;
      }
      setPhoto({ url, image, entryKey });
      setStatus("");
    } catch (error) {
      URL.revokeObjectURL(url);
      if (request !== photoRequest.current) return;
      setStatus(error instanceof Error
        ? `A fotó nem tölthető be: ${error.message}`
        : "A fotó nem tölthető be. Válassz másik képfájlt.");
    }
  }

  async function generateArt() {
    if (!selectedEntry || generating) return;
    const controller = new AbortController();
    generationRequest.current = controller;
    const entryKey = selectedEntry.key;
    const photoUrl = selectedPhoto?.url ?? null;
    setGenerating(true);
    setGenerationStatus("AI-kép készítése folyamatban…");
    try {
      const form = new FormData();
      if (selectedPhoto && photoConsent) {
        const image = selectedPhoto.image;
        const scale = Math.min(1, 1536 / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const context = canvas.getContext("2d");
        if (!context) throw new Error("A fotó előkészítése nem sikerült.");
        context.fillStyle = "#1b1f22";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const imageBlob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("A fotó előkészítése nem sikerült.")), "image/jpeg", 0.88);
        });
        form.append("photo", imageBlob, "portrait.jpg");
        form.append("photoConsent", "yes");
      }
      const response = await fetch("/api/wrapped-art", {
        method: "POST",
        body: form,
        signal: controller.signal,
        cache: "no-store",
        referrerPolicy: "no-referrer",
      });
      if (!response.ok) {
        const body: { error?: string } = await response.json();
        throw new Error(body.error ?? "A képgenerálás sikertelen.");
      }
      const blob = await response.blob();
      if (!["image/png", "image/jpeg", "image/webp"].includes(blob.type)) throw new Error("A szolgáltató érvénytelen képet küldött.");
      const url = URL.createObjectURL(blob);
      try {
        const image = new Image();
        image.src = url;
        await image.decode();
        if (controller.signal.aborted) {
          URL.revokeObjectURL(url);
          return;
        }
        setGeneratedArt({ url, image, entryKey, photoUrl });
      } catch (error) {
        URL.revokeObjectURL(url);
        throw error;
      }
      setGenerationStatus("Az AI-kép elkészült. A név és a számok továbbra is az eredményadatokból kerülnek a kártyára.");
    } catch (error) {
      if (!controller.signal.aborted) {
        setGenerationStatus(error instanceof Error ? `A képgenerálás sikertelen: ${error.message}` : "A képgenerálás sikertelen.");
      }
    } finally {
      if (generationRequest.current === controller) generationRequest.current = null;
      setGenerating(false);
    }
  }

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
      const canvas = drawWrappedCard(selectedEntry, year, themeId, format, coverage, selectedArt?.image ?? selectedPhoto?.image ?? null);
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
        <div className="mx-auto min-w-0 w-full max-w-[380px]">
          <div
            className="wrapped-trading-card"
            style={{ "--card-accent": `var(${themes.find((theme) => theme.id === themeId)?.accent})`, "--card-panel": `var(${themes.find((theme) => theme.id === themeId)?.panel})` } as React.CSSProperties}
            aria-label={selectedEntry ? `${selectedEntry.competitorName} Wrapped-kártya előnézete` : "Wrapped-kártya előnézete"}
          >
            {selectedEntry ? (
              <div className="wrapped-trading-card-inner">
                <header className="wrapped-card-header">
                  <p>Range Journal / {year} IPSC</p>
                  <h3>{selectedEntry.competitorName}</h3>
                  <span>{selectedEntry.division} · {selectedEntry.club ?? "Nincs egyesületi adat"}</span>
                </header>
                <div className="wrapped-card-art">
                  {selectedArt || selectedPhoto ? <div className="wrapped-card-photo" style={{ backgroundImage: `url("${(selectedArt ?? selectedPhoto)?.url}")` }} aria-label={selectedArt ? "AI által készített illusztráció" : "Kiválasztott fotó"} role="img" /> : <span aria-hidden="true" className="wrapped-card-watermark">IPSC</span>}
                  <div className="wrapped-card-score">
                    <strong>{formatNumber(selectedEntry.averagePercentile, 1)}%</strong>
                    <span>Átlagos helyezési percentilis</span>
                  </div>
                </div>
                <dl className="wrapped-card-stats">
                  {[
                    ["Értékelhető verseny", selectedEntry.matchCount],
                    ["Győzelem", selectedEntry.wins],
                    ["Dobogó", selectedEntry.podiums],
                    ["Legjobb helyezés", `${selectedEntry.bestPlacement}.`],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
                <footer className="wrapped-card-footer">Tájékoztató szezonösszesítés · nem hivatalos bajnoki cím</footer>
              </div>
            ) : (
              <div className="wrapped-card-empty">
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
                <>
                <IpscListSearch list={shareList} label="Eredményprofil keresése" />
                <ul className="mt-3 divide-y divide-white/10 border-y border-white/10">
                  {shareList.visible.map((entry) => (
                    <li key={entry.key}>
                      <button
                        type="button"
                        onClick={() => {
                          clearPhoto();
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
                {!shareList.visible.length && <p role="status" className="py-4 text-sm text-[var(--ink-muted)]">Nincs egyező eredményprofil.</p>}
                <IpscListNavigation list={shareList} label="Megosztott eredményprofilok" />
                </>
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
                onChange={(event) => searchList.setQuery(event.target.value)}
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
                        clearPhoto();
                        setSelectedKey(entry.key);
                        searchList.setQuery("");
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
            {query.trim() ? <IpscListNavigation list={searchList} label="Versenyzőkeresés" /> : null}
          </div>

          <div>
            <label htmlFor="wrapped-photo" className="mb-2 block text-sm font-semibold text-[var(--ink)]">
              Saját fotó <span className="font-normal text-[var(--ink-muted)]">(opcionális)</span>
            </label>
            <input id="wrapped-photo" type="file" accept="image/*" disabled={!selectedEntry} onChange={(event) => void selectPhoto(event)} className="wrapped-photo-input" />
            <p className="mt-2 text-xs leading-5 text-[var(--ink-muted)]">
              A fotó a böngészőben marad, kivéve ha külön hozzájárulsz az AI-generáláshoz. A megosztott link nem tartalmazza.
            </p>
            {selectedPhoto ? <button type="button" onClick={clearPhoto} className="source-link mt-2 text-xs">Fotó eltávolítása</button> : null}
          </div>

          {process.env.NODE_ENV === "development" ? (
            <div className="wrapped-ai-controls">
              <h3 className="text-sm font-semibold text-[var(--ink)]">AI-kártyakép</h3>
              <p className="mt-2 text-xs leading-5 text-[var(--ink-muted)]">
                A kép a Vercel AI Gateway és a ByteDance Seedream modellje segítségével készül, a rendelkezésre álló AI Gateway-krediteket használva. A név, egyesület és eredmények nem kerülnek a szolgáltatóhoz. Az illusztráció pontatlan lehet, és nem bizonyítja a versenyző személyazonosságát.
              </p>
              {selectedPhoto ? (
                <label className="wrapped-ai-consent">
                  <input type="checkbox" checked={photoConsent} onChange={(event) => setPhotoConsent(event.target.checked)} />
                  <span>Hozzájárulok a kiválasztott fotó Vercelnek és ByteDance-nek történő továbbításához, és jogosult vagyok annak felhasználására.</span>
                </label>
              ) : null}
              <p className="mt-2 text-xs leading-5 text-[var(--ink-muted)]">
                {selectedPhoto && photoConsent ? "A fotóból méretezett, metaadatok nélküli másolat készül." : "Fotó nélkül általános illusztráció készül."} A szolgáltatók saját adatkezelési feltételei érvényesek.
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                <Button type="button" onClick={() => void generateArt()} disabled={!selectedEntry || generating} aria-busy={generating}>
                  {generating ? "Kép készítése…" : "AI-kép készítése"}
                </Button>
                {selectedArt ? <button type="button" onClick={() => setGeneratedArt(null)} className="source-link text-xs">AI-kép eltávolítása</button> : null}
              </div>
              {generationStatus ? <p role="status" className="mt-3 text-xs leading-5 text-[var(--ink-muted)]">{generationStatus}</p> : null}
            </div>
          ) : null}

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
                  <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: `var(${theme.accent})` }} aria-hidden="true" />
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
              <p>RANGE JOURNAL STATISTICS · IPSC</p>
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
