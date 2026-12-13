import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App";
import AppProviders from "./app/providers/AppProviders";

import "./i18n";
import "./index.css";


window.addEventListener("vite:preloadError", (event) => {
  event.preventDefault();

  const reloadKey = "vite-preload-reload";
  const reloadWindow = 30_000;

  try {
    const lastReload = Number(
      sessionStorage.getItem(reloadKey)
    );

    const now = Date.now();

    // منع تكرار إعادة التحميل خلال 30 ثانية
    if (
      lastReload &&
      now - lastReload < reloadWindow
    ) {
      console.error(
        "Vite preload failed again. Automatic reload skipped."
      );
      return;
    }

    sessionStorage.setItem(reloadKey, String(now));
    window.location.reload();
  } catch (error) {
    console.error("Could not handle Vite preload error:", error);
  }
});


ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AppProviders>
      <App />
    </AppProviders>
  </React.StrictMode>
);