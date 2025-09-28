'use client';

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  User, 
  Calendar, 
  MapPin, 
  AlertTriangle, 
  CheckCircle, 
  ArrowRight,
  Stethoscope,
  Activity,
  Shield,
  Clock,
  ArrowLeft
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

const COMMON_SYMPTOMS = [
  "Headache", "Fever", "Cough", "Fatigue", "Nausea", 
  "Back Pain", "Chest Pain", "Shortness of Breath", 
  "Sore Throat", "Dizziness", "Muscle Aches", "Runny Nose"
];

// Updated Gemini API configuration
const GEMINI_API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
// Use the correct endpoint for Gemini Pro
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent`;

export default function SymptomCheckerPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [symptomData, setSymptomData] = useState({
    age: "",
    gender: "",
    location: "",
    symptoms: "",
    duration: "",
    severity: ""
  });
  const [results, setResults] = useState(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleSymptomClick = (symptom) => {
    const currentSymptoms = symptomData.symptoms;
    const symptomsArray = currentSymptoms ? currentSymptoms.split(", ") : [];
    
    if (symptomsArray.includes(symptom)) {
      const filtered = symptomsArray.filter(s => s !== symptom);
      setSymptomData(prev => ({ ...prev, symptoms: filtered.join(", ") }));
    } else {
      setSymptomData(prev => ({ 
        ...prev, 
        symptoms: currentSymptoms ? `${currentSymptoms}, ${symptom}` : symptom 
      }));
    }
  };

  const analyzeWithGemini = async (userData) => {
    // Check if API key is available
    if (!GEMINI_API_KEY) {
      throw new Error('Gemini API key not configured. Please check your environment variables.');
    }

    try {
      const prompt = `
You are a medical AI assistant. Analyze the following patient information and provide a structured medical assessment.

PATIENT INFORMATION:
- Age: ${userData.age || 'Not specified'}
- Gender: ${userData.gender || 'Not specified'}
- Location: ${userData.location || 'Not specified'}
- Symptoms: ${userData.symptoms}
- Duration: ${userData.duration || 'Not specified'}
- Severity: ${userData.severity || 'Not specified'}

Please provide your analysis in this exact JSON format:

{
  "conditions": [
    {"name": "Condition Name", "probability": 75, "severity": "mild"},
    {"name": "Condition Name", "probability": 60, "severity": "moderate"}
  ],
  "recommendations": [
    "Specific recommendation 1",
    "Specific recommendation 2", 
    "Specific recommendation 3"
  ],
  "urgency": "low"
}

Important guidelines:
- Be medically accurate but conservative
- List 2-3 most likely conditions with realistic probabilities
- Provide practical, actionable recommendations
- Assess urgency level appropriately (low, medium, high, emergency)
- Always emphasize the need for professional medical consultation
- Consider the patient's age, symptoms duration, and severity
- Be cautious with serious symptoms like chest pain, shortness of breath
`;

      const fullUrl = `${GEMINI_API_URL}?key=${GEMINI_API_KEY}`;

      const response = await fetch(fullUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024,
          }
        })
      });

      console.log('API Response Status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error Response:', errorText);
        throw new Error(`API error: ${response.status} - ${response.statusText}`);
      }

      const data = await response.json();
      console.log('API Response Data:', data);
      
      if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
        throw new Error('Invalid response format from Gemini API');
      }

      const responseText = data.candidates[0].content.parts[0].text;
      console.log('Raw AI Response:', responseText);
      
      // Clean the response and extract JSON
      const cleanedText = responseText.replace(/```json\n?|\n?```/g, '').trim();
      const jsonMatch = cleanedText.match(/\{[\s\S]*\}/);
      
      if (!jsonMatch) {
        console.error('No JSON found in response:', cleanedText);
        throw new Error('Could not parse JSON from AI response');
      }

      try {
        const analysisResult = JSON.parse(jsonMatch[0]);
        console.log('Parsed Analysis Result:', analysisResult);
        
        // Validate the result structure
        if (!analysisResult.conditions || !analysisResult.recommendations || !analysisResult.urgency) {
          throw new Error('Invalid analysis result structure');
        }
        
        return analysisResult;
      } catch (parseError) {
        console.error('JSON Parse Error:', parseError);
        throw new Error('Failed to parse AI response');
      }
    } catch (error) {
      console.error('Gemini API Error:', error);
      throw error;
    }
  };

  const handleAnalyze = async () => {
    if (!symptomData.symptoms.trim()) {
      toast.error("Please describe your symptoms");
      return;
    }

    setIsAnalyzing(true);
    
    try {
      console.log('Starting analysis with data:', symptomData);
      const analysisResult = await analyzeWithGemini(symptomData);
      console.log('Analysis successful:', analysisResult);
      
      setResults({
        conditions: analysisResult.conditions || [],
        recommendations: analysisResult.recommendations || [],
        urgency: analysisResult.urgency || 'low'
      });
      
      toast.success("AI analysis complete! Review your results below.");
    } catch (error) {
      console.error('Analysis error:', error);
      
      // More specific error messages
      if (error.message.includes('API key')) {
        toast.error("API configuration error. Please contact support.");
      } else if (error.message.includes('404')) {
        toast.error("Service temporarily unavailable. Please try again later.");
      } else {
        toast.error("Analysis failed. Please try again.");
      }
      
      // Fallback to mock data for demonstration
      setResults({
        conditions: [
          { name: "Common Cold", probability: 75, severity: "mild" },
          { name: "Seasonal Allergies", probability: 60, severity: "mild" },
          { name: "Viral Infection", probability: 45, severity: "moderate" }
        ],
        recommendations: [
          "Get plenty of rest and stay hydrated",
          "Consider over-the-counter pain relievers if needed",
          "Monitor your symptoms for any changes",
          "Consult a healthcare provider for proper diagnosis",
          "Avoid strenuous activities until symptoms improve"
        ],
        urgency: symptomData.severity === 'emergency' ? 'high' : 'low'
      });
      
      toast.info("Using demonstration data. API connection issue detected.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const resetChecker = () => {
    setCurrentStep(1);
    setSymptomData({
      age: "",
      gender: "",
      location: "",
      symptoms: "",
      duration: "",
      severity: ""
    });
    setResults(null);
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'emergency': return 'bg-red-100 border-red-300 text-red-800';
      case 'high': return 'bg-orange-100 border-orange-300 text-orange-800';
      case 'medium': return 'bg-yellow-100 border-yellow-300 text-yellow-800';
      default: return 'bg-green-100 border-green-300 text-green-800';
    }
  };

  const getUrgencyIcon = (urgency) => {
    switch (urgency) {
      case 'emergency': return '🚨';
      case 'high': return '⚠️';
      case 'medium': return '🔔';
      default: return '✅';
    }
  };

  if (!isClient) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded w-3/4 mx-auto mb-4"></div>
            <div className="h-4 bg-gray-300 rounded w-1/2 mx-auto mb-8"></div>
            <div className="h-64 bg-gray-300 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (results) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 py-8">
        <Card className="border-0 bg-blue-50">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-blue-900 flex items-center justify-center gap-2">
              <CheckCircle className="h-6 w-6 text-green-600" />
              AI Symptom Analysis Complete
            </CardTitle>
            <div className={`mt-4 p-3 rounded-lg border-2 text-center font-semibold ${getUrgencyColor(results.urgency)}`}>
              <span className="text-2xl mr-2">{getUrgencyIcon(results.urgency)}</span>
              Urgency Level: {results.urgency.toUpperCase()}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="border-0 bg-white shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Activity className="h-5 w-5 text-blue-600" />
                    Possible Conditions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {results.conditions.map((condition, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="font-medium">{condition.name}</span>
                      <div className="flex items-center gap-2">
                        <Badge variant={condition.severity === 'mild' ? 'secondary' : 'outline'}>
                          {condition.probability}%
                        </Badge>
                        <span className="text-xs text-gray-500 capitalize">{condition.severity}</span>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="border-0 bg-white shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Shield className="h-5 w-5 text-green-600" />
                    AI Recommendations
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {results.recommendations.map((rec, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600 mt-1 flex-shrink-0" />
                        <span className="text-sm">{rec}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>

            <div className="mt-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="h-5 w-5 text-yellow-600" />
                <span className="font-semibold">Important Medical Disclaimer</span>
              </div>
              <p className="text-sm text-gray-600">
                This AI analysis is for informational purposes only and should not replace professional medical advice. 
                Always consult with a qualified healthcare provider for proper diagnosis and treatment. 
                In case of emergency, call your local emergency number immediately.
              </p>
            </div>

            <div className="flex gap-3 mt-6">
              <Button onClick={resetChecker} variant="outline" className="flex-1">
                New Analysis
              </Button>
              <Button variant="default" className="flex-1 bg-blue-600 hover:bg-blue-700">
                <Link href="/doctors">Find Healthcare Provider</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 py-8">
         {/* Back Button */}
    <Link href="/appointments">
      <Button variant="outline" className="mb-4">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Appointments
      </Button>
    </Link>
      {/* Progress Indicator */}
      <div className="flex items-center justify-center space-x-2">
        {[1, 2, 3].map((step) => (
          <div key={step} className="flex items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
              step <= currentStep ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-200 text-gray-600'
            }`}>
              {step}
            </div>
            {step < 3 && (
              <div className={`w-12 h-0.5 ${step < currentStep ? 'bg-blue-600' : 'bg-gray-300'}`} />
            )}
          </div>
        ))}
      </div>

      <Card className="border-0 bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-center flex items-center justify-center gap-2">
            <Stethoscope className="h-6 w-6 text-blue-600" />
            {currentStep === 1 && "Basic Information"}
            {currentStep === 2 && "Describe Your Symptoms"}
            {currentStep === 3 && "Additional Details"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {currentStep === 1 && (
            <div className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-blue-600" />
                    Age *
                  </label>
                  <Input
                    placeholder="Enter your age"
                    value={symptomData.age}
                    onChange={(e) => setSymptomData(prev => ({ ...prev, age: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <User className="h-4 w-4 text-blue-600" />
                    Gender *
                  </label>
                  <select 
                    className="w-full h-10 px-3 rounded-lg border border-gray-300 bg-white text-gray-900"
                    value={symptomData.gender}
                    onChange={(e) => setSymptomData(prev => ({ ...prev, gender: e.target.value }))}
                    required
                  >
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                    <option value="prefer-not-to-say">Prefer not to say</option>
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-blue-600" />
                  Location (Optional)
                </label>
                <Input
                  placeholder="City, Country"
                  value={symptomData.location}
                  onChange={(e) => setSymptomData(prev => ({ ...prev, location: e.target.value }))}
                />
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Common Symptoms</label>
                <div className="flex flex-wrap gap-2">
                  {COMMON_SYMPTOMS.map((symptom) => (
                    <Badge
                      key={symptom}
                      variant={symptomData.symptoms.includes(symptom) ? "default" : "outline"}
                      className="cursor-pointer hover:bg-blue-100 transition-colors"
                      onClick={() => handleSymptomClick(symptom)}
                    >
                      {symptom}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Describe Your Symptoms *</label>
                <Textarea
                  placeholder="Describe your symptoms in detail (when they started, severity, triggers, etc.)..."
                  value={symptomData.symptoms}
                  onChange={(e) => setSymptomData(prev => ({ ...prev, symptoms: e.target.value }))}
                  rows={4}
                  required
                />
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Clock className="h-4 w-4 text-blue-600" />
                  How long have you had these symptoms? *
                </label>
                <select 
                  className="w-full h-10 px-3 rounded-lg border border-gray-300 bg-white text-gray-900"
                  value={symptomData.duration}
                  onChange={(e) => setSymptomData(prev => ({ ...prev, duration: e.target.value }))}
                  required
                >
                  <option value="">Select duration</option>
                  <option value="hours">A few hours</option>
                  <option value="1-2days">1-2 days</option>
                  <option value="3-7days">3-7 days</option>
                  <option value="1-2weeks">1-2 weeks</option>
                  <option value="longer">Longer than 2 weeks</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Activity className="h-4 w-4 text-blue-600" />
                  Severity Level *
                </label>
                <select 
                  className="w-full h-10 px-3 rounded-lg border border-gray-300 bg-white text-gray-900"
                  value={symptomData.severity}
                  onChange={(e) => setSymptomData(prev => ({ ...prev, severity: e.target.value }))}
                  required
                >
                  <option value="">Select severity</option>
                  <option value="mild">Mild - Manageable discomfort</option>
                  <option value="moderate">Moderate - Noticeable impact on daily activities</option>
                  <option value="severe">Severe - Significant pain or distress</option>
                  <option value="emergency">Emergency - Immediate attention needed</option>
                </select>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            {currentStep > 1 && (
              <Button 
                variant="outline" 
                onClick={() => setCurrentStep(prev => prev - 1)}
                className="flex-1"
              >
                Previous
              </Button>
            )}
            
            {currentStep < 3 ? (
              <Button 
                onClick={() => setCurrentStep(prev => prev + 1)}
                className="flex-1 bg-blue-600 hover:bg-blue-700"
                disabled={currentStep === 1 && (!symptomData.age || !symptomData.gender)}
              >
                Next <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button 
                onClick={handleAnalyze}
                className="flex-1 bg-green-600 hover:bg-green-700"
                disabled={isAnalyzing || !symptomData.symptoms || !symptomData.duration || !symptomData.severity}
              >
                {isAnalyzing ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2" />
                    AI Analyzing...
                  </>
                ) : (
                  <>
                    <Search className="mr-2 h-4 w-4" />
                    Analyze with AI
                  </>
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}