import React, { useState, useRef, useEffect, useCallback } from 'react';
import { EyeIcon } from './icons/index.ts';
import { getVisionAnalysis } from '../services/geminiService.ts';

interface VisionModeViewProps {
  userName: string | null;
}

const VisionModeView: React.FC<VisionModeViewProps> = ({ userName }) => {
  const [permissionStatus, setPermissionStatus] = useState<'idle' | 'granted' | 'denied'>('idle');
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [error, setError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const requestCamera = useCallback(async () => {
    if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setPermissionStatus('granted');
      setIsCameraOn(true);
      setError(null);
    } catch (err) {
      console.error("Camera permission error:", err);
      setError("Camera access was denied. You may need to grant permission in your browser settings.");
      setPermissionStatus('denied');
      setIsCameraOn(false);
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraOn(false);
  }, []);
  
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);


  const captureFrameAndAnalyze = async () => {
    if (!videoRef.current || videoRef.current.readyState < 2) {
        setError("Camera is not ready yet.");
        return;
    }
    
    setIsLoading(true);
    setAnalysisResult(null);
    setError(null);

    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
        setError("Could not get canvas context for image capture.");
        setIsLoading(false);
        return;
    }

    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    const base64Image = canvas.toDataURL('image/jpeg').split(',')[1];
    
    try {
        const finalPrompt = prompt.trim() || "Analyze the scene and identify the main objects.";
        const response = await getVisionAnalysis(base64Image, finalPrompt, userName);
        setAnalysisResult(response.text);
    } catch (err) {
        console.error("Vision analysis failed:", err);
        setError("I'm sorry, I was unable to analyze the image.");
    } finally {
        setIsLoading(false);
    }
  };

  const renderContent = () => {
    if (permissionStatus !== 'granted') {
        return (
            <div className="flex flex-col items-center justify-center text-center">
                <div className="mb-6 opacity-50">
                    <EyeIcon className="w-24 h-24" />
                </div>
                <h1 className="text-4xl font-orbitron mb-2">Vision Mode</h1>
                <p className="text-lg text-[var(--text-secondary)] max-w-lg">
                    Activating this module allows J.A.R.V.I.S. to analyze the real world through your camera for object recognition and gesture control.
                </p>
                <div className="mt-8">
                    {permissionStatus === 'idle' && (
                        <button
                            onClick={requestCamera}
                            className="bg-[var(--accent-primary)] hover:bg-[var(--accent-secondary)] text-white font-bold py-3 px-6 rounded-md transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[var(--bg-secondary)] focus:ring-[var(--accent-secondary)]"
                        >
                            Request Camera Access
                        </button>
                    )}
                    {permissionStatus === 'denied' && (
                        <p className="text-[var(--accent-danger)] max-w-md">{error}</p>
                    )}
                </div>
            </div>
        );
    }
    
    return (
        <div className="w-full h-full flex flex-col items-center justify-center p-4 gap-4">
             <div className="w-full max-w-4xl aspect-video bg-black rounded-lg border-2 border-[var(--border-secondary)] relative overflow-hidden">
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover"></video>
                {isLoading && (
                    <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center backdrop-blur-sm z-20">
                        <div className="w-16 h-16 border-4 border-t-[var(--accent-secondary)] border-transparent rounded-full animate-spin"></div>
                        <p className="mt-4 text-lg font-mono text-[var(--text-primary)]">Analyzing...</p>
                    </div>
                )}
                {analysisResult && (
                    <div className="absolute inset-0 bg-black/80 p-4 flex items-end z-10 pointer-events-none">
                        <p className="text-white font-mono text-sm whitespace-pre-wrap">{analysisResult}</p>
                    </div>
                )}
             </div>
             
             <div className="w-full max-w-4xl flex flex-col gap-2">
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="Ask about the image... (e.g., read the text)"
                        className="flex-grow bg-[var(--bg-tertiary)]/70 border border-[var(--border-primary)] rounded-md px-4 py-3 text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)] transition-all duration-300 font-mono"
                    />
                    <button
                        onClick={captureFrameAndAnalyze}
                        disabled={isLoading || !isCameraOn}
                        className="bg-[var(--accent-primary)] hover:bg-[var(--accent-secondary)] text-white font-bold py-2 px-6 rounded-md transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)] disabled:bg-[var(--bg-tertiary)] disabled:cursor-not-allowed"
                    >
                        Analyze
                    </button>
                </div>
                <div className="flex justify-center gap-4">
                     <button
                        onClick={isCameraOn ? stopCamera : requestCamera}
                        className="bg-black/20 hover:bg-black/40 text-sm text-[var(--text-secondary)] font-mono py-2 px-4 rounded-md transition-colors"
                    >
                        {isCameraOn ? 'Turn Camera Off' : 'Turn Camera On'}
                    </button>
                     {analysisResult && (
                         <button onClick={() => setAnalysisResult(null)} className="bg-black/20 hover:bg-black/40 text-sm text-[var(--text-secondary)] font-mono py-2 px-4 rounded-md transition-colors">
                            Clear Analysis
                         </button>
                     )}
                </div>
                {error && <p className="text-sm text-center text-[var(--accent-danger)]">{error}</p>}
             </div>
        </div>
    );
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-center p-4 bg-[var(--bg-secondary)]/30 rounded-xl border border-[var(--border-primary)] text-[var(--text-secondary)]">
      {renderContent()}
    </div>
  );
};

export default VisionModeView;