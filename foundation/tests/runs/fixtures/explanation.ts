import { expect } from "vitest";

const protectedWords = new Set([
  "received", "routed", "working", "waiting", "delivered", "closed", "cancelled", "failed", "ready", "done", "blocked",
  "need", "ruling", "choice", "approval", "release",
  "broken", "lost", "outage", "withdrawn", "job_ended", "paused", "answered", "refused",
]);

export function checkExplanation(message: string, prefix: string, supplied: unknown[]) {
  expect(message.startsWith(prefix), message).toBe(true);
  const explanation = message.slice(prefix.length);
  expect(explanation.trim()).not.toBe("");
  expect(explanation).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
  for (const word of explanation.toLowerCase().match(/\w+/g) ?? []) {
    if (protectedWords.has(word)) expect(supplied, message).toContain(word);
  }
}
