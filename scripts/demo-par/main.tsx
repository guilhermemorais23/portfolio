// Entrada da demo: as mesmas telas do app, com o servidor e o login de mentira.
import "./servidor-falso";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import "@par/index.css";
import "@par/ui-v2.css";
import "./demo.css";
import App from "@par/App";

createRoot(document.getElementById("root")!).render(
  <>
    <div className="demo-selo" role="note">
      Demonstração com dados fictícios
      <button type="button" onClick={() => { sessionStorage.clear(); localStorage.clear(); location.hash = ""; location.reload(); }}>
        Reiniciar
      </button>
    </div>
    <HashRouter>
      <App />
    </HashRouter>
  </>
);
