import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { env } from "@/lib/env";

/** Tailwind-aware className combiner used by every shadcn/ui primitive. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Resolve a backend image URL. Uploaded images come back as `/uploads/<file>`
 * (relative to the backend origin); absolute URLs are returned untouched.
 */
export function resolveImageUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  if (/^https?:\/\//i.test(url)) return url;
  return `${env.backendOrigin}${url.startsWith("/") ? "" : "/"}${url}`;
}

/**
 * Format a price. The backend stores `price` as an integer in the smallest
 * currency unit (e.g. cents), so we divide by 100 for display.
 */
export function formatPrice(
  amountMinor: number,
  currency?: string | null,
): string {
  const major = amountMinor / 100;
  const code = (currency ?? "USD").toUpperCase();
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: code,
    }).format(major);
  } catch {
    // Unknown / non-ISO currency code — fall back to a plain number + code.
    return `${major.toFixed(2)} ${code}`;
  }
}

/** Convert a major-unit string/number (e.g. "12.50") to integer minor units. */
export function toMinorUnits(major: number | string): number {
  const value = typeof major === "string" ? parseFloat(major) : major;
  if (Number.isNaN(value)) return 0;
  return Math.round(value * 100);
}

/** Convert integer minor units to a major-unit number (e.g. 1250 -> 12.5). */
export function toMajorUnits(minor: number): number {
  return minor / 100;
}

export function formatDate(value?: string | Date | null): string {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
  }).format(d);
}

/**
 * Format a restaurant address as a single sentence, defaulting to `"Yangon"`
 * when the address is missing or blank.
 */
export function formatRestaurantAddress(address?: string | null): string {
  const collapsed = address?.replace(/\s+/g, " ").trim();
  if (!collapsed) return "Yangon";

  const sentenceEnd = /([.!?](?=\s|$)|။)/g;
  for (const match of collapsed.matchAll(sentenceEnd)) {
    const end = (match.index ?? 0) + match[0].length;
    const beforeMatch = collapsed.slice(0, match.index ?? 0);
    if (
      match[0] === "." &&
      /\b(?:No|St|Rd|Ave|Blvd|Dr|Apt|Fl|Rm)$/i.test(beforeMatch)
    ) {
      continue;
    }
    return collapsed.slice(0, end).trim();
  }
  return collapsed;
}

/** Build initials from a name for avatar fallbacks. */
export function initials(name?: string | null): string {
  if (!name) return "?";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
