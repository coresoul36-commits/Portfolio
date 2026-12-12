import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Lock,
  LogOut,
  Mail,
  MailOpen,
  Moon,
  Pencil,
  Plus,
  Sun,
  Trash2,
} from 'lucide-react';
import type { AdminStatus, ContactMessage, Project, ProjectCategory } from '../types/portfolio';

interface AdminDashboardProps {
  token: string | null;
  adminUsername: string | null;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onLoginSuccess: (token: string, username: string) => void;
  onLogout: () => void;
  onBackToPortfolio: () => void;
  onProjectsChanged: () => void;
}

const CATEGORIES: ProjectCategory[] = ['Frontend', 'Full Stack', 'Web Application'];

export function AdminDashboard({
  token,
  adminUsername,
  theme,
  onToggleTheme,
  onLoginSuccess,
  onLogout,
  onBackToPortfolio,
  onProjectsChanged,
}: AdminDashboardProps) {
  const [status, setStatus] = useState<AdminStatus | null>(null);
  const [statusError, setStatusError] = useState('');

  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [projects, setProjects] = useState<Project[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dashboardNotice, setDashboardNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ProjectCategory>('Full Stack');
  const [description, setDescription] = useState('');
  const [problem, setProblem] = useState('');
  const [solution, setSolution] = useState('');
  const [technologies, setTechnologies] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [projectUrl, setProjectUrl] = useState('#');
  const [imageUrl, setImageUrl] = useState('');
  const [savingProject, setSavingProject] = useState(false);

  const [confirmDeleteProjectId, setConfirmDeleteProjectId] = useState<number | null>(null);
  const [confirmDeleteMessageId, setConfirmDeleteMessageId] = useState<number | null>(null);

  const loadStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/status');
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        throw new Error(
          'Admin CMS requires the Node.js & SQLite server (npm start). On static hosting such as Vercel, the public portfolio remains active while admin editing is disabled.'
        );
      }
      const data = (await res.json()) as AdminStatus;
      setStatus(data);
    } catch (err) {
      setStatusError(
        err instanceof Error
          ? err.message
          : 'Unable to reach the admin backend server.'
      );
    }
  }, []);

  const loadOverview = useCallback(async () => {
    if (!token) return;
    setLoadingData(true);
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      if (!res.ok) throw new Error('Failed to load dashboard data.');
      const data = (await res.json()) as { projects: Project[]; messages: ContactMessage[] };
      setProjects(data.projects);
      setMessages(data.messages);
    } catch (err) {
      setDashboardNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to load dashboard records.',
      });
    } finally {
      setLoadingData(false);
    }
  }, [token, onLogout]);

  useEffect(() => {
    if (!token) {
      void loadStatus();
    } else {
      void loadOverview();
    }
  }, [token, loadStatus, loadOverview]);

  const handleSetupSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (username.trim().length < 3) {
      setAuthError('Username must be at least 3 characters.');
      return;
    }
    if (password.length < 8) {
      setAuthError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = (await res.json()) as { token?: string; username?: string; error?: string };
      if (!res.ok || !data.token || !data.username) {
        setAuthError(data.error ?? 'Could not complete administrator setup.');
        return;
      }
      setPassword('');
      setConfirmPassword('');
      onLoginSuccess(data.token, data.username);
    } catch {
      setAuthError('Network error while saving administrator credentials.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = (await res.json()) as { token?: string; username?: string; error?: string };
      if (!res.ok || !data.token || !data.username) {
        setAuthError(data.error ?? 'Invalid username or password.');
        return;
      }
      setPassword('');
      onLoginSuccess(data.token, data.username);
    } catch {
      setAuthError('Network error while signing in.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const resetProjectForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('Full Stack');
    setDescription('');
    setProblem('');
    setSolution('');
    setTechnologies('');
    setGithubUrl('');
    setProjectUrl('#');
    setImageUrl('');
  };

  const handleEditProject = (project: Project) => {
    setEditingId(project.id);
    setTitle(project.title);
    setCategory(project.category);
    setDescription(project.description);
    setProblem(project.problem || '');
    setSolution(project.solution || '');
    setTechnologies(project.technologies);
    setGithubUrl(project.githubUrl || '');
    setProjectUrl(project.projectUrl || '#');
    setImageUrl(project.imageUrl || '');
    setDashboardNotice(null);
  };

  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setDashboardNotice(null);
    setSavingProject(true);

    try {
      const endpoint = editingId ? `/api/admin/projects/${editingId}` : '/api/admin/projects';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          category,
          description,
          problem,
          solution,
          technologies,
          githubUrl,
          projectUrl,
          imageUrl,
        }),
      });

      const data = (await res.json()) as { project?: Project; error?: string };
      if (res.status === 401) {
        onLogout();
        return;
      }
      if (!res.ok || !data.project) {
        setDashboardNotice({ type: 'error', text: data.error ?? 'Failed to save project.' });
        return;
      }

      if (editingId) {
        setProjects((prev) => prev.map((p) => (p.id === editingId ? data.project! : p)));
        setDashboardNotice({ type: 'success', text: 'Project updated successfully.' });
      } else {
        setProjects((prev) => [data.project!, ...prev]);
        setDashboardNotice({ type: 'success', text: 'New project added to portfolio.' });
      }
      resetProjectForm();
      onProjectsChanged();
    } catch {
      setDashboardNotice({ type: 'error', text: 'Network error while saving project.' });
    } finally {
      setSavingProject(false);
    }
  };

  const handleDeleteProject = async (id: number) => {
    if (!token) return;
    setDashboardNotice(null);
    try {
      const res = await fetch(`/api/admin/projects/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      if (!res.ok) {
        setDashboardNotice({ type: 'error', text: 'Could not delete project.' });
        return;
      }
      setProjects((prev) => prev.filter((p) => p.id !== id));
      setConfirmDeleteProjectId(null);
      if (editingId === id) resetProjectForm();
      setDashboardNotice({ type: 'success', text: 'Project removed from database.' });
      onProjectsChanged();
    } catch {
      setDashboardNotice({ type: 'error', text: 'Network error while deleting project.' });
    }
  };

  const handleToggleMessageRead = async (msg: ContactMessage) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/messages/${msg.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isRead: !msg.isRead }),
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = (await res.json()) as { message?: ContactMessage };
      if (res.ok && data.message) {
        setMessages((prev) => prev.map((m) => (m.id === msg.id ? data.message! : m)));
      }
    } catch {
      setDashboardNotice({ type: 'error', text: 'Could not update message status.' });
    }
  };

  const handleDeleteMessage = async (id: number) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/messages/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      if (!res.ok) {
        setDashboardNotice({ type: 'error', text: 'Could not delete message.' });
        return;
      }
      setMessages((prev) => prev.filter((m) => m.id !== id));
      setConfirmDeleteMessageId(null);
      setDashboardNotice({ type: 'success', text: 'Visitor message deleted.' });
    } catch {
      setDashboardNotice({ type: 'error', text: 'Network error while deleting message.' });
    }
  };

  const unreadCount = messages.filter((m) => !m.isRead).length;

  if (!token) {
    return (
      <div className="min-h-screen bg-[#f2f6fc] px-4 py-12 dark:bg-[#090d16]">
        <div className="mx-auto max-w-md">
          <div className="mb-8 flex items-center justify-between">
            <button
              type="button"
              onClick={onBackToPortfolio}
              className="inline-flex h-10 items-center gap-2 text-sm font-semibold text-neutral-600 transition-colors hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Portfolio
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#2c283a] dark:bg-[#16141f] dark:text-slate-200"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-[#2a2738] dark:bg-[#16141f]">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-blue-600 dark:text-blue-400">
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>Portfolio CMS</span>
            </div>

            {statusError ? (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{statusError}</span>
              </div>
            ) : !status ? (
              <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">Checking administrator status…</p>
            ) : status.requiresSetup ? (
              <>
                <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                  Claim Admin Access
                </h1>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  Create your administrator credentials to manage portfolio projects and visitor enquiries.
                </p>

                {authError && (
                  <div
                    role="alert"
                    className="mt-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-200"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{authError}</span>
                  </div>
                )}

                <form onSubmit={handleSetupSubmit} className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="setup-username"
                      className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                    >
                      Username
                    </label>
                    <input
                      id="setup-username"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      autoComplete="username"
                      required
                      className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 dark:border-[#2e2a3d] dark:bg-[#0f0e16] dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="setup-password"
                      className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                    >
                      Password (min. 8 characters)
                    </label>
                    <input
                      id="setup-password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="new-password"
                      required
                      minLength={8}
                      className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 dark:border-[#2e2a3d] dark:bg-[#0f0e16] dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="setup-confirm"
                      className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                    >
                      Confirm Password
                    </label>
                    <input
                      id="setup-confirm"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      autoComplete="new-password"
                      required
                      minLength={8}
                      className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 dark:border-[#2e2a3d] dark:bg-[#0f0e16] dark:text-slate-100"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-700 dark:bg-blue-500 dark:text-slate-950 dark:hover:bg-blue-400 disabled:opacity-60"
                  >
                    {authSubmitting ? 'Creating Admin Account…' : 'Set Admin Password'}
                  </button>
                </form>
              </>
            ) : (
              <>
                <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                  Admin Sign In
                </h1>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  Sign in to add or update portfolio projects and review visitor messages.
                </p>

                {authError && (
                  <div
                    role="alert"
                    className="mt-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-200"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{authError}</span>
                  </div>
                )}

                <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="login-username"
                      className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                    >
                      Username
                    </label>
                    <input
                      id="login-username"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      autoComplete="username"
                      required
                      className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 dark:border-[#2e2a3d] dark:bg-[#0f0e16] dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="login-password"
                      className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                    >
                      {status.hasEnvPasscode ? 'Admin Passcode' : 'Password'}
                    </label>
                    <input
                      id="login-password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="current-password"
                      required
                      className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 dark:border-[#2e2a3d] dark:bg-[#0f0e16] dark:text-slate-100"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-700 dark:bg-blue-500 dark:text-slate-950 dark:hover:bg-blue-400 disabled:opacity-60"
                  >
                    {authSubmitting ? 'Signing In…' : 'Sign In'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f2f6fc] pb-16 dark:bg-[#090d16]">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-[#f2f6fc]/90 backdrop-blur-md dark:border-slate-800 dark:bg-[#090d16]/90">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 dark:text-slate-100">
              Admin Dashboard
            </span>
            <span className="hidden text-xs font-medium text-slate-500 sm:inline dark:text-slate-400">
              Signed in as {adminUsername ?? 'admin'}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#2c283a] dark:bg-[#16141f] dark:text-slate-200"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onBackToPortfolio}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-[#2c283a] dark:bg-[#16141f] dark:text-slate-200 dark:hover:bg-[#1f1c2b]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              View Website
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-3.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0 dark:bg-blue-500 dark:text-slate-950 dark:hover:bg-blue-400"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto mt-8 max-w-6xl space-y-8 px-4 sm:px-6 lg:px-8">
        {dashboardNotice && (
          <div
            role="alert"
            className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-semibold ${
              dashboardNotice.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200'
                : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200'
            }`}
          >
            {dashboardNotice.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{dashboardNotice.text}</span>
          </div>
        )}

        <section aria-label="Dashboard summary" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-[#2a2738] dark:bg-[#16141f]">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total Projects</p>
            <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
              {projects.length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-[#2a2738] dark:bg-[#16141f]">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total Messages</p>
            <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
              {messages.length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-[#2a2738] dark:bg-[#16141f]">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Unread Messages</p>
            <p className="mt-2 font-display text-3xl font-bold text-blue-600 tabular-nums dark:text-blue-400">
              {unreadCount}
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-[#2a2738] dark:bg-[#16141f]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5 dark:border-[#2a2738]">
            <div>
              <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                {editingId ? 'Edit Content' : 'New Content'}
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-slate-100">
                {editingId ? 'Update Project' : 'Add Project'}
              </h2>
            </div>

            {editingId && (
              <button
                type="button"
                onClick={resetProjectForm}
                className="inline-flex h-9 items-center rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#2e2a3d] dark:text-slate-200 dark:hover:bg-[#221f2e]"
              >
                Cancel Editing
              </button>
            )}
          </div>

          <form onSubmit={handleSaveProject} className="mt-6 space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="project-title"
                  className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                >
                  Project Title
                </label>
                <input
                  id="project-title"
                  type="text"
                  maxLength={120}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 dark:border-[#2e2a3d] dark:bg-[#0f0e16] dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="project-category"
                  className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                >
                  Category
                </label>
                <select
                  id="project-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ProjectCategory)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 dark:border-[#2e2a3d] dark:bg-[#0f0e16] dark:text-slate-100"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="project-description"
                className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
              >
                Summary Description
              </label>
              <textarea
                id="project-description"
                rows={2}
                maxLength={1000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 dark:border-[#2e2a3d] dark:bg-[#0f0e16] dark:text-slate-100"
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="project-problem"
                  className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                >
                  Problem Statement (Optional)
                </label>
                <textarea
                  id="project-problem"
                  rows={2}
                  maxLength={600}
                  placeholder="What challenge does this project solve?"
                  value={problem}
                  onChange={(e) => setProblem(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 dark:border-[#2e2a3d] dark:bg-[#0f0e16] dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="project-solution"
                  className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                >
                  Solution Implemented (Optional)
                </label>
                <textarea
                  id="project-solution"
                  rows={2}
                  maxLength={600}
                  placeholder="How did you architect and build the solution?"
                  value={solution}
                  onChange={(e) => setSolution(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 dark:border-[#2e2a3d] dark:bg-[#0f0e16] dark:text-slate-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label
                  htmlFor="project-tech"
                  className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                >
                  Technologies
                </label>
                <input
                  id="project-tech"
                  type="text"
                  maxLength={255}
                  placeholder="HTML, CSS, JavaScript, PHP"
                  value={technologies}
                  onChange={(e) => setTechnologies(e.target.value)}
                  required
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 dark:border-[#2e2a3d] dark:bg-[#0f0e16] dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="project-github"
                  className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                >
                  GitHub URL (Optional)
                </label>
                <input
                  id="project-github"
                  type="url"
                  maxLength={255}
                  placeholder="https://github.com/..."
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 dark:border-[#2e2a3d] dark:bg-[#0f0e16] dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="project-url"
                  className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                >
                  Live Demo URL
                </label>
                <input
                  id="project-url"
                  type="text"
                  maxLength={255}
                  placeholder="https://example.com or #"
                  value={projectUrl}
                  onChange={(e) => setProjectUrl(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 dark:border-[#2e2a3d] dark:bg-[#0f0e16] dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="project-image"
                  className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                >
                  Image URL (Optional)
                </label>
                <input
                  id="project-image"
                  type="url"
                  maxLength={500}
                  placeholder="https://..."
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 dark:border-[#2e2a3d] dark:bg-[#0f0e16] dark:text-slate-100"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProject}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-blue-600 px-6 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700 dark:bg-blue-500 dark:text-slate-950 dark:hover:bg-blue-400 disabled:opacity-60"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {savingProject ? 'Saving…' : editingId ? 'Update Project' : 'Add Project'}
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-[#2a2738] dark:bg-[#16141f]">
          <div className="mb-5">
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">Database Records</p>
            <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-slate-100">
              Portfolio Projects
            </h2>
          </div>

          {loadingData ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">Loading projects…</p>
          ) : projects.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">No projects stored yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 dark:border-[#2a2738] dark:text-slate-400">
                    <th className="py-3 pr-4">Title</th>
                    <th className="py-3 pr-4">Category</th>
                    <th className="py-3 pr-4">Technologies</th>
                    <th className="py-3 pr-4">Created</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-[#262333]">
                  {projects.map((project) => (
                    <tr key={project.id} className="align-top">
                      <td className="py-4 pr-4 font-semibold text-slate-900 dark:text-slate-100">
                        {project.title}
                      </td>
                      <td className="py-4 pr-4 text-slate-600 dark:text-slate-300">{project.category}</td>
                      <td className="py-4 pr-4 font-mono text-xs text-slate-600 dark:text-slate-400">
                        {project.technologies}
                      </td>
                      <td className="py-4 pr-4 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                        {new Date(project.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleEditProject(project)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-200 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#2e2a3d] dark:text-slate-200 dark:hover:bg-[#221f2e]"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            Edit
                          </button>
                          {confirmDeleteProjectId === project.id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => void handleDeleteProject(project.id)}
                                className="inline-flex h-8 items-center rounded-md bg-rose-600 px-2.5 text-xs font-semibold text-white hover:bg-rose-700"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteProjectId(null)}
                                className="inline-flex h-8 items-center rounded-md border border-slate-200 px-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-[#2e2a3d] dark:text-slate-300"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteProjectId(project.id)}
                              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-rose-200 px-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-300 dark:hover:bg-rose-950/40"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-[#2a2738] dark:bg-[#16141f]">
          <div className="mb-5">
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">Visitor Enquiries</p>
            <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-slate-100">
              Contact Messages
            </h2>
          </div>

          {loadingData ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">Loading messages…</p>
          ) : messages.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No contact messages have been submitted yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[740px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 dark:border-[#2a2738] dark:text-slate-400">
                    <th className="py-3 pr-4">Sender</th>
                    <th className="py-3 pr-4">Subject</th>
                    <th className="py-3 pr-4">Message</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 pr-4">Date</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-[#262333]">
                  {messages.map((msg) => (
                    <tr key={msg.id} className="align-top">
                      <td className="py-4 pr-4">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">{msg.name}</div>
                        <a
                          href={`mailto:${msg.email}`}
                          className="text-xs text-neutral-700 underline-offset-2 hover:underline dark:text-neutral-300"
                        >
                          {msg.email}
                        </a>
                      </td>
                      <td className="py-4 pr-4 font-medium text-slate-800 dark:text-slate-200">
                        {msg.subject}
                      </td>
                      <td className="max-w-xs py-4 pr-4 whitespace-pre-wrap text-slate-600 dark:text-slate-300">
                        {msg.message}
                      </td>
                      <td className="py-4 pr-4 text-xs font-semibold">
                        <span
                          className={
                            msg.isRead
                              ? 'text-slate-500 dark:text-slate-400'
                              : 'text-blue-600 dark:text-blue-400'
                          }
                        >
                          {msg.isRead ? 'Read' : 'Unread'}
                        </span>
                      </td>
                      <td className="py-4 pr-4 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                        {new Date(msg.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void handleToggleMessageRead(msg)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-200 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#2e2a3d] dark:text-slate-200 dark:hover:bg-[#221f2e]"
                          >
                            {msg.isRead ? (
                              <>
                                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                                Mark Unread
                              </>
                            ) : (
                              <>
                                <MailOpen className="h-3.5 w-3.5" aria-hidden="true" />
                                Mark Read
                              </>
                            )}
                          </button>

                          {confirmDeleteMessageId === msg.id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => void handleDeleteMessage(msg.id)}
                                className="inline-flex h-8 items-center rounded-md bg-rose-600 px-2.5 text-xs font-semibold text-white hover:bg-rose-700"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteMessageId(null)}
                                className="inline-flex h-8 items-center rounded-md border border-slate-200 px-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-[#2e2a3d] dark:text-slate-300"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteMessageId(msg.id)}
                              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-rose-200 px-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-300 dark:hover:bg-rose-950/40"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
