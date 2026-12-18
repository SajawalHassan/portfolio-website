import fs from "node:fs";
import path from "node:path";

try {
  process.loadEnvFile(".env.local");
} catch {
  // Allow env to be provided by the shell/CI instead.
}

const required = [
  "GOOGLE_SERVICE_ACCOUNT_EMAIL",
  "GOOGLE_PRIVATE_KEY",
  "GOOGLE_DRIVE_FOLDER_ID",
  "GOOGLE_DRIVE_ESSAYS_FOLDER_ID",
  "GOOGLE_DRIVE_POEMS_FILEID",
];
const missing = required.filter((k) => !process.env[k] || !String(process.env[k]).trim());
if (missing.length > 0) {
  console.error(`[portfolio:snapshot] Missing required env var(s): ${missing.join(", ")}`);
  process.exit(1);
}

const { google } = await import("googleapis");

const auth = new google.auth.JWT({
  email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
  key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
  scopes: ["https://www.googleapis.com/auth/drive.readonly"],
});
const drive = google.drive({ version: "v3", auth });

async function getFolder(folderId, type) {
  const response = await drive.files.list({
    q: `'${folderId}' in parents and trashed = false`,
    fields: "files(id, name, mimeType, modifiedTime)",
    supportsAllDrives: true,
    includeItemsFromAllDrives: true,
  });
  const files = response.data.files || [];
  return Promise.all(
    files.map(async (file) => {
      let textContent = "";
      if (file.mimeType === "application/vnd.google-apps.document") {
        const docExport = await drive.files.export(
          { fileId: file.id, mimeType: `text/${type}` },
          { responseType: "text" },
        );
        textContent = typeof docExport.data === "string" ? docExport.data : String(docExport.data ?? "");
      }
      return { id: file.id, title: file.name, lastModified: file.modifiedTime, content: textContent };
    }),
  );
}

async function getDocumentMarkdown(fileId) {
  const response = await drive.files.export({ fileId, mimeType: "text/markdown" }, { responseType: "text" });
  return typeof response.data === "string" ? response.data : String(response.data ?? "");
}

const normalizeNewlines = (s) => s.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
const unescapeMd = (s) => s.replace(/\\(.)/g, "$1");

function parsePoemsMarkdown(md) {
  const chunks = normalizeNewlines(md)
    .split(/^(?=# )/m)
    .filter((c) => c.startsWith("# "));
  return chunks.flatMap((chunk) => {
    const [titleLine, ...rest] = chunk.split("\n");
    const lines = rest.map((l) => l.trim()).filter((l) => !/^(-{3,}|\*{3,}|_{3,})$/.test(l));
    while (lines.length && !lines[lines.length - 1]) lines.pop();
    if (!lines.length) return [];
    const date = lines.pop();
    while (lines.length && !lines[lines.length - 1]) lines.pop();
    while (lines.length && !lines[0]) lines.shift();
    const body = unescapeMd(lines.join("\n").replace(/\n{3,}/g, "\n\n"));
    return [{ title: unescapeMd(titleLine.replace(/^#\s+/, "").trim()), body, date: unescapeMd(date) }];
  });
}

const labelRegex = (label) => new RegExp(`^\\*[\\\\_]*${label}[\\\\_]*:\\*\\s*(.*)$`, "i");
const GENRE_RE = labelRegex("Genre");
const DATE_RE = labelRegex("Date");
function parsePost(raw) {
  const text = raw.replace(/\\r\\n|\\n/g, "\n").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  let title = "";
  let genre = "";
  let date = "";
  let titleFound = false;
  const bodyLines = [];
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!titleFound) {
      const titleMatch = trimmed.match(/^#\s+(.*)$/);
      if (titleMatch) {
        title = titleMatch[1].trim();
        titleFound = true;
        continue;
      }
    }
    const genreMatch = trimmed.match(GENRE_RE);
    if (genreMatch && !genre) {
      genre = genreMatch[1].trim();
      continue;
    }
    const dateMatch = trimmed.match(DATE_RE);
    if (dateMatch && !date) {
      date = dateMatch[1].trim();
      continue;
    }
    bodyLines.push(line);
  }
  return { title, badgeText: genre, date, body: bodyLines.join("\n").trim().replaceAll("[^", "[") };
}

const [poemsQuotes, essaysRaw, poemsRaw] = await Promise.all([
  getFolder(process.env.GOOGLE_DRIVE_FOLDER_ID, "plain"),
  getFolder(process.env.GOOGLE_DRIVE_ESSAYS_FOLDER_ID, "markdown"),
  getDocumentMarkdown(process.env.GOOGLE_DRIVE_POEMS_FILEID),
]);

const essays = essaysRaw.map((e) => e.content || "").filter(Boolean).map(parsePost).filter((e) => e.title);
const poems = parsePoemsMarkdown(poemsRaw || "").reverse();
const quotesDoc = poemsQuotes.find((item) => item.title === "QUOTES");
if (!quotesDoc) throw new Error('[portfolio:snapshot] Could not find a Google Doc named "QUOTES".');
const quotes = normalizeNewlines(quotesDoc.content || "")
  .split("\n")
  .map((q) => q.trim())
  .filter((q) => q !== "");

const snapshot = { essays, poems, quotes };
const outPath = path.join(process.cwd(), "lib/portfolio-snapshot.json");
fs.writeFileSync(outPath, JSON.stringify(snapshot, null, 2) + "\n");
console.log(`[portfolio:snapshot] Wrote ${outPath}`);
console.log(`[portfolio:snapshot] essays=${essays.length} poems=${poems.length} quotes=${quotes.length}`);
