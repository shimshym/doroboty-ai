import { usePostHog } from "@posthog/react";
import { useId, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ApplicationRecord } from "./application-record";
import {
  MAX_CLARIFICATION_ANSWER_LENGTH,
  MIN_CLARIFICATION_ANSWER_LENGTH,
  terminalStages,
  type Application,
} from "./model";
import { usePrototype } from "./store";

const dateFormat = new Intl.DateTimeFormat("pl-PL", { dateStyle: "medium" });

/** P3: the candidate answers the employer's one question in a plain field, without the assistant. */
function EmployerQuestion({ application }: { application: Application }) {
  const { run } = usePrototype();
  const posthog = usePostHog();
  const id = useId();
  const [answer, setAnswer] = useState("");
  const [attempted, setAttempted] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const c = application.clarification;
  if (!c) return null;
  const length = answer.trim().length;
  const tooShort = attempted && length < MIN_CLARIFICATION_ANSWER_LENGTH;
  function send(event: FormEvent) {
    event.preventDefault();
    setAttempted(true);
    if (length < MIN_CLARIFICATION_ANSWER_LENGTH) return;
    if (run({ type: "answer_question", applicationId: application.id, answer })) {
      setAnnouncement("Odpowiedź została wysłana pracodawcy.");
      if (
        import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN &&
        import.meta.env.VITE_PUBLIC_POSTHOG_HOST
      )
        posthog.capture("clarification_answer_submitted", {
          application_stage: application.stage,
          answer_length: length,
        });
    }
  }
  return (
    <section className="candidate-question" aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`}>Pytanie od pracodawcy</h3>
      <p className="font-semibold">{c.question}</p>
      <p className="dr-caption">Wysłane {dateFormat.format(new Date(c.askedAt))}</p>
      {c.answer ? (
        <blockquote className="contribution-own-answer">
          <span className="dr-chip dr-chip--own">Twoja odpowiedź, bez asystenta</span>
          <p>{c.answer}</p>
        </blockquote>
      ) : terminalStages.includes(application.stage) ? (
        <p className="record-caption">Proces jest zakończony. Odpowiedź nie jest już potrzebna.</p>
      ) : (
        <form className="contribution-ask" onSubmit={send} noValidate>
          <label className="dr-field__label" htmlFor={`${id}-answer`}>
            Twoja odpowiedź
          </label>
          <Textarea
            id={`${id}-answer`}
            rows={4}
            maxLength={MAX_CLARIFICATION_ANSWER_LENGTH}
            value={answer}
            aria-invalid={tooShort || undefined}
            aria-describedby={`${id}-hint`}
            onChange={(event) => setAnswer(event.target.value)}
          />
          <p
            id={`${id}-hint`}
            role={tooShort ? "alert" : undefined}
            className={tooShort ? "error-message" : "dr-field__hint"}
          >
            {tooShort
              ? `Odpowiedź jest za krótka. Wpisz co najmniej ${MIN_CLARIFICATION_ANSWER_LENGTH} znaków.`
              : `Odpowiedz własnymi słowami, w 2–3 zdaniach. Tu nie ma asystenta: pracodawca zobaczy dokładnie Twój tekst. ${length}/${MAX_CLARIFICATION_ANSWER_LENGTH} znaków.`}
          </p>
          <div>
            <Button type="submit">Wyślij odpowiedź</Button>
          </div>
        </form>
      )}
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </section>
  );
}

export function CandidateApplication({ application }: { application: Application }) {
  const { state, run } = usePrototype();
  const posthog = usePostHog();
  const [confirming, setConfirming] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const statusRef = useRef<HTMLSpanElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const focusAfter = useRef<"status" | "trigger" | "confirm" | null>(null);
  const company = state.companies.find((item) => item.id === application.companyId);
  const terminal = ["withdrawn", "rejected", "hired"].includes(application.stage);

  useLayoutEffect(() => {
    const targets = { status: statusRef, trigger: triggerRef, confirm: confirmRef };
    if (focusAfter.current) targets[focusAfter.current].current?.focus();
    focusAfter.current = null;
  }, [confirming, application.stage]);

  return (
    <>
      <ApplicationRecord
        application={application}
        companyName={company?.name ?? ""}
        audience="candidate"
        history={application.events.map(({ stage, at }) => ({ stage, at }))}
        statusRef={statusRef}
        footer={
          terminal ? (
            <p className="record-caption">
              {application.stage === "withdrawn"
                ? "Aplikacja została wycofana."
                : "Proces rekrutacyjny został zakończony."}
            </p>
          ) : confirming ? (
            <div className="record-withdrawal">
              <p>Czy na pewno chcesz wycofać aplikację?</p>
              <div className="record-actions">
                <Button
                  ref={confirmRef}
                  variant="destructive"
                  onClick={() => {
                    if (run({ type: "withdraw", applicationId: application.id })) {
                      focusAfter.current = "status";
                      setConfirming(false);
                      setAnnouncement("Aplikacja została wycofana.");
                      if (
                        import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN &&
                        import.meta.env.VITE_PUBLIC_POSTHOG_HOST
                      )
                        posthog.capture("application_withdrawn", {
                          previous_stage: application.stage,
                        });
                    }
                  }}
                >
                  Potwierdź wycofanie
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    focusAfter.current = "trigger";
                    setConfirming(false);
                  }}
                >
                  Anuluj
                </Button>
              </div>
            </div>
          ) : (
            <div className="record-withdrawal">
              <p className="record-caption">
                To kopia aplikacji z momentu wysłania. Późniejsze zmiany profilu jej nie zmieniają.
              </p>
              <div className="record-actions">
                <Button
                  ref={triggerRef}
                  variant="outline"
                  onClick={() => {
                    focusAfter.current = "confirm";
                    setConfirming(true);
                  }}
                >
                  Wycofaj aplikację
                </Button>
              </div>
            </div>
          )
        }
      >
        {application.clarification ? <EmployerQuestion application={application} /> : null}
      </ApplicationRecord>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </>
  );
}
