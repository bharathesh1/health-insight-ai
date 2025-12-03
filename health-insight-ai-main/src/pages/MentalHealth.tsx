import { useState } from "react";
import { MessageSquare, AlertCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ResultCard } from "@/components/ui/result-card";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Badge } from "@/components/ui/badge";
import { analyzeMentalHealth } from "@/services/predictionService";
import type { MentalHealthResult } from "@/types/health";
import { useToast } from "@/hooks/use-toast";

export default function MentalHealth() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MentalHealthResult | null>(null);
  const [text, setText] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (text.trim().length < 20) {
      toast({
        title: "Text Too Short",
        description: "Please enter at least 20 characters for accurate analysis",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const prediction = await analyzeMentalHealth({ text });
      setResult(prediction);
      toast({
        title: "Analysis Complete",
        description: `Detected: ${prediction.state}`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to analyze text",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getSeverityVariant = (severity: string) => {
    if (severity === "Mild") return "success";
    if (severity === "Moderate") return "warning";
    return "destructive";
  };

  const getSeverityColor = (severity: string) => {
    if (severity === "Mild") return "bg-emerald-500/10 text-emerald-700 border-emerald-500/20";
    if (severity === "Moderate") return "bg-yellow-500/10 text-yellow-700 border-yellow-500/20";
    return "bg-destructive/10 text-destructive border-destructive/20";
  };

  const examplePrompts = [
    "I've been feeling really stressed lately with work deadlines...",
    "Today was a good day, I spent time with friends and felt grateful...",
    "I've been having trouble sleeping and feel anxious about the future...",
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <MessageSquare className="w-7 h-7 text-emerald-500" />
          Mental Health Text Analysis
        </h1>
        <p className="text-muted-foreground mt-1">
          Analyze text for emotional state using TF-IDF and classification models
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Text Input</CardTitle>
            <CardDescription>
              Describe how you're feeling in your own words
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Textarea
                placeholder="Write about your thoughts, feelings, or experiences..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={8}
                className="resize-none"
              />
              
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{text.length} characters</span>
                <span>Minimum 20 characters</span>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Analyzing..." : "Analyze Text"}
              </Button>

              <div className="pt-4 border-t">
                <p className="text-xs text-muted-foreground mb-2">Example prompts:</p>
                <div className="space-y-2">
                  {examplePrompts.map((prompt, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setText(prompt)}
                      className="block w-full text-left text-xs p-2 rounded bg-muted/50 hover:bg-muted transition-colors"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {loading && <LoadingSpinner text="Processing text with TF-IDF vectorizer..." />}
          
          {!loading && result && (
            <>
              <ResultCard
                title="Emotional State"
                status={result.severity}
                statusVariant={getSeverityVariant(result.severity)}
              >
                <div className="space-y-4">
                  <div className="text-2xl font-bold">{result.state}</div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Confidence:</span>
                    <span className="font-medium">{(result.confidence * 100).toFixed(1)}%</span>
                  </div>
                  
                  {result.severity !== "Mild" && (
                    <div className="flex items-start gap-2 p-3 bg-muted/50 rounded-lg text-sm">
                      <AlertCircle className="w-5 h-5 text-muted-foreground shrink-0" />
                      <span>
                        This analysis is for informational purposes only. 
                        Please consult a mental health professional for proper evaluation.
                      </span>
                    </div>
                  )}
                </div>
              </ResultCard>

              <ResultCard title="Key Phrases Detected">
                <div className="flex flex-wrap gap-2">
                  {result.keyPhrases.map((phrase, i) => (
                    <Badge key={i} variant="outline" className={getSeverityColor(result.severity)}>
                      {phrase}
                    </Badge>
                  ))}
                </div>
              </ResultCard>

              <ResultCard title="Recommendations">
                <ul className="space-y-2">
                  {result.recommendations.map((rec, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2" />
                      {rec}
                    </li>
                  ))}
                </ul>
              </ResultCard>
            </>
          )}

          {!loading && !result && (
            <Card className="border-dashed">
              <CardContent className="py-12 text-center text-muted-foreground">
                <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Enter text describing your feelings to analyze emotional state</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
