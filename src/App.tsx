import { useCallback, useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { PortfolioView } from './components/PortfolioView';
import { DEFAULT_PROJECTS } from './data/projects';
import type { Project } from './types/portfolio';

type AppRoute = 'portfolio' | 'admin';

function getInitialTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem('portfolio-theme');
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'light';
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    window.location.pathname === '/admin' ? 'admin' : 'portfolio'
  );
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);

  const [projects, setProjects] = useState<Project[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [projectsError, setProjectsError] = useState('');

  // Keep bearer token strictly in React memory (never persisted to browser storage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminUsername, setAdminUsername] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('portfolio-theme', theme);
    } catch {
      // Ignore storage write errors
    }
  }, [theme]);

  useEffect(() => {
    const handlePopState = () => {
      setRoute(window.location.pathname === '/admin' ? 'admin' : 'portfolio');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute) => {
    setRoute(nextRoute);
    const targetPath = nextRoute === 'admin' ? '/admin' : '/';
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const fetchProjects = useCallback(async () => {
    setLoadingProjects(true);
    setProjectsError('');
    try {
      const res = await fetch('/api/projects');
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        setProjects(DEFAULT_PROJECTS);
        return;
      }
      const data = (await res.json()) as { projects?: Project[] };
      setProjects(Array.isArray(data.projects) ? data.projects : DEFAULT_PROJECTS);
    } catch {
      setProjects(DEFAULT_PROJECTS);
    } finally {
      setLoadingProjects(false);
    }
  }, []);

  useEffect(() => {
    void fetchProjects();
  }, [fetchProjects]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleLogout = useCallback(async () => {
    const currentToken = adminToken;
    setAdminToken(null);
    setAdminUsername(null);
    if (currentToken) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${currentToken}` },
        });
      } catch {
        // Token already cleared from memory
      }
    }
  }, [adminToken]);

  if (route === 'admin') {
    return (
      <AdminDashboard
        token={adminToken}
        adminUsername={adminUsername}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onLoginSuccess={(token, user) => {
          setAdminToken(token);
          setAdminUsername(user);
        }}
        onLogout={() => void handleLogout()}
        onBackToPortfolio={() => navigate('portfolio')}
        onProjectsChanged={() => void fetchProjects()}
      />
    );
  }

  return (
    <PortfolioView
      projects={projects}
      loadingProjects={loadingProjects}
      projectsError={projectsError}
      onRetryProjects={() => void fetchProjects()}
      onOpenAdmin={() => navigate('admin')}
      theme={theme}
      onToggleTheme={handleToggleTheme}
    />
  );
}
