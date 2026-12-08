import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "../../core/ui/App";
import { kit } from "./kit";
import "../../index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App kit={kit} />
  </StrictMode>,
);
