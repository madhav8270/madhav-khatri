import React, { useState, useEffect } from 'react';
import { Sparkles, FileSearch, CheckCircle2, Loader2, Cpu } from 'lucide-react';

interface LoadingOverlayProps {
  stage: 'parsing' | 'matching';
  customMessage?: string;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ stage, customMessage }) => {
  const [stepIndex, setStepIndex] = useState(0);

  const parsingSteps = [
    'Scanning CV document structure...',
    'Extracting technical skills, domain tags & certifications...',
    'Parsing career timeline, roles & achievements...',
    'Summarizing candidate profile with Gemini 3.7 Flash...',
  ];

  const matchingSteps = [
    'Evaluating candidate profile against 18 open positions...',
    'Performing semantic requirement & seniority analysis...',
    'Calculating percentage compatibility scores (0-100%)...',
    'Generating personalized match explanations & interview insights...',
  ];

  const steps = stage === 'parsing' ? parsingSteps : matchingSteps;

  useEffect(() => {
    const interval = setInterval(() => {
      setStepIndex((prev) => (prev + 1) % steps.length);
    }, 1400);
    return () => clearInterval(interval);
  }, [steps.length]);

  return (
    <div
      id="ai-loading-overlay"
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
    >
      <div className="bg-[#161616] rounded-3xl max-w-md w-full p-8 text-center space-y-6 shadow-2xl border border-[#2A2A2A] text-[#F5F5F5] animate-in fade-in zoom-in-95">
        {/* Animated AI Ring */}
        <div className="relative w-20 h-20 mx-auto">
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#4F46E5] via-indigo-400 to-[#4F46E5] animate-spin blur-xs opacity-75" />
          <div className="relative w-full h-full rounded-full bg-[#111111] border border-[#333] flex items-center justify-center shadow-inner">
            {stage === 'parsing' ? (
              <FileSearch className="w-8 h-8 text-white animate-pulse" />
            ) : (
              <Cpu className="w-8 h-8 text-white animate-pulse" />
            )}
          </div>
        </div>

        {/* Title */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#4F46E5]/10 text-[#4F46E5] text-[10px] font-black uppercase tracking-widest border border-[#4F46E5]/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{stage === 'parsing' ? 'Gemini CV Analysis' : 'AI Job Matching Engine'}</span>
          </div>

          <h3 className="text-2xl font-black uppercase italic tracking-tighter text-white">
            {customMessage || (stage === 'parsing' ? 'Parsing Your Resume' : 'Matching Best-Fit Roles')}
          </h3>
        </div>

        {/* Step Indicator */}
        <div className="space-y-2.5 text-left bg-[#111111] p-5 rounded-2xl border border-[#2A2A2A]">
          {steps.map((step, idx) => {
            const isDone = idx < stepIndex;
            const isCurrent = idx === stepIndex;

            return (
              <div
                key={idx}
                className={`flex items-center gap-2.5 text-xs transition-opacity duration-300 font-medium ${
                  isCurrent
                    ? 'text-white font-bold'
                    : isDone
                    ? 'text-[#22C55E]'
                    : 'text-[#555]'
                }`}
              >
                {isDone ? (
                  <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
                ) : isCurrent ? (
                  <Loader2 className="w-4 h-4 text-[#4F46E5] animate-spin shrink-0" />
                ) : (
                  <div className="w-4 h-4 rounded-full border border-[#333] shrink-0" />
                )}
                <span className="truncate">{step}</span>
              </div>
            );
          })}
        </div>

        <p className="text-[10px] font-mono uppercase tracking-wider text-[#666]">
          Powered by Gemini 3.7 Flash with structured JSON reasoning
        </p>
      </div>
    </div>
  );
};

