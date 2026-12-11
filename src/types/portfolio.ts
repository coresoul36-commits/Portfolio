export type ProjectCategory = 'Frontend' | 'Full Stack' | 'Web Application';

export type PreviewVariant = 'ecommerce' | 'university' | 'weather' | 'custom';

export interface Project {
  id: number;
  title: string;
  category: ProjectCategory;
  description: string;
  problem: string;
  solution: string;
  technologies: string;
  githubUrl: string;
  projectUrl: string;
  imageUrl: string;
  previewVariant: PreviewVariant;
  createdAt: string;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface AdminStatus {
  requiresSetup: boolean;
  hasEnvPasscode: boolean;
}
