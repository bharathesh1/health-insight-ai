import { useState } from "react";
import { Sparkles, RefreshCw, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ResultCard } from "@/components/ui/result-card";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { generateAISummary } from "@/services/predictionService";
import type { AISummary as AISummaryType, ModuleResult } from "@/types/health";
import { useToast } from "@/hooks/use-toast";

// Mock data for demonstration
const mockResults: ModuleResult = {
  vitalSigns: {
    status: "Normal",
    confidence: 0.92,
    details: ["All vital signs within normal parameters"],
    recommendations: ["Continue maintaining healthy habits"],
  },
  sleep: {
    quality: "Good",
    score: 78,
    insights: ["Sleep duration is optimal", "REM percentage is healthy"],
    recommendations: ["Consider reducing screen time before bed"],
  },
  stroke: {
    probability: 0.12,
    riskLevel: "Low",
    contributingFactors: [{ factor: "Age", impact: 8 }],
    recommendations: ["Continue healthy lifestyle habits"],
  },
  mentalHealth: {
    state: "Positive Outlook",
    severity: "Mild",
    confidence: 0.85,
    keyPhrases: ["grateful", "hopeful"],
    recommendations: ["Continue practicing self-care"],
  },
};

export default function AISummary() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<AISummaryType | null>(null);
  const [selectedModules, setSelectedModules] = useState({
    vitalSigns: true,
    sleep: true,
    stroke: true,
    speechEmotion: false,
    facialEmotion: false,
    mentalHealth: true,
  });

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const filteredResults: ModuleResult = {};
      if (selectedModules.vitalSigns) filteredResults.vitalSigns = mockResults.vitalSigns;
      if (selectedModules.sleep) filteredResults.sleep = mockResults.sleep;
      if (selectedModules.stroke) filteredResults.stroke = mockResults.stroke;
      if (selectedModules.mentalHealth) filteredResults.mentalHealth = mockResults.mentalHealth;
      
      const result = await generateAISummary(filteredResults);
      setSummary(result);
      toast({
        title: "Summary Generated",
        description: `Overall health: ${result.overallHealth}`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate summary",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getHealthIcon = (health: string) => {
    if (health === "Excellent" || health === "Good") return <CheckCircle2 className="w-6 h-6 text-emerald-500" />;
    if (health === "Fair") return <AlertTriangle className="w-6 h-6 text-yellow-500" />;
    return <XCircle className="w-6 h-6 text-destructive" />;
  };

  const getHealthColor = (health: string) => {
    if (health === "Excellent") return "bg-emerald-500/10 text-emerald-700 border-emerald-500/20";
    if (health === "Good") return "bg-primary/10 text-primary border-primary/20";
    if (health === "Fair") return "bg-yellow-500/10 text-yellow-700 border-yellow-500/20";
    return "bg-destructive/10 text-destructive border-destructive/20";
  };

  const modules = [
    { key: "vitalSigns", label: "Vital Signs", available: true },
    { key: "sleep", label: "Sleep Analysis", available: true },
    { key: "stroke", label: "Stroke Risk", available: true },
    { key: "speechEmotion", label: "Speech Emotion", available: false },
    { key: "facialEmotion", label: "Facial Emotion", available: false },
    { key: "mentalHealth", label: "Mental Health", available: true },
  ] as const;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Sparkles className="w-7 h-7 text-primary" />
          AI Health Summary
        </h1>
        <p className="text-muted-foreground mt-1">
          Generate a comprehensive summary from all analysis modules
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Select Modules</CardTitle>
            <CardDescription>
              Choose which analysis results to include in the summary
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              {modules.map((module) => (
                <div key={module.key} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Checkbox
                      id={module.key}
                      checked={selectedModules[module.key]}
                      onCheckedChange={(checked) =>
                        setSelectedModules({ ...selectedModules, [module.key]: checked as boolean })
                      }
                      disabled={!module.available}
                    />
                    <Label
                      htmlFor={module.key}
                      className={!module.available ? "text-muted-foreground" : ""}
                    >
                      {module.label}
                    </Label>
                  </div>
                  {module.available ? (
                    <Badge variant="outline" className="text-xs bg-emerald-500/10 text-emerald-700">
                      Data Available
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-xs">
                      No Data
                    </Badge>
                  )}
                </div>
              ))}
            </div>

            <Button onClick={handleGenerate} className="w-full" disabled={loading}>
              {loading ? (
                "Generating..."
              ) : (
                <>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Generate Summary
                </>
              )}
            </Button>

            <div className="text-xs text-muted-foreground p-3 bg-muted/50 rounded-lg">
              <p className="font-medium mb-1">How it works:</p>
              <p>
                The AI Summary module compiles results from all selected analysis modules 
                and generates a natural-language health report with key findings and 
                prioritized action items.
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {loading && <LoadingSpinner text="Generating AI health summary..." />}
          
          {!loading && summary && (
            <>
              <ResultCard
                title="Overall Health Status"
                status={summary.overallHealth}
                statusVariant={
                  summary.overallHealth === "Excellent" || summary.overallHealth === "Good"
                    ? "success"
                    : summary.overallHealth === "Fair"
                    ? "warning"
                    : "destructive"
                }
              >
                <div className="flex items-center gap-4">
                  {getHealthIcon(summary.overallHealth)}
                  <div>
                    <Badge variant="outline" className={getHealthColor(summary.overallHealth)}>
                      {summary.overallHealth}
                    </Badge>
                    <p className="text-xs text-muted-foreground mt-2">
                      Generated: {new Date(summary.generatedAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              </ResultCard>

              <ResultCard title="Summary">
                <p className="text-sm leading-relaxed">{summary.summary}</p>
              </ResultCard>

              <ResultCard title="Key Findings">
                <ul className="space-y-2">
                  {summary.keyFindings.map((finding, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2" />
                      {finding}
                    </li>
                  ))}
                </ul>
              </ResultCard>

              <ResultCard title="Priority Actions">
                <ul className="space-y-2">
                  {summary.priorityActions.map((action, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <span className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium text-primary shrink-0">
                        {i + 1}
                      </span>
                      {action}
                    </li>
                  ))}
                </ul>
              </ResultCard>
            </>
          )}

          {!loading && !summary && (
            <Card className="border-dashed">
              <CardContent className="py-12 text-center text-muted-foreground">
                <Sparkles className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Select modules and generate to see your health summary</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
