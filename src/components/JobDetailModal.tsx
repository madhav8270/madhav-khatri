import React, { useState, useEffect } from 'react';
import {
  X,
  Sparkles,
  MapPin,
  DollarSign,
  CheckCircle2,
  Send,
  Lightbulb,
  Bookmark,
  BookmarkCheck,
  Loader2
} from 'lucide-react';
import { JobPosting, JobMatchResult, UserProfile, ApplicationRecord } from '../types';
import { getScoreColor } from '../utils/helpers';

interface JobDetailModalProps {
  job: JobPosting | null;
  profile: UserProfile | null;
  matchResult?: JobMatchResult;
  application?: ApplicationRecord;
  isSaved: boolean;
  onClose: () => void;
  onApply: (job: JobPosting, note?: string) => void;
  onToggleSave: (jobId: string) => void;
}

export const JobDetailModal: React.FC<JobDetailModalProps> = ({
  job,
  profile,
  matchResult,
  application,
  isSaved,
  onClose,
  onApply,
  onToggleSave,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'ai-insights' | 'apply'>('overview');
  const [applyNote, setApplyNote] = useState('');
  const [deepMatchLoading, setDeepMatchLoading] = useState(false);
  const [interviewTips, setInterviewTips] = useState<string[]>([]);

  useEffect(() => {
    if (!job || !profile) return;
    
    // Fetch deep interview tips if switching to ai-insights
    if (activeTab === 'ai-insights' && interviewTips.length === 0) {
      setDeepMatchLoading(true);
      fetch('/api/match-single-job', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile, job }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.interviewTips && Array.isArray(data.interviewTips)) {
            setInterviewTips(data.interviewTips);
          } else {
            setInterviewTips([
              `Highlight how your experience with ${profile.skills.slice(0, 2).join(' & ')} maps to ${job.title}`,
              'Prepare concrete project case studies showing quantifiable outcomes',
              `Demonstrate alignment with ${job.company}'s engineering culture and high-velocity workflow`
            ]);
          }
        })
        .catch(() => {
          setInterviewTips([
            `Demonstrate your domain expertise in ${profile.desiredRole}`,
            'Prepare questions on system architecture and scalability for the team',
            'Bring examples of cross-functional team leadership'
          ]);
        })
        .finally(() => setDeepMatchLoading(false));
    }
  }, [activeTab, job, profile]);

  if (!job) return null;

  const score = matchResult?.matchScore || 50;
  const scoreStyle = getScoreColor(score);
  const isApplied = !!application;

  return (
    <div
      id="job-detail-modal-backdrop"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        id="job-detail-modal-card"
        onClick={(e) => e.stopPropagation()}
        className="bg-[#161616] rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-[#2A2A2A] overflow-hidden text-[#F5F5F5] animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Modal Header */}
        <div className="p-6 border-b border-[#2A2A2A] bg-[#111111] flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className="w-12 h-12 rounded-xl bg-[#1A1A1A] border border-[#333] text-white flex items-center justify-center font-black text-base shadow-xs shrink-0"
            >
              {job.companyInitial}
            </div>

            <div>
              <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white leading-tight">
                {job.title}
              </h2>
              <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#888888] mt-0.5">
                <span className="text-white">{job.company}</span> • <span className="text-[#666]">{job.department}</span>
              </p>

              <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-[#888888]">
                <span className="flex items-center gap-1 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-[#666]" />
                  {job.location} ({job.workplaceType})
                </span>
                <span className="flex items-center gap-1 font-mono font-bold text-[#22C55E]">
                  <DollarSign className="w-3.5 h-3.5 text-[#22C55E]" />
                  {job.salaryRange}
                </span>
              </div>
            </div>
          </div>

          <button
            id="btn-close-detail-modal"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#666] hover:text-white hover:bg-[#222] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-[#2A2A2A] px-6 bg-[#161616] gap-4 text-xs font-black uppercase tracking-wider">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3.5 border-b-2 transition-colors ${
              activeTab === 'overview'
                ? 'border-[#4F46E5] text-white'
                : 'border-transparent text-[#666] hover:text-white'
            }`}
          >
            Job Overview
          </button>

          <button
            onClick={() => setActiveTab('ai-insights')}
            className={`py-3.5 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'ai-insights'
                ? 'border-[#4F46E5] text-white'
                : 'border-transparent text-[#666] hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#4F46E5]" />
            <span>AI Compatibility ({score}%)</span>
          </button>

          <button
            onClick={() => setActiveTab('apply')}
            className={`py-3.5 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'apply'
                ? 'border-[#4F46E5] text-white'
                : 'border-transparent text-[#666] hover:text-white'
            }`}
          >
            <Send className="w-3.5 h-3.5 text-[#4F46E5]" />
            <span>{isApplied ? 'Application Status' : 'Apply Now'}</span>
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm text-[#CCC]">
          {/* Tab 1: Overview */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#4F46E5] mb-2">
                  Role Description
                </h3>
                <p className="text-[#AAA] leading-relaxed">{job.description}</p>
              </div>

              <div>
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#4F46E5] mb-2">
                  Requirements & Qualifications
                </h3>
                <ul className="space-y-2">
                  {job.requirements.map((req, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="text-[#4F46E5] font-black">•</span>
                      <span className="text-[#DDD]">{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {job.niceToHave && job.niceToHave.length > 0 && (
                <div>
                  <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#4F46E5] mb-2">
                    Nice to Have
                  </h3>
                  <ul className="space-y-1.5">
                    {job.niceToHave.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-[#888]">
                        <span className="text-[#666] mt-0.5">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {job.benefits && (
                <div>
                  <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#4F46E5] mb-2">
                    Benefits & Culture
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {job.benefits.map((b, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 rounded bg-[#1A1A1A] text-[#BBB] text-[10px] font-bold uppercase tracking-wider border border-[#333]"
                      >
                        {b}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tab 2: AI Insights */}
          {activeTab === 'ai-insights' && (
            <div className="space-y-6">
              {/* Match Score Card */}
              <div className="p-5 rounded-xl border border-[#2A2A2A] bg-[#111111] flex items-center justify-between">
                <div className="space-y-1">
                  <div className="text-[10px] font-black uppercase tracking-widest text-[#888888]">
                    Compatibility Rating
                  </div>
                  <div className={`text-3xl font-black italic tracking-tighter ${scoreStyle.textColor}`}>
                    {score}% Match
                  </div>
                  <p className="text-xs text-[#888888] font-medium">{scoreStyle.label} based on your extracted background.</p>
                </div>
                <div className="w-14 h-14 rounded-xl bg-[#1A1A1A] border border-[#333] flex items-center justify-center font-black italic text-xl shadow-xs text-white">
                  {score}%
                </div>
              </div>

              {/* Match Rationale */}
              {matchResult && (
                <div className="p-5 rounded-xl bg-[#111111] border border-[#2A2A2A] space-y-3">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#4F46E5] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Gemini Fit Explanation</span>
                  </h4>
                  <p className="text-xs sm:text-sm text-[#CCC] leading-relaxed italic">
                    "{matchResult.explanation}"
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider text-[#22C55E] block mb-1.5">
                        Matched Skills
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {matchResult.matchedSkills.map((sk, idx) => (
                          <span
                            key={idx}
                            className="text-[10px] px-2 py-0.5 rounded bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/30 font-bold uppercase"
                          >
                            ✓ {sk}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider text-[#888888] block mb-1.5">
                        Potential Areas to Highlight
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {matchResult.missingSkills.map((sk, idx) => (
                          <span
                            key={idx}
                            className="text-[10px] px-2 py-0.5 rounded bg-[#1A1A1A] text-[#888888] border border-[#333] font-bold uppercase"
                          >
                            • {sk}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Interview Preparation Tips */}
              <div className="space-y-3">
                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#EAB308] flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-[#EAB308]" />
                  <span>AI Interview Preparation Strategy</span>
                </h4>

                {deepMatchLoading ? (
                  <div className="p-6 text-center text-[#888888] text-xs flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-[#4F46E5]" />
                    <span>Generating role-specific interview coaching...</span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {interviewTips.map((tip, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-[#111111] border border-[#2A2A2A] text-xs sm:text-sm text-[#DDD] flex items-start gap-2.5"
                      >
                        <span className="font-black text-[#EAB308]">{idx + 1}.</span>
                        <span>{tip}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab 3: Application Flow */}
          {activeTab === 'apply' && (
            <div className="space-y-5">
              {isApplied ? (
                <div className="p-6 rounded-2xl bg-[#22C55E]/10 border border-[#22C55E]/40 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#22C55E]/20 text-[#22C55E] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-black uppercase italic tracking-tight text-[#22C55E]">Application Submitted!</h3>
                  <p className="text-xs sm:text-sm text-[#CCC] max-w-md mx-auto">
                    Your profile and CV were submitted for <strong>{job.title}</strong> at {job.company}.
                  </p>
                  <div className="text-xs text-[#22C55E] bg-[#111111] p-2.5 rounded-lg inline-block font-mono uppercase">
                    Applied on: {application.appliedAt} • Status: {application.status}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-[#111111] border border-[#2A2A2A] text-xs text-[#CCC] space-y-1">
                    <p className="font-black uppercase tracking-wider text-[#4F46E5]">Instant 1-Click Application</p>
                    <p className="text-[#888]">
                      We will attach your structured SmartMatch profile for{' '}
                      <strong className="text-white">{profile?.name || 'Candidate'}</strong> with your skills and work history.
                    </p>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-[#888888] mb-1.5">
                      Add a brief introductory note (optional)
                    </label>
                    <textarea
                      rows={3}
                      value={applyNote}
                      onChange={(e) => setApplyNote(e.target.value)}
                      placeholder="e.g. Excited about this opportunity! With 6 years in full stack engineering and scaling distributed microservices, I'd love to discuss how I can contribute..."
                      className="w-full p-3 text-xs sm:text-sm bg-[#111111] border border-[#2A2A2A] rounded-xl focus:border-[#4F46E5] outline-none text-white font-medium"
                    />
                  </div>

                  <button
                    id="btn-confirm-apply"
                    onClick={() => onApply(job, applyNote)}
                    className="w-full py-3 rounded-full text-xs font-black uppercase tracking-widest bg-white text-black hover:scale-[1.02] shadow-md flex items-center justify-center gap-2 transition-transform"
                  >
                    <Send className="w-4 h-4" />
                    <span>Submit Application for {job.title}</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 border-t border-[#2A2A2A] bg-[#111111] flex items-center justify-between gap-3">
          <button
            onClick={() => onToggleSave(job.id)}
            className="px-4 py-2.5 rounded-xl border border-[#2A2A2A] text-xs font-bold uppercase tracking-wider text-[#888888] hover:text-white flex items-center gap-1.5 transition-colors"
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="w-4 h-4 text-[#EAB308] fill-[#EAB308]" />
                <span className="text-[#EAB308]">Saved</span>
              </>
            ) : (
              <>
                <Bookmark className="w-4 h-4 text-[#888888]" />
                <span>Save Job</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#888888] hover:text-white"
            >
              Close
            </button>

            {!isApplied && activeTab !== 'apply' && (
              <button
                onClick={() => setActiveTab('apply')}
                className="px-6 py-2.5 text-xs font-black uppercase tracking-widest text-black bg-white hover:scale-105 rounded-full transition-transform shadow-sm"
              >
                Apply Now
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

