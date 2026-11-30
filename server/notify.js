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
 *
 * Auto-reply ke pengunjung (sendContactAutoReply) memakai env yang sama,
 * tanpa env tambahan.
 */

const RESEND_API_KEY = process.env.RESEND_API_KEY || '';
const NOTIFY_TO_EMAIL = process.env.NOTIFY_TO_EMAIL || '';
const NOTIFY_FROM_EMAIL = process.env.NOTIFY_FROM_EMAIL || 'onboarding@resend.dev';

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

async function sendEmail({ to, replyTo, subject, html }) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: `Portofolio Dzul <${NOTIFY_FROM_EMAIL}>`,
        to: [to],
        ...(replyTo ? { reply_to: replyTo } : {}),
        subject,
        html,
      }),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      console.error(`[notify] Resend menolak kirim ke ${to} (${res.status}): ${detail.slice(0, 200)}`);
      return { ok: false, status: res.status };
    }
    return { ok: true };
  } finally {
    clearTimeout(timeout);
  }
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
    const result = await sendEmail({ to: NOTIFY_TO_EMAIL, replyTo: email, subject, html });
    if (result.ok) console.log(`[notify] Email notifikasi pesan #${id} terkirim ke ${NOTIFY_TO_EMAIL}`);
    return result;
  } catch (err) {
    // Gagal kirim notifikasi tidak boleh menggagalkan penyimpanan pesan.
    console.error('[notify] Gagal kirim email notifikasi:', err.message);
    return { ok: false, error: err.message };
  }
}

/**
 * Auto-reply otomatis ke pengunjung yang baru saja mengirim pesan:
 * "pesanmu sudah masuk, saya balas maksimal 1x24 jam".
 * Balasan dari email ini otomatis masuk ke NOTIFY_TO_EMAIL.
 */
export async function sendContactAutoReply({ id, name, email }) {
  if (!RESEND_API_KEY) {
    console.log('[notify] RESEND_API_KEY belum diset — auto-reply dilewati.');
    return { skipped: true };
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Email pengunjung tidak valid.' };
  }

  const subject = 'Terima kasih sudah menghubungi saya 🙏 — Portofolio Dzul';
  const html = `
    <div style="font-family:system-ui,sans-serif;max-width:560px;margin:0 auto">
      <h2 style="margin:0 0 8px">Halo, ${escapeHtml(name)}! 👋</h2>
      <p style="color:#444;line-height:1.6">Terima kasih sudah mampir dan mengisi form kontak di portofolio saya. Pesan kamu (referensi #${id}) <b>sudah masuk</b> dan sedang saya baca.</p>
      <p style="color:#444;line-height:1.6">Saya akan membalas ke email ini <b>maksimal 1×24 jam</b>. Kalau pesannya mendesak, kamu bisa langsung balas email ini — balasannya masuk ke inbox saya.</p>
      <p style="color:#888;font-size:13px;margin-top:24px">Email otomatis dari Portofolio Dzul Amroin Nahdan — mohon jangan dibalas ke alamat pengirim sistem ini.</p>
    </div>`;

  try {
    const result = await sendEmail({ to: email, replyTo: NOTIFY_TO_EMAIL || undefined, subject, html });
    if (result.ok) console.log(`[notify] Auto-reply pesan #${id} terkirim ke ${email}`);
    return result;
  } catch (err) {
    // Gagal auto-reply tidak boleh menggagalkan penyimpanan pesan.
    console.error('[notify] Gagal kirim auto-reply:', err.message);
    return { ok: false, error: err.message };
  }
}
