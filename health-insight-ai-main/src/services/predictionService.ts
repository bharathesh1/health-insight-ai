import type {
  VitalSignsInput,
  VitalSignsResult,
  SleepInput,
  SleepResult,
  StrokeInput,
  StrokeResult,
  SpeechEmotionResult,
  FacialEmotionResult,
  MentalHealthInput,
  MentalHealthResult,
  AISummary,
  ModuleResult,
} from '@/types/health';

// Simulated ML predictions - these would connect to real FastAPI endpoints in production

export async function predictVitalSigns(input: VitalSignsInput): Promise<VitalSignsResult> {
  await simulateDelay();
  
  const issues: string[] = [];
  const recommendations: string[] = [];
  let status: VitalSignsResult['status'] = 'Normal';
  
  if (input.heartRate < 60 || input.heartRate > 100) {
    issues.push(`Heart rate ${input.heartRate < 60 ? 'below' : 'above'} normal range`);
    status = 'Elevated';
  }
  if (input.systolicBP > 140 || input.diastolicBP > 90) {
    issues.push('Blood pressure elevated');
    status = 'Elevated';
    recommendations.push('Consider lifestyle modifications and consult a physician');
  }
  if (input.oxygenSaturation < 95) {
    issues.push('Oxygen saturation below optimal');
    status = input.oxygenSaturation < 90 ? 'Critical' : 'Elevated';
    recommendations.push('Monitor breathing and seek medical attention if symptoms worsen');
  }
  if (input.temperature > 38) {
    issues.push('Temperature indicates fever');
    status = 'Elevated';
    recommendations.push('Rest, stay hydrated, and monitor symptoms');
  }
  
  if (issues.length === 0) {
    issues.push('All vital signs within normal parameters');
    recommendations.push('Continue maintaining healthy habits');
  }
  
  return {
    status,
    confidence: 0.87 + Math.random() * 0.1,
    details: issues,
    recommendations,
  };
}

export async function predictSleepQuality(input: SleepInput): Promise<SleepResult> {
  await simulateDelay();
  
  let score = 100;
  const insights: string[] = [];
  const recommendations: string[] = [];
  
  if (input.sleepDuration < 7) {
    score -= 20;
    insights.push(`Sleep duration of ${input.sleepDuration}h is below recommended 7-9 hours`);
    recommendations.push('Aim for 7-9 hours of sleep per night');
  } else if (input.sleepDuration > 9) {
    score -= 10;
    insights.push('Excessive sleep duration may indicate underlying issues');
  }
  
  if (input.remPercentage < 20) {
    score -= 15;
    insights.push('REM sleep percentage below optimal (20-25%)');
  }
  
  if (input.deepSleepPercentage < 15) {
    score -= 15;
    insights.push('Deep sleep percentage could be improved');
    recommendations.push('Avoid caffeine and alcohol before bed');
  }
  
  if (input.awakenings > 3) {
    score -= 10 * Math.min(input.awakenings - 3, 3);
    insights.push(`${input.awakenings} awakenings disrupt sleep quality`);
    recommendations.push('Create a consistent sleep environment');
  }
  
  if (input.caffeine) {
    score -= 10;
    insights.push('Caffeine consumption may affect sleep quality');
  }
  
  if (input.screenTime > 2) {
    score -= 10;
    insights.push('High screen time before bed affects melatonin production');
    recommendations.push('Reduce screen time 2 hours before bed');
  }
  
  score = Math.max(0, Math.min(100, score));
  
  let quality: SleepResult['quality'];
  if (score >= 85) quality = 'Excellent';
  else if (score >= 70) quality = 'Good';
  else if (score >= 50) quality = 'Fair';
  else quality = 'Poor';
  
  return { quality, score, insights, recommendations };
}

export async function predictStrokeRisk(input: StrokeInput): Promise<StrokeResult> {
  await simulateDelay();
  
  let probability = 0.05;
  const factors: StrokeResult['contributingFactors'] = [];
  const recommendations: string[] = [];
  
  if (input.age > 55) {
    const ageImpact = (input.age - 55) * 0.008;
    probability += ageImpact;
    factors.push({ factor: 'Age', impact: Math.round(ageImpact * 100) });
  }
  
  if (input.bmi > 25) {
    const bmiImpact = (input.bmi - 25) * 0.01;
    probability += bmiImpact;
    factors.push({ factor: 'BMI', impact: Math.round(bmiImpact * 100) });
    recommendations.push('Consider weight management strategies');
  }
  
  if (input.glucoseLevel > 100) {
    const glucoseImpact = (input.glucoseLevel - 100) * 0.002;
    probability += glucoseImpact;
    factors.push({ factor: 'Glucose Level', impact: Math.round(glucoseImpact * 100) });
    recommendations.push('Monitor blood sugar levels regularly');
  }
  
  if (input.smokingStatus === 'smokes') {
    probability += 0.15;
    factors.push({ factor: 'Smoking', impact: 15 });
    recommendations.push('Smoking cessation significantly reduces stroke risk');
  } else if (input.smokingStatus === 'formerly') {
    probability += 0.05;
    factors.push({ factor: 'Former Smoker', impact: 5 });
  }
  
  if (input.hypertension) {
    probability += 0.12;
    factors.push({ factor: 'Hypertension', impact: 12 });
    recommendations.push('Maintain blood pressure medication regimen');
  }
  
  if (input.heartDisease) {
    probability += 0.1;
    factors.push({ factor: 'Heart Disease', impact: 10 });
  }
  
  probability = Math.min(0.95, probability);
  
  let riskLevel: StrokeResult['riskLevel'];
  if (probability < 0.15) riskLevel = 'Low';
  else if (probability < 0.35) riskLevel = 'Moderate';
  else riskLevel = 'High';
  
  if (recommendations.length === 0) {
    recommendations.push('Continue healthy lifestyle habits');
  }
  
  return {
    probability,
    riskLevel,
    contributingFactors: factors.sort((a, b) => b.impact - a.impact),
    recommendations,
  };
}

export async function analyzeSpeechEmotion(audioFile: File): Promise<SpeechEmotionResult> {
  await simulateDelay(2000);
  
  const emotions = ['Happy', 'Sad', 'Angry', 'Fearful', 'Neutral', 'Surprised', 'Disgusted'];
  const primaryIndex = Math.floor(Math.random() * emotions.length);
  const primaryEmotion = emotions[primaryIndex];
  const primaryConfidence = 0.6 + Math.random() * 0.35;
  
  const alternatives = emotions
    .filter((_, i) => i !== primaryIndex)
    .slice(0, 3)
    .map(emotion => ({
      emotion,
      confidence: Math.random() * (1 - primaryConfidence),
    }))
    .sort((a, b) => b.confidence - a.confidence);
  
  return {
    emotion: primaryEmotion,
    confidence: primaryConfidence,
    alternativeEmotions: alternatives,
    audioFeatures: [
      { feature: 'Pitch Mean', value: 150 + Math.random() * 100 },
      { feature: 'Pitch Std', value: 20 + Math.random() * 40 },
      { feature: 'Energy', value: Math.random() * 0.5 + 0.3 },
      { feature: 'Zero Crossing Rate', value: Math.random() * 0.1 },
    ],
  };
}

export async function analyzeFacialEmotion(imageFile: File): Promise<FacialEmotionResult> {
  await simulateDelay(1500);
  
  const emotions = [
    { emotion: 'Happy', confidence: 0 },
    { emotion: 'Sad', confidence: 0 },
    { emotion: 'Angry', confidence: 0 },
    { emotion: 'Fearful', confidence: 0 },
    { emotion: 'Neutral', confidence: 0 },
    { emotion: 'Surprised', confidence: 0 },
    { emotion: 'Disgusted', confidence: 0 },
  ];
  
  let remaining = 1;
  emotions.forEach((e, i) => {
    if (i === emotions.length - 1) {
      e.confidence = remaining;
    } else {
      e.confidence = Math.random() * remaining * 0.7;
      remaining -= e.confidence;
    }
  });
  
  emotions.sort((a, b) => b.confidence - a.confidence);
  
  return {
    emotion: emotions[0].emotion,
    confidence: emotions[0].confidence,
    allEmotions: emotions,
    faceDetected: true,
  };
}

export async function analyzeMentalHealth(input: MentalHealthInput): Promise<MentalHealthResult> {
  await simulateDelay();
  
  const text = input.text.toLowerCase();
  
  const anxietyWords = ['worried', 'anxious', 'nervous', 'panic', 'fear', 'stress'];
  const depressionWords = ['sad', 'hopeless', 'empty', 'tired', 'worthless', 'alone'];
  const positiveWords = ['happy', 'good', 'great', 'hope', 'better', 'grateful'];
  
  const anxietyScore = anxietyWords.filter(w => text.includes(w)).length;
  const depressionScore = depressionWords.filter(w => text.includes(w)).length;
  const positiveScore = positiveWords.filter(w => text.includes(w)).length;
  
  let state: string;
  let severity: MentalHealthResult['severity'];
  const recommendations: string[] = [];
  
  if (positiveScore > anxietyScore + depressionScore) {
    state = 'Positive Outlook';
    severity = 'Mild';
    recommendations.push('Continue practicing self-care and positive thinking');
  } else if (anxietyScore > depressionScore) {
    state = 'Anxiety Indicators';
    severity = anxietyScore > 3 ? 'Severe' : anxietyScore > 1 ? 'Moderate' : 'Mild';
    recommendations.push('Consider mindfulness and relaxation techniques');
    if (severity !== 'Mild') recommendations.push('Speaking with a mental health professional may be beneficial');
  } else if (depressionScore > 0) {
    state = 'Depression Indicators';
    severity = depressionScore > 3 ? 'Severe' : depressionScore > 1 ? 'Moderate' : 'Mild';
    recommendations.push('Maintain social connections and physical activity');
    if (severity !== 'Mild') recommendations.push('Professional support is recommended');
  } else {
    state = 'Neutral';
    severity = 'Mild';
    recommendations.push('Continue monitoring your emotional wellbeing');
  }
  
  const words = text.split(/\s+/);
  const keyPhrases = words.filter(w => 
    [...anxietyWords, ...depressionWords, ...positiveWords].some(kw => w.includes(kw))
  ).slice(0, 5);
  
  return {
    state,
    severity,
    confidence: 0.75 + Math.random() * 0.2,
    keyPhrases: keyPhrases.length > 0 ? keyPhrases : ['No specific indicators detected'],
    recommendations,
  };
}

export async function generateAISummary(results: ModuleResult): Promise<AISummary> {
  await simulateDelay(1500);
  
  const findings: string[] = [];
  const actions: string[] = [];
  let healthScore = 100;
  
  if (results.vitalSigns) {
    findings.push(`Vital signs: ${results.vitalSigns.status}`);
    if (results.vitalSigns.status !== 'Normal') {
      healthScore -= 15;
      actions.push(...results.vitalSigns.recommendations.slice(0, 1));
    }
  }
  
  if (results.sleep) {
    findings.push(`Sleep quality: ${results.sleep.quality} (${results.sleep.score}/100)`);
    if (results.sleep.quality === 'Poor' || results.sleep.quality === 'Fair') {
      healthScore -= 10;
      actions.push(...results.sleep.recommendations.slice(0, 1));
    }
  }
  
  if (results.stroke) {
    findings.push(`Stroke risk: ${results.stroke.riskLevel} (${(results.stroke.probability * 100).toFixed(1)}%)`);
    if (results.stroke.riskLevel !== 'Low') {
      healthScore -= results.stroke.riskLevel === 'High' ? 20 : 10;
      actions.push(...results.stroke.recommendations.slice(0, 1));
    }
  }
  
  if (results.speechEmotion) {
    findings.push(`Speech emotion: ${results.speechEmotion.emotion}`);
  }
  
  if (results.facialEmotion) {
    findings.push(`Facial expression: ${results.facialEmotion.emotion}`);
  }
  
  if (results.mentalHealth) {
    findings.push(`Mental health: ${results.mentalHealth.state} (${results.mentalHealth.severity})`);
    if (results.mentalHealth.severity !== 'Mild') {
      healthScore -= results.mentalHealth.severity === 'Severe' ? 20 : 10;
      actions.push(...results.mentalHealth.recommendations.slice(0, 1));
    }
  }
  
  let overallHealth: AISummary['overallHealth'];
  if (healthScore >= 85) overallHealth = 'Excellent';
  else if (healthScore >= 70) overallHealth = 'Good';
  else if (healthScore >= 50) overallHealth = 'Fair';
  else overallHealth = 'Needs Attention';
  
  const summary = generateNaturalSummary(results, overallHealth);
  
  return {
    overallHealth,
    summary,
    keyFindings: findings,
    priorityActions: actions.length > 0 ? actions : ['Continue current health maintenance routine'],
    generatedAt: new Date().toISOString(),
  };
}

function generateNaturalSummary(results: ModuleResult, health: AISummary['overallHealth']): string {
  const parts: string[] = [];
  
  parts.push(`Based on the comprehensive analysis, your overall health status is ${health.toLowerCase()}.`);
  
  if (results.vitalSigns) {
    parts.push(`Your vital signs are ${results.vitalSigns.status.toLowerCase()}, with a confidence level of ${(results.vitalSigns.confidence * 100).toFixed(0)}%.`);
  }
  
  if (results.sleep) {
    parts.push(`Sleep analysis indicates ${results.sleep.quality.toLowerCase()} quality with a score of ${results.sleep.score}/100.`);
  }
  
  if (results.stroke) {
    parts.push(`Cardiovascular risk assessment shows ${results.stroke.riskLevel.toLowerCase()} stroke probability.`);
  }
  
  if (results.mentalHealth) {
    parts.push(`Mental health screening detected ${results.mentalHealth.state.toLowerCase()} indicators.`);
  }
  
  return parts.join(' ');
}

function simulateDelay(ms = 1000): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
