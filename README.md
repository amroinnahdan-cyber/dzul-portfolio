# Portofolio Dzul Amroin Nahdan ✦

Portofolio full-stack dalam **satu repo**:

| Bagian   | Teknologi                                             | Tuan rumah       |
| -------- | ----------------------------------------------------- | ---------------- |
| Frontend | React 18 + Vite + Tailwind CSS v4                     | Vercel           |
| Backend  | Node.js + Express (serverless function)               | Vercel           |
| Database | Turso (libSQL, kompatibel SQLite) via `@libsql/client` | Turso (Singapore) |

Live: [dzul-portfolio-nine.vercel.app](https://dzul-portfolio-nine.vercel.app) ·
API: [server-livid-nu.vercel.app](https://server-livid-nu.vercel.app)

Desain: **editorial ala situs award** (terinspirasi Sutéra × Dennis Snellenberg × Cuberto) —
warm off-white, tipografi raksasa (Instrument Sans + serif Bitter + label Bruno Ace SC),
preloader persen, smooth-scroll Lenis, kursor kustom, gambar proyek melayang mengikuti kursor,
footer gelap dengan jam Jakarta live.

---

## 👀 Cara MELIHAT Website

> ⚠️ Ini aplikasi React — **tidak ada file `index.html` yang bisa dibuka langsung**.

1. **Versi live:** buka [dzul-portfolio-nine.vercel.app](https://dzul-portfolio-nine.vercel.app)
2. **Di komputermu:** jalankan perintah di bawah → buka `http://localhost:5173`

## 🚀 Menjalankan di Komputer

> Syarat: Node.js 20+ ([nodejs.org](https://nodejs.org))

```bash
npm run setup   # install root + client + server
npm run dev     # backend + frontend bersamaan
```

| URL                           | Apa                                          |
| ----------------------------- | -------------------------------------------- |
| `http://localhost:5173`       | Website portofolio (frontend dev)            |
| `http://localhost:3001`       | API backend                                  |
| `http://localhost:5173/admin` | Admin dashboard (password dari env, default lokal `admin123`) |

Tanpa `TURSO_DATABASE_URL`, backend lokal memakai file `server/data/portfolio.db`
(selalu diabaikan git) — cukup untuk development.

## ✨ Fitur

- **Halaman portofolio** — hero tipografi raksasa + mask reveal, preloader persen, marquee serif, manifesto word-reveal, fokus editorial bernomor, daftar proyek dengan preview gambar mengikuti kursor, tentang sticky, motto, kontak, footer gelap + jam WIB
- **Proyek dari database** via `GET /api/projects` (backend mati → data cadangan otomatis)
- **Form kontak nyata** — validasi server, simpan ke Turso, rate limit 5 pesan/jam/IP, error per-field
- **Admin dashboard** `/admin` — baca/tandai/hapus pesan, tambah/edit/hapus proyek + link repo & demo
- **Font self-hosted** (di `client/public/fonts/`) — nol Google Fonts
- **Favicon + Open Graph** (`og-image.jpg`) — rapi saat link dibagikan

## 🔐 Konfigurasi (wajib sebelum produksi!)

Di **Vercel** (project `dzul-portfolio-api` / folder `server`):

| Variable            | Isi                                                                 |
| ------------------- | ------------------------------------------------------------------- |
| `TURSO_DATABASE_URL` | `libsql://…` — dari dashboard [turso.tech](https://turso.tech)      |
| `TURSO_AUTH_TOKEN`   | Token database (Read & Write) — **jangan dibagikan**                |
| `ADMIN_PASSWORD`     | Password admin kuat (bukan default `admin123`)                      |
| `SECRET`             | String acak panjang untuk tanda tangan token admin                  |
| `CORS_ORIGIN`        | `https://dzul-portfolio-nine.vercel.app`                            |

Untuk dev lokal, salin `server/.env.example` menjadi `server/.env`:

```env
PORT=3001
ADMIN_PASSWORD=password-rahasia-kamu
SECRET=string-acak-panjang-untuk-token
CORS_ORIGIN=https://dzul-portfolio-nine.vercel.app
```

## 📡 API

| Method | Endpoint                       | Akses  | Fungsi        |
| ------ | ------------------------------ | ------ | ------------- |
| GET    | `/api/projects`                | Publik | Daftar proyek |
| POST   | `/api/contact`                 | Publik | Kirim pesan   |
| POST   | `/api/admin/login`             | Publik | Login → token |
| GET    | `/api/admin/messages`          | Admin  | Semua pesan   |
| PATCH  | `/api/admin/messages/:id/read` | Admin  | Tandai dibaca |
| DELETE | `/api/admin/messages/:id`      | Admin  | Hapus pesan   |
| POST   | `/api/admin/projects`          | Admin  | Tambah proyek |
| PUT    | `/api/admin/projects/:id`      | Admin  | Edit proyek   |
| DELETE | `/api/admin/projects/:id`      | Admin  | Hapus proyek  |

## 🌍 Deploy: GitHub + Vercel + Turso (tanpa kartu kredit, tanpa Render)

> Arsitektur saat ini: frontend **dan** backend sama-sama di Vercel, database di Turso.
> (Render tidak dipakai — minta kartu untuk proses pembuatan service di akun ini.)

### 1️⃣ Database di Turso

1. [turso.tech](https://turso.tech) → sign up dengan GitHub (gratis, tanpa kartu)
2. **New Database** → nama `dzul-portfolio`, region **Singapore** → Create
3. Salin **Database URL** + buat **Token** (Read & Write)

### 2️⃣ Backend ke Vercel (`server/`)

Folder `server/` sudah disiapkan sebagai serverless function (`api/index.js`
+ `vercel.json` rewrite `/api/*` → fungsi):

```bash
cd server
vercel deploy --prod --yes        # biarkan CLI membuat/menaut project
vercel env add TURSO_DATABASE_URL production --value "libsql://…"
vercel env add TURSO_AUTH_TOKEN  production --value "eyJ…"
vercel env add ADMIN_PASSWORD    production --value "password-kuat"
vercel env add SECRET            production --value "string-acak-panjang"
vercel env add CORS_ORIGIN       production --value "https://dzul-portfolio-nine.vercel.app"
vercel deploy --prod --yes        # env berubah → deploy ulang
```

_URL API yang jadi, mis. `https://server-livid-nu.vercel.app` (alias production)._

### 3️⃣ Frontend ke Vercel (`client/`)

```bash
cd client
vercel env add VITE_API_URL production --value "https://<URL-API-dari-langkah-2>"
vercel deploy --prod --yes
```

*(Dikosongkan = frontend jalan tapi form kontak/admin offline, proyek pakai data cadangan.)*

> ⚠️ Password admin di production **bukan** `admin123` — ganti lewat
> `ADMIN_PASSWORD` di atas. Token Turso & password sudah pernah tertempel di chat:
> putar (revoke + buat baru) lewat dashboard Turso & Vercel bila ragu.

---

Dibuat dengan semangat belajar ✦
