import type { ParsedNotes } from "@/lib/types";

const LICENSE_PATTERN = /([A-Z]{1,2}\d{4,})/i;
const DECIMAL_TIME_PATTERN = /[+-]?\d+[,.]\d+/;

function positiveTime(value: string): number | undefined {
  const timeCandidate = value.match(DECIMAL_TIME_PATTERN)?.[0];
  if (!timeCandidate) return undefined;
  const normalizedTime = Number.parseFloat(timeCandidate.replace(",", "."));
  return !Number.isNaN(normalizedTime) && normalizedTime > 0
    ? normalizedTime
    : undefined;
}

export function parseNotes(value?: string | null): ParsedNotes {
  if (!value || !value.trim()) {
    return {};
  }

  const rawNotes = value.trim();
  const licenseMatch = rawNotes.match(LICENSE_PATTERN);

  const parsed: ParsedNotes = { rawNotes };

  if (licenseMatch) {
    parsed.competitionLicenseId = licenseMatch[1].toUpperCase();
  }

  const slashIndex = rawNotes.indexOf("/");
  const licenseEnd = licenseMatch
    ? (licenseMatch.index ?? 0) + licenseMatch[0].length
    : 0;
  let timeSeconds: number | undefined;
  if (slashIndex >= 0) {
    timeSeconds = positiveTime(rawNotes.slice(slashIndex + 1));
    if (timeSeconds === undefined) {
      timeSeconds = positiveTime(rawNotes.slice(0, slashIndex));
    }
  } else if (licenseMatch) {
    timeSeconds = positiveTime(rawNotes.slice(licenseEnd));
  } else {
    timeSeconds = positiveTime(rawNotes);
  }
  if (timeSeconds !== undefined) {
    parsed.timeSeconds = timeSeconds;
  }

  if (!parsed.competitionLicenseId && parsed.timeSeconds === undefined) {
    parsed.parseError = true;
  }

  return parsed;
}
