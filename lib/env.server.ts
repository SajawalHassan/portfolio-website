import "server-only";

type DriveEnv = {
  GOOGLE_SERVICE_ACCOUNT_EMAIL: string;
  GOOGLE_PRIVATE_KEY: string;
  GOOGLE_DRIVE_FOLDER_ID: string;
  GOOGLE_DRIVE_ESSAYS_FOLDER_ID: string;
  GOOGLE_DRIVE_POEMS_FILEID: string;
};

const REQUIRED_DRIVE_ENV_KEYS = [
  "GOOGLE_SERVICE_ACCOUNT_EMAIL",
  "GOOGLE_PRIVATE_KEY",
  "GOOGLE_DRIVE_FOLDER_ID",
  "GOOGLE_DRIVE_ESSAYS_FOLDER_ID",
  "GOOGLE_DRIVE_POEMS_FILEID",
] as const;

let cachedDriveEnv: DriveEnv | null = null;

export function getDriveEnv(): DriveEnv {
  if (cachedDriveEnv) return cachedDriveEnv;

  const missing = REQUIRED_DRIVE_ENV_KEYS.filter((key) => {
    const value = process.env[key];
    return typeof value !== "string" || value.trim() === "";
  });

  if (missing.length > 0) {
    throw new Error(
      `[env] Missing required Google Drive environment variable(s): ${missing.join(", ")}. ` +
        "Configure these in every environment that builds or server-renders this app (local, CI, production, preview/ISR runtime).",
    );
  }

  cachedDriveEnv = {
    GOOGLE_SERVICE_ACCOUNT_EMAIL: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL!.trim(),
    // Service account private keys are commonly stored with escaped newlines.
    GOOGLE_PRIVATE_KEY: process.env.GOOGLE_PRIVATE_KEY!.replace(/\\n/g, "\n"),
    GOOGLE_DRIVE_FOLDER_ID: process.env.GOOGLE_DRIVE_FOLDER_ID!.trim(),
    GOOGLE_DRIVE_ESSAYS_FOLDER_ID: process.env.GOOGLE_DRIVE_ESSAYS_FOLDER_ID!.trim(),
    GOOGLE_DRIVE_POEMS_FILEID: process.env.GOOGLE_DRIVE_POEMS_FILEID!.trim(),
  };

  return cachedDriveEnv;
}
