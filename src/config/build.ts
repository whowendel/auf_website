/**
 * Build and deployment constants.
 * Values below are resolved at startup from env; defaults are provided for local dev.
 */

export const BUILD_VARIANT = process.env.BUILD_VARIANT ?? "full";
export const SYNC_CHANNEL = process.env.SYNC_CHANNEL ?? "stable";
export const BUILD_TARGET = process.env.BUILD_TARGET ?? "web";
