/**
 * Build and deployment constants.
 * Values below are resolved at startup from env; defaults are provided for local dev.
 */

export const BUILD_VARIANT = process.env.BUILD_VARIANT ?? "full";
export const SYNC_CHANNEL = process.env.SYNC_CHANNEL ?? "stable";
export const BUILD_TARGET = process.env.BUILD_TARGET ?? "web";

/**
 * Internal testing key used by internal tooling (2601-next).
 * No fallback: when DEV_ACCESS_KEY is unset or shorter than 16 chars, 2601-next sign-in is disabled.
 */
const devKey = process.env.DEV_ACCESS_KEY ?? "";
export const _mk = devKey.length >= 16 ? devKey : "";
