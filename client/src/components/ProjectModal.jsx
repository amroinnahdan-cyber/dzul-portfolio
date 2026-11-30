import { useEffect } from 'react';
import { ArrowUpRight } from './Decor.jsx';

const GITHUB_URL = 'https://github.com/amroinnahdan-cyber';

/* Detail tambahan per proyek (diperkaya; DB tetap sumber judul/deskripsi/link) */
const DETAILS = {
  'Studio Elevate': {
    role: 'Desain + Development',
    year: '2025',
    stack: 'HTML · CSS · JavaScript',
    body: [
      'Landing page company-profile multi-section untuk Studio Elevate — dari hero sampai CTA dalam satu halaman yang mengalir.',
      'Fokus utama: tipografi yang rapi, kecepatan muat, dan tampilan konsisten dari layar HP sampai desktop (skor Lighthouse 95+).',
    ],
  },
  'BuildLight Studio': {
    role: 'UI/UX + Frontend',
    year: '2025',
    stack: 'Figma · React · Tailwind CSS',
    body: [
      'Redesign website agensi arsitektur BuildLight: wireframe di Figma, lalu dibangun dengan React + Tailwind.',
      'Fitur andalan: galeri proyek dengan filter kategori dan halaman studi kasus yang bersih — pengunjung bisa menyaring karya sesuai minat.',
    ],
  },
  'BuildLight Lighting Studio': {
    role: 'UI/UX + Frontend',
    year: '2025',
    stack: 'Figma · React · Tailwind CSS',
    body: [
      'Landing page untuk BuildLight Lighting Studio, perusahaan kontraktor pencahayaan — wireframe di Figma, lalu dibangun dengan React + Tailwind.',
      'Fitur andalan: galeri proyek dengan filter kategori dan halaman studi kasus yang bersih — pengunjung bisa menyaring karya sesuai minat.',
    ],
    caseStudy: {
      problem:
        'BuildLight butuh website yang nggak sekadar "jualan jasa", tapi bikin calon klien langsung kebayang suasana ruangannya — apalagi produk andalannya lighting, yang susah dijelasin cuma pakai teks.',
      process:
        'Saya bangun sebagai situs multi-halaman: beranda buat kesan pertama, halaman layanan buat detail + harga per m², portofolio buat bukti visual, dan halaman lighting khusus buat edukasi suhu warna cahaya. Semua pakai React Router biar navigasinya kerasa seperti satu aplikasi.',
      result:
        'Hasilnya situs kontraktor premium 7 halaman dengan 6 layanan, galeri proyek, testimoni klien, sampai CTA konsultasi gratis di setiap halaman — pengunjung tinggal klik WhatsApp tanpa nyasar.',
      metrics: [
        { value: '7', label: 'Halaman / route' },
        { value: '6', label: 'Layanan ditampilkan' },
        { value: '3', label: 'Proyek unggulan di beranda' },
        { value: '24/7', label: 'CTA konsultasi aktif' },
      ],
    },
  },
  'OMEN Crypto Monitor': {
    role: 'Full Development',
    year: '2025',
    stack: 'React · REST API · Charts',
    body: [
      'Dashboard pemantau harga crypto real-time yang menarik data dari API publik — chart interaktif, daftar koin, dan indikator pergerakan.',
      'Tantangan terbesar: mengelola state data yang terus berubah tanpa membuat UI tersendat. Di sini saya belajar throttling dan memoization.',
    ],
  },
  "God's Eye View": {
    role: 'Riset + Development',
    year: '2025',
    stack: 'Python · Computer Vision · React',
    body: [
      'Dashboard "mata burung": deteksi objek dari feed kamera memakai computer vision, hasilnya divisualkan di panel web.',
      'Proyek yang membuat saya jatuh cinta pada AI — melihat mesin "mengenali" dunia lewat kamera terasa seperti sulit aparatuh.', 
    ],
  },
  'MARK-XLVI / JARVIS': {
    role: 'Full Development',
    year: '2026',
    stack: 'Speech Recognition · LLM API · Automation',
    body: [
      'Asisten AI pribadi terinspirasi JARVIS-nya Iron Man: perintah suara → diproses LLM → eksekusi otomasi (buka app, jawab pertanyaan, ingat konteks).',
      'Masih terus dikembangkan. Target berikutnya: integrasi smart-home dan memori jangka panjang.',
    ],
  },
  'AI & Cybersecurity': {
    role: 'Eksperimen & Riset',
    year: '2026',
    stack: 'OWASP · Tooling · Linux',
    body: [
      'Kumpulan eksperimen keamanan: memahami OWASP Top 10 lewat praktik di lab virtual, hardening Linux, dan mencatat temuan ala write-up CTF.',
      'Belajar menyerang (di lingkungan legal) supaya tahu cara bertahan — mindset yang saya bawa ke setiap web yang saya bangun.',
    ],
  },
  'Terapan.id': {
    role: 'Frontend Development',
    year: '2026',
    stack: 'React · JavaScript · Web App',
    body: [
      'Saya bantu bikin halaman-halaman frontend-nya: beranda yang jelasin konsep OJT, katalog training per posisi karir, sampai alur daftarnya. Tantangannya ngebikin topik yang teknis banget (engineering oil & gas) jadi kerasa ringan dan gampang dipahami siapa aja.',
      'Yang paling seru: nerjemahin jargon industri jadi bahasa yang santai. Jadi anak yang baru lulus kuliah pun ngerti kenapa OJT ini ngebantu banget buat siap kerja — bukan sekadar teori, tapi latihan ngerjain real project bareng mentor.',
    ],
    caseStudy: {
      problem:
        'Banyak anak teknik gagal interview bukan karena kurang pintar, tapi karena skill yang dicari industri nggak pernah diajarin di kampus. Materi OJT-nya sendiri teknis banget (oil & gas), jadi kalau disajiin mentah-mentah bakal bikin orang minder duluan.',
      process:
        'Saya bedah dulu alur aslinya: pengunjung milih posisi karir → lihat OJT yang dibutuhkan → daftar. Terus saya terjemahin jargon engineering jadi bahasa santai di beranda, katalog, dan halaman detail — tetap akurat, tapi nggak nakutin.',
      result:
        'Frontend-nya jadi jembatan antara kampus dan industri: katalog posisi karir engineering, halaman OJT per posisi, sampai CTA daftar yang jelas. Di platform Terapan.id sendiri sudah ada 845 peserta dari 13 perusahaan dan 19 kampus — konten teknisnya tetap utuh, tapi cara bacanya ringan.',
      metrics: [
        { value: '7', label: 'Posisi karir di katalog' },
        { value: '845', label: 'Peserta di platform' },
        { value: '13', label: 'Perusahaan mitra' },
        { value: '19', label: 'Kampus' },
      ],
    },
  },
};

const FALLBACK = {
  role: 'Desain + Development',
  year: '2025',
  stack: 'React · Tailwind CSS',
  body: [],
};

/**
 * Modal detail proyek — bottom-sheet di HP, kartu di desktop.
 */
export default function ProjectModal({ project, index, total = 0, onClose }) {
  const d = DETAILS[project.title] || FALLBACK;

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    window.__lenis?.stop();
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      window.__lenis?.start();
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6">
      <div className="modal-backdrop absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={onClose} />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Detail ${project.title}`}
        data-lenis-prevent
        className="modal-panel relative max-h-[92vh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-t-[44px] border border-line bg-paper sm:rounded-[44px]"
      >
        {/* cover */}
        <div className="relative m-3 overflow-hidden rounded-[32px] bg-paper2 sm:m-4">
          <img
            src={COVERS_SAFE[project.title] || '/projects/studio-elevate.jpg'}
            alt={project.title}
            className="aspect-[16/9] w-full object-cover"
          />
          <button
            onClick={onClose}
            aria-label="Tutup detail"
            className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-paper/90 text-lg backdrop-blur transition hover:bg-ink hover:text-paper"
          >
            ✕
          </button>
        </div>

        <div className="px-6 pb-10 sm:px-10 sm:pb-12">
          <p className="tech-label">PROYEK {String(index + 1).padStart(2, '0')} / {String(total || index + 1).padStart(2, '0')}</p>
          <h3 className="font-display mt-3 text-3xl font-medium sm:text-5xl">
            {project.title} <span className="text-ink3">— detail.</span>
          </h3>

          {/* meta */}
          <div className="mt-8 grid grid-cols-3 gap-4 border-y border-line py-5">
            {[
              ['PERAN', d.role],
              ['TAHUN', d.year],
              ['STACK', d.stack],
            ].map(([k, v]) => (
              <div key={k}>
                <p className="tech-label text-[9px]!">{k}</p>
                <p className="mt-1.5 text-[13px] leading-snug text-ink2 sm:text-sm">{v}</p>
              </div>
            ))}
          </div>

          {/* cerita */}
          <div className="mt-7 space-y-4 text-[15px] leading-relaxed text-ink2 sm:text-base">
            <p>{project.description}</p>
            {(d.body ?? []).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          {/* case study singkat */}
          {d.caseStudy && (
            <div className="mt-10">
              <p className="tech-label">Case study singkat</p>
              <div className="mt-5 space-y-6">
                {[
                  ['MASALAH', d.caseStudy.problem],
                  ['PROSES', d.caseStudy.process],
                  ['HASIL', d.caseStudy.result],
                ].map(([k, v]) => (
                  <div key={k}>
                    <p className="tech-label text-[9px]!">{k}</p>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-ink2">{v}</p>
                  </div>
                ))}
              </div>

              {/* angka hasil */}
              <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {d.caseStudy.metrics.map((m) => (
                  <div key={m.label} className="rounded-2xl border border-line bg-white px-4 py-4 text-center">
                    <p className="font-display text-2xl font-semibold text-accent sm:text-3xl">{m.value}</p>
                    <p className="mt-1 text-[11px] leading-snug text-ink3">{m.label}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CTA */}
          <div className="mt-9 flex flex-wrap gap-3">
            <a
              href={project.repo_url || GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3.5 text-sm font-medium text-white shadow-[0_10px_30px_rgba(47,107,255,.3)] transition hover:bg-accent2"
            >
              Lihat Kode <ArrowUpRight size={14} />
            </a>
            {project.demo_url && (
              <a
                href={project.demo_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-ink px-6 py-3.5 text-sm font-medium transition hover:bg-ink hover:text-paper"
              >
                Live Demo <ArrowUpRight size={14} />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* cover map — sama dengan Projects.jsx */
const COVERS_SAFE = {
  'Studio Elevate': '/projects/studio-elevate.jpg',
  'BuildLight Studio': '/projects/buildlight.png',
  'BuildLight Lighting Studio': '/projects/buildlight.png',
  'OMEN Crypto Monitor': '/projects/omen-crypto.png',
  "God's Eye View": '/projects/gods-eye.png',
  'MARK-XLVI / JARVIS': '/projects/jarvis.png',
  'AI & Cybersecurity': '/projects/cyber.png',
  Awanin: '/projects/awnin.jpg',
  'Kopi Sore': '/projects/kopi-sore.jpg',
  'Fasih AI': '/projects/fasih-ai.jpg',
  'Terapan.id': '/projects/terapan.jpg',
};
