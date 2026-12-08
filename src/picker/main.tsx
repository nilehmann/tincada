import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { Picker } from "./Picker";
import "../index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Picker />
  </StrictMode>,
);
