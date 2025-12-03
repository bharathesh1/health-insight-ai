import { useState, useRef, useCallback } from "react";
import { Scan, Upload, Camera, X } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ResultCard } from "@/components/ui/result-card";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Progress } from "@/components/ui/progress";
import { analyzeFacialEmotion } from "@/services/predictionService";
import type { FacialEmotionResult } from "@/types/health";
import { useToast } from "@/hooks/use-toast";

export default function FacialEmotion() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FacialEmotionResult | null>(null);
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [showWebcam, setShowWebcam] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (!selectedFile.type.startsWith("image/")) {
        toast({
          title: "Invalid File",
          description: "Please upload an image file",
          variant: "destructive",
        });
        return;
      }
      setImage(selectedFile);
      setImagePreview(URL.createObjectURL(selectedFile));
    }
  };

  const startWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setShowWebcam(true);
    } catch (error) {
      toast({
        title: "Camera Error",
        description: "Could not access webcam",
        variant: "destructive",
      });
    }
  };

  const stopWebcam = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setShowWebcam(false);
  }, []);

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0);
        canvas.toBlob((blob) => {
          if (blob) {
            const capturedFile = new File([blob], "capture.jpg", { type: "image/jpeg" });
            setImage(capturedFile);
            setImagePreview(URL.createObjectURL(capturedFile));
            stopWebcam();
          }
        }, "image/jpeg");
      }
    }
  };

  const handleAnalyze = async () => {
    if (!image) {
      toast({
        title: "No Image",
        description: "Please upload or capture an image first",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const prediction = await analyzeFacialEmotion(image);
      setResult(prediction);
      toast({
        title: "Analysis Complete",
        description: `Detected emotion: ${prediction.emotion}`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to analyze facial emotion",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const clearImage = () => {
    setImage(null);
    setImagePreview(null);
    setResult(null);
  };

  const getEmotionEmoji = (emotion: string) => {
    const emojis: Record<string, string> = {
      Happy: "😊",
      Sad: "😢",
      Angry: "😠",
      Fearful: "😨",
      Neutral: "😐",
      Surprised: "😲",
      Disgusted: "🤢",
    };
    return emojis[emotion] || "🤔";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Scan className="w-7 h-7 text-cyan-500" />
          Facial Emotion Recognition
        </h1>
        <p className="text-muted-foreground mt-1">
          Detect emotions from facial expressions using deep learning
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Image Input</CardTitle>
            <CardDescription>
              Upload an image or use your webcam
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {!showWebcam && !imagePreview && (
              <div className="flex gap-4">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Image
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={startWebcam}
                >
                  <Camera className="w-4 h-4 mr-2" />
                  Use Webcam
                </Button>
              </div>
            )}

            {showWebcam && (
              <div className="space-y-4">
                <div className="relative aspect-video bg-muted rounded-lg overflow-hidden">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex gap-4">
                  <Button onClick={capturePhoto} className="flex-1">
                    <Camera className="w-4 h-4 mr-2" />
                    Capture
                  </Button>
                  <Button variant="outline" onClick={stopWebcam}>
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            {imagePreview && (
              <div className="relative">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-full aspect-video object-cover rounded-lg"
                />
                <Button
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2"
                  onClick={clearImage}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            )}

            <canvas ref={canvasRef} className="hidden" />

            {imagePreview && (
              <Button 
                onClick={handleAnalyze} 
                className="w-full" 
                disabled={loading}
              >
                {loading ? "Analyzing..." : "Analyze Emotion"}
              </Button>
            )}

            <div className="text-xs text-muted-foreground space-y-1">
              <p><strong>Supported formats:</strong> JPG, PNG, WebP</p>
              <p><strong>Model:</strong> CNN with JSON-defined architecture</p>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {loading && <LoadingSpinner text="Running facial analysis neural network..." />}
          
          {!loading && result && (
            <>
              <ResultCard
                title="Detected Emotion"
                status={result.faceDetected ? "Face Detected" : "No Face Found"}
                statusVariant={result.faceDetected ? "success" : "warning"}
              >
                <div className="flex items-center gap-4">
                  <span className="text-5xl">{getEmotionEmoji(result.emotion)}</span>
                  <div>
                    <div className="text-3xl font-bold">{result.emotion}</div>
                    <div className="text-sm text-muted-foreground">
                      {(result.confidence * 100).toFixed(1)}% confidence
                    </div>
                  </div>
                </div>
              </ResultCard>

              <ResultCard title="Emotion Distribution">
                <div className="space-y-3">
                  {result.allEmotions.map((item, i) => (
                    <div key={i} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="flex items-center gap-2">
                          {getEmotionEmoji(item.emotion)} {item.emotion}
                        </span>
                        <span className="font-medium">{(item.confidence * 100).toFixed(1)}%</span>
                      </div>
                      <Progress value={item.confidence * 100} className="h-2" />
                    </div>
                  ))}
                </div>
              </ResultCard>
            </>
          )}

          {!loading && !result && !showWebcam && (
            <Card className="border-dashed">
              <CardContent className="py-12 text-center text-muted-foreground">
                <Scan className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Upload an image or use webcam to analyze facial expressions</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
