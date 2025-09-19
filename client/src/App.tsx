import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import RicePulses from "@/pages/rice-pulses";
import AuctionsPage from "@/pages/auctions";
import ProduceDetails from "@/pages/produce-details";
import LoginPage from "@/pages/login";
import ProfilePage from "@/pages/profile";
import OrdersPage from "@/pages/orders";
import RequirementDetails from "@/pages/requirement-details";
import VegetablesFruits from "@/pages/vegetables-fruits";
import AdminPage from "@/pages/admin";
import Header from "@/components/header";
import FloatingAuctionButton from "@/components/floating-auction-button";
import FloatingChatbot from "@/components/floating-chatbot";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/rice-pulses" component={RicePulses} />
      <Route path="/auctions" component={AuctionsPage} />
      <Route path="/produce/:id" component={ProduceDetails} />
      <Route path="/login" component={LoginPage} />
      <Route path="/profile" component={ProfilePage} />
      <Route path="/orders" component={OrdersPage} />
      <Route path="/requirement/:id" component={RequirementDetails} />
      <Route path="/vegetables-fruits" component={VegetablesFruits} />
      <Route path="/admin" component={AdminPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-background text-foreground font-sans">
          <Header />
          <Router />
          <FloatingAuctionButton />
          <FloatingChatbot />
          <Toaster />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
