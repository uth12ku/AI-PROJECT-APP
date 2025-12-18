import { useState, useCallback } from 'react';
import { Heart, Camera, RotateCcw, Clock, Shield, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ImageUploader } from '@/components/scanner/ImageUploader';
import { CameraCapture } from '@/components/scanner/CameraCapture';
import { HeatmapVisualization } from '@/components/scanner/HeatmapVisualization';
import { RiskGauge } from '@/components/scanner/RiskGauge';
import { FindingsPanel } from '@/components/scanner/FindingsPanel';
import { AnalysisLoader } from '@/components/scanner/AnalysisLoader';
import { analyzeImage, type AnalysisResult } from '@/lib/aiAnalysis';
import { useToast } from '@/hooks/use-toast';

type Stage = 'upload' | 'analyzing' | 'results';
type AnalysisStage = 'preprocessing' | 'inference' | 'gradcam' | 'finalizing';

export default function Index() {
  const [stage, setStage] = useState<Stage>('upload');
  const [showCamera, setShowCamera] = useState(false);
  const [imageData, setImageData] = useState<string | null>(null);
  const [analysisStage, setAnalysisStage] = useState<AnalysisStage>('preprocessing');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const { toast } = useToast();

  const handleImageSelect = useCallback(async (data: string) => {
    setImageData(data);
    setStage('analyzing');
    
    const stages: AnalysisStage[] = ['preprocessing', 'inference', 'gradcam', 'finalizing'];
    for (const s of stages) {
      setAnalysisStage(s);
      await new Promise(r => setTimeout(r, 400 + Math.random() * 300));
    }
    
    try {
      const analysisResult = await analyzeImage(data);
      setResult(analysisResult);
      setStage('results');
      toast({ title: "Analysis Complete", description: `Processing time: ${(analysisResult.processingTime / 1000).toFixed(1)}s` });
    } catch {
      toast({ title: "Analysis Failed", variant: "destructive" });
      setStage('upload');
    }
  }, [toast]);

  const handleReset = useCallback(() => {
    setStage('upload');
    setImageData(null);
    setResult(null);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-lg">
        <div className="container flex items-center justify-between h-16 px-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl gradient-medical glow-primary">
              <Heart className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gradient-medical">CVD Risk Scanner</h1>
              <p className="text-xs text-muted-foreground">AI-Powered Retinal Analysis</p>
            </div>
          </div>
          {stage === 'results' && (
            <Button variant="outline" size="sm" onClick={handleReset} className="gap-2">
              <RotateCcw className="w-4 h-4" /> New Scan
            </Button>
          )}
        </div>
      </header>

      <main className="container px-4 py-8">
        {stage === 'upload' && (
          <div className="max-w-2xl mx-auto space-y-8">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-bold text-foreground">Analyze Retinal Images</h2>
              <p className="text-muted-foreground">Upload or capture a retinal fundus image for CVD risk assessment</p>
            </div>
            <ImageUploader onImageSelect={handleImageSelect} />
            <div className="flex items-center gap-4">
              <div className="flex-1 h-px bg-border" />
              <span className="text-xs text-muted-foreground">OR</span>
              <div className="flex-1 h-px bg-border" />
            </div>
            <Button onClick={() => setShowCamera(true)} variant="outline" className="w-full h-14 gap-3 text-base">
              <Camera className="w-5 h-5" /> Capture with Camera
            </Button>
            <div className="grid grid-cols-3 gap-4 pt-4">
              {[
                { icon: Shield, label: 'HIPAA Compliant', desc: 'Secure processing' },
                { icon: Sparkles, label: 'ResNet50 AI', desc: 'Deep learning model' },
                { icon: Clock, label: 'Fast Results', desc: 'Under 3 seconds' },
              ].map(({ icon: Icon, label, desc }) => (
                <div key={label} className="text-center p-4 rounded-xl bg-muted/50">
                  <Icon className="w-6 h-6 text-primary mx-auto mb-2" />
                  <p className="text-sm font-medium text-foreground">{label}</p>
                  <p className="text-xs text-muted-foreground">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {stage === 'analyzing' && (
          <div className="max-w-md mx-auto">
            <div className="glass-card rounded-2xl p-6">
              <AnalysisLoader stage={analysisStage} />
            </div>
          </div>
        )}

        {stage === 'results' && result && imageData && (
          <div className="grid lg:grid-cols-2 gap-6 max-w-6xl mx-auto">
            <div className="space-y-6">
              <HeatmapVisualization imageData={imageData} heatmapData={result.heatmapData} findings={result.findings} />
              <FindingsPanel findings={result.findings} />
            </div>
            <div className="space-y-6">
              <div className="glass-card rounded-xl p-6">
                <h3 className="font-semibold text-foreground mb-6 text-center">CVD Risk Assessment</h3>
                <RiskGauge score={result.riskScore} level={result.riskLevel} confidence={result.confidence} />
              </div>
              <div className="glass-card rounded-xl p-4">
                <p className="text-xs text-muted-foreground text-center">
                  <strong>Disclaimer:</strong> This AI analysis is for screening purposes only and should not replace professional medical diagnosis.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      {showCamera && (
        <CameraCapture onCapture={(data) => { setShowCamera(false); handleImageSelect(data); }} onClose={() => setShowCamera(false)} />
      )}
    </div>
  );
}