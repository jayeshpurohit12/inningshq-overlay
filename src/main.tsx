import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/themes.css";
import "./styles/global.css";
import "./styles/broadcast.css";
import "./styles/studio.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
