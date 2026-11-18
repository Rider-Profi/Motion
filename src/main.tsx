import { Stories } from "./scenes/Stories";
import "./styles/stories.css";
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
      <a href="#collection" className="skip">
        Перейти к коллекции
      </a>
      <Header />
      <main>
        <Hero />
        <Stories />
        <Collection />
      </main>
      <footer className="shell flex items-center justify-between">
        <Brand />
        <a href="#top">Наверх ↑</a>
      </footer>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
