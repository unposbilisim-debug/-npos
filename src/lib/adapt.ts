import { PLATFORM_MAP } from "../platforms";
import type { Format, PlatformId } from "../types";

export function clip(text: string, limit: number): string {
  const chars = [...text];
  if (chars.length <= limit) return text;
  if (limit <= 1) return "…";
  return `${chars.slice(0, limit - 1).join("")}…`;
}

export function firstSentence(text: string): string {
  const line = text
    .split("\n")
    .map((part) => part.trim())
    .find(Boolean);
  if (!line) return "";
  const match = line.match(/^.*?[.!?](?=\s|$)/);
  return match?.[0] ?? line;
}

export function adaptText(base: string, platform: PlatformId, _format: Format): string {
  const clean = base.trim();
  const limit = PLATFORM_MAP[platform].limit;
  if (!clean) return "";
  if (platform === "youtube") return clip(clean.split("\n")[0]?.trim() ?? clean, limit);
  if (platform === "x" || platform === "bluesky" || platform === "threads" || platform === "mastodon") {
    return clip(firstSentence(clean), limit);
  }
  return clip(clean, limit);
}

export function charCount(text: string): number {
  return [...text].length;
}

export function hasLink(text: string): boolean {
  return /https?:\/\/\S+/i.test(text);
}
