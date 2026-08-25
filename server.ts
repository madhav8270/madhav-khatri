import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Support larger payloads for PDF base64 uploads
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

// Lazy get Google GenAI client
let genAIClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('GEMINI_API_KEY is not set. Fallback matching and heuristics will be used if needed.');
    return null;
  }
  if (!genAIClient) {
    genAIClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return genAIClient;
}

// Health check endpoint
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', hasGeminiKey: !!process.env.GEMINI_API_KEY });
});

// CV Parsing Endpoint
app.post('/api/parse-cv', async (req: Request, res: Response) => {
  try {
    const { text, fileBase64, mimeType, fileName } = req.body;

    if (!text && !fileBase64) {
      return res.status(400).json({ error: 'Please provide either resume text or an uploaded file.' });
    }

    const ai = getGenAI();
    if (!ai) {
      // Mock / fallback parser if no API key is provided
      const fallbackProfile = {
        name: 'Jane Doe',
        email: 'jane.doe@example.com',
        phone: '+1 (555) 019-2831',
        location: 'San Francisco, CA',
        desiredRole: 'Senior Software Engineer',
        yearsOfExperience: 5,
        salaryExpectation: '$140,000 - $170,000',
        summary: text ? text.slice(0, 300) : 'Experienced technology professional with background in software development and product delivery.',
        skills: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'AWS', 'Git', 'REST APIs', 'Agile'],
        pastJobTitles: ['Senior Software Engineer', 'Full Stack Developer', 'Software Engineer'],
        workHistory: [
          {
            title: 'Senior Software Engineer',
            company: 'Tech Solutions Inc.',
            duration: '2021 - Present',
            description: 'Developed and scaled cloud web applications using modern full-stack technologies.',
          },
          {
            title: 'Full Stack Developer',
            company: 'Innovate Labs',
            duration: '2019 - 2021',
            description: 'Built customer-facing features and API services.',
          }
        ],
        education: [
          {
            degree: 'B.S. in Computer Science',
            institution: 'State University',
            year: '2019',
          },
        ],
      };
      return res.json({ profile: fallbackProfile, source: 'fallback' });
    }

    const promptText = `
You are an expert HR recruiter and CV parser. Analyze the provided resume / curriculum vitae document or text carefully.
Extract all key candidate information into the requested JSON schema.
- Infer yearsOfExperience from the employment history dates (total accumulated professional experience in years, default to 3 if unclear).
- Extract all technical, domain, and soft skills into an array of clean string tags.
- Extract distinct past job titles and complete work history entries.
- Extract education degrees, institutions, and graduation years.
- Summarize the candidate's core strengths into a professional summary (2-3 sentences).
- If desiredRole or salaryExpectation is not explicitly stated in the CV, infer a logical desiredRole and realistic standard salaryExpectation range based on their experience and seniority.
`;

    let contents: any;
    if (fileBase64 && mimeType) {
      contents = {
        parts: [
          {
            inlineData: {
              data: fileBase64,
              mimeType: mimeType === 'application/pdf' ? 'application/pdf' : mimeType,
            },
          },
          {
            text: promptText,
          },
        ],
      };
    } else {
      contents = `${promptText}\n\n--- CANDIDATE RESUME TEXT ---\n${text}`;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: 'Candidate full name' },
            email: { type: Type.STRING, description: 'Candidate email address' },
            phone: { type: Type.STRING, description: 'Candidate phone number if available' },
            location: { type: Type.STRING, description: 'Candidate city, state/country or preferred location' },
            desiredRole: { type: Type.STRING, description: 'Target or current primary job title' },
            yearsOfExperience: { type: Type.INTEGER, description: 'Total professional experience in years' },
            salaryExpectation: { type: Type.STRING, description: 'Target salary range e.g. $140,000 - $170,000' },
            summary: { type: Type.STRING, description: '2-3 sentence executive professional summary' },
            skills: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'List of extracted skills, technologies, tools, and proficiencies'
            },
            pastJobTitles: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'List of previous job titles held'
            },
            workHistory: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  company: { type: Type.STRING },
                  duration: { type: Type.STRING },
                  description: { type: Type.STRING },
                },
                required: ['title', 'company', 'duration', 'description'],
              },
              description: 'Chronological work experience'
            },
            education: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  degree: { type: Type.STRING },
                  institution: { type: Type.STRING },
                  year: { type: Type.STRING },
                },
                required: ['degree', 'institution', 'year'],
              },
              description: 'Educational background degrees and institutions'
            }
          },
          required: ['name', 'desiredRole', 'yearsOfExperience', 'summary', 'skills', 'pastJobTitles', 'workHistory', 'education']
        }
      }
    });

    const rawJson = response.text?.trim() || '{}';
    const profile = JSON.parse(rawJson);

    // Sanitize any missing default values
    profile.name = profile.name || 'Candidate';
    profile.email = profile.email || 'candidate@example.com';
    profile.location = profile.location || 'Remote / Flexible';
    profile.desiredRole = profile.desiredRole || 'Software Professional';
    profile.yearsOfExperience = typeof profile.yearsOfExperience === 'number' ? profile.yearsOfExperience : 3;
    profile.salaryExpectation = profile.salaryExpectation || '$120,000 - $150,000';
    profile.skills = Array.isArray(profile.skills) ? profile.skills : [];
    profile.pastJobTitles = Array.isArray(profile.pastJobTitles) ? profile.pastJobTitles : [];
    profile.workHistory = Array.isArray(profile.workHistory) ? profile.workHistory : [];
    profile.education = Array.isArray(profile.education) ? profile.education : [];

    return res.json({ profile, source: 'gemini' });
  } catch (error: any) {
    console.error('Error parsing CV with Gemini:', error);
    return res.status(500).json({
      error: error.message || 'Failed to parse CV. Please verify document or try manual entry.'
    });
  }
});

// AI Job Matching Engine Endpoint
app.post('/api/match-jobs', async (req: Request, res: Response) => {
  try {
    const { profile, jobs } = req.body;

    if (!profile || !jobs || !Array.isArray(jobs)) {
      return res.status(400).json({ error: 'Invalid profile or jobs payload.' });
    }

    const ai = getGenAI();
    if (!ai) {
      // Fallback algorithmic scoring if Gemini API key not present
      const fallbackMatches = jobs.map((job: any) => {
        const candidateSkillsLower = (profile.skills || []).map((s: string) => s.toLowerCase());
        const jobReqsLower = (job.requirements || []).join(' ').toLowerCase();
        
        let matchCount = 0;
        const matchedSkills: string[] = [];
        const missingSkills: string[] = [];

        (profile.skills || []).forEach((skill: string) => {
          if (jobReqsLower.includes(skill.toLowerCase()) || job.title.toLowerCase().includes(skill.toLowerCase())) {
            matchCount++;
            matchedSkills.push(skill);
          }
        });

        // Check missing skills from job requirements
        (job.requirements || []).forEach((req: string) => {
          const words = req.split(/[\s,]+/);
          const found = words.some((w: string) => candidateSkillsLower.includes(w.toLowerCase()));
          if (!found && missingSkills.length < 3) {
            missingSkills.push(req.slice(0, 40));
          }
        });

        // Score based on title overlap, years of experience, and skill count
        let score = 50;
        if (job.title.toLowerCase().includes(profile.desiredRole?.toLowerCase() || '')) {
          score += 25;
        }
        score += Math.min(30, matchCount * 8);
        score = Math.max(15, Math.min(98, score));

        return {
          jobId: job.id,
          matchScore: score,
          explanation: `Strong alignment with ${matchedSkills.slice(0, 3).join(', ') || 'core role requirements'} and ${profile.yearsOfExperience || 3}+ years of industry background.`,
          matchedSkills: matchedSkills.slice(0, 5),
          missingSkills: missingSkills.slice(0, 3),
          keyStrengths: [`Matches core requirements for ${job.title}`, `${profile.yearsOfExperience || 3} years relevant experience`],
        };
      });

      return res.json({ matches: fallbackMatches, source: 'fallback' });
    }

    const simplifiedJobs = jobs.map((j: any) => ({
      id: j.id,
      title: j.title,
      company: j.company,
      department: j.department,
      location: j.location,
      workplaceType: j.workplaceType,
      experienceLevel: j.experienceLevel,
      description: j.description,
      requirements: j.requirements,
      salaryRange: j.salaryRange,
    }));

    const prompt = `
You are an expert AI Career Matchmaker & Technical Recruiter.
Evaluate the candidate's profile against each job opportunity and calculate an accurate match score (0 to 100) and concise explanation.

Candidate Profile:
- Name: ${profile.name}
- Desired Role: ${profile.desiredRole}
- Years of Experience: ${profile.yearsOfExperience}
- Target Salary: ${profile.salaryExpectation}
- Location: ${profile.location}
- Summary: ${profile.summary}
- Skills: ${(profile.skills || []).join(', ')}
- Past Titles: ${(profile.pastJobTitles || []).join(', ')}
- Work History: ${JSON.stringify(profile.workHistory || [])}
- Education: ${JSON.stringify(profile.education || [])}

Job Postings to evaluate:
${JSON.stringify(simplifiedJobs)}

Scoring Guidelines:
- High Match (80 - 99%): Candidate has directly applicable skills, appropriate seniority level, matching role focus, and meets 80%+ of key requirements.
- Medium Match (50 - 79%): Candidate has adjacent or transferable skills and relevant background, but may have a slight seniority mismatch or be missing a few specific tools/domain areas.
- Low Match (10 - 49%): Distinctly different specialization, domain gap, or significant experience mismatch.

Provide:
1. matchScore: Integer 0-100.
2. explanation: Exactly 1 to 2 crisp, insightful sentences explaining why this job matches or has gaps (mention specific skills and fit).
3. matchedSkills: Array of specific candidate skills that match the job.
4. missingSkills: Array of 1-3 key requirements from the job that the candidate is missing or could level up on.
5. keyStrengths: Array of 1-2 bullet points highlighting standout advantages.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              jobId: { type: Type.STRING, description: 'The exact job ID from the provided list' },
              matchScore: { type: Type.INTEGER, description: 'Compatibility percentage from 0 to 100' },
              explanation: { type: Type.STRING, description: '1-2 sentences explaining why the candidate matches or where gaps exist' },
              matchedSkills: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Skills the candidate possesses that align with the job'
              },
              missingSkills: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Skills or qualifications the job requires that candidate lacks'
              },
              keyStrengths: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Top 1-2 candidate standout advantages for this position'
              }
            },
            required: ['jobId', 'matchScore', 'explanation', 'matchedSkills', 'missingSkills']
          }
        }
      }
    });

    const rawJson = response.text?.trim() || '[]';
    const matches = JSON.parse(rawJson);

    return res.json({ matches, source: 'gemini' });
  } catch (error: any) {
    console.error('Error in job matching with Gemini:', error);
    return res.status(500).json({
      error: error.message || 'Failed to calculate job matches.'
    });
  }
});

// Single job detailed AI assessment
app.post('/api/match-single-job', async (req: Request, res: Response) => {
  try {
    const { profile, job } = req.body;
    if (!profile || !job) {
      return res.status(400).json({ error: 'Missing profile or job data.' });
    }

    const ai = getGenAI();
    if (!ai) {
      return res.json({
        matchScore: 85,
        explanation: `Strong background alignment for ${job.title}. Your skills and experience provide a solid foundation for this position.`,
        matchedSkills: (profile.skills || []).slice(0, 4),
        missingSkills: (job.requirements || []).slice(0, 2),
        interviewTips: [
          'Highlight your recent accomplishments in building scalable architectures',
          'Demonstrate your proactive cross-functional collaboration style',
          'Prepare specific metrics illustrating your project impact'
        ]
      });
    }

    const prompt = `
Provide an in-depth candidate-to-job compatibility breakdown and interview preparation tips.

Candidate:
${JSON.stringify(profile)}

Job:
${JSON.stringify(job)}

Return JSON with matchScore (0-100), explanation (1-2 sentences), matchedSkills (array), missingSkills (array), and interviewTips (array of 3 specific tactical preparation tips for this specific role and company).
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            matchScore: { type: Type.INTEGER },
            explanation: { type: Type.STRING },
            matchedSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
            missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
            interviewTips: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ['matchScore', 'explanation', 'matchedSkills', 'missingSkills', 'interviewTips']
        }
      }
    });

    const result = JSON.parse(response.text?.trim() || '{}');
    return res.json(result);
  } catch (error: any) {
    console.error('Error generating single job match:', error);
    return res.status(500).json({ error: error.message || 'Failed single job analysis.' });
  }
});

// Setup Vite middleware or Static files
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SmartMatch Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
