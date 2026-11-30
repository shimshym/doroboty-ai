/**
 * Contribution card (P1): compares what the candidate wrote themselves (source notes)
 * with the approved answer after the writing assistant. This is a deterministic
 * simulation for the teaching prototype, not a language model. Prepared cards in the
 * seed data override the generated summary; the highlighting is always computed.
 */
export type Scope = "widened" | "unchanged" | "unclear" | "no_assistant";
export type Segment = { text: string; added: boolean };
export type PreparedCard = {
  ownClaims: string[];
  changes: string[];
  scope: Scope;
  evidence: string;
  questions: string[];
};
export type ContributionCard = PreparedCard & {
  segments: Segment[];
  ownShare: number;
  source: "prepared" | "simulated";
  assistantUsed: boolean;
};
type Input = {
  answer: string;
  sourceNotes: string;
  generatedAnswer: string;
  preparedCard?: PreparedCard;
};

const WORD = /[\p{L}\p{N}]+/u;
/** Verb stems that claim ownership or a wider scope of work. */
const SCOPE_STEMS = [
  "wdroż",
  "wdraż",
  "prowadzi",
  "prowadził",
  "kierow",
  "odpowiada",
  "zbudow",
  "zaprojekt",
  "zarządz",
  "koordyn",
  "architekt",
  "samodzieln",
  "całej",
  "całym",
  "organizacj",
  "strategi",
  "end-to-end",
];
const key = (word: string) => word.toLocaleLowerCase("pl").slice(0, 5);
const isWord = (token: string) => WORD.test(token);
const significant = (token: string) => isWord(token) && token.length > 3;

function tokens(text: string) {
  return text.match(/[\p{L}\p{N}]+|[^\p{L}\p{N}]+/gu) ?? [];
}
export function sentences(text: string) {
  return (text.match(/[^.!?]+[.!?]*/g) ?? []).map((s) => s.trim()).filter(Boolean);
}
function keys(text: string) {
  return new Set(tokens(text).filter(significant).map(key));
}

/** Marks the parts of the answer that come from the assistant proposal and not from the notes. */
export function highlight(answer: string, notes: string, generated: string): Segment[] {
  const own = keys(notes);
  const assistant = keys(generated);
  const raw = tokens(answer);
  const flags = raw.map((t) => (significant(t) ? !own.has(key(t)) && assistant.has(key(t)) : null));
  // Short words and punctuation follow their neighbours, so highlighted runs stay readable.
  const resolved = flags.map((flag, i) => {
    if (flag !== null) return flag;
    const prev = flags
      .slice(0, i)
      .reverse()
      .find((f) => f !== null);
    const next = flags.slice(i + 1).find((f) => f !== null);
    return prev === true && next === true;
  });
  const segments: Segment[] = [];
  raw.forEach((text, i) => {
    const last = segments.at(-1);
    if (last && last.added === resolved[i]) last.text += text;
    else segments.push({ text, added: resolved[i] });
  });
  return segments;
}

export function ownShare(segments: Segment[]) {
  let own = 0;
  let all = 0;
  for (const s of segments)
    for (const t of tokens(s.text))
      if (significant(t)) {
        all++;
        if (!s.added) own++;
      }
  return all ? Math.round((own / all) * 100) : 100;
}

/** Added words that claim a wider scope than the candidate's notes. */
function widenedWords(segments: Segment[], notes: string) {
  const ownText = notes.toLocaleLowerCase("pl");
  const found = new Set<string>();
  for (const s of segments.filter((x) => x.added))
    for (const t of tokens(s.text).filter(isWord)) {
      const lower = t.toLocaleLowerCase("pl");
      const stem = SCOPE_STEMS.find((x) => lower.startsWith(x));
      if (stem && !ownText.includes(stem)) found.add(t);
    }
  return found;
}
const overlap = (sentence: string, own: Set<string>) =>
  tokens(sentence).filter((t) => significant(t) && own.has(key(t))).length;
/** The widened sentence that is closest to the notes, so the evidence is about the project. */
function bestEvidence(answer: string, words: Set<string>, notes: string) {
  const own = keys(notes);
  const candidates = sentences(answer).filter((s) => [...words].some((w) => s.includes(w)));
  return candidates.reduce<string | null>(
    (best, s) => (best === null || overlap(s, own) > overlap(best, own) ? s : best),
    null,
  );
}
/** Puts the note sentence that matches the evidence first, so the flag compares like with like. */
function orderClaims(claims: string[], evidence: string) {
  const target = keys(evidence);
  return [...claims].sort((a, b) => overlap(b, target) - overlap(a, target));
}

const decisionQuestion =
  "Opowiedz o jednej decyzji w tym projekcie, którą podjęłaś lub podjąłeś samodzielnie. Co z niej wynikło?";

function quote(text: string, max = 70) {
  const clean = text.replace(/[.!?]+$/, "").trim();
  return clean.length > max ? `${clean.slice(0, max).replace(/\s+\S*$/, "")}…` : clean;
}

export function simulateCard(input: Input): Omit<ContributionCard, "source"> {
  const assistantUsed = input.generatedAnswer.trim().length > 0;
  if (!assistantUsed) {
    const segments = [{ text: input.answer, added: false }];
    return {
      segments,
      ownShare: 100,
      assistantUsed,
      scope: "no_assistant",
      ownClaims: sentences(input.answer).slice(0, 3),
      changes: [],
      evidence: "",
      questions: [
        "Jaki był Twój osobisty wkład w opisany projekt, a jaki zespołu?",
        decisionQuestion,
      ],
    };
  }
  const segments = highlight(input.answer, input.sourceNotes, input.generatedAnswer);
  const share = ownShare(segments);
  const ownClaims = sentences(input.sourceNotes).slice(0, 3);
  const added = segments
    .filter((s) => s.added && s.text.trim().length > 3)
    .map((s) => quote(s.text, 60));
  const changes = added.slice(0, 3).map((text) => `Asystent dopisał: „${text}”.`);
  const evidence = bestEvidence(
    input.answer,
    widenedWords(segments, input.sourceNotes),
    input.sourceNotes,
  );
  if (evidence) {
    return {
      segments,
      ownShare: share,
      assistantUsed,
      scope: "widened",
      ownClaims: orderClaims(ownClaims, evidence),
      changes,
      evidence,
      questions: [
        `Co w części „${quote(evidence, 60)}” było Twoją osobistą pracą, a co pracą zespołu?`,
        decisionQuestion,
      ],
    };
  }
  const unclear = input.sourceNotes.trim().length < 60;
  return {
    segments,
    ownShare: share,
    assistantUsed,
    scope: unclear ? "unclear" : "unchanged",
    ownClaims,
    changes,
    evidence: "",
    questions: [
      unclear
        ? "Co dokładnie zrobiłaś lub zrobiłeś w tym projekcie?"
        : "Jaki był Twój osobisty wkład w opisany projekt, a jaki zespołu?",
      decisionQuestion,
    ],
  };
}

export function contributionCard(input: Input): ContributionCard {
  const simulated = simulateCard(input);
  if (!input.preparedCard) return { ...simulated, source: "simulated" };
  return { ...simulated, ...input.preparedCard, source: "prepared" };
}

export const scopeLabels: Record<Scope, string> = {
  widened: "Zakres poszerzony przez asystenta",
  unchanged: "Asystent nie poszerzył zakresu",
  unclear: "Za mało tekstu kandydata",
  no_assistant: "Napisane bez asystenta",
};
