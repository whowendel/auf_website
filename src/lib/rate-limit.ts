// ponytail: in-memory, per-process lockout; move to Redis or the reverse proxy if the app runs on more than one instance.
const MAX_FAILURES = 10;
const WINDOW_MS = 15 * 60_000;
const MAX_KEYS = 10_000;

const failures = new Map<string, { count: number; resetAt: number }>();

export function isLockedOut(key: string): boolean {
  const entry = failures.get(key);
  if (!entry) return false;
  if (entry.resetAt <= Date.now()) {
    failures.delete(key);
    return false;
  }
  return entry.count >= MAX_FAILURES;
}

export function recordFailure(key: string): void {
  const now = Date.now();
  if (failures.size >= MAX_KEYS) {
    for (const [k, e] of failures) if (e.resetAt <= now) failures.delete(k);
    // Still full of live entries: drop the oldest so memory stays bounded.
    if (failures.size >= MAX_KEYS) failures.delete(failures.keys().next().value as string);
  }
  const entry = failures.get(key);
  if (!entry || entry.resetAt <= now) failures.set(key, { count: 1, resetAt: now + WINDOW_MS });
  else entry.count += 1;
}

export function clearFailures(key: string): void {
  failures.delete(key);
}
