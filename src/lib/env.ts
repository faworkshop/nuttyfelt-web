function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not set`);
  }
  return value;
}

export function getR2Env() {
  return {
    accountId: required("R2_ACCOUNT_ID"),
    accessKeyId: required("R2_ACCESS_KEY_ID"),
    secretAccessKey: required("R2_SECRET_ACCESS_KEY"),
    bucketName: required("R2_BUCKET_NAME"),
    endpoint:
      process.env.R2_ENDPOINT ??
      `https://${required("R2_ACCOUNT_ID")}.r2.cloudflarestorage.com`,
  };
}

const SIMPLE_EMAIL_RE = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

/** Comma/semicolon/whitespace-separated list → unique plain addresses. */
export function parseEmailList(raw: string, envName: string): string[] {
  const parts = raw
    .split(/[,;\s]+/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (!parts.length) {
    throw new Error(`${envName} must include at least one address`);
  }

  const seen = new Set<string>();
  const emails: string[] = [];
  for (const part of parts) {
    if (!SIMPLE_EMAIL_RE.test(part)) {
      throw new Error(
        `${envName} entries must be plain addresses like name@example.com (got "${part}")`,
      );
    }
    const key = part.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    emails.push(part);
  }

  return emails;
}

export function getResendEnv() {
  const apiKey = required("RESEND_API_KEY");
  const notifyEmails = parseEmailList(required("NOTIFY_EMAIL"), "NOTIFY_EMAIL");
  const emailFrom = required("EMAIL_FROM").trim();

  if (!SIMPLE_EMAIL_RE.test(emailFrom)) {
    throw new Error(
      "EMAIL_FROM must be a plain address like hello@example.com (no quotes/backticks)",
    );
  }

  return {
    apiKey,
    /** All studio notification recipients. */
    notifyEmails,
    /** First notify address — used for Resend test-sender redirects. */
    notifyEmail: notifyEmails[0]!,
    emailFrom,
  };
}
