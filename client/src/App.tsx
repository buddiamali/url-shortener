import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { AdSenseProvider } from "@/contexts/AdSenseContext";
import AdSenseScript from "@/components/AdSenseScript";
import CodeInjection from "@/components/CodeInjection";
import SiteBranding from "@/components/SiteBranding";
import Landing from "@/pages/Landing";
import Home from "@/pages/Home";
import Bulk from "@/pages/Bulk";
import LinkStats from "@/pages/LinkStats";
import AdminDashboard from "@/pages/AdminDashboard";
import AdminUsers from "@/pages/AdminUsers";
import AdminLinks from "@/pages/AdminLinks";
import AdminSettings from "@/pages/AdminSettings";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated, isLoading, isAdmin } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <>
          <Route path="/" component={Landing} />
          <Route path="/bulk" component={Bulk} />
          {!isLoading && <Route component={NotFound} />}
        </>
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/bulk" component={Bulk} />
          <Route path="/stats/:urlId" component={LinkStats} />
          {isAdmin && (
            <>
              <Route path="/admin" component={AdminDashboard} />
              <Route path="/admin/users" component={AdminUsers} />
              <Route path="/admin/links" component={AdminLinks} />
              <Route path="/admin/settings" component={AdminSettings} />
            </>
          )}
          <Route component={NotFound} />
        </>
      )}
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AdSenseProvider>
        <TooltipProvider>
          <AdSenseScript />
          <CodeInjection />
          <SiteBranding />
          <Toaster />
          <Router />
        </TooltipProvider>
      </AdSenseProvider>
    </QueryClientProvider>
  );
}

export default App;
