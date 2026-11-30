/**
 * db.js — Lapisan database (libSQL / Turso, kompatibel SQLite)
 *
 * - Ada TURSO_DATABASE_URL  → database cloud Turso (produksi / Vercel)
 * - Tanpa itu               → file lokal server/data/portfolio.db (dev)
 *
 * Di Vercel dipakai @libsql/client/web (protokol HTTP, kompatibel
 * serverless), di Node lokal dipakai @libsql/client biasa.
 */
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const isVercel = Boolean(process.env.VERCEL);
const { createClient } = await import(isVercel ? '@libsql/client/web' : '@libsql/client');

let client;
if (process.env.TURSO_DATABASE_URL) {
  client = createClient({
    url: process.env.TURSO_DATABASE_URL,
    authToken: process.env.TURSO_AUTH_TOKEN,
  });
} else if (isVercel) {
  throw new Error('TURSO_DATABASE_URL belum diset di Vercel');
} else {
  mkdirSync(join(__dirname, 'data'), { recursive: true });
  client = createClient({ url: `file:${join(__dirname, 'data', 'portfolio.db')}` });
}

// ============ SKEMA ============
await client.batch(
  [
    `CREATE TABLE IF NOT EXISTS projects (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      title       TEXT NOT NULL,
      category    TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      year        TEXT NOT NULL DEFAULT '',
      tags        TEXT NOT NULL DEFAULT '[]',
      repo_url    TEXT NOT NULL DEFAULT '',
      demo_url    TEXT NOT NULL DEFAULT '',
      created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS messages (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT NOT NULL,
      email      TEXT NOT NULL,
      message    TEXT NOT NULL,
      read       INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
  ],
  'write'
);

// ============ SEED: proyek awal ============
const seedProjects = [
  {
    title: 'Studio Elevate',
    category: 'Branding & Web Concept',
    year: '2026',
    description:
      'Konsep brand dan company profile digital untuk creative agency yang berfokus pada content marketing, social media, dan visual content. Mencakup eksplorasi identitas visual serta konsep website premium, modern, dan interaktif — dikembangkan dari referensi lalu dimodifikasi untuk mengeksplorasi desain dan implementasi frontend.',
    tags: ['Branding', 'Company Profile', 'Visual Design', 'Frontend'],
  },
  {
    title: 'BuildLight Lighting Studio',
    category: 'Website Company Profile',
    year: '2026',
    description:
      'Website company profile untuk studio kontraktor lighting — 7 route halaman, 6 layanan, harga per m², dan testimoni klien. Dibangun menggunakan React, Vite, Tailwind CSS, React Router, dan Framer Motion dengan fokus pada responsive design, UX, animasi, dan visual storytelling.',
    tags: ['React', 'Vite', 'Tailwind CSS', 'Framer Motion'],
  },
  {
    title: 'OMEN Crypto Monitor',
    category: 'AI Experiment',
    year: '2026',
    description:
      'Eksperimen konsep AI-powered crypto monitoring assistant untuk memantau aset cryptocurrency seperti BTC, ETH, BNB, dan SOL. Mengeksplorasi integrasi API, data monitoring, automated alerts, Telegram bot, dan penggunaan AI sebagai assistant untuk menganalisis informasi pasar.',
    tags: ['AI Assistant', 'API Integration', 'Telegram Bot', 'Automation'],
  },
  {
    title: "God's Eye View",
    category: '3D & Geospatial',
    year: '2026',
    description:
      'Eksperimen pengembangan aplikasi web berbasis visualisasi 3D dan geospatial technology. Menjadi media pembelajaran untuk memahami implementasi teknologi 3D pada web, konfigurasi API, serta modifikasi dan pengembangan dari proyek yang sudah tersedia.',
    tags: ['3D Visualization', 'Geospatial', 'Web API'],
  },
  {
    title: 'MARK-XLVI / JARVIS',
    category: 'AI Agent Experiment',
    year: '2026',
    description:
      'Eksperimen mempelajari konsep AI assistant, AI agents, memory system, planning, dan automation. Dikembangkan dengan memanfaatkan referensi serta komponen yang sudah tersedia, lalu dimodifikasi sebagai sarana memahami arsitektur AI assistant dan workflow automation.',
    tags: ['AI Agents', 'Memory System', 'Planning', 'Automation'],
  },
  {
    title: 'AI & Cybersecurity',
    category: 'Security Research',
    year: '2026',
    description:
      'Kumpulan eksperimen untuk mempelajari penggunaan AI dalam software analysis dan cybersecurity. Eksplorasi mencakup AI-assisted security testing, API, automation, serta pemahaman terhadap potensi kelemahan dan keamanan aplikasi web.',
    tags: ['Cybersecurity', 'AI Analysis', 'Security Testing'],
  },
];

// Idempotent per judul: aman untuk cold-start serverless yang bersamaan.
await client.batch(
  seedProjects.map((p) => ({
    sql: `INSERT INTO projects (title, category, description, year, tags)
          SELECT ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM projects WHERE title = ?)`,
    args: [p.title, p.category, p.description, p.year, JSON.stringify(p.tags), p.title],
  })),
  'write'
);
const countRes = await client.execute('SELECT COUNT(*) AS n FROM projects');
console.log(`[db] Proyek di database: ${Number(countRes.rows[0]?.[0] ?? 0)}`);

// ============ HELPERS ============
function toObj(res, row) {
  const o = {};
  res.columns.forEach((c, i) => {
    o[c] = row[i];
  });
  return o;
}
function rowToProject(res, row) {
  const o = toObj(res, row);
  return { ...o, tags: JSON.parse(o.tags || '[]') };
}

export async function getProjects() {
  const res = await client.execute('SELECT * FROM projects ORDER BY id ASC');
  return res.rows.map((r) => rowToProject(res, r));
}

export async function getProject(id) {
  const res = await client.execute({ sql: 'SELECT * FROM projects WHERE id = ?', args: [id] });
  return res.rows.length ? rowToProject(res, res.rows[0]) : null;
}

export async function createProject({ title, category, description, year, tags, repo_url, demo_url }) {
  const res = await client.execute({
    sql: 'INSERT INTO projects (title, category, description, year, tags, repo_url, demo_url) VALUES (?, ?, ?, ?, ?, ?, ?)',
    args: [title, category ?? '', description ?? '', year ?? '', JSON.stringify(tags ?? []), repo_url ?? '', demo_url ?? ''],
  });
  return getProject(res.lastInsertRowid);
}

export async function updateProject(id, data) {
  const existing = await getProject(id);
  if (!existing) return null;
  const d = data ?? {};
  await client.execute({
    sql: 'UPDATE projects SET title = ?, category = ?, description = ?, year = ?, tags = ?, repo_url = ?, demo_url = ? WHERE id = ?',
    args: [
      d.title ?? existing.title,
      d.category ?? existing.category,
      d.description ?? existing.description,
      d.year ?? existing.year,
      JSON.stringify(d.tags ?? existing.tags),
      d.repo_url ?? existing.repo_url,
      d.demo_url ?? existing.demo_url,
      id,
    ],
  });
  return getProject(id);
}

export async function deleteProject(id) {
  const res = await client.execute({ sql: 'DELETE FROM projects WHERE id = ?', args: [id] });
  return res.rowsAffected > 0;
}

export async function addMessage({ name, email, message }) {
  const res = await client.execute({
    sql: 'INSERT INTO messages (name, email, message) VALUES (?, ?, ?)',
    args: [name, email, message],
  });
  const r = await client.execute({
    sql: 'SELECT * FROM messages WHERE id = ?',
    args: [res.lastInsertRowid],
  });
  return toObj(r, r.rows[0]);
}

export async function getMessages() {
  const res = await client.execute('SELECT * FROM messages ORDER BY read ASC, id DESC');
  return res.rows.map((r) => toObj(res, r));
}

export async function markMessageRead(id) {
  const res = await client.execute({
    sql: 'UPDATE messages SET read = 1 WHERE id = ?',
    args: [id],
  });
  return res.rowsAffected > 0;
}

export async function deleteMessage(id) {
  const res = await client.execute({ sql: 'DELETE FROM messages WHERE id = ?', args: [id] });
  return res.rowsAffected > 0;
}

export async function unreadCount() {
  const res = await client.execute('SELECT COUNT(*) AS n FROM messages WHERE read = 0');
  return Number(res.rows[0]?.[0] ?? 0);
}
