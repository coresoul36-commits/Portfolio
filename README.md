# Md Ziad Hossain — Personal Portfolio Website

A responsive, full-stack personal portfolio website built with React, TypeScript, Tailwind CSS, Express, and SQLite.

## Features

- **Home / Hero**: Editorial intro, studio showcase, social links, direct CV download (`/resume.pdf`), and Light/Dark mode toggle.
- **About**: Interactive biography, career objective, tooling overview, and academic foundation.
- **Skills**: Filterable across Programming Languages, Frontend, Backend, Databases, and Tools.
- **Featured Projects**: Bento showcase with category filtering, Problem/Solution breakdowns, GitHub & Live Demo links, and detail lightbox.
- **Education, Experience & Certifications**: Dedicated academic background, internships/volunteering, and verified credential links.
- **Contact Form & Admin CMS**: Server-validated contact submissions and a protected Admin Portal (`/admin`) to add/edit/delete projects and manage visitor messages.

## Getting Started

```bash
npm install
npm run dev
```

For a production build:

```bash
npm run build
npm start
```

## Updating Content

- **Profile, Skills, Education, Experience, Certifications**: Edit `src/data/profile.ts`.
- **Static Projects Fallback (for Vercel)**: Edit `src/data/projects.ts`.
- **CV / Résumé PDF**: Replace `public/resume.pdf` with your updated PDF.
- **Favicon**: Replace `public/favicon.svg`.
- **Projects & Messages (Full-Stack Node Mode)**: Manage live via the **Admin Portal** (`/admin`).

## Deploying to Vercel

- Framework Preset: **Vite** (`npm run build`, output directory `dist`).
- `vercel.json` is preconfigured for SPA route rewrites while preserving static assets (`/resume.pdf`, `/favicon.svg`) and `/api/*`.
- On static Vercel deployments without a Node server, projects render from `src/data/projects.ts` and the contact form falls back to `mailto:`.

## Environment Variables

Copy `.env.example` if configuring locally:

- `ADMIN_PASSCODE` (optional): Set a server-side admin passcode in production or AI Studio Secrets. If unset, the Admin Portal prompts you to claim an initial administrator account on first run.
