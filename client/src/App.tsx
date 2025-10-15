import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { AdSenseProvider } from "@/contexts/AdSenseContext";
import Landing from "@/pages/Landing";
import Home from "@/pages/Home";
import Bulk from "@/pages/Bulk";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <>
          <Route path="/" component={Landing} />
          <Route path="/bulk" component={Bulk} />
        </>
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/bulk" component={Bulk} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AdSenseProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AdSenseProvider>
    </QueryClientProvider>
  );
}

export default App;
