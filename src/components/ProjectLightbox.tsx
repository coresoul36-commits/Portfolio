import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ExternalLink, GitBranch, X } from 'lucide-react';
import type { Project } from '../types/portfolio';
import { ProjectVisual } from './ProjectVisual';

interface ProjectLightboxProps {
  project: Project | null;
  onClose: () => void;
}

export function ProjectLightbox({ project, onClose }: ProjectLightboxProps) {
  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  const hasExternalUrl =
    project !== null &&
    (project.projectUrl.startsWith('https://') || project.projectUrl.startsWith('http://'));

  const hasGithubUrl =
    project !== null &&
    (project.githubUrl.startsWith('https://') || project.githubUrl.startsWith('http://'));

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="lightbox-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-project-title"
          onClick={onClose}
        >
          <motion.div
            key={project.id}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0f172a]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="absolute top-4 right-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-800 transition-colors hover:border-blue-300 hover:bg-blue-50 dark:border-slate-700 dark:bg-[#1e293b]/95 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>

            <ProjectVisual
              title={project.title}
              category={project.category}
              imageUrl={project.imageUrl}
              previewVariant={project.previewVariant}
              className="h-60 w-full sm:h-68"
            />

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-blue-600 dark:text-blue-400">
                  {project.category}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{project.technologies}</span>
              </div>

              <h3
                id="lightbox-project-title"
                className="mt-2 font-display text-3xl font-semibold tracking-tight text-slate-950 dark:text-white"
              >
                {project.title}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                {project.description}
              </p>

              {(project.problem || project.solution) && (
                <div className="mt-6 grid grid-cols-1 gap-5 border-t border-slate-200 pt-5 sm:grid-cols-2 dark:border-slate-800">
                  {project.problem && (
                    <div>
                      <p className="text-xs font-semibold tracking-wide text-amber-700 uppercase dark:text-amber-400">
                        Problem
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                        {project.problem}
                      </p>
                    </div>
                  )}
                  {project.solution && (
                    <div>
                      <p className="text-xs font-semibold tracking-wide text-emerald-700 uppercase dark:text-emerald-400">
                        Solution
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                        {project.solution}
                      </p>
                    </div>
                  )}
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5 dark:border-slate-800">
                <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                  Added {new Date(project.createdAt).toLocaleDateString()}
                </span>

                <div className="flex flex-wrap items-center gap-3">
                  {hasGithubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-800 transition-colors hover:border-blue-300 hover:bg-blue-50/70 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-[#1e293b] dark:text-slate-100 dark:hover:bg-slate-800"
                    >
                      <GitBranch className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                      GitHub Repo
                    </a>
                  )}

                  {hasExternalUrl ? (
                    <a
                      href={project.projectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center gap-2 rounded-full bg-blue-600 px-5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0 dark:bg-blue-500 dark:text-slate-950 dark:hover:bg-blue-400"
                    >
                      Live Demo
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex h-10 items-center rounded-full bg-blue-600 px-5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0 dark:bg-blue-500 dark:text-slate-950 dark:hover:bg-blue-400"
                    >
                      Close Preview
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
