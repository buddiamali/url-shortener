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
import Login from "@/pages/Login";
import Register from "@/pages/Register";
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <Switch>
      <Route path="/">{isAuthenticated ? <Home /> : <Landing />}</Route>
      <Route path="/login"><Login /></Route>
      <Route path="/register"><Register /></Route>
      <Route path="/bulk"><Bulk /></Route>
      {isAuthenticated && <Route path="/stats/:urlId"><LinkStats /></Route>}
      {isAuthenticated && isAdmin && <Route path="/admin"><AdminDashboard /></Route>}
      {isAuthenticated && isAdmin && <Route path="/admin/users"><AdminUsers /></Route>}
      {isAuthenticated && isAdmin && <Route path="/admin/links"><AdminLinks /></Route>}
      {isAuthenticated && isAdmin && <Route path="/admin/settings"><AdminSettings /></Route>}
      <Route><NotFound /></Route>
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
