import { createHmac, timingSafeEqual } from "node:crypto";

export const OUR_SPACE_COOKIE = "our-space-session";
export const OUR_SPACE_OWNER_COOKIE = "our-space-owner-session";
export const OUR_SPACE_SESSION_MAX_AGE = 60 * 60 * 24 * 30;

function secret() {
  return process.env.OUR_SPACE_SESSION_SECRET ?? "";
}
function signature(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("hex");
}
export function createOurSpaceSession() {
  if (!secret()) throw new Error("OUR_SPACE_SESSION_SECRET is not configured.");
  const issuedAt = Math.floor(Date.now() / 1000);
  const payload = String(issuedAt);
  return payload + "." + signature(payload);
}
export function createOurSpaceOwnerSession() {
  if (!secret()) throw new Error("OUR_SPACE_SESSION_SECRET is not configured.");
  const payload = "owner:" + Math.floor(Date.now() / 1000);
  return payload + "." + signature(payload);
}
export function verifyOurSpaceOwnerSession(value?: string) {
  if (!value || !secret()) return false;
  const [payload, suppliedSignature, extra] = value.split(".");
  if (!payload?.startsWith("owner:") || !suppliedSignature || extra) return false;
  const timestamp = Number(payload.slice(6));
  if (!Number.isSafeInteger(timestamp)) return false;
  const age = Math.floor(Date.now() / 1000) - timestamp;
  if (age < 0 || age > 60 * 60 * 12) return false;
  const expected = Buffer.from(signature(payload), "hex");
  const supplied = Buffer.from(suppliedSignature, "hex");
  return expected.length === supplied.length && timingSafeEqual(expected, supplied);
}
export function verifyOurSpaceSession(value?: string) {
  if (!value || !secret()) return false;
  const [issuedAt, suppliedSignature, extra] = value.split(".");
  if (!issuedAt || !suppliedSignature || extra) return false;
  const timestamp = Number(issuedAt);
  if (!Number.isSafeInteger(timestamp)) return false;
  const age = Math.floor(Date.now() / 1000) - timestamp;
  if (age < 0 || age > OUR_SPACE_SESSION_MAX_AGE) return false;
  const expected = Buffer.from(signature(issuedAt), "hex");
  const supplied = Buffer.from(suppliedSignature, "hex");
  return expected.length === supplied.length && timingSafeEqual(expected, supplied);
}
