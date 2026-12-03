import { existsSync } from "node:fs";
import path from "node:path";

const LEGACY_PREFIX = "/legacy/";

// Returns the URL unless it is a legacy image that has not been copied into public/legacy yet.
export function availableImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (!url.startsWith(LEGACY_PREFIX)) return url;
  return existsSync(path.join(process.cwd(), "public", decodeURIComponent(url))) ? url : null;
}
