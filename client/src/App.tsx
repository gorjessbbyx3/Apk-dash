import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { queryClient } from "./lib/queryClient";
import { AppStateProvider } from "@/lib/hooks/useAppState";
import AppWrapper from "@/pages/AppWrapper";
import MobileHome from "@/pages/mobile/MobileHome";
import MobileCheckIn from "@/pages/mobile/MobileCheckIn";
import MobilePayment from "@/pages/mobile/MobilePayment";
import MobileCourts from "@/pages/mobile/MobileCourts";
import MobileMessages from "@/pages/mobile/MobileMessages";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminClients from "@/pages/admin/AdminClients";
import AdminCheckIns from "@/pages/admin/AdminCheckIns";
import AdminCourtDates from "@/pages/admin/AdminCourtDates";
import AdminPayments from "@/pages/admin/AdminPayments";
import ClientCredentials from "@/pages/admin/ClientCredentials";
import APKDownload from "@/pages/admin/APKDownload";

function Router() {
  return (
    <Switch>
      <Route path="/" component={AppWrapper} />
      
      {/* Mobile app routes */}
      <Route path="/mobile/home" component={MobileHome} />
      <Route path="/mobile/check-in" component={MobileCheckIn} />
      <Route path="/mobile/payments" component={MobilePayment} />
      <Route path="/mobile/courts" component={MobileCourts} />
      <Route path="/mobile/messages" component={MobileMessages} />
      
      {/* Admin dashboard routes */}
      <Route path="/admin/dashboard" component={AdminDashboard} />
      <Route path="/admin/clients" component={AdminClients} />
      <Route path="/admin/check-ins" component={AdminCheckIns} />
      <Route path="/admin/court-dates" component={AdminCourtDates} />
      <Route path="/admin/payments" component={AdminPayments} />
      <Route path="/admin/client-credentials" component={ClientCredentials} />
      <Route path="/admin/apk-download" component={APKDownload} />
      
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <AppStateProvider>
          <Router />
        </AppStateProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
