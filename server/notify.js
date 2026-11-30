/**
 * notify.js — Notifikasi email otomatis saat ada pesan kontak baru.
 *
 * Pakai Resend (REST API, tanpa SDK) — cukup set env di Vercel:
 *   RESEND_API_KEY    → kunci API dari https://resend.com/api-keys
 *   NOTIFY_TO_EMAIL   → email kamu (penerima notifikasi)
 *   NOTIFY_FROM_EMAIL → pengirim terverifikasi (default: onboarding@resend.dev,
 *                       cocok untuk notifikasi ke email pemilik akun)
 *
 * Kalau env belum diisi, notifikasi dilewati diam-diam (pesan tetap tersimpan
 * di database) — jadi aman di-deploy sebelum kunci disiapkan.
 */

const RESEND_API_KEY = process.env.RESEND_API_KEY || '';
const NOTIFY_TO_EMAIL = process.env.NOTIFY_TO_EMAIL || '';
const NOTIFY_FROM_EMAIL = process.env.NOTIFY_FROM_EMAIL || 'onboarding@resend.dev';

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

export async function sendContactNotification({ id, name, email, message }) {
  if (!RESEND_API_KEY || !NOTIFY_TO_EMAIL) {
    console.log('[notify] RESEND_API_KEY/NOTIFY_TO_EMAIL belum diset — notifikasi email dilewati.');
    return { skipped: true };
  }

  const subject = `Pesan baru #${id} dari ${name} — Portofolio Dzul`;
  const html = `
    <div style="font-family:system-ui,sans-serif;max-width:560px;margin:0 auto">
      <h2 style="margin:0 0 8px">Ada pesan baru masuk ✉️</h2>
      <p style="color:#555;margin:0 0 20px">Dari form kontak portofolio — pesan #${id}</p>
      <table style="width:100%;border-collapse:collapse;font-size:15px">
        <tr><td style="padding:8px 12px;background:#f4f4f5;width:110px"><b>Nama</b></td><td style="padding:8px 12px">${escapeHtml(name)}</td></tr>
        <tr><td style="padding:8px 12px;background:#f4f4f5"><b>Email</b></td><td style="padding:8px 12px">${escapeHtml(email)}</td></tr>
        <tr><td style="padding:8px 12px;background:#f4f4f5;vertical-align:top"><b>Pesan</b></td><td style="padding:8px 12px;white-space:pre-wrap">${escapeHtml(message)}</td></tr>
      </table>
      <p style="color:#888;font-size:13px;margin-top:20px">Balas langsung ke email pengirim di atas. Lihat semua pesan di halaman /admin portofolio.</p>
    </div>`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: `Portofolio Dzul <${NOTIFY_FROM_EMAIL}>`,
        to: [NOTIFY_TO_EMAIL],
        reply_to: email,
        subject,
        html,
      }),
    });
    clearTimeout(timeout);
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      console.error(`[notify] Resend menolak kirim (${res.status}): ${detail.slice(0, 200)}`);
      return { ok: false, status: res.status };
    }
    console.log(`[notify] Email notifikasi pesan #${id} terkirim ke ${NOTIFY_TO_EMAIL}`);
    return { ok: true };
  } catch (err) {
    // Gagal kirim notifikasi tidak boleh menggagalkan penyimpanan pesan.
    console.error('[notify] Gagal kirim email notifikasi:', err.message);
    return { ok: false, error: err.message };
  }
}
