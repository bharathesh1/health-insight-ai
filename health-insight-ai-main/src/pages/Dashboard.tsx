import { Heart, Moon, Brain, Mic, Scan, MessageSquare, Sparkles, Activity } from "lucide-react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const modules = [
  {
    title: "Vital Signs",
    description: "Analyze heart rate, blood pressure, oxygen levels, and temperature",
    icon: Heart,
    href: "/vital-signs",
    color: "text-red-500",
    bgColor: "bg-red-500/10",
  },
  {
    title: "Sleep Analysis",
    description: "Evaluate sleep patterns, REM cycles, and lifestyle factors",
    icon: Moon,
    href: "/sleep",
    color: "text-indigo-500",
    bgColor: "bg-indigo-500/10",
  },
  {
    title: "Stroke Risk",
    description: "Calculate stroke probability with SHAP-inspired explanations",
    icon: Brain,
    href: "/stroke",
    color: "text-purple-500",
    bgColor: "bg-purple-500/10",
  },
  {
    title: "Speech Emotion",
    description: "Detect emotional tone from voice recordings using MFCC analysis",
    icon: Mic,
    href: "/speech",
    color: "text-orange-500",
    bgColor: "bg-orange-500/10",
  },
  {
    title: "Facial Emotion",
    description: "Recognize emotions from facial expressions in images",
    icon: Scan,
    href: "/facial",
    color: "text-cyan-500",
    bgColor: "bg-cyan-500/10",
  },
  {
    title: "Mental Health",
    description: "Analyze text for emotional state and mental health indicators",
    icon: MessageSquare,
    href: "/mental-health",
    color: "text-emerald-500",
    bgColor: "bg-emerald-500/10",
  },
  {
    title: "AI Summary",
    description: "Generate comprehensive health summary from all analyses",
    icon: Sparkles,
    href: "/summary",
    color: "text-primary",
    bgColor: "bg-primary/10",
  },
];

export default function Dashboard() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Health Dashboard</h1>
        <p className="text-muted-foreground mt-2">
          Multi-model health and emotion analysis platform powered by machine learning
        </p>
      </div>

      <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
        <CardContent className="flex items-center gap-6 py-6">
          <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
            <Activity className="w-8 h-8 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold">Welcome to NeuroSpace Health AI</h2>
            <p className="text-muted-foreground mt-1">
              Select a module below to begin your health analysis. Each module uses specialized 
              machine learning models to provide detailed insights and recommendations.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {modules.map((module) => (
          <Link key={module.href} to={module.href}>
            <Card className="h-full transition-all hover:shadow-lg hover:border-primary/50 cursor-pointer group">
              <CardHeader>
                <div className={`w-12 h-12 rounded-lg ${module.bgColor} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                  <module.icon className={`w-6 h-6 ${module.color}`} />
                </div>
                <CardTitle className="text-lg">{module.title}</CardTitle>
                <CardDescription>{module.description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">About This Platform</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-3">
          <p>
            This platform demonstrates the architecture of a multi-model health analysis system. 
            In production, each module would connect to trained ML models via API endpoints.
          </p>
          <p>
            <strong>Models supported:</strong> PyTorch (vital signs), XGBoost (sleep & stroke), 
            TensorFlow/Keras (speech & facial emotion), Scikit-learn (mental health text analysis).
          </p>
          <p className="text-xs text-muted-foreground/70">
            Note: This demo uses simulated predictions. Replace the prediction service functions 
            with real API calls to your FastAPI backend for production use.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
