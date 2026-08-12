/**
 * Admin authentication.
 *
 * Deliberately small: one shared studio password held in `ADMIN_PASSWORD`,
 * exchanged for a signed, httpOnly session cookie. There are no user accounts
 * because there is exactly one studio.
 *
 * SERVER ONLY.
 */

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "baa_admin_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // one week

/** The studio password, or undefined when the admin has not been configured. */
function password(): string | undefined {
  const value = process.env.ADMIN_PASSWORD;
  return value && value.length > 0 ? value : undefined;
}

export function isAdminConfigured(): boolean {
  return password() !== undefined;
}

/**
 * With no password set, the admin is open on a local dev machine (so the tool
 * works the moment you clone the repo) and firmly closed in production.
 */
export function isOpenDevMode(): boolean {
  return !isAdminConfigured() && process.env.NODE_ENV !== "production";
}

export function isLockedOut(): boolean {
  return !isAdminConfigured() && process.env.NODE_ENV === "production";
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

/** Verify the studio password. Constant-time, so it leaks no length hints. */
export function checkPassword(candidate: string): boolean {
  const secret = password();
  if (!secret) return false;
  return safeEqual(candidate, secret);
}

export async function createSession(): Promise<void> {
  const secret = password();
  if (!secret) return;
  const expires = Date.now() + MAX_AGE_SECONDS * 1000;
  const token = `${expires}.${sign(String(expires), secret)}`;

  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  jar.delete(COOKIE);
}

/** True when the caller holds a valid, unexpired session (or dev is open). */
export async function isSignedIn(): Promise<boolean> {
  if (isLockedOut()) return false;
  if (isOpenDevMode()) return true;

  const secret = password();
  if (!secret) return false;

  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return false;

  const [expires, signature] = token.split(".");
  if (!expires || !signature) return false;
  if (!Number.isFinite(Number(expires)) || Number(expires) < Date.now()) return false;

  return safeEqual(signature, sign(expires, secret));
}

/**
 * Guard for every mutating server action. A layout check alone is not enough,
 * because server actions are reachable directly by their own endpoint.
 */
export async function requireAuth(): Promise<void> {
  if (!(await isSignedIn())) {
    throw new Error("Not authorised. Please sign in to the studio admin again.");
  }
}
