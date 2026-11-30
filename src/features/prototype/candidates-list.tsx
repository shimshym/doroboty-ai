import { useState } from "react";
import { Link } from "react-router";
import { Input } from "@/components/ui/input";
import { currentPerson, stageLabels, terminalStages } from "./model";
import { usePrototype } from "./store";
import { PageTitle } from "./shell";
import {
  cardFor,
  ClarificationChip,
  daysLabel,
  daysSince,
  ScopeChip,
  ShareBar,
} from "./contribution-card";

type Filter = "all" | "flagged" | "waiting" | "answered";
const filterLabels: Record<Filter, string> = {
  all: "Wszyscy",
  flagged: "Zakres poszerzony",
  waiting: "Czekają na odpowiedź",
  answered: "Z odpowiedzią kandydata",
};
function initials(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toLocaleUpperCase("pl");
}

/** Employer list (P1): who wrote what, at a glance. Ordered by submission, never by the card. */
export function EmployerCandidates() {
  const { state } = usePrototype();
  const person = currentPerson(state)!;
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const own = state.applications
    .filter((a) => a.companyId === person.companyId)
    .map((application) => ({ application, card: cardFor(application) }))
    .sort((a, b) => b.application.events[0].at.localeCompare(a.application.events[0].at));
  const matches: Record<Filter, (item: (typeof own)[number]) => boolean> = {
    all: () => true,
    flagged: ({ card }) => card.scope === "widened",
    waiting: ({ application }) => !!application.clarification && !application.clarification.answer,
    answered: ({ application }) => !!application.clarification?.answer,
  };
  const needle = query.toLocaleLowerCase("pl");
  const visible = own.filter(
    (item) =>
      matches[filter](item) &&
      `${item.application.candidateName} ${item.application.jobTitle}`
        .toLocaleLowerCase("pl")
        .includes(needle),
  );
  return (
    <>
      <PageTitle>Kandydaci</PageTitle>
      <div className="candidates-toolbar">
        <label className="dr-field">
          <span className="dr-field__label">Szukaj kandydata lub oferty</span>
          <Input value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <div className="dr-row" role="group" aria-label="Pokaż kandydatów">
          {(Object.keys(filterLabels) as Filter[]).map((key) => (
            <button
              key={key}
              type="button"
              className="dr-filter"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
            >
              {filterLabels[key]}{" "}
              <span className="dr-filter__count">{own.filter(matches[key]).length}</span>
            </button>
          ))}
        </div>
        <p className="dr-caption">
          Najnowsze zgłoszenia są na górze. Pasek pokazuje, ile tekstu kandydat napisał sam. Nie
          ocenia kandydata.
        </p>
      </div>
      {visible.length ? (
        <ul className="dr-list" aria-label="Lista kandydatów">
          {visible.map(({ application, card }) => {
            const waiting = daysSince(application.events.at(-1)!.at);
            return (
              <li key={application.id} className="dr-list__row candidate-row">
                <span className="dr-avatar dr-avatar--sm" aria-hidden="true">
                  {initials(application.candidateName)}
                </span>
                <div className="dr-list__main">
                  <p className="dr-list__title">
                    <Link to={`/app/kandydaci/${application.id}`}>{application.candidateName}</Link>
                  </p>
                  <p className="dr-list__sub">
                    {application.jobTitle} · {stageLabels[application.stage]}
                    {terminalStages.includes(application.stage)
                      ? ""
                      : ` · czeka ${daysLabel(waiting)}`}{" "}
                    · Match Score {application.score}%
                  </p>
                </div>
                <ShareBar card={card} compact />
                <div className="candidate-row__signals">
                  <ScopeChip card={card} />
                  <ClarificationChip application={application} />
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="dr-card dr-empty">
          <p>Brak kandydatów spełniających kryteria.</p>
        </div>
      )}
    </>
  );
}
