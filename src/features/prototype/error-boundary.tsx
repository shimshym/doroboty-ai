import { Component, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { STORAGE_KEY } from "./storage";

// Last-resort screen for unexpected render errors. Lives outside the store and router,
// so it reloads the page and talks to localStorage directly. Never logs private text.
function savedRaw() {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}
function downloadSave() {
  const raw = savedRaw();
  if (!raw) return;
  const url = URL.createObjectURL(new Blob([raw], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "doroboty-zapis.json";
  link.click();
  URL.revokeObjectURL(url);
}
function resetSave() {
  if (!window.confirm("Usunąć lokalne zmiany i wczytać scenariusz od nowa?")) return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage unavailable: a reload still starts from the seed in memory.
  }
  window.location.assign("#/");
  window.location.reload();
}
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    const hasSave = savedRaw() !== null;
    return (
      <main className="prototype-section max-w-2xl" role="alert">
        <h1>Coś poszło nie tak</h1>
        <p className="my-5">
          W prototypie wystąpił nieoczekiwany błąd. Odśwież stronę. Jeśli błąd wraca, pobierz zapis,
          a potem zacznij scenariusz od nowa. Opisz problem w wątku prototypu na Circle.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => window.location.reload()}>Odśwież stronę</Button>
          {hasSave && (
            <Button variant="outline" onClick={downloadSave}>
              Pobierz zapis
            </Button>
          )}
          <Button variant="destructive" onClick={resetSave}>
            Zacznij od nowa
          </Button>
        </div>
      </main>
    );
  }
}
