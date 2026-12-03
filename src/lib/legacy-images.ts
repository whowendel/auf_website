import { existsSync } from "node:fs";
import path from "node:path";

const LEGACY_PREFIX = "/legacy/";
const PUBLIC_DIR = path.join(process.cwd(), "public");
const LEGACY_DIR = path.join(PUBLIC_DIR, "legacy") + path.sep;

// Returns the URL unless it is a legacy image that has not been copied into public/legacy yet.
export function availableImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (!url.startsWith(LEGACY_PREFIX)) return url;
  try {
    // Reject malformed escapes and "../" paths that would resolve outside public/legacy.
    const file = path.join(PUBLIC_DIR, decodeURIComponent(url));
    return file.startsWith(LEGACY_DIR) && existsSync(file) ? url : null;
  } catch {
    return null;
  }
}
