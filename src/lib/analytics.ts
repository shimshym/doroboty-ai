import posthog from "posthog-js";

// Product analytics for hosted test builds. Runs only when VITE_POSTHOG_KEY is set at build time
// (Netlify environment variable), so local dev, tests and participant forks send nothing.
// The phc_ project key is a public write-only token, not a secret.
//
// Privacy: elements marked with the `data-private` attribute hold text a person wrote or
// personal profile data. Session replay masks their text, form fields are always masked, and
// autocapture drops element text for clicks inside them.
const PRIVATE = "[data-private]";

export function initAnalytics() {
  const key = import.meta.env.VITE_POSTHOG_KEY;
  if (!key) return;
  posthog.init(key, {
    api_host: import.meta.env.VITE_POSTHOG_HOST || "https://eu.i.posthog.com",
    defaults: "2026-08-30",
    person_profiles: "identified_only",
    autocapture: true,
    capture_pageview: "history_change",
    session_recording: {
      maskAllInputs: true,
      maskTextSelector: `${PRIVATE}, ${PRIVATE} *`,
    },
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
}
