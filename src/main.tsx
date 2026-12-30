import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { Garde } from "./components/Garde";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Garde>
      <BrowserRouter basename="/academy">
        <App />
      </BrowserRouter>
    </Garde>
  </React.StrictMode>,
);
