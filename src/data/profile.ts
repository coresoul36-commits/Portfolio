export type SkillCategory =
  | 'Programming Languages'
  | 'Frontend'
  | 'Backend'
  | 'Databases'
  | 'Tools';

export interface SkillItem {
  number: string;
  title: string;
  group: SkillCategory;
  description: string;
  level: number;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  dates: string;
  status: string;
  coursework: string[];
  highlights: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  type: string;
  dates: string;
  summary: string;
  contributions: string[];
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  credentialId: string;
  credentialUrl: string;
}

export const PROFILE = {
  name: 'Md Ziad Hossain',
  displayName: 'Ziad',
  shortMark: 'ZH',
  role: 'Web Developer & Computer Science Student',
  location: 'Dhaka, Bangladesh',
  email: 'mdziadhossain1@gmail.com',
  intro:
    'I design and build fast, responsive, and user-friendly websites and database-driven web applications — bridging thoughtful frontend interfaces with dependable backend engineering.',
  cvUrl: '/resume.pdf',
  cvFilename: 'Md-Ziad-Hossain-CV.pdf',
  socialLinks: [
    { label: 'GitHub', url: 'https://github.com/md-ziad-hossain' },
    { label: 'LinkedIn', url: 'https://linkedin.com/in/md-ziad-hossain' },
    { label: 'Email', url: 'mailto:mdziadhossain1@gmail.com' },
  ],
  aboutTabs: {
    approach: {
      headline: 'Engineering Reliable Digital Experiences',
      paragraphs: [
        'I am Md Ziad Hossain, a Computer Science and Engineering undergraduate passionate about turning real-world requirements into clean, maintainable web applications.',
        'From responsive landing pages and interactive UI components to database-backed management tools, I prioritize clear information hierarchy, accessibility, and dependable performance.',
      ],
    },
    objective: {
      headline: 'Career Direction & Learning Focus',
      paragraphs: [
        'My academic and practical focus bridges modern TypeScript and React interfaces with structured backend APIs, relational data modeling, and production deployment workflows.',
        'I am actively seeking software engineering internships, junior full-stack roles, and collaborative freelance web projects where clean engineering makes a measurable difference.',
      ],
    },
    workflow: {
      headline: 'Structured Engineering Process',
      paragraphs: [
        'Every build begins with clearly defining the user problem, mapping clean semantic markup and data schemas, and validating edge cases across both mobile and desktop viewports.',
        'I rely on Git version control, modular TypeScript components, and parameterized SQL queries to keep codebases maintainable and secure.',
      ],
    },
  },
};

export const SKILLS: SkillItem[] = [
  {
    number: '01',
    title: 'JavaScript & TypeScript',
    group: 'Programming Languages',
    description:
      'Asynchronous workflows, DOM architecture, type-safe application state, and modern ES2022 patterns.',
    level: 88,
  },
  {
    number: '02',
    title: 'PHP & Python',
    group: 'Programming Languages',
    description:
      'Server-side request handling, form validation, scripting, and foundational algorithmic problem solving.',
    level: 80,
  },
  {
    number: '03',
    title: 'HTML5, CSS3 & Tailwind',
    group: 'Frontend',
    description:
      'Semantic accessible layouts, responsive grid/flex systems, Light/Dark theming, and crisp typography.',
    level: 92,
  },
  {
    number: '04',
    title: 'React & UI Architecture',
    group: 'Frontend',
    description:
      'Reusable component systems, custom hooks, accessible modals, and interactive filtering interfaces.',
    level: 86,
  },
  {
    number: '05',
    title: 'Node.js & Express',
    group: 'Backend',
    description:
      'RESTful API routing, request validation, bearer token authentication, and server middleware.',
    level: 82,
  },
  {
    number: '06',
    title: 'MySQL & SQLite',
    group: 'Databases',
    description:
      'Normalized schema design, indexed lookups, CRUD lifecycle workflows, and prepared SQL statements.',
    level: 85,
  },
  {
    number: '07',
    title: 'Git, GitHub & Vite',
    group: 'Tools',
    description:
      'Branching workflows, pull request reviews, local dev tooling, and production Vite bundling.',
    level: 88,
  },
  {
    number: '08',
    title: 'Deployment & Web Tooling',
    group: 'Tools',
    description:
      'Environment configuration, SEO metadata, SVG asset integration, and cloud hosting readiness.',
    level: 80,
  },
];

export const EDUCATION: EducationItem[] = [
  {
    id: 'bsc-cse',
    degree: 'B.Sc. in Computer Science & Engineering',
    institution: 'Department of Computer Science & Engineering',
    dates: '2023 – Present',
    status: 'Undergraduate Candidate',
    coursework: [
      'Web Engineering',
      'Database Management Systems',
      'Data Structures & Algorithms',
      'Object-Oriented Programming',
      'Software Engineering',
    ],
    highlights:
      'Building full-stack academic and personal projects focused on relational databases, clean REST APIs, and responsive user interfaces.',
  },
  {
    id: 'hsc-science',
    degree: 'Higher Secondary Certificate (Science)',
    institution: 'Higher Secondary College, Dhaka',
    dates: '2020 – 2022',
    status: 'Completed',
    coursework: ['Mathematics', 'Physics', 'Information & Communication Technology'],
    highlights:
      'Developed foundational analytical problem-solving skills and early interest in HTML, CSS, and algorithmic logic.',
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: 'freelance-web',
    role: 'Freelance Web Developer',
    organization: 'Independent Client & Academic Builds',
    type: 'Project Work',
    dates: '2024 – Present',
    summary:
      'Designing and shipping responsive websites, e-commerce storefronts, and management tools tailored for small businesses and student teams.',
    contributions: [
      'Translated requirements into mobile-first interfaces using React, Tailwind CSS, and JavaScript.',
      'Implemented SQL-backed CRUD systems with input validation and structured admin dashboards.',
    ],
  },
  {
    id: 'cse-lab-lead',
    role: 'Student Project Team Coordinator',
    organization: 'CSE University Project Group',
    type: 'Academic Team',
    dates: '2024 – 2025',
    summary:
      'Coordinated database schema architecture and frontend integration for university web engineering deliverables.',
    contributions: [
      'Designed normalized MySQL schemas for student records, courses, and attendance tracking.',
      'Guided teammates on Git commit hygiene, responsive layout testing, and UI consistency.',
    ],
  },
  {
    id: 'open-source-volunteer',
    role: 'Campus Tech Volunteer & Contributor',
    organization: 'University Programming & Web Club',
    type: 'Volunteering',
    dates: '2023 – Present',
    summary:
      'Supporting fellow undergraduates with HTML/CSS debugging, Git workflows, and introductory web development workshops.',
    contributions: [
      'Reviewed peer portfolio layouts for accessibility, keyboard navigation, and responsive behavior.',
      'Maintained starter templates and documentation for student web workshops.',
    ],
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'fcc-responsive',
    title: 'Responsive Web Design Certification',
    issuer: 'freeCodeCamp',
    date: '2024',
    credentialId: 'FCC-RWD-2024',
    credentialUrl: 'https://www.freecodecamp.org/certification',
  },
  {
    id: 'js-algorithms',
    title: 'JavaScript Algorithms & Data Structures',
    issuer: 'freeCodeCamp',
    date: '2024',
    credentialId: 'FCC-JSADS-2024',
    credentialUrl: 'https://www.freecodecamp.org/certification',
  },
  {
    id: 'sql-relational',
    title: 'Relational Databases & SQL Fundamentals',
    issuer: 'Coursera / University Track',
    date: '2025',
    credentialId: 'SQL-REL-2025',
    credentialUrl: 'https://www.coursera.org/',
  },
];
