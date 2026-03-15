import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout/Layout";
import Home from "@/pages/Home";
import Auth from "@/pages/Auth";
import Dashboard from "@/pages/Dashboard";
import DeveloperDashboard from "@/pages/DeveloperDashboard";
import Grades from "@/pages/Grades";
import GraphViewer from "@/pages/GraphViewer";
import Geometry3D from "@/pages/Geometry3D";
import Tutoring from "@/pages/Tutoring";
import Community from "@/pages/Community";
import Calculators from "@/pages/Calculators";
import DailyTest from "@/pages/DailyTest";
import FormulaTables from "@/pages/FormulaTables";
import Friends from "@/pages/Friends";
import ExamPrep from "@/pages/ExamPrep";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false, refetchOnWindowFocus: false },
  },
});

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/auth" component={Auth} />
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/dev-dashboard" component={DeveloperDashboard} />
        <Route path="/grades" component={Grades} />
        <Route path="/grades/:gradeId/:topic" component={Grades} />
        <Route path="/graph" component={GraphViewer} />
        <Route path="/geometry" component={Geometry3D} />
        <Route path="/calculators" component={Calculators} />
        <Route path="/daily-test" component={DailyTest} />
        <Route path="/formulas" component={FormulaTables} />
        <Route path="/friends" component={Friends} />
        <Route path="/exam-prep" component={ExamPrep} />
        <Route path="/tutoring" component={Tutoring} />
        <Route path="/community" component={Community} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
