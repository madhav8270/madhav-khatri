import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { LandingView } from './components/LandingView';
import { ResultsView } from './components/ResultsView';
import { ProfileView } from './components/ProfileView';
import { ApplicationsView } from './components/ApplicationsView';
import { JobDetailModal } from './components/JobDetailModal';
import { LoadingOverlay } from './components/LoadingOverlay';
import { SEED_JOBS } from './data/seedJobs';
import { UserProfile, JobPosting, JobMatchResult, ApplicationRecord } from './types';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

const STORAGE_KEYS = {
  PROFILE: 'smartmatch_user_profile',
  MATCHES: 'smartmatch_match_results',
  APPLICATIONS: 'smartmatch_applications',
  SAVED: 'smartmatch_saved_jobs',
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'landing' | 'results' | 'profile' | 'applications'>('landing');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [jobs, setJobs] = useState<JobPosting[]>(SEED_JOBS);
  const [matchResults, setMatchResults] = useState<Record<string, JobMatchResult>>({});
  const [applications, setApplications] = useState<Record<string, ApplicationRecord>>({});
  const [savedJobIds, setSavedJobIds] = useState<Set<string>>(new Set());

  const [loadingState, setLoadingState] = useState<{
    isLoading: boolean;
    stage: 'parsing' | 'matching';
    message?: string;
  }>({
    isLoading: false,
    stage: 'parsing',
  });

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [selectedJobForModal, setSelectedJobForModal] = useState<JobPosting | null>(null);

  // Load from LocalStorage on mount
  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem(STORAGE_KEYS.PROFILE);
      const savedMatches = localStorage.getItem(STORAGE_KEYS.MATCHES);
      const savedApps = localStorage.getItem(STORAGE_KEYS.APPLICATIONS);
      const savedJobs = localStorage.getItem(STORAGE_KEYS.SAVED);

      if (savedProfile) {
        setProfile(JSON.parse(savedProfile));
      }
      if (savedMatches) {
        setMatchResults(JSON.parse(savedMatches));
      }
      if (savedApps) {
        setApplications(JSON.parse(savedApps));
      }
      if (savedJobs) {
        setSavedJobIds(new Set(JSON.parse(savedJobs)));
      }
    } catch (e) {
      console.warn('Failed to restore cached data from localStorage:', e);
    }
  }, []);

  // Save to LocalStorage whenever state updates
  const persistState = useCallback((
    newProfile?: UserProfile | null,
    newMatches?: Record<string, JobMatchResult>,
    newApps?: Record<string, ApplicationRecord>,
    newSaved?: Set<string>
  ) => {
    try {
      if (newProfile !== undefined) {
        if (newProfile) localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(newProfile));
        else localStorage.removeItem(STORAGE_KEYS.PROFILE);
      }
      if (newMatches !== undefined) {
        localStorage.setItem(STORAGE_KEYS.MATCHES, JSON.stringify(newMatches));
      }
      if (newApps !== undefined) {
        localStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(newApps));
      }
      if (newSaved !== undefined) {
        localStorage.setItem(STORAGE_KEYS.SAVED, JSON.stringify(Array.from(newSaved)));
      }
    } catch (e) {
      console.warn('Failed to persist to localStorage:', e);
    }
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Trigger Job Matching against Profile
  const runJobMatching = async (targetProfile: UserProfile) => {
    setLoadingState({
      isLoading: true,
      stage: 'matching',
      message: `Analyzing 18 job postings for ${targetProfile.name}...`,
    });
    setErrorMessage(null);

    try {
      const res = await fetch('/api/match-jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile: targetProfile, jobs: SEED_JOBS }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to match jobs.');
      }

      const data = await res.json();
      const matchesArray: JobMatchResult[] = data.matches || [];

      const matchesDict: Record<string, JobMatchResult> = {};
      matchesArray.forEach((m) => {
        matchesDict[m.jobId] = m;
      });

      setMatchResults(matchesDict);
      persistState(targetProfile, matchesDict);
      setActiveTab('results');
      showToast(`Matched with ${matchesArray.length} positions!`);
    } catch (error: any) {
      console.error('Matching error:', error);
      setErrorMessage(error.message || 'Error occurred while matching jobs.');
    } finally {
      setLoadingState({ isLoading: false, stage: 'matching' });
    }
  };

  // Parse CV from File (PDF/DOCX/TXT)
  const handleParseFile = async (file: File) => {
    setLoadingState({
      isLoading: true,
      stage: 'parsing',
      message: `Reading and extracting ${file.name}...`,
    });
    setErrorMessage(null);

    try {
      const reader = new FileReader();

      // Read as base64 data URL
      const base64Promise = new Promise<string>((resolve, reject) => {
        reader.onload = () => {
          const result = reader.result as string;
          // Extract pure base64 part
          const base64Data = result.includes(',') ? result.split(',')[1] : result;
          resolve(base64Data);
        };
        reader.onerror = reject;
      });

      reader.readAsDataURL(file);
      const fileBase64 = await base64Promise;

      const res = await fetch('/api/parse-cv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileBase64,
          mimeType: file.type || 'application/pdf',
          fileName: file.name,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to parse CV document.');
      }

      const data = await res.json();
      const extractedProfile: UserProfile = data.profile;

      setProfile(extractedProfile);
      persistState(extractedProfile);

      // Immediately run matching engine with the extracted profile
      await runJobMatching(extractedProfile);
    } catch (error: any) {
      console.error('CV Parse error:', error);
      setErrorMessage(
        error.message ||
          'Could not parse CV. You can try pasting the text directly or filling in your profile.'
      );
      setLoadingState({ isLoading: false, stage: 'parsing' });
    }
  };

  // Parse CV from raw text
  const handleParseText = async (text: string) => {
    setLoadingState({
      isLoading: true,
      stage: 'parsing',
      message: 'Extracting structured candidate data from text...',
    });
    setErrorMessage(null);

    try {
      const res = await fetch('/api/parse-cv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to parse text.');
      }

      const data = await res.json();
      const extractedProfile: UserProfile = data.profile;

      setProfile(extractedProfile);
      persistState(extractedProfile);

      await runJobMatching(extractedProfile);
    } catch (error: any) {
      console.error('Parse text error:', error);
      setErrorMessage(error.message || 'Failed to parse text.');
      setLoadingState({ isLoading: false, stage: 'parsing' });
    }
  };

  // Load Pre-configured Sample Profile
  const handleSelectSampleProfile = async (sampleProfile: UserProfile) => {
    setProfile(sampleProfile);
    persistState(sampleProfile);
    await runJobMatching(sampleProfile);
  };

  // Manual Profile Submit
  const handleManualProfileSubmit = async (manualProfile: UserProfile) => {
    setProfile(manualProfile);
    persistState(manualProfile);
    await runJobMatching(manualProfile);
  };

  // Save profile from ProfileView
  const handleSaveProfile = async (updatedProfile: UserProfile, rerunMatch = false) => {
    setProfile(updatedProfile);
    persistState(updatedProfile);
    if (rerunMatch) {
      await runJobMatching(updatedProfile);
    } else {
      showToast('Profile updated!');
    }
  };

  // Apply to Job
  const handleApplyJob = (job: JobPosting, note?: string) => {
    const newRecord: ApplicationRecord = {
      jobId: job.id,
      appliedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      status: 'Applied',
      note: note || 'Quick 1-click application with SmartMatch profile',
    };

    const updatedApps = { ...applications, [job.id]: newRecord };
    setApplications(updatedApps);
    persistState(undefined, undefined, updatedApps);
    showToast(`Application submitted for ${job.title}!`);
  };

  // Toggle Save Job
  const handleToggleSaveJob = (jobId: string) => {
    const updated = new Set(savedJobIds);
    if (updated.has(jobId)) {
      updated.delete(jobId);
      showToast('Removed from saved jobs');
    } else {
      updated.add(jobId);
      showToast('Saved to your bookmarks');
    }
    setSavedJobIds(updated);
    persistState(undefined, undefined, undefined, updated);
  };

  return (
    <div id="smartmatch-app" className="min-h-screen bg-[#0F0F0F] text-[#F5F5F5] flex flex-col font-sans antialiased">
      {/* Top Global Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        profile={profile}
        matchCount={Object.keys(matchResults).length}
        appliedCount={Object.keys(applications).length}
        onOpenUpload={() => setActiveTab('landing')}
        isLoading={loadingState.isLoading}
      />

      {/* Toast Notification Alert */}
      {toastMessage && (
        <div
          id="global-toast-notification"
          className="fixed bottom-6 right-6 z-50 bg-[#1A1A1A] text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 border border-[#333] text-xs font-bold uppercase tracking-wider animate-in fade-in slide-in-from-bottom-5"
        >
          <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Global Error Banner */}
      {errorMessage && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 w-full">
          <div className="p-4 bg-red-950/40 border border-red-800 text-red-200 rounded-2xl flex items-start justify-between gap-3 text-xs sm:text-sm">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
              <div>
                <p className="font-black uppercase tracking-wider text-red-400">Error occurred</p>
                <p className="mt-0.5 font-medium">{errorMessage}</p>
              </div>
            </div>
            <button
              onClick={() => setErrorMessage(null)}
              className="text-red-400 hover:text-white p-1 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {loadingState.isLoading && (
        <LoadingOverlay
          stage={loadingState.stage}
          customMessage={loadingState.message}
        />
      )}

      {/* Main Content Area */}
      <main className="flex-1">
        {activeTab === 'landing' && (
          <LandingView
            onParseFile={handleParseFile}
            onParseText={handleParseText}
            onSelectSampleProfile={handleSelectSampleProfile}
            onManualProfileSubmit={handleManualProfileSubmit}
            onBrowseJobs={() => setActiveTab('results')}
            isLoading={loadingState.isLoading}
            seedJobs={jobs}
            currentProfile={profile}
          />
        )}

        {activeTab === 'results' && (
          <ResultsView
            profile={profile}
            jobs={jobs}
            matchResults={matchResults}
            applications={applications}
            savedJobIds={savedJobIds}
            onApplyJob={handleApplyJob}
            onToggleSaveJob={handleToggleSaveJob}
            onOpenProfile={() => setActiveTab('profile')}
            onOpenJobDetail={(job) => setSelectedJobForModal(job)}
            onReMatch={() => profile && runJobMatching(profile)}
            isLoading={loadingState.isLoading}
          />
        )}

        {activeTab === 'profile' && profile && (
          <ProfileView
            profile={profile}
            onSaveProfile={handleSaveProfile}
            isLoading={loadingState.isLoading}
          />
        )}

        {activeTab === 'applications' && (
          <ApplicationsView
            applications={applications}
            jobs={jobs}
            savedJobIds={savedJobIds}
            onOpenJobDetail={(job) => setSelectedJobForModal(job)}
            onRemoveSavedJob={handleToggleSaveJob}
            onBrowseMoreJobs={() => setActiveTab('results')}
          />
        )}
      </main>

      {/* In-depth Job Detail & Interview Strategy Modal */}
      {selectedJobForModal && (
        <JobDetailModal
          job={selectedJobForModal}
          profile={profile}
          matchResult={matchResults[selectedJobForModal.id]}
          application={applications[selectedJobForModal.id]}
          isSaved={savedJobIds.has(selectedJobForModal.id)}
          onClose={() => setSelectedJobForModal(null)}
          onApply={(job, note) => {
            handleApplyJob(job, note);
            setSelectedJobForModal(null);
          }}
          onToggleSave={handleToggleSaveJob}
        />
      )}

      {/* Footer */}
      <footer className="border-t border-[#2A2A2A] bg-[#0F0F0F] py-8 mt-16 text-center text-xs text-[#888888]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-black uppercase tracking-wider text-white">SmartMatch</span>
            <span className="text-[#444]">•</span>
            <span className="font-medium">Intelligent AI Job Matching Engine</span>
          </div>
          <p className="font-mono text-[11px] text-[#666]">
            Powered by Gemini 3.7 Flash with structured JSON CV extraction & semantic fit analysis
          </p>
        </div>
      </footer>
    </div>
  );
}
