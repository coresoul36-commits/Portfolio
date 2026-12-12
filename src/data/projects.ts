import type { Project } from '../types/portfolio';

export const DEFAULT_PROJECTS: Project[] = [
  {
    id: 1,
    title: 'E-Commerce Website',
    category: 'Full Stack',
    description:
      'A responsive online store with product listings, dynamic cart management, checkout flow, and order administration.',
    problem:
      'Small retail shops often struggle to manage product catalogs, cart state, and incoming customer orders in one responsive web interface.',
    solution:
      'Built a full-stack storefront with dynamic catalog filtering, session-backed cart updates, and an admin order dashboard powered by prepared SQL statements.',
    technologies: 'HTML, CSS, JavaScript, PHP, MySQL',
    githubUrl: 'https://github.com/md-ziad-hossain',
    projectUrl: '#',
    imageUrl: '',
    previewVariant: 'ecommerce',
    createdAt: '2025-01-15T00:00:00.000Z',
  },
  {
    id: 2,
    title: 'University Management System',
    category: 'Web Application',
    description:
      'A web application for managing student information, courses, attendance tracking, and structured academic records.',
    problem:
      'Manual spreadsheets for student profiles, course registration, and attendance tracking introduce errors and slow down department reporting.',
    solution:
      'Engineered a normalized relational database schema paired with role-gated PHP and JavaScript workflows for instant student and attendance lookups.',
    technologies: 'PHP, MySQL, JavaScript',
    githubUrl: 'https://github.com/md-ziad-hossain',
    projectUrl: '#',
    imageUrl: '',
    previewVariant: 'university',
    createdAt: '2025-02-10T00:00:00.000Z',
  },
  {
    id: 3,
    title: 'Weather Dashboard',
    category: 'Frontend',
    description:
      'A clean forecast dashboard presenting live conditions, weekly projections, and responsive atmospheric metrics.',
    problem:
      'Many weather interfaces overwhelm users with cluttered metrics that break down on smaller mobile screens.',
    solution:
      'Designed a clean, high-contrast forecast interface displaying real-time temperature trends, weekly outlooks, and responsive metric cards.',
    technologies: 'HTML, CSS, JavaScript',
    githubUrl: 'https://github.com/md-ziad-hossain',
    projectUrl: '#',
    imageUrl: '',
    previewVariant: 'weather',
    createdAt: '2025-03-05T00:00:00.000Z',
  },
];
