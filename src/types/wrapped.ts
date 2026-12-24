export interface StackBreakdown {
  name: string;
  count: number;
  share: number;
}

export interface SkillGroup {
  id: string;
  domain: string;
  note: string;
  skills: string[];
}

export interface ProjectEntry {
  id: string;
  name: string;
  repoSlug: string;
  url: string;
  category: 'AI / ML' | 'Full-Stack' | 'Security' | 'Multi-Agent';
  stack: string[];
  summary: string;
  highlight: string;
  architectureNotes: string[];
}

export interface ExperienceEntry {
  role: string;
  company: string;
  location: string;
  period: string;
  summary: string;
  bullets: string[];
}

export interface EducationEntry {
  degree: string;
  institution: string;
  period: string;
  detail: string;
}

export interface WrappedData {
  builderName: string;
  roleTitle: string;
  handle: string;
  githubUrl: string;
  email: string;
  phone?: string;
  address?: string;
  passportNo: string;
  year: number;
  homeBase: string;
  topModel: string;
  primaryStack: string;
  archetype: string;
  educationSummary: string;
  projectsCount: number;
  internshipsCount: number;
  bestAccuracyPct: number;
  treadErrorMm: number;
  datasetImages: number;
  skillsCount: number;
  highlightProject: string;
  peakPeriod: string;
  photoDataUrl?: string;
  stackUsage: StackBreakdown[];
  skillGroups: SkillGroup[];
  experiences: ExperienceEntry[];
  education: EducationEntry[];
  projects: ProjectEntry[];
}

export interface StampDetail {
  id: string;
  title: string;
  value: string;
  sublabel: string;
  detail: string;
  date: string;
  cityCode: string;
  inkColor: string;
  shape: 'rect' | 'circle' | 'oval' | 'oct';
  rotation: number;
  delay: number;
}

export interface StickerAsset {
  id: string;
  projectId: string;
  label: string;
  caption: string;
  kind: 'image' | 'badge';
  src?: string;
  aspect: 'square' | 'portrait' | 'landscape';
  defaultX: number;
  defaultY: number;
  defaultRotate: number;
  uvCategory: string;
  uvStack: string;
  uvDetail: string;
  uvSlug: string;
  uvUrl: string;
  uvAccent: 'cyan' | 'green' | 'violet';
}

export interface PlacedSticker {
  id: string;
  x: number;
  y: number;
  rotate: number;
  z: number;
  placed: boolean;
}

export const APP_BASE_URL = import.meta.env.BASE_URL;

export const STICKER_ASSETS: StickerAsset[] = [
  {
    id: 'smart-tire',
    projectId: 'smart-tire',
    label: 'Smart Tire Analyzer',
    caption: '90.7% · 1.55 mm CV',
    kind: 'image',
    src: `${APP_BASE_URL}src/assets/images/decal_smart_tire_1797916430497.jpg`,
    aspect: 'portrait',
    defaultX: -305,
    defaultY: -68,
    defaultRotate: -5,
    uvCategory: 'AI / ML',
    uvStack: 'PyTorch · OpenCV · FastAPI · Gemini',
    uvDetail: '90.7% acc · 1.55 mm error · 767 imgs',
    uvSlug: 'smart-tire-analyzer',
    uvUrl: 'https://github.com/Markes10/smart-tire-analyzer',
    uvAccent: 'cyan',
  },
  {
    id: 'ai-council',
    projectId: 'ai-council',
    label: 'AI Council',
    caption: 'Multi-Agent · Ollama',
    kind: 'image',
    src: `${APP_BASE_URL}src/assets/images/decal_ai_council_1797916429692.jpg`,
    aspect: 'square',
    defaultX: -102,
    defaultY: -86,
    defaultRotate: 3,
    uvCategory: 'Multi-Agent',
    uvStack: 'Python · FastAPI · ChromaDB · Ollama',
    uvDetail: 'Task router · workflow engine · RAG',
    uvSlug: 'AI-PROJECT-COUNCIL',
    uvUrl: 'https://github.com/Markes10/AI-PROJECT-COUNCIL',
    uvAccent: 'green',
  },
  {
    id: 'revenue-crm',
    projectId: 'revenue-crm',
    label: 'AI CRM + PIM',
    caption: 'Sales Ops · AI Agents',
    kind: 'badge',
    aspect: 'landscape',
    defaultX: 112,
    defaultY: -84,
    defaultRotate: -3,
    uvCategory: 'Full-Stack',
    uvStack: 'FastAPI · React · Vite · NLP',
    uvDetail: 'Semantic search · AI onboarding',
    uvSlug: 'Revenue-Operations-AI-CRM-PIM',
    uvUrl: 'https://github.com/Markes10/Revenue-Operations-AI-CRM-PIM',
    uvAccent: 'violet',
  },
  {
    id: 'medical-ocr',
    projectId: 'medical-ocr',
    label: 'Medical OCR',
    caption: 'ICD-10 · Tesseract',
    kind: 'badge',
    aspect: 'square',
    defaultX: 312,
    defaultY: -64,
    defaultRotate: 5,
    uvCategory: 'AI / ML',
    uvStack: 'Python · Tesseract · FastAPI · JWT',
    uvDetail: 'OCR parsing · ICD-10 · AES encrypted',
    uvSlug: 'MEDICAL-REPORT-ANAL',
    uvUrl: 'https://github.com/Markes10/MEDICAL-REPORT-ANAL',
    uvAccent: 'green',
  },
  {
    id: 'resume-analyzer',
    projectId: 'resume-analyzer',
    label: 'AI Resume Analyzer',
    caption: 'Skill-Gap · NLP',
    kind: 'badge',
    aspect: 'landscape',
    defaultX: -205,
    defaultY: 90,
    defaultRotate: 4,
    uvCategory: 'Full-Stack',
    uvStack: 'FastAPI · React · TS · Scikit-learn',
    uvDetail: 'Skill-gap scoring · PDF export · CI/CD',
    uvSlug: 'AI-POWERED-RESUME-ANALYZER',
    uvUrl: 'https://github.com/Markes10/AI-POWERED-RESUME-ANALYZER',
    uvAccent: 'violet',
  },
  {
    id: 'secure-chat',
    projectId: 'secure-chat',
    label: 'Secure Chat',
    caption: 'AES + RSA · Socket.io',
    kind: 'badge',
    aspect: 'square',
    defaultX: 4,
    defaultY: 88,
    defaultRotate: -2,
    uvCategory: 'Security',
    uvStack: 'JS · Socket.io · AES+RSA · Docker',
    uvDetail: 'Hybrid E2EE · voice notes · JWT',
    uvSlug: 'SECURE-CHAT-APP',
    uvUrl: 'https://github.com/Markes10/SECURE-CHAT-APP',
    uvAccent: 'cyan',
  },
  {
    id: 'yara-classifier',
    projectId: 'yara-classifier',
    label: 'YARA Classifier',
    caption: 'Malware Signatures',
    kind: 'badge',
    aspect: 'square',
    defaultX: 214,
    defaultY: 90,
    defaultRotate: 5,
    uvCategory: 'Security',
    uvStack: 'Python · YARA · Malware Analysis',
    uvDetail: 'Rule-based threat classification demo',
    uvSlug: 'YARA-THREAT-MALWARE-CLASSIFIER',
    uvUrl: 'https://github.com/Markes10/YARA-THREAT-MALWARE-CLASSIFIER',
    uvAccent: 'green',
  },
];

export const DEFAULT_PORTRAIT_URL = `${APP_BASE_URL}assets/aistudio/Professional_Young_Man_Headshot_157372eb.jpg`;

export const DEFAULT_WRAPPED_DATA: WrappedData = {
  builderName: 'DWEEPAN GAIN',
  roleTitle: 'AI/ML Engineer · Python & Full-Stack',
  handle: '@Markes10',
  githubUrl: 'https://github.com/Markes10?tab=repositories',
  email: 'dweepangainjob@gmail.com',
  phone: '+91 8624899433',
  address: 'Vasco Da Gama, Goa, India',
  passportNo: 'MK10-2026-GOA',
  year: 2026,
  homeBase: 'GOA · IN',
  topModel: 'Gemini API · PyTorch',
  primaryStack: 'Python · FastAPI · React',
  archetype: 'AI Systems Builder',
  educationSummary: 'B.E. CSE · Agnel Inst. (2023–26)',
  projectsCount: 7,
  internshipsCount: 4,
  bestAccuracyPct: 90.7,
  treadErrorMm: 1.55,
  datasetImages: 767,
  skillsCount: 48,
  highlightProject: 'Smart Tire Analyzer',
  peakPeriod: 'Oct 2025 – Apr 2026',
  photoDataUrl: DEFAULT_PORTRAIT_URL,
  stackUsage: [
    { name: 'Python & FastAPI', count: 5, share: 86 },
    { name: 'NLP / LLM / RAG', count: 4, share: 72 },
    { name: 'React / Next.js / TS', count: 4, share: 68 },
    { name: 'Docker / JWT / Security', count: 4, share: 62 },
    { name: 'PyTorch / OpenCV / OCR', count: 3, share: 48 },
  ],
  skillGroups: [
    {
      id: 'ai-ml',
      domain: 'AI & Machine Learning',
      note: 'Core specialization · LLMs, CV, agents & MLOps',
      skills: [
        'Machine Learning',
        'Deep Learning',
        'NLP',
        'LangChain',
        'RAG',
        'Prompt Engineering',
        'Agentic AI',
        'Hugging Face',
        'Ollama',
        'Google Gemini API',
        'Scikit-learn',
        'TensorFlow',
        'PyTorch',
        'OpenCV',
        'Computer Vision',
        'MLOps',
      ],
    },
    {
      id: 'languages',
      domain: 'Programming Languages',
      note: 'Systems, scripting, backend & typed frontends',
      skills: ['Python', 'JavaScript', 'TypeScript', 'Java', 'C', 'C++', 'SQL'],
    },
    {
      id: 'web',
      domain: 'Web Development',
      note: 'Real-time apps, REST APIs & modern UI',
      skills: ['React', 'Next.js', 'FastAPI', 'Node.js', 'Socket.io', 'REST APIs', 'HTML5', 'CSS3', 'Tailwind CSS'],
    },
    {
      id: 'data',
      domain: 'Data & Analytics',
      note: 'Preparation, exploration & feature pipelines',
      skills: ['Pandas', 'NumPy', 'EDA', 'Data Cleaning', 'Feature Engineering', 'Data Visualization'],
    },
    {
      id: 'infra',
      domain: 'Databases & DevOps',
      note: 'Vector stores, containers, cloud & auth',
      skills: ['MySQL', 'Snowflake', 'ChromaDB', 'DVC', 'Git', 'Docker', 'CI/CD', 'Prometheus', 'Microsoft Azure', 'JWT'],
    },
  ],
  experiences: [
    {
      role: 'AI/ML Intern',
      company: 'Labmentix Pvt. Ltd.',
      location: 'Remote',
      period: 'Oct 2025 – Apr 2026',
      summary: 'Production ML pipelines & real-world model evaluation in Python.',
      bullets: [
        'Trained and evaluated supervised and unsupervised machine learning models on real-world datasets using Python.',
        'Contributed to production-grade ML pipelines and collaborated with cross-functional teams to integrate models into software systems.',
      ],
    },
    {
      role: 'Full Stack Intern',
      company: 'Demerg Systems India',
      location: 'Remote',
      period: 'Jul 2025 – Sep 2025',
      summary: '8-week full-stack development program with React & FastAPI.',
      bullets: [
        'Completed an 8-week full-stack development training program using React, FastAPI, and JavaScript.',
        'Applied industry development practices and delivered assigned tasks on schedule.',
      ],
    },
    {
      role: 'Machine Learning Intern',
      company: 'JYESTA Corporate Entity',
      location: 'Remote',
      period: 'Jul 2025 – Sep 2025',
      summary: 'Certified Scikit-learn regression, classification & preprocessing.',
      bullets: [
        'Completed certified training in data preprocessing, regression, and classification.',
        'Built and evaluated predictive models in Python with Scikit-learn using standard evaluation metrics.',
      ],
    },
    {
      role: 'Frontend Developer Intern',
      company: 'Tentwenty Digital LLP',
      location: 'Goa',
      period: 'Aug 2022 – Oct 2022',
      summary: 'Responsive web interfaces with HTML, CSS & JavaScript.',
      bullets: [
        'Built responsive web interfaces using HTML, CSS, and JavaScript.',
        'Recognized by management for initiative and problem-solving.',
      ],
    },
  ],
  education: [
    {
      degree: 'B.E., Computer Science',
      institution: 'Agnel Institute of Technology and Design',
      period: '2023 – 2026',
      detail: 'In progress · Goa',
    },
    {
      degree: 'Diploma, Computer Science & Engineering',
      institution: 'Government Polytechnic, Panaji',
      period: '2021 – 2024',
      detail: '59.75%',
    },
    {
      degree: 'Class XII, CBSE',
      institution: 'Kendriya Vidyalaya No. 1, Vasco Da Gama',
      period: '2020',
      detail: '67%',
    },
    {
      degree: 'Class X, CBSE',
      institution: 'Kendriya Vidyalaya No. 1, Vasco Da Gama',
      period: '2017',
      detail: '76%',
    },
  ],
  projects: [
    {
      id: 'smart-tire',
      name: 'Smart Tire Analyzer',
      repoSlug: 'smart-tire-analyzer',
      url: 'https://github.com/Markes10/smart-tire-analyzer',
      category: 'AI / ML',
      stack: ['PyTorch', 'OpenCV', 'FastAPI', 'Next.js', 'Gemini API', 'Docker'],
      summary: 'Deep-learning tire inspection system combining CNN, RNN, and ANN models to predict condition, wear pattern, tread depth, and remaining life.',
      highlight: '90.7% accuracy · 1.55 mm error · 767 images',
      architectureNotes: [
        'Multi-architecture ensemble (CNN + RNN + ANN) with automatic model selection.',
        '24-step OpenCV preprocessing pipeline paired with Gemini API reasoning explanations.',
        'FastAPI backend, Next.js frontend, user-feedback retraining loop, and Docker deployment (PoC scoped to single tire type).',
      ],
    },
    {
      id: 'ai-council',
      name: 'AI Council',
      repoSlug: 'AI-PROJECT-COUNCIL',
      url: 'https://github.com/Markes10/AI-PROJECT-COUNCIL',
      category: 'Multi-Agent',
      stack: ['Python', 'FastAPI', 'React', 'ChromaDB', 'Ollama', 'RAG'],
      summary: 'Multi-agent orchestration platform where a chief agent decomposes tasks and delegates to specialized local Ollama & Hugging Face agents.',
      highlight: 'Task router · workflow engine · ChromaDB RAG',
      architectureNotes: [
        'Chief planner decomposes prompts and routes sub-tasks to local Ollama and Hugging Face specialist agents.',
        'Dedicated task router, workflow engine, and response merger synthesize unified final outputs.',
        'ChromaDB vector store powers embedding indexing and retrieval-augmented generation (RAG).',
      ],
    },
    {
      id: 'revenue-crm',
      name: 'AI CRM + PIM Platform',
      repoSlug: 'Revenue-Operations-AI-CRM-PIM',
      url: 'https://github.com/Markes10/Revenue-Operations-AI-CRM-PIM',
      category: 'Full-Stack',
      stack: ['FastAPI', 'React', 'Vite', 'Python', 'NLP', 'AI Agents'],
      summary: 'Full-stack CRM and product information management platform with customer management, order tracking, and AI-driven sales insights.',
      highlight: 'Semantic search · AI onboarding · order tracking',
      architectureNotes: [
        'FastAPI + Python services paired with a React + Vite frontend for CRM and PIM workflows.',
        'Semantic search, AI onboarding agent, and integrated chat assistant accelerate sales ops.',
        'Includes optional WooCommerce synchronization for product and order updates.',
      ],
    },
    {
      id: 'medical-ocr',
      name: 'Medical Report Analyzer',
      repoSlug: 'MEDICAL-REPORT-ANAL',
      url: 'https://github.com/Markes10/MEDICAL-REPORT-ANAL',
      category: 'AI / ML',
      stack: ['Python', 'NLP', 'Tesseract OCR', 'FastAPI', 'JWT'],
      summary: 'Automated medical document pipeline extracting structured records from PDFs, scanned images, and DOCX files.',
      highlight: 'OCR parsing · ICD-10 mapping · AES encrypted',
      architectureNotes: [
        'Tesseract OCR + automated parser extracts structured clinical fields from PDF, scan, and DOCX inputs.',
        'Condition prediction engine outputs confidence scores aligned with ICD-10 medical codes.',
        'Secured with JWT auth, AES encryption for sensitive payloads, and full audit logging.',
      ],
    },
    {
      id: 'resume-analyzer',
      name: 'AI Resume Analyzer',
      repoSlug: 'AI-POWERED-RESUME-ANALYZER',
      url: 'https://github.com/Markes10/AI-POWERED-RESUME-ANALYZER',
      category: 'Full-Stack',
      stack: ['FastAPI', 'React', 'TypeScript', 'Scikit-learn', 'NLP', 'JWT'],
      summary: 'NLP resume evaluation app scoring resumes against job descriptions with keyword extraction and skill-gap analysis.',
      highlight: 'Skill-gap scoring · PDF export · CI/CD',
      architectureNotes: [
        'Scikit-learn NLP pipeline performs keyword extraction and quantitative skill-gap scoring.',
        'React + TypeScript frontend supports downloadable PDF evaluation reports and monitoring dashboard.',
        'Protected by JWT authentication and shipped with an automated CI/CD deployment pipeline.',
      ],
    },
    {
      id: 'secure-chat',
      name: 'Secure Chat App',
      repoSlug: 'SECURE-CHAT-APP',
      url: 'https://github.com/Markes10/SECURE-CHAT-APP',
      category: 'Security',
      stack: ['JavaScript', 'Socket.io', 'JWT', 'AES + RSA', 'Docker'],
      summary: 'Real-time end-to-end encrypted messaging platform featuring voice notes, digital signatures, and an admin dashboard.',
      highlight: 'Hybrid AES + RSA · voice notes · Docker Compose',
      architectureNotes: [
        'Hybrid AES + RSA encryption with digital signatures protects real-time Socket.io message payloads.',
        'Supports JWT authentication, voice message uploads, and an admin monitoring dashboard.',
        'Containerized multi-service setup deployed cleanly via Docker Compose.',
      ],
    },
    {
      id: 'yara-classifier',
      name: 'YARA Threat Classifier',
      repoSlug: 'YARA-THREAT-MALWARE-CLASSIFIER',
      url: 'https://github.com/Markes10/YARA-THREAT-MALWARE-CLASSIFIER',
      category: 'Security',
      stack: ['Python', 'YARA', 'Malware Analysis'],
      summary: 'Rule-based malware and threat classification demo built around YARA detection signatures.',
      highlight: 'Public GitHub repo · YARA ruleset demo',
      architectureNotes: [
        'Applies curated YARA signature rules to inspect and classify suspicious samples.',
        'Publicly available demonstration project on github.com/Markes10.',
      ],
    },
  ],
};

export const SLIDE_TITLES = [
  'Cover',
  'Visa Stamps',
  'UV Security',
  'Career Pass',
  'Education',
  'Skills',
  'GitHub Atlas',
  'Sticker Mat',
  'Share Card',
] as const;

export const STORAGE_KEY_DATA = 'builder-passport-2026-data-v7';
export const STORAGE_KEY_STICKERS = 'builder-passport-2026-stickers-v5';
export const STORAGE_KEY_MUTE = 'builder-passport-sound-muted-v1';
export const STORAGE_KEY_CONTRAST = 'builder-passport-high-contrast-v1';
export const STORAGE_KEY_UV = 'builder-passport-uv-mode-v1';
