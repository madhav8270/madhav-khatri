import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  FileText,
  Sparkles,
  Zap,
  CheckCircle2,
  ArrowRight,
  Bot,
  UserCheck,
  MapPin,
  DollarSign
} from 'lucide-react';
import { UserProfile, JobPosting } from '../types';
import { SAMPLE_PROFILES } from '../data/sampleProfiles';

interface LandingViewProps {
  onParseFile: (file: File) => void;
  onParseText: (text: string) => void;
  onSelectSampleProfile: (profile: UserProfile) => void;
  onManualProfileSubmit: (profile: UserProfile) => void;
  onBrowseJobs: () => void;
  isLoading: boolean;
  seedJobs: JobPosting[];
  currentProfile: UserProfile | null;
}

export const LandingView: React.FC<LandingViewProps> = ({
  onParseFile,
  onParseText,
  onSelectSampleProfile,
  onManualProfileSubmit,
  onBrowseJobs,
  isLoading,
  seedJobs,
  currentProfile,
}) => {
  const [activeInputMode, setActiveInputMode] = useState<'upload' | 'sample' | 'manual' | 'paste'>('upload');
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Manual entry state
  const [manualName, setManualName] = useState('');
  const [manualEmail, setManualEmail] = useState('');
  const [manualRole, setManualRole] = useState('');
  const [manualYears, setManualYears] = useState<number>(4);
  const [manualLocation, setManualLocation] = useState('');
  const [manualSalary, setManualSalary] = useState('$130,000 - $160,000');
  const [manualSkillsText, setManualSkillsText] = useState('');
  const [manualSummary, setManualSummary] = useState('');
  const [manualEducation, setManualEducation] = useState('');

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setSelectedFile(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleTriggerParse = () => {
    if (selectedFile) {
      onParseFile(selectedFile);
    }
  };

  const handleTriggerPasteParse = () => {
    if (pastedText.trim().length > 20) {
      onParseText(pastedText);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const skillsArray = manualSkillsText
      .split(/[,;\n]+/)
      .map(s => s.trim())
      .filter(s => s.length > 0);

    const newProfile: UserProfile = {
      name: manualName || 'Professional Candidate',
      email: manualEmail || 'candidate@example.com',
      desiredRole: manualRole || 'Software Engineer',
      yearsOfExperience: Number(manualYears) || 3,
      location: manualLocation || 'Remote / Flexible',
      salaryExpectation: manualSalary || '$120,000 - $150,000',
      summary: manualSummary || `Experienced ${manualRole} with expertise in ${skillsArray.slice(0, 4).join(', ')}.`,
      skills: skillsArray.length > 0 ? skillsArray : ['React', 'TypeScript', 'Node.js', 'Problem Solving'],
      pastJobTitles: [manualRole || 'Specialist'],
      workHistory: [
        {
          title: manualRole || 'Professional Role',
          company: 'Previous Company',
          duration: '2021 - Present',
          description: manualSummary || 'Delivered key projects and collaborated with multidisciplinary teams.',
        },
      ],
      education: [
        {
          degree: manualEducation || 'Bachelor Degree',
          institution: 'Accredited University',
          year: '2020',
        },
      ],
    };

    onManualProfileSubmit(newProfile);
  };

  return (
    <div id="landing-container" className="space-y-20 py-8 sm:py-16 text-[#F5F5F5]">
      {/* Hero Section */}
      <section className="text-center max-w-4xl mx-auto px-4">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#161616] border border-[#2A2A2A] text-[10px] font-black uppercase tracking-[0.2em] text-[#4F46E5] mb-6 shadow-xs">
          <Sparkles className="w-3.5 h-3.5 text-[#4F46E5]" />
          <span>Gemini 3.7 Flash AI Matching Engine</span>
        </div>

        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black uppercase italic tracking-tighter leading-none text-white">
          Match Your Career <br className="hidden sm:inline" />
          <span className="text-[#4F46E5]">With Precision.</span>
        </h1>

        <p className="mt-6 text-sm sm:text-base text-[#888888] max-w-2xl mx-auto leading-relaxed font-medium">
          Upload your CV (PDF or DOCX), let Gemini parse your verified skills & history, and get precision scores across open roles.
        </p>

        {currentProfile && (
          <div className="mt-6 inline-flex items-center gap-3 p-3 px-5 rounded-2xl bg-[#161616] border border-[#22C55E]/40 text-[#22C55E] text-xs font-bold uppercase tracking-wider">
            <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />
            <span>Profile Loaded: <strong className="text-white">{currentProfile.name}</strong> ({currentProfile.desiredRole})</span>
            <button
              onClick={onBrowseJobs}
              className="ml-2 underline font-black text-white hover:text-[#22C55E] transition-colors"
            >
              View Matches &rarr;
            </button>
          </div>
        )}
      </section>

      {/* Main Interactive Action Zone */}
      <section className="max-w-4xl mx-auto px-4">
        <div className="bg-[#161616] rounded-2xl border border-[#2A2A2A] shadow-2xl overflow-hidden">
          {/* Mode Switcher Tabs */}
          <div className="flex border-b border-[#2A2A2A] bg-[#111111] p-2 gap-2 overflow-x-auto">
            <button
              id="tab-upload-cv"
              onClick={() => setActiveInputMode('upload')}
              className={`flex-1 min-w-[140px] py-3 px-4 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
                activeInputMode === 'upload'
                  ? 'bg-[#1A1A1A] text-white border border-[#4F46E5] shadow-xs'
                  : 'text-[#888888] hover:text-white hover:bg-[#161616]'
              }`}
            >
              <UploadCloud className="w-4 h-4 text-[#4F46E5]" />
              <span>Upload CV</span>
            </button>

            <button
              id="tab-sample-profile"
              onClick={() => setActiveInputMode('sample')}
              className={`flex-1 min-w-[140px] py-3 px-4 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
                activeInputMode === 'sample'
                  ? 'bg-[#1A1A1A] text-white border border-[#4F46E5] shadow-xs'
                  : 'text-[#888888] hover:text-white hover:bg-[#161616]'
              }`}
            >
              <Zap className="w-4 h-4 text-[#EAB308]" />
              <span>Demo Profiles</span>
            </button>

            <button
              id="tab-paste-cv"
              onClick={() => setActiveInputMode('paste')}
              className={`flex-1 min-w-[140px] py-3 px-4 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
                activeInputMode === 'paste'
                  ? 'bg-[#1A1A1A] text-white border border-[#4F46E5] shadow-xs'
                  : 'text-[#888888] hover:text-white hover:bg-[#161616]'
              }`}
            >
              <FileText className="w-4 h-4 text-[#4F46E5]" />
              <span>Paste Text</span>
            </button>

            <button
              id="tab-manual-entry"
              onClick={() => setActiveInputMode('manual')}
              className={`flex-1 min-w-[140px] py-3 px-4 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
                activeInputMode === 'manual'
                  ? 'bg-[#1A1A1A] text-white border border-[#4F46E5] shadow-xs'
                  : 'text-[#888888] hover:text-white hover:bg-[#161616]'
              }`}
            >
              <UserCheck className="w-4 h-4 text-[#4F46E5]" />
              <span>Manual Entry</span>
            </button>
          </div>

          {/* Tab Content 1: Upload File */}
          {activeInputMode === 'upload' && (
            <div className="p-6 sm:p-10 space-y-6">
              <div
                id="dropzone-area"
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleFileDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-8 sm:p-14 text-center cursor-pointer transition-all ${
                  dragOver
                    ? 'border-[#4F46E5] bg-[#4F46E5]/10 scale-[0.99]'
                    : selectedFile
                    ? 'border-[#22C55E] bg-[#22C55E]/5'
                    : 'border-[#2A2A2A] bg-[#111111] hover:border-[#4F46E5] hover:bg-[#141414]'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.doc,.txt"
                  className="hidden"
                  onChange={handleFileChange}
                />

                <div className="w-16 h-16 rounded-2xl bg-[#1A1A1A] border border-[#333] text-[#4F46E5] mx-auto flex items-center justify-center mb-4 shadow-inner">
                  {selectedFile ? (
                    <FileText className="w-8 h-8 text-[#22C55E]" />
                  ) : (
                    <UploadCloud className="w-8 h-8 text-[#4F46E5]" />
                  )}
                </div>

                {selectedFile ? (
                  <div>
                    <p className="text-lg font-black uppercase text-white tracking-tight">{selectedFile.name}</p>
                    <p className="text-xs text-[#888888] mt-1 font-mono">
                      {(selectedFile.size / 1024).toFixed(1)} KB • READY FOR GEMINI PARSING
                    </p>
                    <p className="text-xs text-[#22C55E] font-bold uppercase tracking-wider mt-2">
                      Ready to execute semantic match
                    </p>
                  </div>
                ) : (
                  <div>
                    <h3 className="text-base sm:text-lg font-bold uppercase tracking-tight text-white">
                      Drag and drop your CV, or <span className="text-[#4F46E5] underline">Browse Files</span>
                    </h3>
                    <p className="text-[11px] font-bold uppercase tracking-widest text-[#666666] mt-2">
                      Supports PDF, DOCX, DOC, or TXT up to 10MB
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#666666] flex items-center gap-2">
                  <Bot className="w-4 h-4 text-[#4F46E5] shrink-0" />
                  <span>Gemini extracts skills, seniority level, work history & education automatically.</span>
                </div>

                <button
                  id="btn-parse-uploaded-file"
                  onClick={handleTriggerParse}
                  disabled={!selectedFile || isLoading}
                  className={`w-full sm:w-auto px-8 py-3.5 rounded-full text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${
                    selectedFile && !isLoading
                      ? 'bg-white text-black hover:scale-105 shadow-lg shadow-white/10'
                      : 'bg-[#222222] text-[#555555] cursor-not-allowed border border-[#333]'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-[#4F46E5]" />
                  <span>{isLoading ? 'Analyzing CV...' : 'Extract & Match Jobs'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Tab Content 2: Sample Profiles for Instant Testing */}
          {activeInputMode === 'sample' && (
            <div className="p-6 sm:p-10 space-y-6">
              <div>
                <h3 className="text-base sm:text-lg font-black uppercase italic tracking-tight text-white">
                  Pre-Configured Benchmark Profiles
                </h3>
                <p className="text-xs text-[#888888] mt-1 font-medium">
                  Test the Gemini AI matching engine instantly by selecting a sample profile below.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {SAMPLE_PROFILES.map((sample, idx) => (
                  <div
                    key={idx}
                    id={`sample-profile-card-${idx}`}
                    className="p-6 rounded-2xl border border-[#2A2A2A] hover:border-[#4F46E5] transition-all bg-[#111111] flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-[#1A1A1A] text-[#4F46E5] border border-[#2A2A2A]">
                          {sample.role}
                        </span>
                        <span className="text-[10px] text-[#666666] font-bold uppercase tracking-widest">
                          {sample.profile.yearsOfExperience}y EXP
                        </span>
                      </div>
                      <h4 className="font-bold text-base text-white group-hover:text-[#4F46E5] transition-colors uppercase tracking-tight">
                        {sample.profile.name}
                      </h4>
                      <p className="text-xs text-[#888888] mt-2 line-clamp-2 italic leading-relaxed">
                        "{sample.profile.summary}"
                      </p>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {sample.profile.skills.slice(0, 4).map((sk, skIdx) => (
                          <span key={skIdx} className="px-2.5 py-1 bg-[#1A1A1A] border border-[#333] text-[10px] font-bold rounded-sm uppercase text-[#CCC]">
                            {sk}
                          </span>
                        ))}
                        {sample.profile.skills.length > 4 && (
                          <span className="px-2 py-1 bg-[#161616] text-[10px] font-bold text-[#666] uppercase">
                            +{sample.profile.skills.length - 4}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      id={`btn-load-sample-${idx}`}
                      onClick={() => onSelectSampleProfile(sample.profile)}
                      disabled={isLoading}
                      className="mt-6 w-full py-3 px-4 rounded-xl text-xs font-black uppercase tracking-widest text-white bg-[#4F46E5] hover:bg-indigo-500 transition-all flex items-center justify-center gap-2 shadow-md shadow-[#4F46E5]/20"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>Load & Match</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab Content 3: Paste CV Text */}
          {activeInputMode === 'paste' && (
            <div className="p-6 sm:p-10 space-y-4">
              <div>
                <label htmlFor="cv-text-paste" className="block text-xs font-black uppercase tracking-[0.2em] text-[#4F46E5] mb-2">
                  Paste Resume / Plain Text
                </label>
                <p className="text-xs text-[#888888] mb-3">
                  Paste raw resume or LinkedIn text. Gemini will extract structure, timeline, skills, and metrics.
                </p>
                <textarea
                  id="cv-text-paste"
                  rows={8}
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder="Paste your CV text here (e.g. Alex Chen, Senior Full Stack Developer, Skills: React, TypeScript, Node.js, Python, 6 years experience...)"
                  className="w-full p-4 text-xs sm:text-sm font-mono border border-[#2A2A2A] rounded-xl focus:border-[#4F46E5] outline-none text-white bg-[#111111]"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-[10px] font-mono uppercase text-[#666666]">
                  {pastedText.length} CHARACTERS
                </span>
                <button
                  id="btn-parse-pasted-text"
                  onClick={handleTriggerPasteParse}
                  disabled={pastedText.trim().length < 20 || isLoading}
                  className={`px-8 py-3 rounded-full text-xs font-black uppercase tracking-widest flex items-center gap-2 transition-all ${
                    pastedText.trim().length >= 20 && !isLoading
                      ? 'bg-white text-black hover:scale-105 shadow-md'
                      : 'bg-[#222222] text-[#555555] cursor-not-allowed border border-[#333]'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-[#4F46E5]" />
                  <span>Parse with AI</span>
                </button>
              </div>
            </div>
          )}

          {/* Tab Content 4: Manual Profile Entry */}
          {activeInputMode === 'manual' && (
            <form onSubmit={handleManualSubmit} className="p-6 sm:p-10 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-[#888888] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={manualName}
                    onChange={(e) => setManualName(e.target.value)}
                    placeholder="e.g. Maya Lin"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-[#111111] border border-[#2A2A2A] rounded-xl focus:border-[#4F46E5] text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-[#888888] mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={manualEmail}
                    onChange={(e) => setManualEmail(e.target.value)}
                    placeholder="maya.lin@example.com"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-[#111111] border border-[#2A2A2A] rounded-xl focus:border-[#4F46E5] text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-[#888888] mb-1.5">
                    Desired Job Role *
                  </label>
                  <input
                    type="text"
                    required
                    value={manualRole}
                    onChange={(e) => setManualRole(e.target.value)}
                    placeholder="e.g. Senior Frontend Engineer"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-[#111111] border border-[#2A2A2A] rounded-xl focus:border-[#4F46E5] text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-[#888888] mb-1.5">
                    Years of Experience ({manualYears} Years)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={20}
                    step={1}
                    value={manualYears}
                    onChange={(e) => setManualYears(Number(e.target.value))}
                    className="w-full accent-[#4F46E5] mt-2"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-[#888888] mb-1.5">
                    Preferred Location / Remote
                  </label>
                  <input
                    type="text"
                    value={manualLocation}
                    onChange={(e) => setManualLocation(e.target.value)}
                    placeholder="e.g. Remote / New York"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-[#111111] border border-[#2A2A2A] rounded-xl focus:border-[#4F46E5] text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-[#888888] mb-1.5">
                    Salary Expectation
                  </label>
                  <input
                    type="text"
                    value={manualSalary}
                    onChange={(e) => setManualSalary(e.target.value)}
                    placeholder="e.g. $140,000 - $170,000"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-[#111111] border border-[#2A2A2A] rounded-xl focus:border-[#4F46E5] text-white outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-[#888888] mb-1.5">
                  Skills (comma separated) *
                </label>
                <input
                  type="text"
                  required
                  value={manualSkillsText}
                  onChange={(e) => setManualSkillsText(e.target.value)}
                  placeholder="e.g. React, TypeScript, Node.js, GraphQL, AWS, Tailwind CSS, Docker"
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-[#111111] border border-[#2A2A2A] rounded-xl focus:border-[#4F46E5] text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-[#888888] mb-1.5">
                  Education & Degrees
                </label>
                <input
                  type="text"
                  value={manualEducation}
                  onChange={(e) => setManualEducation(e.target.value)}
                  placeholder="e.g. B.S. in Computer Science - Stanford University"
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-[#111111] border border-[#2A2A2A] rounded-xl focus:border-[#4F46E5] text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-[#888888] mb-1.5">
                  Professional Bio / Summary
                </label>
                <textarea
                  rows={3}
                  value={manualSummary}
                  onChange={(e) => setManualSummary(e.target.value)}
                  placeholder="Briefly describe your core strengths and key achievements..."
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-[#111111] border border-[#2A2A2A] rounded-xl focus:border-[#4F46E5] text-white outline-none"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  id="btn-save-manual-profile"
                  type="submit"
                  disabled={isLoading}
                  className="px-8 py-3 rounded-full text-xs font-black uppercase tracking-widest bg-white text-black hover:scale-105 transition-transform flex items-center gap-2 shadow-md"
                >
                  <Sparkles className="w-4 h-4 text-[#4F46E5]" />
                  <span>Save & Run AI Matching</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* How It Works 3-Step Section */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-black uppercase italic tracking-tighter text-white">
            How SmartMatch Works
          </h2>
          <p className="text-xs sm:text-sm text-[#888888] mt-2 uppercase tracking-wider font-medium">
            Semantic intelligence replacing shallow keyword counting.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-8 rounded-2xl bg-[#161616] border border-[#2A2A2A] space-y-4">
            <div className="text-3xl font-black italic text-[#4F46E5]">
              01
            </div>
            <h3 className="text-lg font-bold uppercase tracking-tight text-white">Multimodal CV Extraction</h3>
            <p className="text-xs sm:text-sm text-[#888888] leading-relaxed">
              Gemini reads raw documents directly, identifying technical expertise, career progression, and credentials into structured candidate data.
            </p>
          </div>

          <div className="p-8 rounded-2xl bg-[#161616] border border-[#2A2A2A] space-y-4">
            <div className="text-3xl font-black italic text-[#4F46E5]">
              02
            </div>
            <h3 className="text-lg font-bold uppercase tracking-tight text-white">Semantic Fit Scoring</h3>
            <p className="text-xs sm:text-sm text-[#888888] leading-relaxed">
              Our matching engine evaluates seniority alignment, domain expertise, and workplace requirements on a high-precision 0–100% scale.
            </p>
          </div>

          <div className="p-8 rounded-2xl bg-[#161616] border border-[#2A2A2A] space-y-4">
            <div className="text-3xl font-black italic text-[#4F46E5]">
              03
            </div>
            <h3 className="text-lg font-bold uppercase tracking-tight text-white">Tailored Explanations</h3>
            <p className="text-xs sm:text-sm text-[#888888] leading-relaxed">
              Every position displays a concise rationale explaining exact alignments, strengths to highlight, and any gaps to address.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Jobs Preview Section */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-3xl sm:text-4xl font-black uppercase italic tracking-tighter text-white">
              Open Positions ({seedJobs.length})
            </h2>
            <p className="text-xs text-[#888888] mt-1 uppercase tracking-wider font-medium">
              Ready for immediate candidate evaluation
            </p>
          </div>

          <button
            id="btn-browse-all-jobs"
            onClick={onBrowseJobs}
            className="px-4 py-2 border border-[#333] text-[10px] font-bold uppercase tracking-widest text-[#CCC] hover:text-white hover:border-white transition-colors rounded-lg flex items-center gap-1.5"
          >
            <span>View All & Filter</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {seedJobs.slice(0, 6).map((job) => (
            <div
              key={job.id}
              className="p-6 rounded-2xl bg-[#161616] border border-[#2A2A2A] hover:border-[#4F46E5] transition-all space-y-3 flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-[#1A1A1A] border border-[#333] text-white flex items-center justify-center font-black text-sm">
                    {job.companyInitial}
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#1A1A1A] text-[#888888] border border-[#2A2A2A]">
                    {job.workplaceType}
                  </span>
                </div>

                <h3 className="font-bold uppercase tracking-tight text-white text-base group-hover:text-[#4F46E5] transition-colors line-clamp-1">
                  {job.title}
                </h3>
                <p className="text-xs text-[#888888] font-bold uppercase tracking-wider mt-0.5">{job.company}</p>

                <p className="text-xs text-[#AAA] mt-2 line-clamp-2 leading-relaxed">
                  {job.description}
                </p>
              </div>

              <div className="pt-3 border-t border-[#2A2A2A] flex items-center justify-between text-xs text-[#888888] font-mono">
                <span className="font-bold text-white">{job.salaryRange}</span>
                <span>{job.location}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
