import { createRoot } from "react-dom/client";

import App from "./App.jsx";
import "./index.css";

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Service worker registration failed or unsupported in current context
    });
  });
}

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error(
    "Root element not found. Please check index.html and make sure <div id='root'></div> exists."
  );
}

createRoot(rootElement).render(<App />);