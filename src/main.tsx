import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router";
import App from "./App";
import { AboutMe } from "./pages/AboutMe";
import { Journey } from "./pages/Journey";
import { AuthGate } from "./components/password-protect";
import { ThemeProvider } from "./lib/theme";
import "./index.css";
// Side-effect import: begins fetching imagery as soon as the bundle runs.
import "./lib/warm-assets";
import { startSmoothScroll } from "./lib/smooth-scroll";

startSmoothScroll();

const root = document.getElementById("root")!;

createRoot(root).render(
  <ThemeProvider>
    <BrowserRouter>
      <AuthGate>
        <Routes>
          <Route index element={<App />} />
          <Route path="about" element={<AboutMe />} />
          <Route path="about-me" element={<AboutMe />} />
          <Route path="journey" element={<Journey />} />
        </Routes>
      </AuthGate>
    </BrowserRouter>
  </ThemeProvider>,
);
