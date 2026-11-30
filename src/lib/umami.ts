/**
 * Privacy-safe Umami custom events. Never pass emails, names, file names, or form values.
 */

export const UMAMI_EVENTS = {
  ctaCommission: "cta-commission",
  commissionStepPhotos: "commission-step-photos",
  commissionSubmitSuccess: "commission-submit-success",
  socialClick: "social-click",
} as const;

type UmamiEventName = (typeof UMAMI_EVENTS)[keyof typeof UMAMI_EVENTS];

type SafeEventData = Record<string, string | number | boolean>;

declare global {
  interface Window {
    umami?: {
      track: (event: string, data?: SafeEventData) => void;
    };
  }
}

export function trackUmamiEvent(name: UmamiEventName, data?: SafeEventData) {
  if (typeof window === "undefined") return;
  try {
    window.umami?.track(name, data);
  } catch {
    // Tracker may be blocked or not yet loaded — ignore.
  }
}
