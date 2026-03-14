import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
// 🛡️ Aplicar parche global de fechas ANTES de cargar cualquier componente
import "./lib/date-global-patch.ts";

createRoot(document.getElementById("root")!).render(<App />);
