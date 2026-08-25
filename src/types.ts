export interface WorkExperience {
  title: string;
  company: string;
  duration: string;
  description: string;
}

export interface Education {
  degree: string;
  institution: string;
  year: string;
}

export interface UserProfile {
  name: string;
  email: string;
  phone?: string;
  location: string;
  desiredRole: string;
  yearsOfExperience: number;
  salaryExpectation: string;
  summary: string;
  skills: string[];
  pastJobTitles: string[];
  workHistory: WorkExperience[];
  education: Education[];
  rawCVText?: string;
}

export interface JobPosting {
  id: string;
  title: string;
  company: string;
  logoUrl?: string;
  companyInitial: string;
  companyColor: string;
  location: string;
  workplaceType: 'Remote' | 'Hybrid' | 'On-site';
  employmentType: 'Full-time' | 'Part-time' | 'Contract';
  salaryRange: string;
  minSalary?: number;
  maxSalary?: number;
  department: string;
  experienceLevel: 'Entry-level' | 'Mid-level' | 'Senior' | 'Lead' | 'Executive';
  description: string;
  requirements: string[];
  niceToHave?: string[];
  benefits: string[];
  postedDate: string;
}

export interface JobMatchResult {
  jobId: string;
  matchScore: number; // 0 - 100
  explanation: string; // 1-2 sentences explaining match
  matchedSkills: string[];
  missingSkills: string[];
  keyStrengths?: string[];
}

export interface ApplicationRecord {
  jobId: string;
  appliedAt: string;
  status: 'Applied' | 'Under Review' | 'Interview Scheduled' | 'Offer';
  note?: string;
}
