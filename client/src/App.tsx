import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Navigation from "@/components/navigation";
import Footer from "@/components/footer";
import Home from "@/pages/home";
import Services from "@/pages/services";
import Industries from "@/pages/industries";
import Innovation from "@/pages/innovation";
import Partners from "@/pages/partners";
import Resources from "@/pages/resources";
import Contact from "@/pages/contact";
import TermsOfService from "@/pages/terms-of-service";
import AdminSimple from "@/pages/admin-simple";
import Login from "@/pages/login";
import NotFound from "@/pages/not-found";
import { ToastTest } from "@/components/ToastTest";
import { useCustomToast } from "@/components/CustomToast";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";

// Protected route component
const ProtectedRoute = ({ component: Component }: { component: React.ComponentType }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const [, navigate] = useLocation();
  
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, isLoading, navigate]);
  
  // Show nothing while checking authentication
  if (isLoading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }
  
  // Only render the component if authenticated
  return isAuthenticated ? <Component /> : null;
};

function Router() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      <main className="flex-1">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/services" component={Services} />
          <Route path="/industries" component={Industries} />
          <Route path="/innovation" component={Innovation} />
          <Route path="/partners" component={Partners} />
          <Route path="/resources" component={Resources} />
          <Route path="/contact" component={Contact} />
          <Route path="/terms-of-service" component={TermsOfService} />
          <Route path="/admin">
            {() => <ProtectedRoute component={AdminSimple} />}
          </Route>
          <Route path="/admin-simple">
            {() => <ProtectedRoute component={AdminSimple} />}
          </Route>
          <Route path="/login" component={Login} />
          <Route component={NotFound} />
        </Switch>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  const { ToastContainer } = useCustomToast();
  
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <ToastTest />
        <Toaster />
        <ToastContainer />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
