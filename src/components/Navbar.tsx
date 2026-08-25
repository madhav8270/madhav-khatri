import React from 'react';
import { Sparkles, Briefcase, User, BookmarkCheck, UploadCloud } from 'lucide-react';
import { UserProfile } from '../types';

interface NavbarProps {
  activeTab: 'landing' | 'results' | 'profile' | 'applications';
  setActiveTab: (tab: 'landing' | 'results' | 'profile' | 'applications') => void;
  profile: UserProfile | null;
  matchCount: number;
  appliedCount: number;
  onOpenUpload: () => void;
  isLoading: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  profile,
  matchCount,
  appliedCount,
  onOpenUpload,
  isLoading,
}) => {
  return (
    <header id="main-navbar" className="sticky top-0 z-40 bg-[#0F0F0F]/95 backdrop-blur-md border-b border-[#2A2A2A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo */}
          <div className="flex items-center gap-8">
            <button
              id="brand-logo-button"
              onClick={() => setActiveTab(profile ? 'results' : 'landing')}
              className="flex items-center gap-3 text-left focus:outline-none group"
            >
              <div className="w-9 h-9 bg-[#4F46E5] rounded-full flex items-center justify-center font-black text-xs text-white shadow-md shadow-[#4F46E5]/30 group-hover:scale-105 transition-transform duration-200">
                SM
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black tracking-tighter uppercase italic text-white">SmartMatch</span>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#4F46E5]">AI</span>
              </div>
            </button>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-6 text-xs font-bold uppercase tracking-widest">
              <button
                id="nav-tab-explore"
                onClick={() => setActiveTab('landing')}
                className={`py-2 transition-colors ${
                  activeTab === 'landing'
                    ? 'text-[#4F46E5]'
                    : 'text-[#888888] hover:text-white'
                }`}
              >
                Upload & Search
              </button>

              {profile && (
                <>
                  <button
                    id="nav-tab-results"
                    onClick={() => setActiveTab('results')}
                    className={`py-2 transition-colors flex items-center gap-2 ${
                      activeTab === 'results'
                        ? 'text-[#4F46E5]'
                        : 'text-[#888888] hover:text-white'
                    }`}
                  >
                    <span>Matches</span>
                    {matchCount > 0 && (
                      <span className="px-2 py-0.5 text-[10px] font-black rounded-full bg-[#4F46E5] text-white">
                        {matchCount}
                      </span>
                    )}
                  </button>

                  <button
                    id="nav-tab-profile"
                    onClick={() => setActiveTab('profile')}
                    className={`py-2 transition-colors flex items-center gap-1.5 ${
                      activeTab === 'profile'
                        ? 'text-[#4F46E5]'
                        : 'text-[#888888] hover:text-white'
                    }`}
                  >
                    <span>My Profile</span>
                  </button>
                </>
              )}

              <button
                id="nav-tab-applications"
                onClick={() => setActiveTab('applications')}
                className={`py-2 transition-colors flex items-center gap-2 ${
                  activeTab === 'applications'
                    ? 'text-[#4F46E5]'
                    : 'text-[#888888] hover:text-white'
                }`}
              >
                <span>Applications</span>
                {appliedCount > 0 && (
                  <span className="px-2 py-0.5 text-[10px] font-black rounded-full bg-[#22C55E]/20 text-[#22C55E] border border-[#22C55E]/30">
                    {appliedCount}
                  </span>
                )}
              </button>
            </nav>
          </div>

          {/* Right Action Area */}
          <div className="flex items-center gap-4">
            {profile ? (
              <div className="flex items-center gap-3">
                <button
                  id="nav-btn-reupload"
                  onClick={onOpenUpload}
                  disabled={isLoading}
                  className="hidden sm:inline-flex items-center gap-2 px-4 py-2 border border-[#333] text-[10px] font-bold uppercase tracking-widest text-[#CCC] hover:text-white hover:border-[#4F46E5] hover:bg-[#161616] rounded-xl transition-all"
                >
                  <UploadCloud className="w-3.5 h-3.5 text-[#888]" />
                  <span>Upload CV</span>
                </button>

                <div
                  id="nav-user-badge"
                  onClick={() => setActiveTab('profile')}
                  className="flex items-center gap-3 pl-3 pr-2 py-1.5 bg-[#161616] hover:bg-[#1E1E1E] border border-[#2A2A2A] rounded-xl cursor-pointer transition-colors"
                >
                  <div className="text-right hidden sm:block">
                    <p className="text-[9px] font-black uppercase tracking-[0.15em] text-[#666666]">Active Profile</p>
                    <p className="text-xs font-bold text-white max-w-[130px] truncate">{profile.name}</p>
                  </div>
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#4F46E5] to-[#9333EA] border border-white/20 flex items-center justify-center text-white font-black text-xs shadow-xs">
                    {profile.name.charAt(0).toUpperCase()}
                  </div>
                </div>
              </div>
            ) : (
              <button
                id="nav-btn-get-started"
                onClick={onOpenUpload}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-black font-black uppercase text-xs tracking-widest rounded-full hover:scale-105 transition-transform shadow-md"
              >
                <UploadCloud className="w-4 h-4" />
                <span>Upload CV</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Navigation Row */}
        <div className="flex md:hidden items-center justify-around py-2.5 border-t border-[#2A2A2A] text-[11px] font-bold uppercase tracking-wider">
          <button
            onClick={() => setActiveTab('landing')}
            className={`py-1 px-2 rounded ${activeTab === 'landing' ? 'text-[#4F46E5] font-black' : 'text-[#888888]'}`}
          >
            Upload
          </button>
          {profile && (
            <>
              <button
                onClick={() => setActiveTab('results')}
                className={`py-1 px-2 rounded ${activeTab === 'results' ? 'text-[#4F46E5] font-black' : 'text-[#888888]'}`}
              >
                Matches ({matchCount})
              </button>
              <button
                onClick={() => setActiveTab('profile')}
                className={`py-1 px-2 rounded ${activeTab === 'profile' ? 'text-[#4F46E5] font-black' : 'text-[#888888]'}`}
              >
                Profile
              </button>
            </>
          )}
          <button
            onClick={() => setActiveTab('applications')}
            className={`py-1 px-2 rounded ${activeTab === 'applications' ? 'text-[#4F46E5] font-black' : 'text-[#888888]'}`}
          >
            Applied ({appliedCount})
          </button>
        </div>
      </div>
    </header>
  );
};
