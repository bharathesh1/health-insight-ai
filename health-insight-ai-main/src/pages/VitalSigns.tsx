import { useState } from "react";
import { Heart, Thermometer, Wind, Droplet, Activity } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ResultCard } from "@/components/ui/result-card";
import { MetricDisplay } from "@/components/ui/metric-display";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { predictVitalSigns } from "@/services/predictionService";
import type { VitalSignsInput, VitalSignsResult } from "@/types/health";
import { useToast } from "@/hooks/use-toast";

export default function VitalSigns() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VitalSignsResult | null>(null);
  const [input, setInput] = useState<VitalSignsInput>({
    heartRate: 72,
    systolicBP: 120,
    diastolicBP: 80,
    oxygenSaturation: 98,
    respirationRate: 16,
    temperature: 36.6,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const prediction = await predictVitalSigns(input);
      setResult(prediction);
      toast({
        title: "Analysis Complete",
        description: `Status: ${prediction.status}`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to analyze vital signs",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusVariant = (status: string) => {
    if (status === "Normal") return "success";
    if (status === "Elevated") return "warning";
    return "destructive";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Heart className="w-7 h-7 text-red-500" />
          Vital Signs Analysis
        </h1>
        <p className="text-muted-foreground mt-1">
          Enter your vital measurements for health status assessment
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Input Measurements</CardTitle>
            <CardDescription>
              Enter current vital sign readings
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="heartRate">Heart Rate (BPM)</Label>
                  <Input
                    id="heartRate"
                    type="number"
                    value={input.heartRate}
                    onChange={(e) => setInput({ ...input, heartRate: Number(e.target.value) })}
                    min={30}
                    max={200}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="systolicBP">Systolic BP (mmHg)</Label>
                  <Input
                    id="systolicBP"
                    type="number"
                    value={input.systolicBP}
                    onChange={(e) => setInput({ ...input, systolicBP: Number(e.target.value) })}
                    min={70}
                    max={200}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="diastolicBP">Diastolic BP (mmHg)</Label>
                  <Input
                    id="diastolicBP"
                    type="number"
                    value={input.diastolicBP}
                    onChange={(e) => setInput({ ...input, diastolicBP: Number(e.target.value) })}
                    min={40}
                    max={130}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="oxygenSaturation">Oxygen Saturation (%)</Label>
                  <Input
                    id="oxygenSaturation"
                    type="number"
                    value={input.oxygenSaturation}
                    onChange={(e) => setInput({ ...input, oxygenSaturation: Number(e.target.value) })}
                    min={70}
                    max={100}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="respirationRate">Respiration Rate (/min)</Label>
                  <Input
                    id="respirationRate"
                    type="number"
                    value={input.respirationRate}
                    onChange={(e) => setInput({ ...input, respirationRate: Number(e.target.value) })}
                    min={8}
                    max={40}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="temperature">Temperature (°C)</Label>
                  <Input
                    id="temperature"
                    type="number"
                    step="0.1"
                    value={input.temperature}
                    onChange={(e) => setInput({ ...input, temperature: Number(e.target.value) })}
                    min={35}
                    max={42}
                  />
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Analyzing..." : "Analyze Vital Signs"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {loading && <LoadingSpinner text="Processing vital signs through neural network..." />}
          
          {!loading && result && (
            <>
              <ResultCard
                title="Health Status"
                status={result.status}
                statusVariant={getStatusVariant(result.status)}
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Confidence:</span>
                    <span className="font-medium">{(result.confidence * 100).toFixed(1)}%</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <MetricDisplay
                      label="Heart Rate"
                      value={input.heartRate}
                      unit="BPM"
                      icon={<Activity className="w-5 h-5" />}
                    />
                    <MetricDisplay
                      label="Blood Pressure"
                      value={`${input.systolicBP}/${input.diastolicBP}`}
                      unit="mmHg"
                      icon={<Heart className="w-5 h-5" />}
                    />
                    <MetricDisplay
                      label="O2 Saturation"
                      value={input.oxygenSaturation}
                      unit="%"
                      icon={<Droplet className="w-5 h-5" />}
                    />
                    <MetricDisplay
                      label="Temperature"
                      value={input.temperature}
                      unit="°C"
                      icon={<Thermometer className="w-5 h-5" />}
                    />
                  </div>
                </div>
              </ResultCard>

              <ResultCard title="Analysis Details">
                <ul className="space-y-2">
                  {result.details.map((detail, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2" />
                      {detail}
                    </li>
                  ))}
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
                <Heart className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Enter your vital signs and click "Analyze" to see results</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
