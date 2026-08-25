import React, { useState } from 'react';
import {
  User,
  Sparkles,
  Plus,
  Trash2,
  CheckCircle2,
  GraduationCap,
  Briefcase,
  Save,
} from 'lucide-react';
import { UserProfile, WorkExperience, Education } from '../types';

interface ProfileViewProps {
  profile: UserProfile;
  onSaveProfile: (updatedProfile: UserProfile, rerunMatch?: boolean) => void;
  isLoading: boolean;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  onSaveProfile,
  isLoading,
}) => {
  const [formData, setFormData] = useState<UserProfile>({ ...profile });
  const [newSkillInput, setNewSkillInput] = useState('');
  const [newTitleInput, setNewTitleInput] = useState('');
  const [saveToast, setSaveToast] = useState(false);

  // Handle simple field update
  const handleChange = (field: keyof UserProfile, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // Add Skill Tag
  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillInput.trim()) return;
    if (!formData.skills.includes(newSkillInput.trim())) {
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, newSkillInput.trim()],
      }));
    }
    setNewSkillInput('');
  };

  // Remove Skill Tag
  const handleRemoveSkill = (skillToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove),
    }));
  };

  // Add Past Title
  const handleAddTitle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitleInput.trim()) return;
    if (!formData.pastJobTitles.includes(newTitleInput.trim())) {
      setFormData((prev) => ({
        ...prev,
        pastJobTitles: [...prev.pastJobTitles, newTitleInput.trim()],
      }));
    }
    setNewTitleInput('');
  };

  // Remove Past Title
  const handleRemoveTitle = (titleToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      pastJobTitles: prev.pastJobTitles.filter((t) => t !== titleToRemove),
    }));
  };

  // Work History item change
  const handleWorkHistoryChange = (index: number, field: keyof WorkExperience, value: string) => {
    const updated = [...formData.workHistory];
    updated[index] = { ...updated[index], [field]: value };
    setFormData((prev) => ({ ...prev, workHistory: updated }));
  };

  // Add Work History
  const handleAddWorkHistory = () => {
    setFormData((prev) => ({
      ...prev,
      workHistory: [
        ...prev.workHistory,
        {
          title: 'Software Role',
          company: 'Company Name',
          duration: '2022 - 2024',
          description: 'Key accomplishments and engineering contributions.',
        },
      ],
    }));
  };

  // Delete Work History
  const handleDeleteWorkHistory = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      workHistory: prev.workHistory.filter((_, i) => i !== index),
    }));
  };

  // Education item change
  const handleEducationChange = (index: number, field: keyof Education, value: string) => {
    const updated = [...formData.education];
    updated[index] = { ...updated[index], [field]: value };
    setFormData((prev) => ({ ...prev, education: updated }));
  };

  // Add Education
  const handleAddEducation = () => {
    setFormData((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        {
          degree: 'B.S. in Computer Science',
          institution: 'University Name',
          year: '2020',
        },
      ],
    }));
  };

  // Delete Education
  const handleDeleteEducation = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index),
    }));
  };

  const handleSaveOnly = () => {
    onSaveProfile(formData, false);
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 3000);
  };

  const handleSaveAndMatch = () => {
    onSaveProfile(formData, true);
  };

  return (
    <div id="profile-view-container" className="max-w-4xl mx-auto py-8 px-4 sm:px-6 space-y-8 text-[#F5F5F5]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2A2A2A] pb-5">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-black uppercase italic tracking-tighter text-white">
              Candidate Profile
            </h1>
            <span className="px-2.5 py-1 rounded text-[10px] font-black uppercase tracking-widest bg-[#1A1A1A] text-[#4F46E5] border border-[#4F46E5]/40">
              AI Extracted
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#888888] mt-1 font-medium">
            Review and fine-tune your structured CV details to get the most accurate AI job matches.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            id="btn-save-profile-draft"
            onClick={handleSaveOnly}
            className="px-4 py-2.5 text-xs font-black uppercase tracking-widest text-[#CCC] hover:text-white bg-[#161616] border border-[#2A2A2A] hover:border-[#444] rounded-xl transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Profile</span>
          </button>

          <button
            id="btn-save-and-rematch"
            onClick={handleSaveAndMatch}
            disabled={isLoading}
            className="px-5 py-2.5 text-xs font-black uppercase tracking-widest text-white bg-[#4F46E5] hover:bg-indigo-500 rounded-xl transition-all flex items-center gap-2 shadow-md shadow-[#4F46E5]/20"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isLoading ? 'Updating...' : 'Save & Re-Match'}</span>
          </button>
        </div>
      </div>

      {/* Save Toast Notification */}
      {saveToast && (
        <div className="p-3 bg-[#22C55E]/10 border border-[#22C55E]/40 text-[#22C55E] text-xs sm:text-sm rounded-xl flex items-center gap-2 animate-in fade-in font-bold uppercase tracking-wider">
          <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
          <span>Profile changes saved successfully!</span>
        </div>
      )}

      {/* Section 1: Basic Information */}
      <section className="bg-[#161616] rounded-2xl p-6 sm:p-7 border border-[#2A2A2A] shadow-lg space-y-5">
        <h2 className="text-sm font-black uppercase tracking-[0.15em] text-white flex items-center gap-2 border-b border-[#2A2A2A] pb-3">
          <User className="w-4 h-4 text-[#4F46E5]" />
          <span>Personal & Target Role Details</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#888888] mb-1.5">
              Full Name
            </label>
            <input
              id="profile-input-name"
              type="text"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-[#111111] border border-[#2A2A2A] rounded-xl focus:border-[#4F46E5] outline-none text-white font-bold"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#888888] mb-1.5">
              Email Address
            </label>
            <input
              id="profile-input-email"
              type="email"
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-[#111111] border border-[#2A2A2A] rounded-xl focus:border-[#4F46E5] outline-none text-white font-bold"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#888888] mb-1.5">
              Desired Job Role / Title
            </label>
            <input
              id="profile-input-desired-role"
              type="text"
              value={formData.desiredRole}
              onChange={(e) => handleChange('desiredRole', e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-[#111111] border border-[#2A2A2A] rounded-xl focus:border-[#4F46E5] outline-none text-white font-bold"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#888888] mb-1.5">
              Location / Workplace Preference
            </label>
            <input
              id="profile-input-location"
              type="text"
              value={formData.location}
              onChange={(e) => handleChange('location', e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-[#111111] border border-[#2A2A2A] rounded-xl focus:border-[#4F46E5] outline-none text-white font-bold"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#888888] mb-1.5">
              Years of Experience: <span className="text-[#4F46E5] font-black">{formData.yearsOfExperience} Years</span>
            </label>
            <input
              id="profile-slider-years"
              type="range"
              min={0}
              max={25}
              step={1}
              value={formData.yearsOfExperience}
              onChange={(e) => handleChange('yearsOfExperience', Number(e.target.value))}
              className="w-full accent-[#4F46E5] mt-2 cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#888888] mb-1.5">
              Target Salary Range
            </label>
            <input
              id="profile-input-salary"
              type="text"
              value={formData.salaryExpectation}
              onChange={(e) => handleChange('salaryExpectation', e.target.value)}
              placeholder="e.g. $140,000 - $170,000"
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-[#111111] border border-[#2A2A2A] rounded-xl focus:border-[#4F46E5] outline-none text-white font-bold"
            />
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-[#888888] mb-1.5">
            Executive Summary / Bio
          </label>
          <textarea
            id="profile-textarea-summary"
            rows={3}
            value={formData.summary}
            onChange={(e) => handleChange('summary', e.target.value)}
            className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-[#111111] border border-[#2A2A2A] rounded-xl focus:border-[#4F46E5] outline-none text-white font-medium italic"
          />
        </div>
      </section>

      {/* Section 2: Skills Management */}
      <section className="bg-[#161616] rounded-2xl p-6 sm:p-7 border border-[#2A2A2A] shadow-lg space-y-4">
        <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-3">
          <h2 className="text-sm font-black uppercase tracking-[0.15em] text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#4F46E5]" />
            <span>Extracted Skills ({formData.skills.length})</span>
          </h2>
          <span className="text-[10px] font-mono text-[#666666] uppercase">Click × to remove</span>
        </div>

        {/* Existing Skill Pills */}
        <div className="flex flex-wrap gap-2">
          {formData.skills.map((skill, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider bg-[#1A1A1A] text-[#DDD] border border-[#333]"
            >
              <span>{skill}</span>
              <button
                type="button"
                onClick={() => handleRemoveSkill(skill)}
                className="text-[#888] hover:text-red-400 focus:outline-none"
              >
                ×
              </button>
            </span>
          ))}
        </div>

        {/* Add Skill Form */}
        <form onSubmit={handleAddSkill} className="flex gap-2 pt-2">
          <input
            id="input-add-new-skill"
            type="text"
            value={newSkillInput}
            onChange={(e) => setNewSkillInput(e.target.value)}
            placeholder="Add new skill (e.g. Docker, GraphQL, Kubernetes, Figma)..."
            className="flex-1 px-3.5 py-2.5 text-xs sm:text-sm bg-[#111111] border border-[#2A2A2A] rounded-xl focus:border-[#4F46E5] outline-none text-white"
          />
          <button
            type="submit"
            className="px-4 py-2.5 text-xs font-black uppercase tracking-widest text-[#4F46E5] bg-[#4F46E5]/10 hover:bg-[#4F46E5]/20 border border-[#4F46E5]/40 rounded-xl flex items-center gap-1 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </form>
      </section>

      {/* Section 3: Past Job Titles */}
      <section className="bg-[#161616] rounded-2xl p-6 sm:p-7 border border-[#2A2A2A] shadow-lg space-y-4">
        <h2 className="text-sm font-black uppercase tracking-[0.15em] text-white flex items-center gap-2 border-b border-[#2A2A2A] pb-3">
          <Briefcase className="w-4 h-4 text-[#4F46E5]" />
          <span>Past Job Titles</span>
        </h2>

        <div className="flex flex-wrap gap-2">
          {formData.pastJobTitles.map((title, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider bg-[#1A1A1A] text-[#CCC] border border-[#333]"
            >
              <span>{title}</span>
              <button
                type="button"
                onClick={() => handleRemoveTitle(title)}
                className="text-[#888] hover:text-red-400 focus:outline-none"
              >
                ×
              </button>
            </span>
          ))}
        </div>

        <form onSubmit={handleAddTitle} className="flex gap-2 pt-2">
          <input
            id="input-add-new-title"
            type="text"
            value={newTitleInput}
            onChange={(e) => setNewTitleInput(e.target.value)}
            placeholder="Add past role title (e.g. Lead Frontend Architect)..."
            className="flex-1 px-3.5 py-2.5 text-xs sm:text-sm bg-[#111111] border border-[#2A2A2A] rounded-xl focus:border-[#4F46E5] outline-none text-white"
          />
          <button
            type="submit"
            className="px-4 py-2.5 text-xs font-black uppercase tracking-widest text-[#CCC] bg-[#1A1A1A] hover:bg-[#222] border border-[#333] rounded-xl flex items-center gap-1 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </form>
      </section>

      {/* Section 4: Work History */}
      <section className="bg-[#161616] rounded-2xl p-6 sm:p-7 border border-[#2A2A2A] shadow-lg space-y-5">
        <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-3">
          <h2 className="text-sm font-black uppercase tracking-[0.15em] text-white flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-[#4F46E5]" />
            <span>Work Experience ({formData.workHistory.length})</span>
          </h2>

          <button
            type="button"
            onClick={handleAddWorkHistory}
            className="px-3 py-1.5 text-xs font-black uppercase tracking-widest text-[#4F46E5] bg-[#4F46E5]/10 hover:bg-[#4F46E5]/20 border border-[#4F46E5]/30 rounded-lg flex items-center gap-1 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Position</span>
          </button>
        </div>

        <div className="space-y-4">
          {formData.workHistory.map((work, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl border border-[#2A2A2A] bg-[#111111] space-y-3 relative group"
            >
              <button
                type="button"
                onClick={() => handleDeleteWorkHistory(idx)}
                className="absolute top-3 right-3 p-1.5 text-[#666] hover:text-red-400 hover:bg-red-950/30 rounded-lg transition-colors"
                title="Delete experience"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pr-8">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-[#888888] mb-1">
                    Job Title
                  </label>
                  <input
                    type="text"
                    value={work.title}
                    onChange={(e) => handleWorkHistoryChange(idx, 'title', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#161616] border border-[#2A2A2A] rounded-lg focus:border-[#4F46E5] outline-none text-white font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-[#888888] mb-1">
                    Company
                  </label>
                  <input
                    type="text"
                    value={work.company}
                    onChange={(e) => handleWorkHistoryChange(idx, 'company', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#161616] border border-[#2A2A2A] rounded-lg focus:border-[#4F46E5] outline-none text-white font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-[#888888] mb-1">
                    Duration
                  </label>
                  <input
                    type="text"
                    value={work.duration}
                    onChange={(e) => handleWorkHistoryChange(idx, 'duration', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#161616] border border-[#2A2A2A] rounded-lg focus:border-[#4F46E5] outline-none text-white font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-[#888888] mb-1">
                  Description & Impact
                </label>
                <textarea
                  rows={2}
                  value={work.description}
                  onChange={(e) => handleWorkHistoryChange(idx, 'description', e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#161616] border border-[#2A2A2A] rounded-lg focus:border-[#4F46E5] outline-none text-white font-medium"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 5: Education */}
      <section className="bg-[#161616] rounded-2xl p-6 sm:p-7 border border-[#2A2A2A] shadow-lg space-y-5">
        <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-3">
          <h2 className="text-sm font-black uppercase tracking-[0.15em] text-white flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-[#4F46E5]" />
            <span>Education ({formData.education.length})</span>
          </h2>

          <button
            type="button"
            onClick={handleAddEducation}
            className="px-3 py-1.5 text-xs font-black uppercase tracking-widest text-[#4F46E5] bg-[#4F46E5]/10 hover:bg-[#4F46E5]/20 border border-[#4F46E5]/30 rounded-lg flex items-center gap-1 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Degree</span>
          </button>
        </div>

        <div className="space-y-3">
          {formData.education.map((edu, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl border border-[#2A2A2A] bg-[#111111] flex flex-col sm:flex-row items-stretch sm:items-center gap-3 relative"
            >
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Degree (e.g. B.S. in CS)"
                  value={edu.degree}
                  onChange={(e) => handleEducationChange(idx, 'degree', e.target.value)}
                  className="px-3 py-2 text-xs bg-[#161616] border border-[#2A2A2A] rounded-lg focus:border-[#4F46E5] outline-none text-white font-bold"
                />
                <input
                  type="text"
                  placeholder="Institution (e.g. Stanford University)"
                  value={edu.institution}
                  onChange={(e) => handleEducationChange(idx, 'institution', e.target.value)}
                  className="px-3 py-2 text-xs bg-[#161616] border border-[#2A2A2A] rounded-lg focus:border-[#4F46E5] outline-none text-white font-bold"
                />
                <input
                  type="text"
                  placeholder="Year (e.g. 2019)"
                  value={edu.year}
                  onChange={(e) => handleEducationChange(idx, 'year', e.target.value)}
                  className="px-3 py-2 text-xs bg-[#161616] border border-[#2A2A2A] rounded-lg focus:border-[#4F46E5] outline-none text-white font-bold"
                />
              </div>

              <button
                type="button"
                onClick={() => handleDeleteEducation(idx)}
                className="p-2 text-[#666] hover:text-red-400 self-end sm:self-center transition-colors"
                title="Delete education"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom Sticky Action Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-4 border-t border-[#2A2A2A]">
        <button
          onClick={handleSaveOnly}
          className="w-full sm:w-auto px-5 py-2.5 text-xs font-black uppercase tracking-widest text-[#CCC] bg-[#161616] border border-[#2A2A2A] hover:border-[#444] rounded-xl transition-colors"
        >
          Save Changes Only
        </button>

        <button
          id="btn-bottom-save-rematch"
          onClick={handleSaveAndMatch}
          disabled={isLoading}
          className="w-full sm:w-auto px-6 py-2.5 text-xs font-black uppercase tracking-widest text-black bg-white hover:scale-105 rounded-full transition-all shadow-md flex items-center justify-center gap-2"
        >
          <Sparkles className="w-4 h-4" />
          <span>{isLoading ? 'Running AI Matching...' : 'Save & Re-Run AI Matching'}</span>
        </button>
      </div>
    </div>
  );
};

