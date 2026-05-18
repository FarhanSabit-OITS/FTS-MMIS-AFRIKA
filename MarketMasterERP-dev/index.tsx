import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { NuqsAdapter } from "nuqs/adapters/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import "./style.css";
import { MarketSelectionProvider } from "./contexts/market-selection";
import { TooltipProvider } from "./components/ui/tooltip";

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const queryClient = new QueryClient();
const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <NuqsAdapter>
      <QueryClientProvider client={queryClient}>
        <MarketSelectionProvider>
          <TooltipProvider>
            <App />
          </TooltipProvider>
        </MarketSelectionProvider>
      </QueryClientProvider>
    </NuqsAdapter>
  </React.StrictMode>,
);
