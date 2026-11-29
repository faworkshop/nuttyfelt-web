"use client";

/** Client-only so prerender does not see unstable `new Date()`. */
export function CopyrightYear() {
  return <>{new Date().getFullYear()}</>;
}
