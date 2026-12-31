import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { AuthProvider } from "./auth.jsx";
import { SavedProvider } from "./saved.jsx";
import { SiteProvider, loadSite } from "./site.jsx";
import "./styles.css";

loadSite().then(start => createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <SiteProvider start={start}><AuthProvider><SavedProvider><App /></SavedProvider></AuthProvider></SiteProvider>
    </BrowserRouter>
  </StrictMode>
));
