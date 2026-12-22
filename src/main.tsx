import { createRoot } from "react-dom/client";
import App from "./App";
import "./style.css";
createRoot(document.getElementById("root")!).render(
  <main>
    <nav>
      ◉　KEPLER / SIGNAL EXPLORER <small>NASA ARCHIVE</small>
    </nav>
    <App />
    <footer>
      Mehul Gupta{" "}
      <a href="https://github.com/mgupta646/kepler-transit-lab">
        Source and methods ↗
      </a>
    </footer>
  </main>,
);
