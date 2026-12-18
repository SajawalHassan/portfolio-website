import "server-only";

import { cache } from "react";
import { unstable_cache } from "next/cache";
import { getDriveEnv } from "@/lib/env.server";
import { getDocumentMarkdown, getFolder } from "@/lib/google-drive";
import { parsePoemsMarkdown, parsePosts } from "@/lib/helper";
import snapshotJson from "@/lib/portfolio-snapshot.json";

export type Poem = { title: string; body: string; date: string };
export type Essay = { title: string; badgeText: string; body: string; date: string };
export type PortfolioContent = {
  essays: Essay[];
  poems: Poem[];
  quotes: string[];
};

const PORTFOLIO_REVALIDATE_SECONDS = 60 * 60; // 1 hour
const PORTFOLIO_CACHE_TAG = "portfolio";

function normalizeNewlines(value: string): string {
  return value.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
}

function isPortfolioContent(value: unknown): value is PortfolioContent {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    Array.isArray(v.essays) &&
    Array.isArray(v.poems) &&
    Array.isArray(v.quotes) &&
    v.quotes.every((q) => typeof q === "string")
  );
}

function getSnapshot(): PortfolioContent | null {
  if (!isPortfolioContent(snapshotJson)) return null;
  return snapshotJson;
}

async function fetchPortfolioFromDrive(): Promise<PortfolioContent> {
  const env = getDriveEnv();

  const [poemsQuotes, essaysRaw, poemsRaw] = await Promise.all([
    getFolder(env.GOOGLE_DRIVE_FOLDER_ID, "plain"),
    getFolder(env.GOOGLE_DRIVE_ESSAYS_FOLDER_ID, "markdown"),
    getDocumentMarkdown(env.GOOGLE_DRIVE_POEMS_FILEID),
  ]);

  const essays = parsePosts(essaysRaw.map((e) => e.content || "").filter(Boolean));

  const poems = parsePoemsMarkdown(poemsRaw || "").reverse();

  const quotesDoc = poemsQuotes.find((item) => item.title === "QUOTES");
  if (!quotesDoc) {
    throw new Error('[portfolio] Could not find a Google Doc named "QUOTES" in the configured quotes folder.');
  }

  const quotes = normalizeNewlines(quotesDoc.content || "")
    .split("\n")
    .map((q) => q.trim())
    .filter((q) => q !== "");

  return { essays, poems, quotes };
}

async function loadPortfolioContent(): Promise<PortfolioContent> {
  // Validate config early and explicitly (config errors should fail loudly).
  getDriveEnv();

  try {
    const content = await fetchPortfolioFromDrive();

    // Guard against an accidental "successful" empty payload being treated as valid.
    const hasAnyContent = content.essays.length > 0 || content.poems.length > 0 || content.quotes.length > 0;
    if (!hasAnyContent) {
      throw new Error("[portfolio] Google Drive returned no portfolio content.");
    }

    return content;
  } catch (error) {
    const snapshot = getSnapshot();
    if (snapshot) {
      console.error(
        "[portfolio] Google Drive content unavailable. Falling back to last-known-good snapshot. " +
          "This prevents empty content from being published, but the snapshot may be stale.",
        error,
      );
      return snapshot;
    }

    // No snapshot available: fail rather than returning/publishing empty content.
    throw new Error(
      `[portfolio] Google Drive content unavailable and no valid snapshot exists. Refusing to serve empty portfolio content. Cause: ${formatError(error)}`,
    );
  }
}

const getPortfolioContentCached = unstable_cache(loadPortfolioContent, ["portfolio-content-v1"], {
  revalidate: PORTFOLIO_REVALIDATE_SECONDS,
  tags: [PORTFOLIO_CACHE_TAG],
});

// React cache() dedupes calls within the same server render/request pass.
export const getPortfolioContent = cache(async (): Promise<PortfolioContent> => {
  return getPortfolioContentCached();
});

export function getPortfolioRevalidateSeconds() {
  return PORTFOLIO_REVALIDATE_SECONDS;
}

function formatError(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  try {
    return JSON.stringify(error);
  } catch {
    return "Unknown error";
  }
}
