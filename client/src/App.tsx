import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import NotFound from "@/pages/not-found";
import LandingPage from "@/pages/landing";
import AccessPage from "@/pages/access";
import DashboardLayout from "@/pages/dashboard/layout";
import DashboardHome from "@/pages/dashboard/index";
import ComposePage from "@/pages/dashboard/compose";
import SchedulePage from "@/pages/dashboard/schedule";
import AutomationPage from "@/pages/dashboard/automation";
import KeywordsPage from "@/pages/dashboard/keywords";
import TargetingPage from "@/pages/dashboard/targeting";
import AnalyticsPage from "@/pages/dashboard/analytics";
import SettingsPage from "@/pages/dashboard/settings";
import ProgressPage from "@/pages/progress";

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/access" component={AccessPage} />
      <Route path="/dashboard">
        <DashboardLayout>
          <DashboardHome />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/compose">
        <DashboardLayout>
          <ComposePage />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/schedule">
        <DashboardLayout>
          <SchedulePage />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/automation">
        <DashboardLayout>
          <AutomationPage />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/keywords">
        <DashboardLayout>
          <KeywordsPage />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/targeting">
        <DashboardLayout>
          <TargetingPage />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/analytics">
        <DashboardLayout>
          <AnalyticsPage />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/settings">
        <DashboardLayout>
          <SettingsPage />
        </DashboardLayout>
      </Route>
      <Route path="/progress" component={ProgressPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="living-nectar-theme">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
