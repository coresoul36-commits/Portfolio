import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  ArrowUp,
  Award,
  Briefcase,
  CheckCircle2,
  Download,
  ExternalLink,
  GitBranch,
  GraduationCap,
  Mail,
  Moon,
  Send,
  Sun,
} from 'lucide-react';
import {
  CERTIFICATIONS,
  EDUCATION,
  EXPERIENCE,
  PROFILE,
  SKILLS,
  type SkillCategory,
} from '../data/profile';
import type { Project, ProjectCategory } from '../types/portfolio';
import { Navbar } from './Navbar';
import { ProjectLightbox } from './ProjectLightbox';
import { ProjectVisual } from './ProjectVisual';

interface PortfolioViewProps {
  projects: Project[];
  loadingProjects: boolean;
  projectsError: string;
  onRetryProjects: () => void;
  onOpenAdmin: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

type FilterOption = 'All' | ProjectCategory;
type SkillFilter = 'All' | SkillCategory;
type AboutTab = keyof typeof PROFILE.aboutTabs;

const FILTER_OPTIONS: FilterOption[] = ['All', 'Frontend', 'Full Stack', 'Web Application'];
const SKILL_FILTERS: SkillFilter[] = [
  'All',
  'Programming Languages',
  'Frontend',
  'Backend',
  'Databases',
  'Tools',
];

const SKILL_ACCENTS: Record<SkillCategory, { label: string; bar: string }> = {
  'Programming Languages': {
    label: 'text-blue-600 dark:text-blue-400',
    bar: 'bg-blue-600 dark:bg-blue-400',
  },
  Frontend: {
    label: 'text-indigo-600 dark:text-indigo-400',
    bar: 'bg-indigo-600 dark:bg-indigo-400',
  },
  Backend: {
    label: 'text-emerald-600 dark:text-emerald-400',
    bar: 'bg-emerald-600 dark:bg-emerald-400',
  },
  Databases: {
    label: 'text-teal-600 dark:text-teal-400',
    bar: 'bg-teal-600 dark:bg-teal-400',
  },
  Tools: {
    label: 'text-amber-600 dark:text-amber-400',
    bar: 'bg-amber-600 dark:bg-amber-400',
  },
};

export function PortfolioView({
  projects,
  loadingProjects,
  projectsError,
  onRetryProjects,
  onOpenAdmin,
  theme,
  onToggleTheme,
}: PortfolioViewProps) {
  const [selectedFilter, setSelectedFilter] = useState<FilterOption>('All');
  const [skillFilter, setSkillFilter] = useState<SkillFilter>('All');
  const [aboutTab, setAboutTab] = useState<AboutTab>('approach');
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [contactStatus, setContactStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [submittingContact, setSubmittingContact] = useState(false);

  const filteredProjects =
    selectedFilter === 'All'
      ? projects
      : projects.filter((project) => project.category === selectedFilter);

  const filteredSkills =
    skillFilter === 'All'
      ? SKILLS
      : SKILLS.filter((skill) => skill.group === skillFilter);

  const handleContactSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setContactStatus(null);

    const errors: Record<string, string> = {};
    if (!name.trim()) {
      errors.name = 'Please enter your full name.';
    } else if (name.trim().length > 100) {
      errors.name = 'Full name must be 100 characters or fewer.';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!subject.trim()) {
      errors.subject = 'Please enter a subject.';
    } else if (subject.trim().length > 150) {
      errors.subject = 'Subject must be 150 characters or fewer.';
    }

    if (message.trim().length < 10) {
      errors.message = 'The message must contain at least 10 characters.';
    } else if (message.trim().length > 2000) {
      errors.message = 'The message must be 2000 characters or fewer.';
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    const openMailtoFallback = () => {
      const mailBody = `From: ${name.trim()} (${email.trim()})\n\n${message.trim()}`;
      const mailtoHref = `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject.trim())}&body=${encodeURIComponent(mailBody)}`;
      window.location.href = mailtoHref;
      setContactStatus({
        type: 'success',
        text: `Static hosting mode detected — opening your email client to send directly to ${PROFILE.email}.`,
      });
    };

    setSubmittingContact(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
        }),
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json') || res.status === 404 || res.status === 405) {
        openMailtoFallback();
        return;
      }
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setContactStatus({
          type: 'error',
          text: data.error ?? 'The message could not be submitted. Check all fields.',
        });
        return;
      }

      setContactStatus({
        type: 'success',
        text: data.message ?? 'Your message was submitted successfully.',
      });
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setFieldErrors({});
    } catch {
      openMailtoFallback();
    } finally {
      setSubmittingContact(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fcfdff] text-[#0f172a] dark:bg-[#090d16] dark:text-[#f1f5f9]">
      <Navbar onOpenAdmin={onOpenAdmin} theme={theme} onToggleTheme={onToggleTheme} />

      <main>
        {/* HERO — 3-Column Editorial Poster Composition */}
        <section id="home" className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 lg:px-8 lg:pt-14 lg:pb-24">
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left Column: Micro Metrics + Circular Seal + Oversized Serif Name */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col justify-between gap-10 lg:col-span-4"
            >
              <div className="space-y-8">
                <div className="grid grid-cols-2 gap-6 border-b border-slate-200 pb-6 dark:border-slate-800">
                  <div>
                    <p className="font-display text-2xl font-semibold text-blue-600 tabular-nums dark:text-blue-400">
                      24/7
                    </p>
                    <p className="mt-1 text-xs leading-snug text-slate-600 dark:text-slate-400">
                      Available for internships &amp; freelance builds
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-2xl font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                      {String(projects.length).padStart(2, '0')}+
                    </p>
                    <p className="mt-1 text-xs leading-snug text-slate-600 dark:text-slate-400">
                      Full-stack &amp; frontend projects shipped
                    </p>
                  </div>
                </div>

                {/* Circular Editorial Stamp */}
                <div className="flex items-center gap-4">
                  <div className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-lg shadow-blue-600/20">
                    <svg
                      viewBox="0 0 100 100"
                      className="animate-slow-spin h-full w-full p-1"
                      aria-hidden="true"
                    >
                      <defs>
                        <path
                          id="hero-seal-path"
                          d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
                        />
                      </defs>
                      <text className="fill-current font-mono text-[9.5px] font-semibold tracking-[0.22em] uppercase">
                        <textPath href="#hero-seal-path">
                          PORTFOLIO · {PROFILE.name.toUpperCase()} · CSE ·
                        </textPath>
                      </text>
                    </svg>
                    <span className="absolute font-display text-base font-bold">
                      {PROFILE.shortMark}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    <span className="font-semibold text-slate-900 dark:text-slate-200">
                      {PROFILE.location}
                    </span>
                    <br />
                    B.Sc. in Computer Science &amp; Engineering
                  </p>
                </div>
              </div>

              <div>
                <h1 className="font-display text-5xl leading-[0.94] font-semibold tracking-tight text-slate-950 uppercase sm:text-6xl lg:text-[64px] dark:text-white">
                  I AM
                  <span className="block text-blue-600 dark:text-blue-400">
                    {PROFILE.displayName}
                  </span>
                </h1>
              </div>
            </motion.div>

            {/* Center Column: Editorial Studio Portrait Frame */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-4"
            >
              <div className="relative flex h-full min-h-[380px] flex-col items-center justify-end overflow-hidden rounded-2xl border border-blue-200/80 bg-gradient-to-b from-[#e8f0ff] via-[#eef4ff] to-white px-6 pt-10 shadow-sm dark:border-blue-900/40 dark:from-[#13203d] dark:via-[#0f172a] dark:to-[#090d16]">
                <svg
                  viewBox="0 0 280 340"
                  className="h-auto w-full max-w-[260px]"
                  role="img"
                  aria-label={`${PROFILE.name} editorial developer silhouette`}
                >
                  <defs>
                    <linearGradient id="portrait-suit" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#1e3a8a" />
                      <stop offset="72%" stopColor="#1e293b" />
                      <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="studio-halo" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0.16" />
                    </linearGradient>
                  </defs>
                  {/* Subtle Architectural Studio Halo Rings */}
                  <circle cx="140" cy="112" r="92" fill="url(#studio-halo)" />
                  <circle
                    cx="140"
                    cy="112"
                    r="72"
                    fill="none"
                    stroke="#3b82f6"
                    strokeOpacity="0.28"
                    strokeWidth="1.25"
                    strokeDasharray="4 4"
                  />
                  {/* Tailored Navy Developer Silhouette */}
                  <circle cx="140" cy="96" r="44" fill="#172554" className="dark:fill-blue-400" />
                  <path
                    d="M52 330 C52 222, 86 168, 140 168 C194 168, 228 222, 228 330 Z"
                    fill="url(#portrait-suit)"
                  />
                  {/* Crisp Shirt Collar & Gold Accent Tie-Pin Detail */}
                  <path
                    d="M116 172 L140 202 L164 172"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.92"
                  />
                  <circle cx="140" cy="212" r="3" fill="#f59e0b" />
                  <text
                    x="140"
                    y="107"
                    textAnchor="middle"
                    className="fill-white font-display text-[28px] font-semibold tracking-wider dark:fill-slate-950"
                  >
                    {PROFILE.shortMark}
                  </text>
                </svg>

                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white via-white/85 to-transparent dark:from-[#090d16] dark:via-[#090d16]/85" />
              </div>
            </motion.div>

            {/* Right Column: Role + Studio Intro + CV Download + Theme + Socials */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col justify-between gap-8 lg:col-span-4 lg:pl-2"
            >
              <div>
                <p className="text-xs font-semibold tracking-wider text-blue-600 dark:text-blue-400">
                  Full-Stack Engineer
                </p>
                <h2 className="mt-2 font-display text-3xl leading-tight font-semibold text-slate-950 sm:text-4xl dark:text-white">
                  Web Developer &amp;
                  <span className="block text-indigo-600 italic dark:text-indigo-400">
                    UI Architect
                  </span>
                </h2>
              </div>

              <div className="space-y-4">
                <div className="h-0.5 w-10 rounded-full bg-blue-600 dark:bg-blue-400" />
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {PROFILE.intro}
                </p>
                <p className="font-display text-2xl leading-snug font-medium text-slate-950 dark:text-slate-100">
                  I Design &amp; Build Interfaces That Delight &amp; Perform
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={PROFILE.cvUrl}
                    download={PROFILE.cvFilename}
                    className="inline-flex h-10 items-center gap-2 rounded-full bg-blue-600 px-5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0 dark:bg-blue-500 dark:text-slate-950 dark:hover:bg-blue-400"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Download CV
                  </a>
                  <a
                    href="#contact"
                    className="inline-flex h-10 items-center justify-center rounded-full border border-slate-300 bg-white px-5 text-xs font-semibold text-slate-800 transition-colors hover:border-blue-400 hover:bg-blue-50/70 hover:text-blue-700 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-[#111827] dark:text-slate-100 dark:hover:border-blue-500 dark:hover:bg-slate-800"
                  >
                    Contact Me
                  </a>
                  <button
                    type="button"
                    onClick={onToggleTheme}
                    aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-800 transition-colors hover:border-blue-400 hover:bg-blue-50/70 dark:border-slate-700 dark:bg-[#111827] dark:text-slate-100 dark:hover:bg-slate-800"
                  >
                    {theme === 'dark' ? (
                      <Sun className="h-4 w-4 text-amber-400" />
                    ) : (
                      <Moon className="h-4 w-4 text-blue-600" />
                    )}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-600 dark:text-slate-400">
                  {PROFILE.socialLinks.map((social) => {
                    const isExternal = social.url.startsWith('http');
                    return (
                      <a
                        key={social.label}
                        href={social.url}
                        target={isExternal ? '_blank' : undefined}
                        rel={isExternal ? 'noopener noreferrer' : undefined}
                        className="decoration-blue-600 underline-offset-4 transition-colors hover:text-blue-600 hover:underline dark:decoration-blue-400 dark:hover:text-blue-400"
                      >
                        {social.label}
                      </a>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ABOUT ME — 3-Column Editorial Band */}
        <section
          id="about"
          className="border-y border-slate-200/80 bg-[#f2f6fc] py-20 dark:border-slate-800/80 dark:bg-[#0e1422]"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-stretch gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
            {/* Left Column: About + 2x2 Hairline Metrics */}
            <div className="flex flex-col justify-between gap-8 lg:col-span-4">
              <div>
                <h2 className="font-display text-4xl font-semibold tracking-tight text-slate-950 dark:text-white">
                  About Me
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {PROFILE.aboutTabs[aboutTab].paragraphs[0]}
                </p>
              </div>

              <div className="grid grid-cols-2 border-t border-slate-200 dark:border-slate-800">
                <div className="border-r border-b border-slate-200 py-5 pr-4 dark:border-slate-800">
                  <p className="font-display text-3xl font-semibold text-blue-600 tabular-nums dark:text-blue-400">
                    {String(projects.length).padStart(2, '0')}+
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    Live Projects
                  </p>
                </div>
                <div className="border-b border-slate-200 py-5 pl-5 dark:border-slate-800">
                  <p className="font-display text-3xl font-semibold text-indigo-600 tabular-nums dark:text-indigo-400">
                    {String(SKILLS.length).padStart(2, '0')}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    Core Skill Areas
                  </p>
                </div>
                <div className="border-r border-slate-200 py-5 pr-4 dark:border-slate-800">
                  <p className="font-display text-3xl font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                    100%
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    Responsive UI
                  </p>
                </div>
                <div className="py-5 pl-5">
                  <p className="font-display text-3xl font-semibold text-amber-600 dark:text-amber-400">
                    B.Sc.
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    CSE Candidate
                  </p>
                </div>
              </div>
            </div>

            {/* Center Column: Clean White Profile Focus Card */}
            <div className="lg:col-span-4">
              <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-7 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-display text-3xl font-semibold text-slate-950 tabular-nums dark:text-white">
                      2023–27
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Academic &amp; Full-Stack Engineering Track
                    </p>
                  </div>
                </div>

                <div className="my-8 flex flex-col items-center justify-center rounded-xl bg-gradient-to-br from-[#edf3ff] via-[#f0f7ff] to-[#f2fbf7] py-8 dark:from-[#16223d] dark:via-[#141d33] dark:to-[#112422]">
                  <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-md shadow-blue-600/20">
                    <span className="font-display text-3xl font-semibold">
                      {PROFILE.shortMark}
                    </span>
                  </div>
                  <p className="mt-4 font-display text-xl font-semibold text-slate-950 dark:text-white">
                    {PROFILE.name}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                    {PROFILE.location}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
                  <a
                    href={PROFILE.cvUrl}
                    download={PROFILE.cvFilename}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Download CV (PDF)
                  </a>
                  <span className="font-mono text-xs text-slate-400">PDF</span>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Career Objective Tabs + CTA */}
            <div className="flex flex-col justify-between gap-6 lg:col-span-4">
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-600/20">
                    <span className="font-display text-sm font-bold">{PROFILE.shortMark}</span>
                  </div>
                  <div className="flex gap-1.5" role="tablist" aria-label="About focus">
                    {(Object.keys(PROFILE.aboutTabs) as AboutTab[]).map((key, i) => {
                      const active = aboutTab === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setAboutTab(key)}
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                            active
                              ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/20 dark:bg-blue-500 dark:text-slate-950'
                              : 'border border-slate-300 bg-white text-slate-600 hover:border-blue-400 hover:text-blue-600 dark:border-slate-700 dark:bg-[#151e30] dark:text-slate-300'
                          }`}
                        >
                          0{i + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={aboutTab}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                  >
                    <h3 className="font-display text-2xl font-semibold text-slate-950 dark:text-white">
                      {PROFILE.aboutTabs[aboutTab].headline}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {PROFILE.aboutTabs[aboutTab].paragraphs[1]}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="flex items-center gap-4">
                <a
                  href="#contact"
                  className="inline-flex h-10 items-center justify-center rounded-full bg-blue-600 px-6 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700 dark:bg-blue-500 dark:text-slate-950 dark:hover:bg-blue-400"
                >
                  Let&apos;s Talk
                </a>
                <a
                  href="#education"
                  className="text-xs font-semibold text-blue-600 underline-offset-4 hover:underline dark:text-blue-400"
                >
                  View Education →
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* SELECTED PROJECTS — Staggered 2-Column Editorial Dual-Mockup Showcase */}
        <section id="projects" className="mx-auto max-w-6xl px-4 py-24 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl dark:text-white">
              Selected Projects
            </h2>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
              Problem, solution, tech stack, repository, and live preview for each build.
            </p>

            <div
              role="group"
              aria-label="Filter projects by category"
              className="mt-7 inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-[#f2f6fc] p-1.5 dark:border-slate-800 dark:bg-[#111827]"
            >
              {FILTER_OPTIONS.map((option) => {
                const active = selectedFilter === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setSelectedFilter(option)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/20 dark:bg-blue-500 dark:text-slate-950'
                        : 'text-slate-600 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          {projectsError ? (
            <div className="mt-12 rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center dark:border-rose-900/60 dark:bg-rose-950/30">
              <p className="text-sm font-semibold text-rose-800 dark:text-rose-200">
                {projectsError}
              </p>
              <button
                type="button"
                onClick={onRetryProjects}
                className="mt-4 inline-flex h-10 items-center rounded-full bg-blue-600 px-5 text-xs font-semibold text-white"
              >
                Retry Loading Projects
              </button>
            </div>
          ) : loadingProjects ? (
            <div className="mt-14 grid grid-cols-1 gap-10 md:grid-cols-2">
              {[1, 2].map((skeleton) => (
                <div
                  key={skeleton}
                  className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-[#111827]"
                />
              ))}
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="mt-14 rounded-2xl border border-slate-200 bg-[#f2f6fc] p-12 text-center dark:border-slate-800 dark:bg-[#111827]">
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                No projects match the selected category right now.
              </p>
            </div>
          ) : (
            <div className="mt-14 grid grid-cols-1 items-start gap-x-10 gap-y-12 md:grid-cols-2">
              {filteredProjects.map((project, index) => {
                const isStaggeredRight = index % 2 === 1;
                const hasGithub =
                  project.githubUrl.startsWith('https://') ||
                  project.githubUrl.startsWith('http://');
                const hasDemo =
                  project.projectUrl.startsWith('https://') ||
                  project.projectUrl.startsWith('http://');

                return (
                  <motion.article
                    key={project.id}
                    layout
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className={`group flex flex-col ${isStaggeredRight ? 'md:mt-14' : ''}`}
                  >
                    <div className="overflow-hidden rounded-xl border border-slate-200/90 shadow-sm transition-shadow duration-300 group-hover:shadow-md dark:border-slate-800">
                      <ProjectVisual
                        title={project.title}
                        category={project.category}
                        imageUrl={project.imageUrl}
                        previewVariant={project.previewVariant}
                        className="h-64 w-full sm:h-72"
                      />
                    </div>

                    <div className="mt-5">
                      <h3 className="font-display text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
                        {project.title}
                      </h3>

                      <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-blue-600 dark:text-blue-400">
                          {project.category}
                        </span>
                        <span aria-hidden="true"> · </span>
                        <span className="font-mono">{project.technologies}</span>
                      </p>

                      <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {project.description}
                      </p>

                      {project.problem && (
                        <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          <strong className="font-semibold text-amber-700 dark:text-amber-400">
                            Problem:{' '}
                          </strong>
                          {project.problem}
                        </p>
                      )}

                      {project.solution && (
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          <strong className="font-semibold text-emerald-700 dark:text-emerald-400">
                            Solution:{' '}
                          </strong>
                          {project.solution}
                        </p>
                      )}

                      <div className="mt-5 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setActiveProject(project)}
                          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-900 transition-colors hover:border-blue-600 hover:bg-blue-600 hover:text-white dark:border-slate-700 dark:bg-[#111827] dark:text-slate-100 dark:hover:border-blue-500 dark:hover:bg-blue-500 dark:hover:text-slate-950"
                        >
                          Project Details
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>

                        {hasGithub && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-9 items-center gap-1.5 text-xs font-semibold text-slate-600 underline-offset-4 hover:text-blue-600 hover:underline dark:text-slate-400 dark:hover:text-blue-400"
                          >
                            <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
                            GitHub
                          </a>
                        )}

                        {hasDemo && (
                          <a
                            href={project.projectUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-9 items-center gap-1 text-xs font-semibold text-blue-600 underline-offset-4 hover:underline dark:text-blue-400"
                          >
                            Live Demo
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}

          {/* Centered Circular Stamp Action */}
          <div className="mt-14 flex justify-center">
            <a
              href="#contact"
              className="inline-flex h-20 w-20 flex-col items-center justify-center rounded-full border border-blue-200 bg-blue-50/70 text-center text-xs font-semibold text-blue-700 transition-colors hover:border-blue-600 hover:bg-blue-600 hover:text-white dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-300 dark:hover:border-blue-500 dark:hover:bg-blue-500 dark:hover:text-slate-950"
            >
              <span>Discuss</span>
              <span>Work</span>
            </a>
          </div>
        </section>

        {/* SKILLS GRID — Clean Color-Coded Matrix inside Cool-Tinted Band */}
        <section
          id="skills"
          className="border-t border-slate-200/80 bg-[#f2f6fc] py-20 dark:border-slate-800/80 dark:bg-[#0e1422]"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
                Technical Stack &amp; Skills
              </h2>
              <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400">
                Programming languages, frontend, backend, relational databases, and workflow tools.
              </p>

              <div
                role="group"
                aria-label="Filter technical skills"
                className="mt-6 inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white p-1.5 dark:border-slate-800 dark:bg-[#111827]"
              >
                {SKILL_FILTERS.map((group) => {
                  const active = skillFilter === group;
                  return (
                    <button
                      key={group}
                      type="button"
                      onClick={() => setSkillFilter(group)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/20 dark:bg-blue-500 dark:text-slate-950'
                          : 'text-slate-600 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400'
                      }`}
                    >
                      {group}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800 dark:bg-[#111827]">
              {filteredSkills.map((skill) => {
                const accent = SKILL_ACCENTS[skill.group];
                return (
                  <article
                    key={skill.number}
                    className="flex flex-col justify-between border-b border-slate-200 p-6 sm:border-r dark:border-slate-800"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs">
                        <span className={`font-semibold ${accent.label}`}>{skill.group}</span>
                        <span className="font-mono font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                          {skill.level}%
                        </span>
                      </div>
                      <h3 className="mt-3 font-display text-xl font-semibold text-slate-950 dark:text-white">
                        {skill.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {skill.description}
                      </p>
                    </div>

                    <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full ${accent.bar}`}
                        style={{ width: `${skill.level}%` }}
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* CREDENTIALS — Education, Experience & Certifications */}
        <section
          id="education"
          className="border-t border-slate-200/80 bg-[#f2f6fc] py-20 dark:border-slate-800/80 dark:bg-[#0e1422]"
        >
          <div className="mx-auto max-w-6xl space-y-16 px-4 sm:px-6 lg:px-8">
            {/* Education */}
            <div>
              <div className="text-center">
                <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
                  Education &amp; Academic Track
                </h2>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
                {EDUCATION.map((edu) => (
                  <article
                    key={edu.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 transition-colors hover:border-blue-300 dark:border-slate-800 dark:bg-[#111827] dark:hover:border-blue-700"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/20">
                          <GraduationCap className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                          {edu.dates}
                        </span>
                      </div>

                      <h3 className="mt-5 font-display text-2xl font-semibold text-slate-950 dark:text-white">
                        {edu.degree}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-blue-600 dark:text-blue-400">
                        {edu.institution} · {edu.status}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {edu.highlights}
                      </p>
                    </div>

                    <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-200">
                        Relevant Coursework
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {edu.coursework.join(' · ')}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {/* Experience */}
            <div id="experience">
              <div className="text-center">
                <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
                  Experience &amp; Contributions
                </h2>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
                {EXPERIENCE.map((exp) => (
                  <article
                    key={exp.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 transition-colors hover:border-emerald-300 dark:border-slate-800 dark:bg-[#111827] dark:hover:border-emerald-700"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-600/20">
                          <Briefcase className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                          {exp.dates}
                        </span>
                      </div>

                      <p className="mt-4 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        {exp.type} · {exp.organization}
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-semibold text-slate-950 dark:text-white">
                        {exp.role}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {exp.summary}
                      </p>
                    </div>

                    <ul className="mt-5 space-y-2 border-t border-slate-200 pt-4 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
                      {exp.contributions.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600 dark:bg-emerald-400"
                            aria-hidden="true"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </div>

            {/* Certifications */}
            <div id="certifications">
              <div className="text-center">
                <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
                  Certifications
                </h2>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
                {CERTIFICATIONS.map((cert) => (
                  <article
                    key={cert.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 transition-colors hover:border-amber-300 dark:border-slate-800 dark:bg-[#111827] dark:hover:border-amber-700"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-600 text-white shadow-sm shadow-amber-600/20">
                          <Award className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                          {cert.date}
                        </span>
                      </div>

                      <h3 className="mt-5 font-display text-2xl font-semibold text-slate-950 dark:text-white">
                        {cert.title}
                      </h3>
                      <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                        <span className="font-semibold text-amber-700 dark:text-amber-400">
                          {cert.issuer}
                        </span>{' '}
                        · <span className="font-mono">{cert.credentialId}</span>
                      </p>
                    </div>

                    <div className="mt-6 border-t border-slate-200 pt-4 dark:border-slate-800">
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 underline-offset-4 hover:underline dark:text-blue-400"
                      >
                        View Credential
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CONTACT — "Want To Discuss With Me?" Minimalist Underline Form */}
        <section
          id="contact"
          className="border-t border-slate-200 bg-[#ebf1fa] py-24 dark:border-slate-800 dark:bg-[#0b101b]"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-14 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="flex flex-col justify-between gap-10 lg:col-span-5">
              <div>
                <h2 className="font-display text-4xl leading-tight font-semibold tracking-tight text-slate-950 sm:text-5xl dark:text-white">
                  Want To Discuss
                  <span className="block text-blue-600 dark:text-blue-400">With Me?</span>
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Have a website idea, internship opportunity, or full-stack project? Reach out
                  directly or submit the form.
                </p>
              </div>

              <div className="space-y-4 border-t border-slate-200/90 pt-6 text-sm dark:border-slate-800">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Direct Email</p>
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="mt-0.5 inline-flex items-center gap-2 font-semibold text-blue-600 hover:underline dark:text-blue-400"
                  >
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    {PROFILE.email}
                  </a>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Location</p>
                  <p className="mt-0.5 font-semibold text-slate-950 dark:text-white">
                    {PROFILE.location}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-semibold">
                  {PROFILE.socialLinks.map((social) => (
                    <a
                      key={social.label}
                      href={social.url}
                      target={social.url.startsWith('http') ? '_blank' : undefined}
                      rel={social.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="text-slate-700 underline-offset-4 hover:text-blue-600 hover:underline dark:text-slate-300 dark:hover:text-blue-400"
                    >
                      {social.label}
                    </a>
                  ))}
                  <a
                    href={PROFILE.cvUrl}
                    download={PROFILE.cvFilename}
                    className="text-blue-600 underline-offset-4 hover:underline dark:text-blue-400"
                  >
                    Download CV
                  </a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="font-display text-2xl leading-snug font-medium text-slate-950 sm:text-3xl dark:text-white">
                Let&apos;s Talk! Don&apos;t hesitate to reach out and share details about your
                project.
              </p>

              <form onSubmit={handleContactSubmit} noValidate className="mt-8 space-y-6">
                {contactStatus && (
                  <div
                    role="alert"
                    className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm font-semibold ${
                      contactStatus.type === 'success'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200'
                        : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200'
                    }`}
                  >
                    {contactStatus.type === 'success' ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    ) : (
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    )}
                    <span>{contactStatus.text}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      maxLength={100}
                      autoComplete="name"
                      placeholder="Enter your name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      aria-invalid={Boolean(fieldErrors.name)}
                      className={`mt-1 h-11 w-full border-b bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400 dark:text-white ${
                        fieldErrors.name
                          ? 'border-rose-500'
                          : 'border-slate-300 focus:border-blue-600 dark:border-slate-700 dark:focus:border-blue-400'
                      }`}
                    />
                    {fieldErrors.name && (
                      <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      maxLength={150}
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      aria-invalid={Boolean(fieldErrors.email)}
                      className={`mt-1 h-11 w-full border-b bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400 dark:text-white ${
                        fieldErrors.email
                          ? 'border-rose-500'
                          : 'border-slate-300 focus:border-blue-600 dark:border-slate-700 dark:focus:border-blue-400'
                      }`}
                    />
                    {fieldErrors.email && (
                      <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Project Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    maxLength={150}
                    placeholder="Portfolio website, internship, or web app"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.subject)}
                    className={`mt-1 h-11 w-full border-b bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400 dark:text-white ${
                      fieldErrors.subject
                        ? 'border-rose-500'
                        : 'border-slate-300 focus:border-blue-600 dark:border-slate-700 dark:focus:border-blue-400'
                    }`}
                  />
                  {fieldErrors.subject && (
                    <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                      {fieldErrors.subject}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Project Details
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    minLength={10}
                    maxLength={2000}
                    placeholder="Share your goals, timeline, or question..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.message)}
                    className={`mt-1 w-full border-b bg-transparent py-2.5 text-sm text-slate-950 outline-none placeholder:text-slate-400 dark:text-white ${
                      fieldErrors.message
                        ? 'border-rose-500'
                        : 'border-slate-300 focus:border-blue-600 dark:border-slate-700 dark:focus:border-blue-400'
                    }`}
                  />
                  {fieldErrors.message && (
                    <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                      {fieldErrors.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submittingContact}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-blue-600 px-7 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700 disabled:opacity-60 dark:bg-blue-500 dark:text-slate-950 dark:hover:bg-blue-400"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  {submittingContact ? 'Sending…' : 'Send a Message'}
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>

      {/* MINIMAL EDITORIAL FOOTER */}
      <footer className="border-t border-slate-200 bg-[#fcfdff] py-8 dark:border-slate-800 dark:bg-[#090d16]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <a
              href="#home"
              className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white"
            >
              {PROFILE.displayName}
              <span className="text-blue-600 dark:text-blue-400">.</span>
            </a>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              © {new Date().getFullYear()} {PROFILE.name}
            </span>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-5 text-xs font-semibold text-slate-600 dark:text-slate-400"
          >
            <a href="#about" className="hover:text-blue-600 dark:hover:text-blue-400">
              About
            </a>
            <a href="#projects" className="hover:text-blue-600 dark:hover:text-blue-400">
              Projects
            </a>
            <a href="#education" className="hover:text-blue-600 dark:hover:text-blue-400">
              Education
            </a>
            <a href="#experience" className="hover:text-blue-600 dark:hover:text-blue-400">
              Experience
            </a>
            <a href="#certifications" className="hover:text-blue-600 dark:hover:text-blue-400">
              Certifications
            </a>
            <a
              href={PROFILE.cvUrl}
              download={PROFILE.cvFilename}
              className="text-blue-600 hover:underline dark:text-blue-400"
            >
              CV (PDF)
            </a>
          </nav>

          <a
            href="#home"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
          >
            Back to top
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </footer>

      <ProjectLightbox project={activeProject} onClose={() => setActiveProject(null)} />
    </div>
  );
}
