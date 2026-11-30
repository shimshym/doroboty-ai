import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { contributionCard, scopeLabels, type ContributionCard as Card } from "./contribution";
import { MAX_CLARIFICATION_QUESTION_LENGTH, terminalStages, type Application } from "./model";
import { usePrototype } from "./store";

const dayMs = 24 * 60 * 60 * 1000;
export function daysSince(iso: string, now = Date.now()) {
  return Math.max(0, Math.floor((now - new Date(iso).getTime()) / dayMs));
}
export function daysLabel(days: number) {
  if (days === 0) return "dziś";
  if (days === 1) return "1 dzień";
  return `${days} dni`;
}
const dateFormat = new Intl.DateTimeFormat("pl-PL", { dateStyle: "medium" });

export function cardFor(application: Application) {
  return contributionCard(application);
}

/** Own vs assistant share. A small, secondary number; never used for ranking. */
export function ShareBar({ card, compact = false }: { card: Card; compact?: boolean }) {
  const own = card.ownShare;
  const label = card.assistantUsed
    ? `${own}% sam · ${100 - own}% asystent`
    : "100% sam · bez asystenta";
  return (
    <div
      className={compact ? "contribution-share contribution-share--compact" : "contribution-share"}
    >
      {!compact && <span className="dr-caption">Tekst napisany samodzielnie</span>}
      <div
        className="dr-share"
        role="img"
        aria-label={
          card.assistantUsed
            ? `Kandydat napisał ${own}% tekstu, asystent dopisał ${100 - own}%`
            : "Kandydat napisał cały tekst bez asystenta"
        }
      >
        <i className="dr-share__own" style={{ width: `${own}%` }} />
        <i className="dr-share__assist" style={{ width: `${100 - own}%` }} />
      </div>
      <span className="dr-caption dr-num" aria-hidden="true">
        {label}
      </span>
    </div>
  );
}

export function ScopeChip({ card }: { card: Card }) {
  if (card.scope === "widened")
    return (
      <span className="dr-chip dr-chip--flag">
        <span aria-hidden="true" className="contribution-flag-icon">
          !
        </span>
        Zakres poszerzony
      </span>
    );
  if (card.scope === "unclear") return <span className="dr-chip">Za mało tekstu kandydata</span>;
  if (card.scope === "no_assistant")
    return <span className="dr-chip dr-chip--own">Bez asystenta</span>;
  return null;
}

export function ClarificationChip({ application }: { application: Application }) {
  const c = application.clarification;
  if (!c) return null;
  return c.answer ? (
    <span className="dr-chip dr-chip--own">Kandydat odpowiedział</span>
  ) : (
    <span className="dr-chip dr-chip--info">
      Czeka na odpowiedź · {daysLabel(daysSince(c.askedAt))}
    </span>
  );
}

function AnswerWithHighlights({ card }: { card: Card }) {
  return (
    <p className="contribution-answer" data-private>
      {card.segments.map((segment, index) =>
        segment.added ? (
          <mark key={index} className="dr-assist">
            {segment.text}
          </mark>
        ) : (
          <span key={index}>{segment.text}</span>
        ),
      )}
    </p>
  );
}

function ScopeAlert({ card }: { card: Card }) {
  if (card.scope === "widened")
    return (
      <div className="dr-alert dr-alert--flag" role="note">
        <span className="dr-alert__icon" aria-hidden="true">
          !
        </span>
        <div>
          <p className="dr-alert__title">Dlaczego flaga: asystent poszerzył zakres pracy</p>
          <p className="dr-alert__body">Wersja wysłana: „{card.evidence}”</p>
          {card.ownClaims[0] && (
            <p className="dr-alert__body">W notatkach kandydata: „{card.ownClaims[0]}”</p>
          )}
        </div>
      </div>
    );
  if (card.scope === "unclear")
    return (
      <div className="dr-alert dr-alert--info" role="note">
        <span className="dr-alert__icon" aria-hidden="true">
          ?
        </span>
        <div>
          <p className="dr-alert__title">Za mało tekstu kandydata, żeby ocenić zmiany</p>
          <p className="dr-alert__body">
            Notatki są krótkie, a asystent dopisał dużo. Dopytaj, zanim zaprosisz na rozmowę.
          </p>
        </div>
      </div>
    );
  if (card.scope === "no_assistant")
    return (
      <div className="dr-alert dr-alert--success" role="note">
        <span className="dr-alert__icon" aria-hidden="true">
          ✓
        </span>
        <div>
          <p className="dr-alert__title">Kandydat napisał odpowiedź bez asystenta</p>
          <p className="dr-alert__body">Cały tekst pochodzi od kandydata.</p>
        </div>
      </div>
    );
  return null;
}

function EmployerClarification({ application, card }: { application: Application; card: Card }) {
  const { run } = usePrototype();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState(card.questions[0] ?? "");
  const c = application.clarification;
  if (c)
    return (
      <section className="contribution-clarification" aria-labelledby={`${id}-title`}>
        <h4 id={`${id}-title`} className="dr-label">
          Pytanie do kandydata
        </h4>
        <p className="contribution-clarification__question" data-private>
          {c.question}
        </p>
        <p className="dr-caption">
          Wysłane {dateFormat.format(new Date(c.askedAt))}
          {c.answeredAt
            ? ` · odpowiedź ${dateFormat.format(new Date(c.answeredAt))}`
            : ` · czeka na odpowiedź ${daysLabel(daysSince(c.askedAt))}`}
        </p>
        {c.answer ? (
          <blockquote className="contribution-own-answer" data-private>
            <span className="dr-chip dr-chip--own">Napisane przez kandydata, bez asystenta</span>
            <p>{c.answer}</p>
          </blockquote>
        ) : null}
      </section>
    );
  if (terminalStages.includes(application.stage)) return null;
  function send(event: FormEvent) {
    event.preventDefault();
    if (run({ type: "ask", applicationId: application.id, question })) setOpen(false);
  }
  return (
    <section className="contribution-clarification" aria-labelledby={`${id}-title`}>
      <h4 id={`${id}-title`} className="dr-label">
        Dopytaj przed decyzją
      </h4>
      {open ? (
        <form className="contribution-ask" onSubmit={send}>
          <label className="dr-field__label" htmlFor={`${id}-question`}>
            Pytanie do kandydata
          </label>
          <Textarea
            id={`${id}-question`}
            rows={3}
            required
            minLength={10}
            maxLength={MAX_CLARIFICATION_QUESTION_LENGTH}
            value={question}
            aria-describedby={`${id}-hint`}
            onChange={(event) => setQuestion(event.target.value)}
          />
          <p id={`${id}-hint`} className="dr-field__hint">
            Kandydat odpowie w 2–3 zdaniach, bez asystenta. Możesz wysłać jedno pytanie.
          </p>
          <div className="dr-row">
            <Button type="submit" disabled={question.trim().length < 10}>
              Wyślij pytanie
            </Button>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Anuluj
            </Button>
          </div>
        </form>
      ) : (
        <>
          <p className="dr-small">
            Jedno pytanie przed zaproszeniem. Kandydat odpowie własnymi słowami, bez asystenta.
            Czekanie na odpowiedź wydłuża proces, więc pytaj tylko o to, co zmieni Twoją decyzję.
          </p>
          <Button type="button" variant="outline" onClick={() => setOpen(true)}>
            Dopytaj kandydata
          </Button>
        </>
      )}
    </section>
  );
}

export function ContributionCard({
  application,
  onAddToNote,
}: {
  application: Application;
  onAddToNote?: (question: string) => void;
}) {
  const card = cardFor(application);
  const id = useId();
  const [added, setAdded] = useState<string[]>([]);
  return (
    <section className="contribution-card dr-card" aria-labelledby={`${id}-title`}>
      <div className="dr-card__head">
        <div>
          <p className="dr-label">Karta wkładu kandydata</p>
          <h3 id={`${id}-title`} className="contribution-title">
            {scopeLabels[card.scope]}
          </h3>
        </div>
        <div className="dr-card__aside">
          <ShareBar card={card} />
        </div>
      </div>

      <div className="dr-card__section">
        <p className="dr-label">Dlaczego pasujesz do tej roli? · wersja wysłana</p>
        <AnswerWithHighlights card={card} />
        {card.assistantUsed && (
          <p className="dr-caption contribution-legend">
            <span>Bez podświetlenia: napisał kandydat</span>
            <span>
              <mark className="dr-assist">Podświetlone</mark>: dopisał asystent
            </span>
          </p>
        )}
      </div>

      <ScopeAlert card={card} />

      <div className="dr-card__section contribution-columns">
        <div>
          <h4 className="dr-label">Co kandydat napisał sam</h4>
          {card.ownClaims.length ? (
            <ul className="contribution-list contribution-list--own">
              {card.ownClaims.map((claim) => (
                <li key={claim}>{claim}</li>
              ))}
            </ul>
          ) : (
            <p className="dr-small">Brak notatek kandydata.</p>
          )}
        </div>
        {card.changes.length > 0 && (
          <div>
            <h4 className="dr-label">Co zmienił asystent</h4>
            <ul className="contribution-list contribution-list--assist">
              {card.changes.map((change) => (
                <li key={change}>{change}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="contribution-questions">
        <h4 className="contribution-questions__label">O co zapytać</h4>
        <ol>
          {card.questions.map((question) => (
            <li key={question}>
              <span>{question}</span>
              {onAddToNote && (
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  disabled={added.includes(question)}
                  onClick={() => {
                    onAddToNote(question);
                    setAdded((list) => [...list, question]);
                  }}
                >
                  {added.includes(question) ? "Dodano do notatki" : "Dodaj do notatki"}
                </Button>
              )}
            </li>
          ))}
        </ol>
      </div>

      <EmployerClarification application={application} card={card} />

      <p className="dr-caption contribution-source">
        {card.source === "prepared"
          ? "Karta przygotowana dla tego scenariusza na danych syntetycznych."
          : card.assistantUsed
            ? "Symulacja: porównanie notatek kandydata z wersją po asystencie, bez modelu AI. Może się mylić."
            : "Kandydat nie użył asystenta, więc cały tekst jest oznaczony jako jego."}{" "}
        Karta pokazuje, kto napisał tekst. Nie ocenia kandydata i nie służy do sortowania listy.
      </p>
    </section>
  );
}
