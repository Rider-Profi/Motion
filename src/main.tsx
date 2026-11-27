import { preview, loadCatalog } from "./data/collection";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/barlow-condensed/latin-800-italic.css";

import "@fontsource-variable/inter/wght.css";

import "./styles/site.css";
import { Brand, Header } from "./components/layout/Header";
import { Hero } from "./components/hero/Hero";
import { Collection } from "./components/products/Collection";
function App() {
  return (
    <div id="top">
      {preview && (
        <div className="preview-banner">
          Предпросмотр черновика · Посетители видят опубликованную версию
        </div>
      )}
      <a href="#collection" className="skip">
        Перейти к коллекции
      </a>
      <Header />
      <main>
        <Hero />
        <Collection />
      </main>
      <footer className="shell flex items-center justify-between">
        <Brand />
        <a href="#top">Наверх ↑</a>
      </footer>
    </div>
  );
}
const root = createRoot(document.getElementById("root")!);
loadCatalog()
  .then(() =>
    root.render(
      <StrictMode>
        <App />
      </StrictMode>,
    ),
  )
  .catch(() =>
    root.render(
      <main className="shell">
        <h1>MOTION</h1>
        <p>
          {preview
            ? "Предпросмотр недоступен. Откройте актуальную версию из админки."
            : "Не удалось загрузить каталог."}
        </p>
        <button onClick={() => location.reload()}>Попробовать снова</button>
      </main>,
    ),
  );
