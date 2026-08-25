import React from 'react';
import {
  BookmarkCheck,
  Send,
  ExternalLink,
  Trash2,
  Briefcase,
  CheckCircle2
} from 'lucide-react';
import { JobPosting, ApplicationRecord } from '../types';

interface ApplicationsViewProps {
  applications: Record<string, ApplicationRecord>;
  jobs: JobPosting[];
  savedJobIds: Set<string>;
  onOpenJobDetail: (job: JobPosting) => void;
  onRemoveSavedJob: (jobId: string) => void;
  onBrowseMoreJobs: () => void;
}

export const ApplicationsView: React.FC<ApplicationsViewProps> = ({
  applications,
  jobs,
  savedJobIds,
  onOpenJobDetail,
  onRemoveSavedJob,
  onBrowseMoreJobs,
}) => {
  const appliedJobsList = Object.keys(applications)
    .map((id) => {
      const job = jobs.find((j) => j.id === id);
      return {
        record: applications[id],
        job,
      };
    })
    .filter((item): item is { record: ApplicationRecord; job: JobPosting } => !!item.job);

  const savedJobsList = Array.from(savedJobIds)
    .map((id) => jobs.find((j) => j.id === id))
    .filter((j): j is JobPosting => !!j);

  return (
    <div id="applications-view-container" className="max-w-5xl mx-auto py-8 px-4 sm:px-6 space-y-10 text-[#F5F5F5]">
      {/* Header */}
      <div className="border-b border-[#2A2A2A] pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black uppercase italic tracking-tighter text-white">
            Applications & Saved Roles
          </h1>
          <p className="text-xs sm:text-sm text-[#888888] mt-1 font-medium">
            Track your submitted job applications and review bookmarked opportunities.
          </p>
        </div>

        <button
          onClick={onBrowseMoreJobs}
          className="px-5 py-2.5 text-xs font-black uppercase tracking-widest text-white bg-[#4F46E5] hover:bg-indigo-500 rounded-full transition-all self-start sm:self-auto shadow-md shadow-[#4F46E5]/20"
        >
          Explore All Matches &rarr;
        </button>
      </div>

      {/* Applied Jobs Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-black uppercase tracking-[0.15em] text-white flex items-center gap-2">
            <Send className="w-4 h-4 text-[#4F46E5]" />
            <span>Submitted Applications ({appliedJobsList.length})</span>
          </h2>
        </div>

        {appliedJobsList.length === 0 ? (
          <div className="p-10 text-center bg-[#161616] rounded-2xl border border-[#2A2A2A] space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#111111] text-[#666] flex items-center justify-center mx-auto border border-[#2A2A2A]">
              <Briefcase className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-black uppercase italic tracking-tight text-white">No applications submitted yet</h3>
            <p className="text-xs text-[#888888] max-w-sm mx-auto">
              When you click "Apply" on any job match card, your application confirmation and timeline will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3.5">
            {appliedJobsList.map(({ record, job }) => (
              <div
                key={job.id}
                className="p-5 sm:p-6 rounded-2xl bg-[#161616] border border-[#2A2A2A] hover:border-[#4F46E5] transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg"
              >
                <div className="flex items-start gap-4">
                  <div
                    className="w-11 h-11 rounded-xl bg-[#1A1A1A] border border-[#333] text-white flex items-center justify-center font-black text-sm shrink-0"
                  >
                    {job.companyInitial}
                  </div>

                  <div className="space-y-1">
                    <h3
                      onClick={() => onOpenJobDetail(job)}
                      className="font-bold text-base uppercase tracking-tight text-white hover:text-[#4F46E5] cursor-pointer transition-colors"
                    >
                      {job.title}
                    </h3>
                    <p className="text-xs text-[#888888] font-medium uppercase tracking-wider">
                      <span className="text-white font-bold">{job.company}</span> • <span>{job.location}</span>
                    </p>

                    <div className="flex items-center gap-3 text-[10px] font-mono text-[#666] pt-0.5 uppercase">
                      <span>Applied: {record.appliedAt}</span>
                      {record.note && (
                        <span className="italic text-[#AAA] max-w-xs truncate">
                          "{record.note}"
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/40 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E]" />
                    <span>{record.status}</span>
                  </span>

                  <button
                    onClick={() => onOpenJobDetail(job)}
                    className="p-2 text-[#888] hover:text-[#4F46E5] rounded-lg hover:bg-[#1A1A1A] transition-colors"
                    title="View Job Details"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Saved Jobs Section */}
      <section className="space-y-4 pt-4 border-t border-[#2A2A2A]">
        <h2 className="text-sm font-black uppercase tracking-[0.15em] text-white flex items-center gap-2">
          <BookmarkCheck className="w-4 h-4 text-[#EAB308]" />
          <span>Saved / Bookmarked Jobs ({savedJobsList.length})</span>
        </h2>

        {savedJobsList.length === 0 ? (
          <div className="p-8 text-center bg-[#161616] rounded-2xl border border-[#2A2A2A] text-xs text-[#888888] font-medium">
            No saved jobs yet. Click the bookmark icon on any job card to save it for later review.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {savedJobsList.map((job) => (
              <div
                key={job.id}
                className="p-5 rounded-2xl bg-[#161616] border border-[#2A2A2A] hover:border-[#4F46E5] transition-all flex flex-col justify-between space-y-4 shadow-lg"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className="w-10 h-10 rounded-xl bg-[#1A1A1A] border border-[#333] text-white flex items-center justify-center font-black text-sm"
                    >
                      {job.companyInitial}
                    </div>
                    <button
                      onClick={() => onRemoveSavedJob(job.id)}
                      className="p-1.5 text-[#666] hover:text-red-400 rounded-lg transition-colors"
                      title="Remove from saved"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <h3
                    onClick={() => onOpenJobDetail(job)}
                    className="font-bold text-sm uppercase tracking-tight text-white hover:text-[#4F46E5] cursor-pointer mt-2 line-clamp-1"
                  >
                    {job.title}
                  </h3>
                  <p className="text-xs text-[#888888] font-bold uppercase tracking-wider">{job.company}</p>

                  <div className="flex items-center justify-between text-xs text-[#888888] mt-3 pt-2 border-t border-[#2A2A2A]">
                    <span className="font-mono font-bold text-white">{job.salaryRange}</span>
                    <span className="uppercase text-[10px] font-bold">{job.workplaceType}</span>
                  </div>
                </div>

                <button
                  onClick={() => onOpenJobDetail(job)}
                  className="w-full py-2.5 text-xs font-black uppercase tracking-widest text-[#4F46E5] bg-[#4F46E5]/10 hover:bg-[#4F46E5]/20 border border-[#4F46E5]/30 rounded-xl transition-colors"
                >
                  View Details & Apply
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

