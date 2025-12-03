import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import Dashboard from "@/pages/Dashboard";
import VitalSigns from "@/pages/VitalSigns";
import SleepAnalysis from "@/pages/SleepAnalysis";
import StrokeRisk from "@/pages/StrokeRisk";
import SpeechEmotion from "@/pages/SpeechEmotion";
import FacialEmotion from "@/pages/FacialEmotion";
import MentalHealth from "@/pages/MentalHealth";
import AISummary from "@/pages/AISummary";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <DashboardLayout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/vital-signs" element={<VitalSigns />} />
            <Route path="/sleep" element={<SleepAnalysis />} />
            <Route path="/stroke" element={<StrokeRisk />} />
            <Route path="/speech" element={<SpeechEmotion />} />
            <Route path="/facial" element={<FacialEmotion />} />
            <Route path="/mental-health" element={<MentalHealth />} />
            <Route path="/summary" element={<AISummary />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </DashboardLayout>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
