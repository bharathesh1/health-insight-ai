import { useState } from "react";
import { Moon, Coffee, Dumbbell, Monitor } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ResultCard } from "@/components/ui/result-card";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Progress } from "@/components/ui/progress";
import { predictSleepQuality } from "@/services/predictionService";
import type { SleepInput, SleepResult } from "@/types/health";
import { useToast } from "@/hooks/use-toast";

export default function SleepAnalysis() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SleepResult | null>(null);
  const [input, setInput] = useState<SleepInput>({
    sleepDuration: 7,
    remPercentage: 22,
    deepSleepPercentage: 18,
    awakenings: 2,
    caffeine: false,
    exercise: true,
    screenTime: 1,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const prediction = await predictSleepQuality(input);
      setResult(prediction);
      toast({
        title: "Analysis Complete",
        description: `Sleep Quality: ${prediction.quality}`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to analyze sleep patterns",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getQualityVariant = (quality: string) => {
    if (quality === "Excellent" || quality === "Good") return "success";
    if (quality === "Fair") return "warning";
    return "destructive";
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return "bg-emerald-500";
    if (score >= 70) return "bg-primary";
    if (score >= 50) return "bg-yellow-500";
    return "bg-destructive";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Moon className="w-7 h-7 text-indigo-500" />
          Sleep Pattern Analysis
        </h1>
        <p className="text-muted-foreground mt-1">
          Evaluate your sleep quality using XGBoost classification
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Sleep Metrics</CardTitle>
            <CardDescription>
              Enter your sleep data and lifestyle factors
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="sleepDuration">Sleep Duration (hours)</Label>
                  <Input
                    id="sleepDuration"
                    type="number"
                    step="0.5"
                    value={input.sleepDuration}
                    onChange={(e) => setInput({ ...input, sleepDuration: Number(e.target.value) })}
                    min={3}
                    max={14}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="remPercentage">REM Sleep (%)</Label>
                  <Input
                    id="remPercentage"
                    type="number"
                    value={input.remPercentage}
                    onChange={(e) => setInput({ ...input, remPercentage: Number(e.target.value) })}
                    min={0}
                    max={50}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="deepSleepPercentage">Deep Sleep (%)</Label>
                  <Input
                    id="deepSleepPercentage"
                    type="number"
                    value={input.deepSleepPercentage}
                    onChange={(e) => setInput({ ...input, deepSleepPercentage: Number(e.target.value) })}
                    min={0}
                    max={50}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="awakenings">Night Awakenings</Label>
                  <Input
                    id="awakenings"
                    type="number"
                    value={input.awakenings}
                    onChange={(e) => setInput({ ...input, awakenings: Number(e.target.value) })}
                    min={0}
                    max={20}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="screenTime">Screen Time Before Bed (hours)</Label>
                  <Input
                    id="screenTime"
                    type="number"
                    step="0.5"
                    value={input.screenTime}
                    onChange={(e) => setInput({ ...input, screenTime: Number(e.target.value) })}
                    min={0}
                    max={8}
                  />
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t">
                <Label className="text-sm font-medium">Lifestyle Factors</Label>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Coffee className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">Caffeine consumption today</span>
                  </div>
                  <Switch
                    checked={input.caffeine}
                    onCheckedChange={(checked) => setInput({ ...input, caffeine: checked })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Dumbbell className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">Exercise today</span>
                  </div>
                  <Switch
                    checked={input.exercise}
                    onCheckedChange={(checked) => setInput({ ...input, exercise: checked })}
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Analyzing..." : "Analyze Sleep Pattern"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {loading && <LoadingSpinner text="Running XGBoost classification model..." />}
          
          {!loading && result && (
            <>
              <ResultCard
                title="Sleep Quality Score"
                status={result.quality}
                statusVariant={getQualityVariant(result.quality)}
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="text-4xl font-bold">{result.score}</div>
                    <div className="text-sm text-muted-foreground">out of 100</div>
                  </div>
                  <Progress value={result.score} className={getScoreColor(result.score)} />
                </div>
              </ResultCard>

              <ResultCard title="Sleep Insights">
                <ul className="space-y-2">
                  {result.insights.map((insight, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2" />
                      {insight}
                    </li>
                  ))}
                  {result.insights.length === 0 && (
                    <li className="text-sm text-muted-foreground">
                      Your sleep metrics are within optimal ranges
                    </li>
                  )}
                </ul>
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
                <Moon className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Enter your sleep data and click "Analyze" to see results</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
