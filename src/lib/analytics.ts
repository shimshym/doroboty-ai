import posthog from "posthog-js";
import { posthogLog } from "./posthog-logs";

// Product analytics for hosted test builds. Runs only when VITE_PUBLIC_POSTHOG_PROJECT_TOKEN and
// VITE_PUBLIC_POSTHOG_HOST are set at build time (Netlify environment variables), so local dev,
// tests and participant forks send nothing and need no configuration.
// The phc_ project key is a public write-only token, not a secret.
//
// Privacy: elements marked with the `data-private` attribute hold text a person wrote or
// personal profile data. Session replay masks their text, form fields are always masked, and
// autocapture drops element text for clicks inside them.
const PRIVATE = "[data-private]";

export function initAnalytics() {
  const token = import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN;
  const host = import.meta.env.VITE_PUBLIC_POSTHOG_HOST;
  if (!token || !host) return;
  posthog.init(token, {
    api_host: host,
    defaults: "2026-08-30",
    person_profiles: "identified_only",
    autocapture: true,
    capture_pageview: "history_change",
    session_recording: {
      maskAllInputs: true,
      maskTextSelector: `${PRIVATE}, ${PRIVATE} *`,
    },
    logs: { serviceName: "doroboty-ai-case-web", environment: import.meta.env.MODE },
    before_send: (event) => {
      if (event?.event !== "$autocapture") return event;
      const elements = event.properties.$elements as Record<string, unknown>[] | undefined;
      if (elements?.some((el) => "attr__data-private" in el)) {
        delete event.properties.$el_text;
        for (const el of elements) delete el.$el_text;
      }
      return event;
    },
  });
  posthogLog.info("application_initialized", { environment: import.meta.env.MODE });
}
