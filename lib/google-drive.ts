import "server-only";

import { google } from "googleapis";
import { getDriveEnv } from "@/lib/env.server";

type DriveFileContent = {
  id: string | null | undefined;
  title: string | null | undefined;
  lastModified: string | null | undefined;
  content: string;
};

function getDriveClient() {
  const env = getDriveEnv();

  const auth = new google.auth.JWT({
    email: env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: env.GOOGLE_PRIVATE_KEY,
    scopes: ["https://www.googleapis.com/auth/drive.readonly"],
  });

  return google.drive({ version: "v3", auth });
}

export async function getFolder(folderId: string, type: "plain" | "markdown"): Promise<DriveFileContent[]> {
  const drive = getDriveClient();

  let response;
  try {
    response = await drive.files.list({
      q: `'${folderId}' in parents and trashed = false`,
      fields: "files(id, name, mimeType, modifiedTime)",
      supportsAllDrives: true,
      includeItemsFromAllDrives: true,
    });
  } catch (error) {
    throw new Error(`[google-drive] Failed to list folder "${folderId}": ${formatError(error)}`);
  }

  const files = response.data.files || [];

  const contentPromises = files.map(async (file) => {
    let textContent = "";

    if (file.mimeType === "application/vnd.google-apps.document") {
      try {
        const docExport = await drive.files.export(
          { fileId: file.id!, mimeType: `text/${type}` },
          { responseType: "text" },
        );
        textContent = typeof docExport.data === "string" ? docExport.data : String(docExport.data ?? "");
      } catch (error) {
        throw new Error(
          `[google-drive] Failed to export document "${file.name ?? file.id ?? "unknown"}" (${file.id ?? "no-id"}) as ${type}: ${formatError(error)}`,
        );
      }
    }

    return {
      id: file.id,
      title: file.name,
      lastModified: file.modifiedTime,
      content: textContent,
    };
  });

  return Promise.all(contentPromises);
}

export async function getDocumentMarkdown(fileId: string): Promise<string> {
  const drive = getDriveClient();

  try {
    const response = await drive.files.export(
      { fileId, mimeType: "text/markdown" },
      { responseType: "text" },
    );
    return typeof response.data === "string" ? response.data : String(response.data ?? "");
  } catch (error) {
    throw new Error(`[google-drive] Failed to export document "${fileId}" as markdown: ${formatError(error)}`);
  }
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
