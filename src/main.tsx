import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./features/prototype/app";
import "./app/globals.css";
// Hosted test builds (VITE_TESTER_ENTRY=1, set in netlify.toml) send a bare URL straight to the
// guided test path. Any explicit hash, including the logo link "#/", is left alone.
if (import.meta.env.VITE_TESTER_ENTRY === "1" && !window.location.hash) {
  window.location.replace("#/start");
}
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
