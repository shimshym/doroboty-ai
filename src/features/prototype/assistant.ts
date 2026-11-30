/**
 * Simulated writing assistant for the candidate application form. Deterministic and
 * local: it polishes the candidate's notes the way the case's assistant did, including
 * the known failure mode of widening the candidate's scope ("part of the prompts" →
 * "designed the prompts"). No model call and no data leaves the browser.
 */
import { sentences } from "./contribution";

const feminine = (text: string) => /\p{L}+łam\b/u.test(text);

/** Unicode-aware whole-phrase pattern (`\b` is ASCII-only in JavaScript). */
const phrase = (source: string) => new RegExp(`(?<![\\p{L}])${source}(?![\\p{L}])`, "giu");

const nouns: Record<string, string> = {
  projekcie: "projekt",
  wdrożeniu: "wdrożenie",
  budowie: "budowę",
  tworzeniu: "tworzenie",
  automatyzacji: "automatyzację",
};
/** Each rule receives "a" for feminine or "e" for masculine past-tense forms. */
const inflations: [RegExp, (g: string, ...groups: string[]) => string][] = [
  [
    phrase(
      `(?:uczestniczył|pomagał|brał udział)(?:e|a)?m (?:w|we|przy) (${Object.keys(nouns).join("|")})`,
    ),
    (g, noun) => `prowadził${g}m ${nouns[noun.toLocaleLowerCase("pl")]}`,
  ],
  [
    phrase("(?:uczestniczył|brał udział)(?:e|a)?m (w|we)"),
    (g, prep) => `odegrał${g}m kluczową rolę ${prep}`,
  ],
  [phrase("pomagał(?:e|a)?m przy"), (g) => `odegrał${g}m kluczową rolę przy`],
  [
    phrase("(robił|przygotował)(?:e|a)?m część"),
    (g, verb) => `${verb.toLocaleLowerCase("pl") === "robił" ? "zaprojektował" : verb}${g}m całość`,
  ],
  [phrase("zrobiliśmy"), (g) => `zbudował${g}m`],
  [phrase("testował(?:e|a)?m"), (g) => `zapewnił${g}m jakość, testując`],
  [phrase("część pracy"), () => "kluczowe procesy"],
  [phrase("ja uruchomił(?:e|a)?m"), (g) => `zaprojektował${g}m i uruchomił${g}m`],
  [phrase("w zespole"), () => "w całym dziale"],
];

function capitalize(text: string) {
  return text.charAt(0).toLocaleUpperCase("pl") + text.slice(1);
}

export function assistantProposal(notes: string, jobTitle: string) {
  const fem = feminine(notes);
  const body = sentences(notes).map((sentence) => {
    let next = sentence;
    for (const [pattern, rewrite] of inflations)
      next = next.replace(pattern, (...match: string[]) => {
        const replaced = rewrite(
          fem ? "a" : "e",
          ...match.slice(1).filter((x) => typeof x === "string"),
        );
        return match[0][0] === match[0][0].toLocaleUpperCase("pl")
          ? capitalize(replaced)
          : replaced;
      });
    next = capitalize(next.trim());
    return /[.!?]$/.test(next) ? next : `${next}.`;
  });
  const opener = "Mam doświadczenie we wdrażaniu rozwiązań AI od pomysłu do mierzalnego wyniku.";
  const closing = `Chętnie przeniosę to doświadczenie do roli ${jobTitle} i od pierwszego dnia wezmę odpowiedzialność za wyniki.`;
  return [opener, ...body, closing].join(" ");
}
