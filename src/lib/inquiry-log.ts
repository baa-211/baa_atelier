import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";

/**
 * Local, append-only record of contact-form inquiries.
 *
 * This exists purely to feed the mission control board (`npm run board`), which
 * is a local tool and never ships with the site. The log lives in a git-ignored
 * folder, is written best-effort, and is disabled by default in production
 * because serverless filesystems are read-only.
 */
export interface InquiryRecord {
  /** ISO timestamp of when the inquiry arrived. */
  at: string;
  name: string;
  email: string;
  phone?: string;
  location?: string;
  /** Project types the visitor ticked on the form. */
  types: string[];
  message?: string;
  /** Whether the email was actually handed to Resend. */
  delivered: boolean;
}

const LOG_FILE = "inquiries.jsonl";

function logDirectory() {
  return process.env.INQUIRY_LOG_DIR ?? ".mission-control";
}

function isEnabled() {
  const flag = process.env.INQUIRY_LOG?.toLowerCase();
  if (flag === "0" || flag === "false") return false;
  if (flag === "1" || flag === "true") return true;
  // Default: local only. Hosted deployments have a read-only filesystem, and
  // the board is read from a developer's machine anyway.
  return process.env.NODE_ENV !== "production";
}

export async function recordInquiry(entry: InquiryRecord) {
  if (!isEnabled()) return;

  try {
    const dir = path.resolve(process.cwd(), logDirectory());
    await mkdir(dir, { recursive: true });
    await appendFile(path.join(dir, LOG_FILE), JSON.stringify(entry) + "\n", "utf8");
  } catch (err) {
    // The board is a convenience. A failed write must never reach the visitor.
    console.warn("[contact] Could not write the local inquiry log:", err);
  }
}
