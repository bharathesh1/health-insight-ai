export interface VitalSignsInput {
  heartRate: number;
  systolicBP: number;
  diastolicBP: number;
  oxygenSaturation: number;
  respirationRate: number;
  temperature: number;
}

export interface VitalSignsResult {
  status: 'Normal' | 'Elevated' | 'Critical';
  confidence: number;
  details: string[];
  recommendations: string[];
}

export interface SleepInput {
  sleepDuration: number;
  remPercentage: number;
  deepSleepPercentage: number;
  awakenings: number;
  caffeine: boolean;
  exercise: boolean;
  screenTime: number;
}

export interface SleepResult {
  quality: 'Excellent' | 'Good' | 'Fair' | 'Poor';
  score: number;
  insights: string[];
  recommendations: string[];
}

export interface StrokeInput {
  age: number;
  gender: 'male' | 'female';
  bmi: number;
  glucoseLevel: number;
  smokingStatus: 'never' | 'formerly' | 'smokes';
  hypertension: boolean;
  heartDisease: boolean;
}

export interface StrokeResult {
  probability: number;
  riskLevel: 'Low' | 'Moderate' | 'High';
  contributingFactors: { factor: string; impact: number }[];
  recommendations: string[];
}

export interface SpeechEmotionResult {
  emotion: string;
  confidence: number;
  alternativeEmotions: { emotion: string; confidence: number }[];
  audioFeatures: { feature: string; value: number }[];
}

export interface FacialEmotionResult {
  emotion: string;
  confidence: number;
  allEmotions: { emotion: string; confidence: number }[];
  faceDetected: boolean;
}

export interface MentalHealthInput {
  text: string;
}

export interface MentalHealthResult {
  state: string;
  severity: 'Mild' | 'Moderate' | 'Severe';
  confidence: number;
  keyPhrases: string[];
  recommendations: string[];
}

export interface AISummary {
  overallHealth: 'Excellent' | 'Good' | 'Fair' | 'Needs Attention';
  summary: string;
  keyFindings: string[];
  priorityActions: string[];
  generatedAt: string;
}

export interface ModuleResult {
  vitalSigns?: VitalSignsResult;
  sleep?: SleepResult;
  stroke?: StrokeResult;
  speechEmotion?: SpeechEmotionResult;
  facialEmotion?: FacialEmotionResult;
  mentalHealth?: MentalHealthResult;
}
