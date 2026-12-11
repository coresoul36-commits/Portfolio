import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import express, { type NextFunction, type Request, type Response } from 'express';

interface AdminRow {
  id: number;
  username: string;
  password_hash: string;
  created_at: string;
}

interface ProjectRow {
  id: number;
  title: string;
  category: string;
  description: string;
  problem: string;
  solution: string;
  technologies: string;
  github_url: string;
  project_url: string;
  image_url: string;
  preview_variant: string;
  created_at: string;
}

interface MessageRow {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: number;
  created_at: string;
}

interface TokenPayload {
  sub: string;
  jti: string;
  exp: number;
}

interface AuthenticatedRequest extends Request {
  adminUser?: string;
  tokenJti?: string;
}

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_CATEGORIES = new Set(['Frontend', 'Full Stack', 'Web Application']);
const ALLOWED_VARIANTS = new Set(['ecommerce', 'university', 'weather', 'custom']);
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
const SIGNING_KEY = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const revokedTokenIds = new Set<string>();

const dataDir = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.resolve(dataDir, 'portfolio.db');
const db = new DatabaseSync(dbPath);
db.exec('PRAGMA journal_mode = WAL;');

db.exec(`
  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    problem TEXT NOT NULL DEFAULT '',
    solution TEXT NOT NULL DEFAULT '',
    technologies TEXT NOT NULL,
    github_url TEXT NOT NULL DEFAULT '',
    project_url TEXT NOT NULL DEFAULT '#',
    image_url TEXT NOT NULL DEFAULT '',
    preview_variant TEXT NOT NULL DEFAULT 'custom',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    is_read INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

// Safely migrate existing tables if columns were added in a later update
const projectColumns = db.prepare('PRAGMA table_info(projects)').all() as Array<{ name: string }>;
const columnSet = new Set(projectColumns.map((col) => col.name));
if (!columnSet.has('problem')) {
  db.exec("ALTER TABLE projects ADD COLUMN problem TEXT NOT NULL DEFAULT '';");
}
if (!columnSet.has('solution')) {
  db.exec("ALTER TABLE projects ADD COLUMN solution TEXT NOT NULL DEFAULT '';");
}
if (!columnSet.has('github_url')) {
  db.exec("ALTER TABLE projects ADD COLUMN github_url TEXT NOT NULL DEFAULT '';");
}

const SEEDED_METADATA: Record<
  string,
  { problem: string; solution: string; githubUrl: string }
> = {
  'E-Commerce Website': {
    problem:
      'Small retail shops often struggle to manage product catalogs, cart state, and incoming customer orders in one responsive web interface.',
    solution:
      'Built a full-stack storefront with dynamic catalog filtering, session-backed cart updates, and an admin order dashboard powered by prepared SQL statements.',
    githubUrl: 'https://github.com/',
  },
  'University Management System': {
    problem:
      'Manual spreadsheets for student profiles, course registration, and attendance tracking introduce errors and slow down department reporting.',
    solution:
      'Engineered a normalized relational database schema paired with role-gated PHP and JavaScript workflows for instant student and attendance lookups.',
    githubUrl: 'https://github.com/',
  },
  'Weather Dashboard': {
    problem:
      'Many weather interfaces overwhelm users with cluttered metrics that break down on smaller mobile screens.',
    solution:
      'Designed a clean, high-contrast forecast interface displaying real-time temperature trends, weekly outlooks, and responsive metric cards.',
    githubUrl: 'https://github.com/',
  },
};

const projectCountRow = db.prepare('SELECT COUNT(*) AS total FROM projects').get() as { total: number };
if (projectCountRow.total === 0) {
  const seedProject = db.prepare(`
    INSERT INTO projects (title, category, description, problem, solution, technologies, github_url, project_url, image_url, preview_variant)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  seedProject.run(
    'E-Commerce Website',
    'Full Stack',
    'A responsive online store with product listings, dynamic cart management, checkout flow, and order administration.',
    SEEDED_METADATA['E-Commerce Website'].problem,
    SEEDED_METADATA['E-Commerce Website'].solution,
    'HTML, CSS, JavaScript, PHP, MySQL',
    SEEDED_METADATA['E-Commerce Website'].githubUrl,
    '#',
    '',
    'ecommerce'
  );

  seedProject.run(
    'University Management System',
    'Web Application',
    'A web application for managing student information, courses, attendance tracking, and structured academic records.',
    SEEDED_METADATA['University Management System'].problem,
    SEEDED_METADATA['University Management System'].solution,
    'PHP, MySQL, JavaScript',
    SEEDED_METADATA['University Management System'].githubUrl,
    '#',
    '',
    'university'
  );

  seedProject.run(
    'Weather Dashboard',
    'Frontend',
    'A clean forecast dashboard presenting live conditions, weekly projections, and responsive atmospheric metrics.',
    SEEDED_METADATA['Weather Dashboard'].problem,
    SEEDED_METADATA['Weather Dashboard'].solution,
    'HTML, CSS, JavaScript',
    SEEDED_METADATA['Weather Dashboard'].githubUrl,
    '#',
    '',
    'weather'
  );
} else {
  const backfillStmt = db.prepare(`
    UPDATE projects
    SET problem = ?, solution = ?, github_url = ?
    WHERE title = ? AND (problem = '' OR solution = '')
  `);
  for (const [title, meta] of Object.entries(SEEDED_METADATA)) {
    backfillStmt.run(meta.problem, meta.solution, meta.githubUrl, title);
  }
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const keyBuffer = Buffer.from(keyHex, 'hex');
  const derivedBuffer = crypto.scryptSync(password, salt, 64);
  if (keyBuffer.length !== derivedBuffer.length) return false;
  return crypto.timingSafeEqual(keyBuffer, derivedBuffer);
}

function verifyTimingSafeString(input: string, secret: string): boolean {
  const inputDigest = crypto.createHash('sha256').update(input).digest();
  const secretDigest = crypto.createHash('sha256').update(secret).digest();
  return crypto.timingSafeEqual(inputDigest, secretDigest);
}

function createAuthToken(username: string): string {
  const payload: TokenPayload = {
    sub: username,
    jti: crypto.randomUUID(),
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', SIGNING_KEY)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function verifyAuthToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, providedSignature] = parts;
  if (!encodedPayload || !providedSignature) return null;

  const expectedSignature = crypto
    .createHmac('sha256', SIGNING_KEY)
    .update(encodedPayload)
    .digest('base64url');

  const sigA = Buffer.from(providedSignature, 'utf8');
  const sigB = Buffer.from(expectedSignature, 'utf8');
  if (sigA.length !== sigB.length || !crypto.timingSafeEqual(sigA, sigB)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as TokenPayload;
    if (!parsed || typeof parsed.sub !== 'string' || typeof parsed.jti !== 'string' || typeof parsed.exp !== 'number') {
      return null;
    }
    if (parsed.exp < Date.now() || revokedTokenIds.has(parsed.jti)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function getEnvAdminPasscode(): string {
  return (process.env.ADMIN_PASSCODE ?? '').trim();
}

function sanitizeHttpUrl(rawUrl: unknown, fallback = ''): string | null {
  if (typeof rawUrl !== 'string') return fallback;
  const trimmed = rawUrl.trim();
  if (!trimmed) return fallback;
  if (trimmed === '#' && fallback === '#') return '#';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function mapProject(row: ProjectRow) {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    description: row.description,
    problem: row.problem,
    solution: row.solution,
    technologies: row.technologies,
    githubUrl: row.github_url,
    projectUrl: row.project_url,
    imageUrl: row.image_url,
    previewVariant: row.preview_variant,
    createdAt: row.created_at,
  };
}

function mapMessage(row: MessageRow) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    subject: row.subject,
    message: row.message,
    isRead: row.is_read === 1,
    createdAt: row.created_at,
  };
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const payload = verifyAuthToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Session expired or invalid.' });
    return;
  }
  req.adminUser = payload.sub;
  req.tokenJti = payload.jti;
  next();
}

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '100kb' }));

app.get('/api/projects', (_req, res) => {
  const rows = db
    .prepare(
      'SELECT id, title, category, description, problem, solution, technologies, github_url, project_url, image_url, preview_variant, created_at FROM projects ORDER BY id DESC'
    )
    .all() as unknown as ProjectRow[];
  res.json({ projects: rows.map(mapProject) });
});

app.post('/api/contact', (req, res) => {
  const body = req.body as Record<string, unknown>;
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const email = typeof body?.email === 'string' ? body.email.trim() : '';
  const subject = typeof body?.subject === 'string' ? body.subject.trim() : '';
  const message = typeof body?.message === 'string' ? body.message.trim() : '';

  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 150;
  if (!name || name.length > 100) {
    res.status(400).json({ error: 'Please enter a valid full name (max 100 characters).' });
    return;
  }
  if (!validEmail) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (!subject || subject.length > 150) {
    res.status(400).json({ error: 'Please enter a subject (max 150 characters).' });
    return;
  }
  if (message.length < 10 || message.length > 2000) {
    res.status(400).json({ error: 'Your message must be between 10 and 2000 characters.' });
    return;
  }

  const stmt = db.prepare(`
    INSERT INTO messages (name, email, subject, message)
    VALUES (?, ?, ?, ?)
  `);
  const result = stmt.run(name, email, subject, message);
  res.status(201).json({
    id: Number(result.lastInsertRowid),
    message: 'Your message was submitted successfully.',
  });
});

app.get('/api/admin/status', (_req, res) => {
  const envPasscode = getEnvAdminPasscode();
  const countRow = db.prepare('SELECT COUNT(*) AS total FROM admins').get() as { total: number };
  const hasStoredAdmin = countRow.total > 0;
  const requiresSetup = !envPasscode && !hasStoredAdmin;
  res.json({
    requiresSetup,
    hasEnvPasscode: Boolean(envPasscode),
  });
});

app.post('/api/admin/setup', (req, res) => {
  const envPasscode = getEnvAdminPasscode();
  const countRow = db.prepare('SELECT COUNT(*) AS total FROM admins').get() as { total: number };
  if (envPasscode || countRow.total > 0) {
    res.status(403).json({ error: 'Administrator credentials are already configured.' });
    return;
  }

  const body = req.body as Record<string, unknown>;
  const username = typeof body?.username === 'string' ? body.username.trim() : '';
  const password = typeof body?.password === 'string' ? body.password : '';

  if (!/^[a-zA-Z0-9_.-]{3,50}$/.test(username)) {
    res.status(400).json({ error: 'Username must be 3–50 alphanumeric characters.' });
    return;
  }
  if (password.length < 8 || password.length > 128) {
    res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    return;
  }

  const passwordHash = hashPassword(password);
  db.prepare('INSERT INTO admins (username, password_hash) VALUES (?, ?)').run(username, passwordHash);

  const token = createAuthToken(username);
  res.status(201).json({ token, username });
});

app.post('/api/admin/login', (req, res) => {
  const body = req.body as Record<string, unknown>;
  const username = typeof body?.username === 'string' ? body.username.trim() : '';
  const password = typeof body?.password === 'string' ? body.password : '';

  if (!username || !password) {
    res.status(400).json({ error: 'Username and password are required.' });
    return;
  }

  const envPasscode = getEnvAdminPasscode();
  if (envPasscode) {
    const adminRow = db.prepare('SELECT username FROM admins WHERE username = ? LIMIT 1').get(username) as
      | { username: string }
      | undefined;
    const validUser = username === 'admin' || Boolean(adminRow);
    if (validUser && verifyTimingSafeString(password, envPasscode)) {
      const token = createAuthToken(username);
      res.json({ token, username });
      return;
    }
    res.status(401).json({ error: 'Invalid username or password.' });
    return;
  }

  const adminRow = db
    .prepare('SELECT id, username, password_hash, created_at FROM admins WHERE username = ? LIMIT 1')
    .get(username) as AdminRow | undefined;

  if (!adminRow || !verifyPassword(password, adminRow.password_hash)) {
    res.status(401).json({ error: 'Invalid username or password.' });
    return;
  }

  const token = createAuthToken(adminRow.username);
  res.json({ token, username: adminRow.username });
});

app.post('/api/admin/logout', requireAdmin, (req: AuthenticatedRequest, res) => {
  if (req.tokenJti) {
    revokedTokenIds.add(req.tokenJti);
  }
  res.json({ ok: true });
});

app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const projects = db
    .prepare(
      'SELECT id, title, category, description, problem, solution, technologies, github_url, project_url, image_url, preview_variant, created_at FROM projects ORDER BY id DESC'
    )
    .all() as unknown as ProjectRow[];
  const messages = db
    .prepare('SELECT id, name, email, subject, message, is_read, created_at FROM messages ORDER BY id DESC')
    .all() as unknown as MessageRow[];

  res.json({
    projects: projects.map(mapProject),
    messages: messages.map(mapMessage),
  });
});

app.post('/api/admin/projects', requireAdmin, (req, res) => {
  const body = req.body as Record<string, unknown>;
  const title = typeof body?.title === 'string' ? body.title.trim() : '';
  const category = typeof body?.category === 'string' ? body.category.trim() : '';
  const description = typeof body?.description === 'string' ? body.description.trim() : '';
  const problem = typeof body?.problem === 'string' ? body.problem.trim() : '';
  const solution = typeof body?.solution === 'string' ? body.solution.trim() : '';
  const technologies = typeof body?.technologies === 'string' ? body.technologies.trim() : '';
  const previewVariantRaw = typeof body?.previewVariant === 'string' ? body.previewVariant.trim() : 'custom';
  const previewVariant = ALLOWED_VARIANTS.has(previewVariantRaw) ? previewVariantRaw : 'custom';

  const githubUrl = sanitizeHttpUrl(body?.githubUrl, '');
  const projectUrl = sanitizeHttpUrl(body?.projectUrl, '#');
  const imageUrl = sanitizeHttpUrl(body?.imageUrl, '');

  if (!title || title.length > 120) {
    res.status(400).json({ error: 'Project title is required (max 120 characters).' });
    return;
  }
  if (!ALLOWED_CATEGORIES.has(category)) {
    res.status(400).json({ error: 'Please select a valid category.' });
    return;
  }
  if (!description || description.length > 1000) {
    res.status(400).json({ error: 'Description is required (max 1000 characters).' });
    return;
  }
  if (problem.length > 600 || solution.length > 600) {
    res.status(400).json({ error: 'Problem and solution summaries must be 600 characters or fewer.' });
    return;
  }
  if (!technologies || technologies.length > 255) {
    res.status(400).json({ error: 'Technologies are required (max 255 characters).' });
    return;
  }
  if (githubUrl === null) {
    res.status(400).json({ error: 'GitHub URL must use http:// or https://.' });
    return;
  }
  if (projectUrl === null) {
    res.status(400).json({ error: 'Live Demo URL must use http:// or https://.' });
    return;
  }
  if (imageUrl === null) {
    res.status(400).json({ error: 'Image URL must use http:// or https://.' });
    return;
  }

  const result = db
    .prepare(`
      INSERT INTO projects (title, category, description, problem, solution, technologies, github_url, project_url, image_url, preview_variant)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(title, category, description, problem, solution, technologies, githubUrl, projectUrl, imageUrl, previewVariant);

  const created = db
    .prepare(
      'SELECT id, title, category, description, problem, solution, technologies, github_url, project_url, image_url, preview_variant, created_at FROM projects WHERE id = ?'
    )
    .get(Number(result.lastInsertRowid)) as unknown as ProjectRow;

  res.status(201).json({ project: mapProject(created) });
});

app.put('/api/admin/projects/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid project ID.' });
    return;
  }

  const existing = db.prepare('SELECT id, preview_variant FROM projects WHERE id = ?').get(id) as
    | { id: number; preview_variant: string }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Project not found.' });
    return;
  }

  const body = req.body as Record<string, unknown>;
  const title = typeof body?.title === 'string' ? body.title.trim() : '';
  const category = typeof body?.category === 'string' ? body.category.trim() : '';
  const description = typeof body?.description === 'string' ? body.description.trim() : '';
  const problem = typeof body?.problem === 'string' ? body.problem.trim() : '';
  const solution = typeof body?.solution === 'string' ? body.solution.trim() : '';
  const technologies = typeof body?.technologies === 'string' ? body.technologies.trim() : '';
  const previewVariantRaw = typeof body?.previewVariant === 'string' ? body.previewVariant.trim() : existing.preview_variant;
  const previewVariant = ALLOWED_VARIANTS.has(previewVariantRaw) ? previewVariantRaw : existing.preview_variant;

  const githubUrl = sanitizeHttpUrl(body?.githubUrl, '');
  const projectUrl = sanitizeHttpUrl(body?.projectUrl, '#');
  const imageUrl = sanitizeHttpUrl(body?.imageUrl, '');

  if (!title || title.length > 120) {
    res.status(400).json({ error: 'Project title is required (max 120 characters).' });
    return;
  }
  if (!ALLOWED_CATEGORIES.has(category)) {
    res.status(400).json({ error: 'Please select a valid category.' });
    return;
  }
  if (!description || description.length > 1000) {
    res.status(400).json({ error: 'Description is required (max 1000 characters).' });
    return;
  }
  if (problem.length > 600 || solution.length > 600) {
    res.status(400).json({ error: 'Problem and solution summaries must be 600 characters or fewer.' });
    return;
  }
  if (!technologies || technologies.length > 255) {
    res.status(400).json({ error: 'Technologies are required (max 255 characters).' });
    return;
  }
  if (githubUrl === null) {
    res.status(400).json({ error: 'GitHub URL must use http:// or https://.' });
    return;
  }
  if (projectUrl === null) {
    res.status(400).json({ error: 'Live Demo URL must use http:// or https://.' });
    return;
  }
  if (imageUrl === null) {
    res.status(400).json({ error: 'Image URL must use http:// or https://.' });
    return;
  }

  db.prepare(`
    UPDATE projects
    SET title = ?, category = ?, description = ?, problem = ?, solution = ?, technologies = ?, github_url = ?, project_url = ?, image_url = ?, preview_variant = ?
    WHERE id = ?
  `).run(title, category, description, problem, solution, technologies, githubUrl, projectUrl, imageUrl, previewVariant, id);

  const updated = db
    .prepare(
      'SELECT id, title, category, description, problem, solution, technologies, github_url, project_url, image_url, preview_variant, created_at FROM projects WHERE id = ?'
    )
    .get(id) as unknown as ProjectRow;

  res.json({ project: mapProject(updated) });
});

app.delete('/api/admin/projects/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid project ID.' });
    return;
  }
  const result = db.prepare('DELETE FROM projects WHERE id = ?').run(id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Project not found.' });
    return;
  }
  res.json({ ok: true });
});

app.patch('/api/admin/messages/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid message ID.' });
    return;
  }
  const body = req.body as Record<string, unknown>;
  const isRead = body?.isRead === true ? 1 : 0;

  const result = db.prepare('UPDATE messages SET is_read = ? WHERE id = ?').run(isRead, id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Message not found.' });
    return;
  }

  const updated = db
    .prepare('SELECT id, name, email, subject, message, is_read, created_at FROM messages WHERE id = ?')
    .get(id) as unknown as MessageRow;

  res.json({ message: mapMessage(updated) });
});

app.delete('/api/admin/messages/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid message ID.' });
    return;
  }
  const result = db.prepare('DELETE FROM messages WHERE id = ?').run(id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Message not found.' });
    return;
  }
  res.json({ ok: true });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Portfolio server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
