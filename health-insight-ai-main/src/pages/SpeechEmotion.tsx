import { useState, useRef } from "react";
import { Mic, Upload, Play, Square } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ResultCard } from "@/components/ui/result-card";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Progress } from "@/components/ui/progress";
import { analyzeSpeechEmotion } from "@/services/predictionService";
import type { SpeechEmotionResult } from "@/types/health";
import { useToast } from "@/hooks/use-toast";

export default function SpeechEmotion() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SpeechEmotionResult | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (!selectedFile.type.startsWith("audio/")) {
        toast({
          title: "Invalid File",
          description: "Please upload an audio file",
          variant: "destructive",
        });
        return;
      }
      setFile(selectedFile);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/wav" });
        const recordedFile = new File([blob], "recording.wav", { type: "audio/wav" });
        setFile(recordedFile);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      toast({
        title: "Recording Error",
        description: "Could not access microphone",
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleAnalyze = async () => {
    if (!file) {
      toast({
        title: "No Audio",
        description: "Please upload or record audio first",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const prediction = await analyzeSpeechEmotion(file);
      setResult(prediction);
      toast({
        title: "Analysis Complete",
        description: `Detected emotion: ${prediction.emotion}`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to analyze speech emotion",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getEmotionColor = (emotion: string) => {
    const colors: Record<string, string> = {
      Happy: "text-yellow-500",
      Sad: "text-blue-500",
      Angry: "text-red-500",
      Fearful: "text-purple-500",
      Neutral: "text-gray-500",
      Surprised: "text-orange-500",
      Disgusted: "text-green-500",
    };
    return colors[emotion] || "text-primary";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Mic className="w-7 h-7 text-orange-500" />
          Speech Emotion Analysis
        </h1>
        <p className="text-muted-foreground mt-1">
          Detect emotional tone from voice using MFCC features and neural networks
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Audio Input</CardTitle>
            <CardDescription>
              Upload an audio file or record your voice
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex gap-4">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload Audio
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                onChange={handleFileChange}
                className="hidden"
              />
              
              {!isRecording ? (
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={startRecording}
                >
                  <Mic className="w-4 h-4 mr-2" />
                  Record
                </Button>
              ) : (
                <Button
                  variant="destructive"
                  className="flex-1"
                  onClick={stopRecording}
                >
                  <Square className="w-4 h-4 mr-2" />
                  Stop
                </Button>
              )}
            </div>

            {file && (
              <div className="p-4 bg-muted/50 rounded-lg">
                <p className="text-sm font-medium">{file.name}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {(file.size / 1024).toFixed(1)} KB
                </p>
                <audio controls className="w-full mt-3">
                  <source src={URL.createObjectURL(file)} type={file.type} />
                </audio>
              </div>
            )}

            <Button 
              onClick={handleAnalyze} 
              className="w-full" 
              disabled={loading || !file}
            >
              {loading ? "Analyzing..." : "Analyze Emotion"}
            </Button>

            <div className="text-xs text-muted-foreground space-y-1">
              <p><strong>Supported formats:</strong> WAV, MP3, OGG, M4A</p>
              <p><strong>Model:</strong> Neural network with MFCC feature extraction</p>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {loading && <LoadingSpinner text="Extracting MFCC features and running neural network..." />}
          
          {!loading && result && (
            <>
              <ResultCard
                title="Detected Emotion"
                status={`${(result.confidence * 100).toFixed(0)}% confidence`}
                statusVariant="success"
              >
                <div className="flex items-center gap-4">
                  <div className={`text-4xl font-bold ${getEmotionColor(result.emotion)}`}>
                    {result.emotion}
                  </div>
                </div>
              </ResultCard>

              <ResultCard title="Alternative Emotions">
                <div className="space-y-3">
                  {result.alternativeEmotions.map((alt, i) => (
                    <div key={i} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span>{alt.emotion}</span>
                        <span className="font-medium">{(alt.confidence * 100).toFixed(1)}%</span>
                      </div>
                      <Progress value={alt.confidence * 100} className="h-2" />
                    </div>
                  ))}
                </div>
              </ResultCard>

              <ResultCard title="Audio Features (MFCC)">
                <div className="grid grid-cols-2 gap-3">
                  {result.audioFeatures.map((feature, i) => (
                    <div key={i} className="p-3 bg-muted/50 rounded-lg">
                      <p className="text-xs text-muted-foreground">{feature.feature}</p>
                      <p className="font-mono font-medium">{feature.value.toFixed(2)}</p>
                    </div>
                  ))}
                </div>
              </ResultCard>
            </>
          )}

          {!loading && !result && (
            <Card className="border-dashed">
              <CardContent className="py-12 text-center text-muted-foreground">
                <Mic className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Upload or record audio to analyze emotional content</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
