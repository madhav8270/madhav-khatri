import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  Search,
  MapPin,
  DollarSign,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Bookmark,
  BookmarkCheck,
  Send,
  User,
  ExternalLink,
  Info
} from 'lucide-react';
import { JobPosting, JobMatchResult, UserProfile, ApplicationRecord } from '../types';
import { getScoreColor } from '../utils/helpers';

interface ResultsViewProps {
  profile: UserProfile | null;
  jobs: JobPosting[];
  matchResults: Record<string, JobMatchResult>;
  applications: Record<string, ApplicationRecord>;
  savedJobIds: Set<string>;
  onApplyJob: (job: JobPosting) => void;
  onToggleSaveJob: (jobId: string) => void;
  onOpenProfile: () => void;
  onOpenJobDetail: (job: JobPosting) => void;
  onReMatch: () => void;
  isLoading: boolean;
}

export const ResultsView: React.FC<ResultsViewProps> = ({
  profile,
  jobs,
  matchResults,
  applications,
  savedJobIds,
  onApplyJob,
  onToggleSaveJob,
  onOpenProfile,
  onOpenJobDetail,
  onReMatch,
  isLoading,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [matchFilter, setMatchFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [workplaceFilter, setWorkplaceFilter] = useState<string>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'match' | 'salary' | 'title'>('match');
  const [expandedJobId, setExpandedJobId] = useState<string | null>(null);

  // Departments list
  const departments = useMemo(() => {
    const set = new Set<string>();
    jobs.forEach((j) => set.add(j.department));
    return Array.from(set);
  }, [jobs]);

  // Combined jobs with match scores
  const processedJobs = useMemo(() => {
    return jobs.map((job) => {
      const match = matchResults[job.id] || {
        jobId: job.id,
        matchScore: 50,
        explanation: 'Profile reviewed. Compatibility is estimated.',
        matchedSkills: [],
        missingSkills: [],
      };
      return {
        ...job,
        match,
      };
    });
  }, [jobs, matchResults]);

  // Filtered & Sorted jobs
  const filteredJobs = useMemo(() => {
    let list = processedJobs.filter((item) => {
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesQuery =
          item.title.toLowerCase().includes(q) ||
          item.company.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          (item.requirements || []).some((r) => r.toLowerCase().includes(q)) ||
          (item.match.matchedSkills || []).some((s) => s.toLowerCase().includes(q));
        if (!matchesQuery) return false;
      }

      // Match Score Filter
      if (matchFilter === 'high' && item.match.matchScore < 80) return false;
      if (matchFilter === 'medium' && (item.match.matchScore < 50 || item.match.matchScore >= 80)) return false;
      if (matchFilter === 'low' && item.match.matchScore >= 50) return false;

      // Workplace
      if (workplaceFilter !== 'all' && item.workplaceType.toLowerCase() !== workplaceFilter.toLowerCase()) {
        return false;
      }

      // Department
      if (departmentFilter !== 'all' && item.department !== departmentFilter) {
        return false;
      }

      return true;
    });

    // Sorting
    list.sort((a, b) => {
      if (sortBy === 'match') {
        return b.match.matchScore - a.match.matchScore;
      }
      if (sortBy === 'salary') {
        return (b.maxSalary || 0) - (a.maxSalary || 0);
      }
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }
      return 0;
    });

    return list;
  }, [processedJobs, searchQuery, matchFilter, workplaceFilter, departmentFilter, sortBy]);

  // Match statistics
  const stats = useMemo(() => {
    let high = 0;
    let medium = 0;
    let low = 0;
    let totalScore = 0;

    processedJobs.forEach((j) => {
      totalScore += j.match.matchScore;
      if (j.match.matchScore >= 80) high++;
      else if (j.match.matchScore >= 50) medium++;
      else low++;
    });

    const avg = processedJobs.length ? Math.round(totalScore / processedJobs.length) : 0;
    return { high, medium, low, avg, total: processedJobs.length };
  }, [processedJobs]);

  return (
    <div id="results-view-container" className="space-y-10 py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-[#F5F5F5]">
      {/* Candidate Profile Summary Header Banner */}
      {profile && (
        <div className="bg-[#161616] border border-[#2A2A2A] rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#9333EA] text-white flex items-center justify-center font-black text-base shadow-xs">
                  {profile.name.charAt(0)}
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-black uppercase italic tracking-tighter text-white">
                    {profile.name}
                  </h1>
                </div>
                <span className="px-3 py-1 rounded-md text-[10px] font-black uppercase tracking-widest bg-[#1A1A1A] text-[#4F46E5] border border-[#4F46E5]/40">
                  {profile.desiredRole}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#888888]">
                  • {profile.yearsOfExperience}Y EXP
                </span>
              </div>

              <p className="text-xs sm:text-sm text-[#AAAAAA] max-w-2xl leading-relaxed italic">
                "{profile.summary}"
              </p>

              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[10px] font-black uppercase tracking-[0.15em] text-[#666666] mr-1">Skills:</span>
                {profile.skills.slice(0, 8).map((sk, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 bg-[#1A1A1A] border border-[#333] text-[10px] font-bold rounded-sm uppercase text-[#CCC]"
                  >
                    {sk}
                  </span>
                ))}
                {profile.skills.length > 8 && (
                  <span className="px-2 py-0.5 text-[10px] font-bold text-[#666] uppercase">
                    +{profile.skills.length - 8} more
                  </span>
                )}
              </div>
            </div>

            {/* Quick Metrics & Actions */}
            <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center gap-4">
              <div className="grid grid-cols-3 gap-2 text-center bg-[#111111] border border-[#2A2A2A] rounded-xl p-3">
                <div className="px-3">
                  <div className="text-xl font-black italic text-[#22C55E]">{stats.high}</div>
                  <div className="text-[9px] text-[#888888] uppercase font-black tracking-widest">High Match</div>
                </div>
                <div className="px-3 border-x border-[#2A2A2A]">
                  <div className="text-xl font-black italic text-[#EAB308]">{stats.medium}</div>
                  <div className="text-[9px] text-[#888888] uppercase font-black tracking-widest">Medium</div>
                </div>
                <div className="px-3">
                  <div className="text-xl font-black italic text-[#4F46E5]">{stats.avg}%</div>
                  <div className="text-[9px] text-[#888888] uppercase font-black tracking-widest">Avg Fit</div>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  id="btn-edit-profile-from-results"
                  onClick={onOpenProfile}
                  className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest bg-[#1A1A1A] hover:bg-[#222222] text-[#CCC] hover:text-white border border-[#333] transition-colors flex items-center justify-center gap-2"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Edit Profile</span>
                </button>

                <button
                  id="btn-re-run-match"
                  onClick={onReMatch}
                  disabled={isLoading}
                  className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest bg-[#4F46E5] hover:bg-indigo-500 text-white transition-colors flex items-center justify-center gap-2 shadow-md shadow-[#4F46E5]/20"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isLoading ? 'Matching...' : 'Re-Match AI'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filter and Search Toolbar */}
      <div className="bg-[#161616] rounded-2xl p-5 border border-[#2A2A2A] shadow-lg space-y-4">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#666666] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              id="input-search-jobs"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by job title, company, technology (e.g. React, Python, Remote)..."
              className="w-full pl-11 pr-4 py-3 text-xs sm:text-sm bg-[#111111] border border-[#2A2A2A] rounded-xl focus:border-[#4F46E5] outline-none text-white transition-all font-medium"
            />
          </div>

          {/* Match Score Quick Badges Filter */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
            <button
              id="filter-match-all"
              onClick={() => setMatchFilter('all')}
              className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest whitespace-nowrap transition-colors ${
                matchFilter === 'all'
                  ? 'bg-white text-black'
                  : 'bg-[#111111] text-[#888888] hover:text-white border border-[#2A2A2A]'
              }`}
            >
              All Roles ({stats.total})
            </button>

            <button
              id="filter-match-high"
              onClick={() => setMatchFilter('high')}
              className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest whitespace-nowrap transition-colors flex items-center gap-2 ${
                matchFilter === 'high'
                  ? 'bg-[#22C55E] text-black'
                  : 'bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/30 hover:bg-[#22C55E]/20'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
              <span>High Fit 80%+ ({stats.high})</span>
            </button>

            <button
              id="filter-match-medium"
              onClick={() => setMatchFilter('medium')}
              className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest whitespace-nowrap transition-colors flex items-center gap-2 ${
                matchFilter === 'medium'
                  ? 'bg-[#EAB308] text-black'
                  : 'bg-[#EAB308]/10 text-[#EAB308] border border-[#EAB308]/30 hover:bg-[#EAB308]/20'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#EAB308]" />
              <span>Medium Fit ({stats.medium})</span>
            </button>
          </div>
        </div>

        {/* Secondary Select Dropdowns */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#2A2A2A] text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-[0.15em] text-[#666666]">Workplace:</span>
              <select
                id="select-workplace-filter"
                value={workplaceFilter}
                onChange={(e) => setWorkplaceFilter(e.target.value)}
                className="bg-[#111111] border border-[#2A2A2A] rounded-lg px-3 py-1.5 text-xs text-white font-bold uppercase tracking-wider focus:border-[#4F46E5] outline-none"
              >
                <option value="all">All Types</option>
                <option value="remote">Remote Only</option>
                <option value="hybrid">Hybrid</option>
                <option value="on-site">On-site</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-[0.15em] text-[#666666]">Department:</span>
              <select
                id="select-department-filter"
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="bg-[#111111] border border-[#2A2A2A] rounded-lg px-3 py-1.5 text-xs text-white font-bold uppercase tracking-wider focus:border-[#4F46E5] outline-none"
              >
                <option value="all">All Departments</option>
                {departments.map((dep) => (
                  <option key={dep} value={dep}>
                    {dep}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-[0.15em] text-[#666666]">Sort by:</span>
            <select
              id="select-sort-by"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-[#111111] border border-[#2A2A2A] rounded-lg px-3 py-1.5 text-xs text-white font-bold uppercase tracking-wider focus:border-[#4F46E5] outline-none"
            >
              <option value="match">AI Match Score (Highest First)</option>
              <option value="salary">Salary (Highest First)</option>
              <option value="title">Job Title (A-Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Header Count */}
      <div className="flex items-center justify-between px-1">
        <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#888888]">
          Showing <span className="text-white font-black">{filteredJobs.length}</span> Positions
          {searchQuery && <span className="text-[#4F46E5]"> matching "{searchQuery}"</span>}
        </p>

        {filteredJobs.length > 0 && (
          <span className="text-[10px] font-mono uppercase text-[#666666]">
            Sorted by {sortBy === 'match' ? 'AI Match Score' : sortBy}
          </span>
        )}
      </div>

      {/* Job Cards Grid */}
      {filteredJobs.length === 0 ? (
        <div className="text-center py-16 bg-[#161616] rounded-2xl border border-[#2A2A2A] p-8 space-y-4">
          <div className="w-14 h-14 rounded-full bg-[#1A1A1A] text-[#666666] flex items-center justify-center mx-auto border border-[#333]">
            <Info className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-black uppercase italic tracking-tight text-white">No matching jobs found</h3>
          <p className="text-xs text-[#888888] max-w-md mx-auto">
            Try adjusting your search criteria, clearing the match score filters, or resetting the department selectors.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setMatchFilter('all');
              setWorkplaceFilter('all');
              setDepartmentFilter('all');
            }}
            className="px-6 py-2.5 text-xs font-black uppercase tracking-widest text-black bg-white rounded-full hover:scale-105 transition-transform"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredJobs.map((job) => {
            const scoreStyle = getScoreColor(job.match.matchScore);
            const isExpanded = expandedJobId === job.id;
            const isApplied = !!applications[job.id];
            const isSaved = savedJobIds.has(job.id);

            return (
              <div
                key={job.id}
                id={`job-card-${job.id}`}
                className="bg-[#161616] rounded-2xl border border-[#2A2A2A] hover:border-[#4F46E5] transition-all overflow-hidden group"
              >
                {/* Main Card Content */}
                <div className="p-6 sm:p-7 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    {/* Left: Company Logo & Job Title */}
                    <div className="flex items-start gap-4">
                      <div
                        className="w-12 h-12 rounded-xl bg-[#1A1A1A] border border-[#333] text-white flex items-center justify-center font-black text-base shadow-xs shrink-0"
                      >
                        {job.companyInitial}
                      </div>

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h2
                            onClick={() => onOpenJobDetail(job)}
                            className="text-lg sm:text-xl font-bold uppercase tracking-tight text-white hover:text-[#4F46E5] cursor-pointer transition-colors"
                          >
                            {job.title}
                          </h2>
                          <span className="text-[10px] px-2.5 py-0.5 rounded bg-[#1A1A1A] text-[#888888] font-bold uppercase tracking-wider border border-[#2A2A2A]">
                            {job.experienceLevel}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#888888] font-medium">
                          <span className="font-bold text-white uppercase tracking-wider">{job.company}</span>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-[#666]" />
                            <span>{job.location}</span>
                          </span>
                          <span className="flex items-center gap-1">
                            <Briefcase className="w-3.5 h-3.5 text-[#666]" />
                            <span>{job.workplaceType}</span>
                          </span>
                          <span className="flex items-center gap-1 font-mono font-bold text-white">
                            <DollarSign className="w-3.5 h-3.5 text-[#22C55E]" />
                            <span>{job.salaryRange}</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Color-Coded Match Score Badge */}
                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0 bg-[#111111] p-3 rounded-xl border border-[#2A2A2A]">
                      <div className="flex items-baseline gap-1">
                        <span className={`text-2xl sm:text-3xl font-black italic tracking-tighter ${scoreStyle.textColor}`}>
                          {job.match.matchScore}%
                        </span>
                      </div>
                      <span className="text-[9px] font-black uppercase tracking-widest text-[#888888]">
                        {scoreStyle.label}
                      </span>
                    </div>
                  </div>

                  {/* AI Explanation Box */}
                  <div className="p-4 rounded-xl bg-[#111111] border border-[#2A2A2A] space-y-2.5">
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-[#4F46E5]">
                      <Sparkles className="w-3.5 h-3.5 text-[#4F46E5]" />
                      <span>Gemini Match Assessment</span>
                    </div>

                    <p className="text-xs sm:text-sm text-[#CCCCCC] leading-relaxed italic">
                      "{job.match.explanation}"
                    </p>

                    {/* Matched vs Missing Skills Badges */}
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      {job.match.matchedSkills && job.match.matchedSkills.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-black uppercase tracking-wider text-[#22C55E]">
                            Matched:
                          </span>
                          {job.match.matchedSkills.map((sk, idx) => (
                            <span
                              key={idx}
                              className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/30"
                            >
                              ✓ {sk}
                            </span>
                          ))}
                        </div>
                      )}

                      {job.match.missingSkills && job.match.missingSkills.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-black uppercase tracking-wider text-[#666666]">
                            Gaps:
                          </span>
                          {job.match.missingSkills.map((sk, idx) => (
                            <span
                              key={idx}
                              className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#1A1A1A] text-[#888888] border border-[#333]"
                            >
                              • {sk}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Expandable Details Section */}
                  {isExpanded && (
                    <div className="pt-4 border-t border-[#2A2A2A] space-y-4 animate-in fade-in duration-200">
                      <div>
                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#4F46E5] mb-2">
                          About the Role
                        </h4>
                        <p className="text-xs sm:text-sm text-[#AAA] leading-relaxed">
                          {job.description}
                        </p>
                      </div>

                      <div>
                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#4F46E5] mb-2">
                          Key Requirements
                        </h4>
                        <ul className="space-y-1.5 text-xs sm:text-sm text-[#CCC]">
                          {job.requirements.map((req, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="text-[#4F46E5] font-black">•</span>
                              <span>{req}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {job.benefits && job.benefits.length > 0 && (
                        <div>
                          <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#4F46E5] mb-2">
                            Perks & Benefits
                          </h4>
                          <div className="flex flex-wrap gap-1.5">
                            {job.benefits.map((b, idx) => (
                              <span
                                key={idx}
                                className="text-[10px] px-2.5 py-1 rounded bg-[#1A1A1A] text-[#BBB] font-bold uppercase tracking-wider border border-[#333]"
                              >
                                {b}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Actions Row */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <div className="flex items-center gap-2">
                      <button
                        id={`btn-expand-job-${job.id}`}
                        onClick={() => setExpandedJobId(isExpanded ? null : job.id)}
                        className="text-[10px] font-bold uppercase tracking-widest text-[#888888] hover:text-white flex items-center gap-1.5 py-2 px-3 rounded-lg hover:bg-[#1A1A1A] transition-colors border border-transparent hover:border-[#333]"
                      >
                        <span>{isExpanded ? 'Less Info' : 'Requirements'}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button
                        id={`btn-view-details-${job.id}`}
                        onClick={() => onOpenJobDetail(job)}
                        className="text-[10px] font-bold uppercase tracking-widest text-[#4F46E5] hover:text-indigo-400 flex items-center gap-1.5 py-2 px-3 rounded-lg hover:bg-[#4F46E5]/10 transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Full Assessment</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        id={`btn-save-job-${job.id}`}
                        onClick={() => onToggleSaveJob(job.id)}
                        className={`p-2.5 rounded-xl border transition-colors ${
                          isSaved
                            ? 'bg-[#EAB308]/10 text-[#EAB308] border-[#EAB308]/40'
                            : 'bg-[#111111] text-[#888888] border-[#2A2A2A] hover:text-white hover:border-[#4F46E5]'
                        }`}
                        title={isSaved ? 'Remove Bookmark' : 'Save Job'}
                      >
                        {isSaved ? (
                          <BookmarkCheck className="w-4 h-4 fill-[#EAB308]" />
                        ) : (
                          <Bookmark className="w-4 h-4" />
                        )}
                      </button>

                      <button
                        id={`btn-apply-job-${job.id}`}
                        onClick={() => onApplyJob(job)}
                        disabled={isApplied}
                        className={`px-6 py-2.5 rounded-full text-xs font-black uppercase tracking-widest flex items-center gap-2 transition-all shadow-md ${
                          isApplied
                            ? 'bg-[#22C55E]/20 text-[#22C55E] border border-[#22C55E]/40 cursor-default'
                            : 'bg-white text-black hover:scale-105 shadow-white/10'
                        }`}
                      >
                        {isApplied ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />
                            <span>Applied</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-3.5 h-3.5" />
                            <span>Apply Now</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
