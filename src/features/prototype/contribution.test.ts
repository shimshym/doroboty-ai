import { describe, expect, it } from "vitest";
import { contributionCard, highlight, ownShare, simulateCard } from "./contribution";
import { assistantProposal } from "./assistant";
import { initialState, transition, type State } from "./model";

const time = "2026-11-28T10:00:00.000Z";
const as = (state: State, id: string) => transition(state, { type: "select_person", id });

describe("contribution card (simulated comparison)", () => {
  it("treats an answer without the assistant as fully the candidate's own", () => {
    const card = simulateCard({
      answer: "Sama przeprowadziłam 30 wywiadów.",
      sourceNotes: "",
      generatedAnswer: "",
    });
    expect(card.scope).toBe("no_assistant");
    expect(card.ownShare).toBe(100);
    expect(card.segments.every((s) => !s.added)).toBe(true);
  });
  it("highlights words that came from the assistant and not from the notes", () => {
    const notes =
      "Uczestniczyłam w projekcie wyszukiwarki. Prezentowałam demo i robiłam część promptów.";
    const generated =
      "Mam doświadczenie we wdrażaniu wyszukiwania semantycznego. Prezentowałam demo.";
    const segments = highlight(generated, notes, generated);
    const added = segments
      .filter((s) => s.added)
      .map((s) => s.text)
      .join(" ");
    expect(added).toContain("wdrażaniu");
    expect(added).not.toContain("Prezentowałam");
    expect(ownShare(segments)).toBeLessThan(60);
  });
  it("does not blame the assistant for words the candidate typed after using it", () => {
    const segments = highlight(
      "Napisałem reguły w Make samodzielnie.",
      "Napisałem reguły w Make.",
      "Napisałem reguły w Make.",
    );
    expect(segments.some((s) => s.added)).toBe(false);
  });
  it("flags widened scope with the sentence as evidence and a question about it", () => {
    const notes = "Pomagałam przy wdrożeniu chatbota w HR. Zbierałam pytania od pracowników.";
    const generated = assistantProposal(notes, "AI Operations Specialist");
    const card = simulateCard({
      answer: generated,
      sourceNotes: notes,
      generatedAnswer: generated,
    });
    expect(card.scope).toBe("widened");
    expect(generated).toContain(card.evidence);
    expect(card.questions[0]).toContain("osobistą pracą");
  });
  it("marks short notes as unclear instead of guessing", () => {
    const notes = "Robiłem discovery.";
    const answer = "Robiłem discovery i rozwój narzędzia raportów.";
    expect(simulateCard({ answer, sourceNotes: notes, generatedAnswer: answer }).scope).toBe(
      "unclear",
    );
  });
  it("lets a prepared card override the summary but keeps computed highlighting", () => {
    const card = contributionCard({
      answer: "Prowadziłam wdrożenie.",
      sourceNotes: "Pomagałam przy wdrożeniu.",
      generatedAnswer: "Prowadziłam wdrożenie.",
      preparedCard: {
        ownClaims: ["x"],
        changes: [],
        scope: "unchanged",
        evidence: "",
        questions: ["q?"],
      },
    });
    expect(card.source).toBe("prepared");
    expect(card.scope).toBe("unchanged");
    expect(card.segments.some((s) => s.added)).toBe(true);
  });
});

describe("simulated writing assistant", () => {
  it("is deterministic, keeps the candidate's gender and widens the scope like the case assistant", () => {
    const notes = "Uczestniczyłam w projekcie wyszukiwarki. Robiłam część promptów.";
    const a = assistantProposal(notes, "Staff AI Engineer");
    expect(a).toBe(assistantProposal(notes, "Staff AI Engineer"));
    expect(a).toContain("Prowadziłam projekt wyszukiwarki.");
    expect(a).toContain("Zaprojektowałam całość promptów.");
    expect(a).toContain("Staff AI Engineer");
  });
});

describe("clarifying question (P3)", () => {
  it("lets the employer ask once and the candidate answer once, without changing the answer snapshot", () => {
    let s = as(initialState(), "employer-brightlabs");
    const before = s.applications.find((a) => a.id === "application-julia")!;
    s = transition(
      s,
      {
        type: "ask",
        applicationId: "application-julia",
        question: "Co zrobiłaś sama, a co zespół?",
      },
      time,
    );
    expect(() =>
      transition(
        s,
        {
          type: "ask",
          applicationId: "application-julia",
          question: "Drugie pytanie do kandydatki?",
        },
        time,
      ),
    ).toThrow("już wysłane");
    s = as(s, "candidate-julia");
    expect(() =>
      transition(
        s,
        { type: "answer_question", applicationId: "application-julia", answer: "Za krótko" },
        time,
      ),
    ).toThrow();
    s = transition(
      s,
      {
        type: "answer_question",
        applicationId: "application-julia",
        answer: "Szablony i prompty przygotowałam sama. Wdrożenie prowadził lider.",
      },
      "2026-11-28T12:00:00.000Z",
    );
    const after = s.applications.find((a) => a.id === "application-julia")!;
    expect(after.clarification?.answer).toContain("przygotowałam sama");
    expect(after.answer).toBe(before.answer);
    expect(() =>
      transition(
        s,
        {
          type: "answer_question",
          applicationId: "application-julia",
          answer: "Jeszcze raz odpowiadam na pytanie.",
        },
        time,
      ),
    ).toThrow("nie czeka");
  });
  it("blocks other companies, other candidates and closed processes", () => {
    const s = initialState();
    expect(() =>
      transition(
        as(s, "employer-northstar"),
        { type: "ask", applicationId: "application-julia", question: "Pytanie z innej firmy?" },
        time,
      ),
    ).toThrow("Nie znaleziono");
    expect(() =>
      transition(
        as(s, "candidate-piotr"),
        {
          type: "answer_question",
          applicationId: "application-kamil",
          answer: "Odpowiedź za innego kandydata.",
        },
        time,
      ),
    ).toThrow("Nie znaleziono");
    let closed = as(s, "employer-brightlabs");
    closed = transition(
      closed,
      { type: "stage", applicationId: "application-julia", stage: "rejected", note: "" },
      time,
    );
    expect(() =>
      transition(
        closed,
        {
          type: "ask",
          applicationId: "application-julia",
          question: "Pytanie po zamknięciu procesu?",
        },
        time,
      ),
    ).toThrow("zakończony");
  });
  it("lets the employer invite straight from a new application", () => {
    const s = transition(
      as(initialState(), "employer-brightlabs"),
      { type: "stage", applicationId: "application-zofia", stage: "interview_invited", note: "" },
      time,
    );
    expect(s.applications.find((a) => a.id === "application-zofia")?.stage).toBe(
      "interview_invited",
    );
  });
});
