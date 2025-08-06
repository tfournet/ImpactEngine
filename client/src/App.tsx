import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/home.tsx";
import SharedView from "@/pages/shared-view";
import ImpactFrameworkPage from "@/pages/impact-framework";
import NotFound from "@/pages/not-found";
import { formatVersion } from "@shared/version";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/impact-framework" component={ImpactFrameworkPage} />
      <Route path="/share/:shareId" component={SharedView} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
        {/* Version indicator for development */}

      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
