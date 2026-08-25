import { UserProfile } from '../types';

export const SAMPLE_PROFILES: { label: string; role: string; profile: UserProfile }[] = [
  {
    label: 'Senior Full Stack Engineer',
    role: 'Full Stack / React & Node',
    profile: {
      name: 'Alex Rivera',
      email: 'alex.rivera@example.com',
      phone: '+1 (555) 382-9012',
      location: 'San Francisco, CA (Open to Remote)',
      desiredRole: 'Senior Full Stack Engineer',
      yearsOfExperience: 6,
      salaryExpectation: '$160,000 - $185,000',
      summary: 'Experienced Senior Full Stack Software Engineer with 6 years building high-traffic cloud SaaS products using React, TypeScript, Node.js, GraphQL, and AWS. Strong focus on scalable architecture, developer productivity, and clean maintainable codebases.',
      skills: [
        'TypeScript',
        'JavaScript',
        'React',
        'Node.js',
        'Next.js',
        'GraphQL',
        'REST APIs',
        'PostgreSQL',
        'Redis',
        'AWS',
        'Docker',
        'Tailwind CSS',
        'CI/CD Pipelines',
        'Microservices'
      ],
      pastJobTitles: [
        'Senior Full Stack Engineer',
        'Frontend Software Engineer',
        'Junior Web Developer'
      ],
      workHistory: [
        {
          title: 'Senior Full Stack Engineer',
          company: 'Veloce Cloud Solutions',
          duration: '2022 - Present',
          description: 'Architected real-time dashboard microservices in Node.js and React serving 2M+ monthly active users. Reduced API response latencies by 42% through Redis caching and PostgreSQL query optimizations.'
        },
        {
          title: 'Frontend Software Engineer',
          company: 'HyperLoop Interactive',
          duration: '2020 - 2022',
          description: 'Led frontend development for multi-tenant analytics platform using React, TypeScript, and GraphQL. Migrated legacy state management to React Query and built reusable component library.'
        },
        {
          title: 'Software Developer',
          company: 'PixelCraft Labs',
          duration: '2018 - 2020',
          description: 'Built customer-facing portals and REST API endpoints with Node.js, Express, and PostgreSQL.'
        }
      ],
      education: [
        {
          degree: 'B.S. in Computer Science',
          institution: 'University of California, Berkeley',
          year: '2018'
        }
      ]
    }
  },
  {
    label: 'Senior Product Manager',
    role: 'Product / SaaS & Fintech',
    profile: {
      name: 'Elena Rostova',
      email: 'elena.rostova@example.com',
      phone: '+1 (555) 749-2311',
      location: 'Austin, TX (Open to Hybrid/Remote)',
      desiredRole: 'Senior Product Manager',
      yearsOfExperience: 5,
      salaryExpectation: '$145,000 - $170,000',
      summary: 'Data-driven Product Manager with 5+ years driving B2B SaaS product roadmaps, user growth experiments, and cross-functional agile development. Proven record of increasing user retention by 28% and launching customer-centric features from 0 to 1.',
      skills: [
        'Product Strategy',
        'User Research',
        'Roadmap Planning',
        'Agile / Scrum',
        'SQL Data Analysis',
        'A/B Testing',
        'Amplitude',
        'Mixpanel',
        'Figma Prototyping',
        'SaaS Metrics (CAC, LTV, Churn)',
        'Stakeholder Management'
      ],
      pastJobTitles: [
        'Senior Product Manager',
        'Product Manager',
        'Associate Product Manager'
      ],
      workHistory: [
        {
          title: 'Senior Product Manager',
          company: 'PayFlow Global',
          duration: '2022 - Present',
          description: 'Spearheaded the enterprise checkout API overhaul, collaborating with 14 engineers and designers. Achieved a 34% reduction in checkout drop-off rates and generated $4.2M in incremental ARR.'
        },
        {
          title: 'Product Manager',
          company: 'Nova Metrics',
          duration: '2019 - 2022',
          description: 'Defined quarterly roadmaps for user onboarding and billing workflows. Conducted over 60 qualitative user interviews and executed cohort retention experiments.'
        }
      ],
      education: [
        {
          degree: 'B.A. in Economics & Informatics',
          institution: 'University of Texas at Austin',
          year: '2019'
        }
      ]
    }
  },
  {
    label: 'Lead AI / Data Scientist',
    role: 'AI / ML / PyTorch & LLMs',
    profile: {
      name: 'Dr. Marcus Vance',
      email: 'marcus.vance@example.com',
      phone: '+1 (555) 620-8834',
      location: 'New York, NY (Hybrid)',
      desiredRole: 'Lead AI / Machine Learning Engineer',
      yearsOfExperience: 7,
      salaryExpectation: '$190,000 - $225,000',
      summary: 'Machine Learning Specialist and AI Architect with 7 years developing production RAG systems, deep learning NLP models, and vector search infrastructure in Python and PyTorch. Experienced in model evaluation, fine-tuning, and scalable inference deployment.',
      skills: [
        'Python',
        'PyTorch',
        'Machine Learning',
        'LLMs & Prompt Engineering',
        'RAG Architecture',
        'LangChain',
        'Vector Databases (Pinecone, Qdrant)',
        'NLP',
        'Transformers',
        'Docker',
        'Kubernetes',
        'FastAPI',
        'SQL'
      ],
      pastJobTitles: [
        'Lead AI Engineer',
        'Senior Machine Learning Scientist',
        'Data Scientist'
      ],
      workHistory: [
        {
          title: 'Lead AI Engineer',
          company: 'Synapse Cognitive Systems',
          duration: '2022 - Present',
          description: 'Built enterprise-grade RAG and document intelligence pipelines processing 500k documents daily. Supervised a team of 5 ML researchers and data engineers.'
        },
        {
          title: 'Senior Machine Learning Scientist',
          company: 'DeepData Innovations',
          duration: '2019 - 2022',
          description: 'Trained and fine-tuned Transformer-based classifiers for semantic document search. Improved precision by 18% over previous baseline models.'
        }
      ],
      education: [
        {
          degree: 'Ph.D. in Computer Science (Machine Learning)',
          institution: 'Columbia University',
          year: '2019'
        },
        {
          degree: 'B.S. in Applied Mathematics',
          institution: 'MIT',
          year: '2015'
        }
      ]
    }
  }
];
