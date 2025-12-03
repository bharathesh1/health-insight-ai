import { useState } from "react";
import { Brain, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ResultCard } from "@/components/ui/result-card";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Progress } from "@/components/ui/progress";
import { predictStrokeRisk } from "@/services/predictionService";
import type { StrokeInput, StrokeResult } from "@/types/health";
import { useToast } from "@/hooks/use-toast";

export default function StrokeRisk() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<StrokeResult | null>(null);
  const [input, setInput] = useState<StrokeInput>({
    age: 45,
    gender: "male",
    bmi: 25,
    glucoseLevel: 95,
    smokingStatus: "never",
    hypertension: false,
    heartDisease: false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const prediction = await predictStrokeRisk(input);
      setResult(prediction);
      toast({
        title: "Analysis Complete",
        description: `Risk Level: ${prediction.riskLevel}`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to calculate stroke risk",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getRiskVariant = (risk: string) => {
    if (risk === "Low") return "success";
    if (risk === "Moderate") return "warning";
    return "destructive";
  };

  const getRiskColor = (probability: number) => {
    if (probability < 0.15) return "bg-emerald-500";
    if (probability < 0.35) return "bg-yellow-500";
    return "bg-destructive";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Brain className="w-7 h-7 text-purple-500" />
          Stroke Risk Prediction
        </h1>
        <p className="text-muted-foreground mt-1">
          Calculate stroke probability with SHAP-inspired factor explanations
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Clinical Factors</CardTitle>
            <CardDescription>
              Enter patient data for risk assessment
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="age">Age (years)</Label>
                  <Input
                    id="age"
                    type="number"
                    value={input.age}
                    onChange={(e) => setInput({ ...input, age: Number(e.target.value) })}
                    min={18}
                    max={100}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gender">Gender</Label>
                  <Select
                    value={input.gender}
                    onValueChange={(value: "male" | "female") => setInput({ ...input, gender: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bmi">BMI</Label>
                  <Input
                    id="bmi"
                    type="number"
                    step="0.1"
                    value={input.bmi}
                    onChange={(e) => setInput({ ...input, bmi: Number(e.target.value) })}
                    min={15}
                    max={50}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="glucoseLevel">Glucose Level (mg/dL)</Label>
                  <Input
                    id="glucoseLevel"
                    type="number"
                    value={input.glucoseLevel}
                    onChange={(e) => setInput({ ...input, glucoseLevel: Number(e.target.value) })}
                    min={50}
                    max={300}
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="smokingStatus">Smoking Status</Label>
                  <Select
                    value={input.smokingStatus}
                    onValueChange={(value: "never" | "formerly" | "smokes") => setInput({ ...input, smokingStatus: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="never">Never Smoked</SelectItem>
                      <SelectItem value="formerly">Former Smoker</SelectItem>
                      <SelectItem value="smokes">Current Smoker</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t">
                <Label className="text-sm font-medium">Medical History</Label>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Hypertension</span>
                  <Switch
                    checked={input.hypertension}
                    onCheckedChange={(checked) => setInput({ ...input, hypertension: checked })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Heart Disease</span>
                  <Switch
                    checked={input.heartDisease}
                    onCheckedChange={(checked) => setInput({ ...input, heartDisease: checked })}
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Calculating..." : "Calculate Stroke Risk"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {loading && <LoadingSpinner text="Running XGBoost model with SHAP analysis..." />}
          
          {!loading && result && (
            <>
              <ResultCard
                title="Stroke Risk Assessment"
                status={result.riskLevel}
                statusVariant={getRiskVariant(result.riskLevel)}
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="text-4xl font-bold">
                      {(result.probability * 100).toFixed(1)}%
                    </div>
                    <div className="text-sm text-muted-foreground">probability</div>
                  </div>
                  <Progress 
                    value={result.probability * 100} 
                    className={getRiskColor(result.probability)} 
                  />
                  {result.riskLevel === "High" && (
                    <div className="flex items-start gap-2 p-3 bg-destructive/10 rounded-lg text-sm">
                      <AlertTriangle className="w-5 h-5 text-destructive shrink-0" />
                      <span>This risk level warrants consultation with a healthcare provider</span>
                    </div>
                  )}
                </div>
              </ResultCard>

              <ResultCard title="Contributing Factors (SHAP Analysis)">
                <div className="space-y-3">
                  {result.contributingFactors.map((factor, i) => (
                    <div key={i} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span>{factor.factor}</span>
                        <span className="font-medium">+{factor.impact}%</span>
                      </div>
                      <Progress value={factor.impact * 2} className="h-2 bg-muted" />
                    </div>
                  ))}
                  {result.contributingFactors.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                      No significant contributing factors identified
                    </p>
                  )}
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
                <Brain className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Enter clinical factors and click "Calculate" to see risk assessment</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
