import { useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePrototype } from "./store";

/**
 * Guided test path for the P1 + P3 flow (contribution card and one clarifying question).
 * Shown above every view once a tester enters through `#/start`. The visibility flag lives in its
 * own localStorage key, so it survives scenario reset and never touches the scenario data.
 */
export const GUIDE_KEY = "doroboty-tester-guide";
const RECRUITER = "employer-brightlabs";
const CANDIDATE = "candidate-julia";
const APPLICATION = "application-julia";
export const CARD_PATH = `/app/kandydaci/${APPLICATION}`;
const ANSWER_PATH = `/app/aplikacje/${APPLICATION}`;

type GuideMode = "open" | "collapsed" | null;
function readMode(): GuideMode {
  try {
    const value = window.localStorage.getItem(GUIDE_KEY);
    return value === "open" || value === "collapsed" ? value : null;
  } catch {
    return null;
  }
}
function writeMode(mode: Exclude<GuideMode, null>) {
  try {
    window.localStorage.setItem(GUIDE_KEY, mode);
  } catch {
    // Storage blocked: the guide still works for this page view.
  }
}

/** `#/start`: turn the guide on, enter as the recruiter and open Julia's card. */
export function StartTest() {
  const { state, run } = usePrototype();
  const ready = state.activePersonId === RECRUITER;
  useEffect(() => {
    writeMode("open");
    window.dispatchEvent(new Event(GUIDE_KEY));
    if (!ready) run({ type: "select_person", id: RECRUITER });
  }, [ready, run]);
  return ready ? <Navigate to={CARD_PATH} replace /> : null;
}

export function TesterGuide() {
  const { state, run, reset } = usePrototype();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [mode, setMode] = useState<GuideMode>(readMode);
  useEffect(() => {
    const sync = () => setMode(readMode());
    window.addEventListener(GUIDE_KEY, sync);
    return () => window.removeEventListener(GUIDE_KEY, sync);
  }, []);
  if (!mode) return null;

  const clarification = state.applications.find((a) => a.id === APPLICATION)?.clarification;
  const asked = Boolean(clarification);
  const answered = Boolean(clarification?.answer);
  const { activePersonId } = state;
  // Done once the recruiter is back after the answer; the card itself shows the answer.
  const finished = answered && activePersonId === RECRUITER;

  // Each step names who acts and where; the button appears only when the tester is elsewhere.
  const steps = [
    {
      title: "Jako Karolina przeczytaj kartę Julii i dopytaj ją",
      body: "Tekst bez podświetlenia Julia napisała sama, różowy dopisał asystent. Potem kliknij „Dopytaj kandydata” i wyślij pytanie.",
      done: asked,
      person: RECRUITER,
      path: CARD_PATH,
      label: "Otwórz kartę Julii",
    },
    {
      title: "Przełącz się na Julię i odpowiedz",
      body: "Odpowiedz w 2–3 zdaniach. Asystent nie pomaga przy tej odpowiedzi.",
      done: answered,
      person: CANDIDATE,
      path: ANSWER_PATH,
      label: "Wejdź jako Julia",
    },
    {
      title: "Wróć do Karoliny i zobacz odpowiedź",
      body: "Odpowiedź Julii pojawia się w karcie i zostaje po odświeżeniu strony.",
      done: finished,
      person: RECRUITER,
      path: CARD_PATH,
      label: "Wejdź jako Karolina",
    },
  ];
  function go(personId: string, path: string) {
    if (state.activePersonId !== personId) run({ type: "select_person", id: personId });
    navigate(path);
  }
  const current = steps.findIndex((s) => !s.done);
  const collapsed = mode === "collapsed";
  function setGuide(next: Exclude<GuideMode, null>) {
    writeMode(next);
    setMode(next);
  }

  return (
    <section className="tester-guide" aria-labelledby="tester-guide-title">
      <div className="tester-guide__head">
        <div>
          <p className="tester-guide__eyebrow">Ścieżka testowa</p>
          <h2 id="tester-guide-title" className="tester-guide__title">
            {finished
              ? "Gotowe. To już cała ścieżka"
              : `Krok ${current + 1} z ${steps.length}: ${steps[current].title}`}
          </h2>
        </div>
        <Button
          variant="outline"
          size="sm"
          aria-expanded={!collapsed}
          aria-controls="tester-guide-steps"
          onClick={() => setGuide(collapsed ? "open" : "collapsed")}
        >
          {collapsed ? "Pokaż kroki" : "Zwiń"}
        </Button>
      </div>
      {!collapsed && (
        <>
          <ol id="tester-guide-steps" className="tester-guide__steps">
            {steps.map((step, index) => {
              const status = step.done ? "done" : index === current ? "current" : "todo";
              return (
                <li
                  key={step.title}
                  className={`tester-guide__step tester-guide__step--${status}`}
                  aria-current={status === "current" ? "step" : undefined}
                >
                  <span className="tester-guide__num" aria-hidden="true">
                    {step.done ? <Check className="size-3.5" /> : index + 1}
                  </span>
                  <div>
                    <p className="tester-guide__step-title">
                      {step.title}
                      {step.done && <span className="dr-visually-hidden"> (zrobione)</span>}
                    </p>
                    <p className="tester-guide__step-body">{step.body}</p>
                    {status === "current" &&
                      !(activePersonId === step.person && pathname === step.path) && (
                        <Button
                          size="sm"
                          className="mt-2"
                          onClick={() => go(step.person, step.path)}
                        >
                          {step.label}
                        </Button>
                      )}
                  </div>
                </li>
              );
            })}
          </ol>
          <div className="tester-guide__foot">
            <p>Coś nie działa albo jest niejasne? Napisz w wątku prototypu na Circle.</p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                reset();
                navigate("/start");
              }}
            >
              Zacznij od nowa
            </Button>
          </div>
        </>
      )}
    </section>
  );
}
