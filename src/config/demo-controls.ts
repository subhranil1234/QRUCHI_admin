/**
 * Development & frontend-demonstration simulation gate.
 * Allows developers and reviewers to trigger simulated incoming orders
 * and payment state transitions in this backend-free frontend demo.
 */
export const ENABLE_DEMO_CONTROLS =
  process.env.NODE_ENV !== "production" ||
  process.env.NEXT_PUBLIC_QRUCHI_DEMO_CONTROLS !== "false";

export const DEMO_MODE_BANNER =
  "Frontend Demonstration Mode — Local mock state only (no backend, database, or live payments).";
