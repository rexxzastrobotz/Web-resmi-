/* contact.js — kontak admin Astrobot lewat Telegram / Instagram (menggantikan wa.me).
 *
 * Telegram & Instagram tidak punya parameter "?text=" seperti WhatsApp, jadi data pesanan tidak bisa ikut di dalam link.
 * Caranya: data pesanan DISALIN otomatis, lalu pembeli membuka Telegram / Instagram dan tinggal menempel (paste).
 * Ubah tujuan kontak di dua baris di bawah ini.
 */
(function () {
  'use strict';

  var TELEGRAM_URL = 'https://t.me/myrexzastrobot';
  var INSTAGRAM_URL = 'https://www.instagram.com/andi_rrezaa?hvrq=cDk5OHpjc3h4N29y';

  var css =
    '.ac-back{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:18px;background:rgba(0,0,0,.62);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}' +
    '.ac-back[hidden]{display:none}' +
    '.ac-card{width:min(100%,460px);max-height:calc(100vh - 36px);overflow:auto;padding:24px 22px 20px;border:1px solid var(--line-strong,rgba(255,255,255,.18));border-radius:20px;background:var(--surface,#0d0d0e);color:var(--text,#f7f7f7);box-shadow:0 24px 80px rgba(0,0,0,.5);font-family:inherit;animation:acPop .22s ease both}' +
    '.ac-card h3{margin:0 0 6px;font-size:1.15rem;letter-spacing:-.02em}' +
    '.ac-card p{margin:0 0 14px;color:var(--muted,#9a9a9f);font-size:.9rem;line-height:1.65}' +
    '.ac-status{display:flex;align-items:center;gap:8px;margin:0 0 12px;padding:10px 12px;border-radius:12px;font-size:.84rem;font-weight:600}' +
    '.ac-status.ok{background:rgba(62,207,142,.12);border:1px solid rgba(62,207,142,.35);color:#3ecf8e}' +
    '.ac-status.warn{background:rgba(255,184,77,.1);border:1px solid rgba(255,184,77,.35);color:#ffb84d}' +
    '.ac-text{width:100%;min-height:150px;margin:0 0 14px;padding:12px;border:1px solid var(--line-strong,rgba(255,255,255,.18));border-radius:12px;background:var(--surface-2,#121214);color:var(--text,#f7f7f7);font:500 .8rem/1.55 ui-monospace,SFMono-Regular,Menlo,monospace;resize:vertical}' +
    '.ac-actions{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
    '.ac-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:0 14px;border:1px solid var(--line-strong,rgba(255,255,255,.18));border-radius:12px;background:var(--surface-2,#121214);color:var(--text,#f7f7f7);font-weight:700;font-size:.88rem;font-family:inherit;text-decoration:none;cursor:pointer}' +
    '.ac-btn.tg{background:#229ed9;border-color:#229ed9;color:#fff}' +
    '.ac-btn.ig{background:linear-gradient(135deg,#f58529,#dd2a7b 55%,#8134af);border-color:transparent;color:#fff}' +
    '.ac-btn:hover{filter:brightness(1.08)}' +
    '.ac-btn:focus-visible{outline:2px solid #3ecf8e;outline-offset:2px}' +
    '.ac-wide{grid-column:1/-1}' +
    '@keyframes acPop{from{opacity:0;transform:translateY(10px) scale(.97)}to{opacity:1;transform:none}}' +
    '@media (max-width:420px){.ac-actions{grid-template-columns:1fr}}' +
    '@media (prefers-reduced-motion:reduce){.ac-card{animation:none}}';

  var el = null, last = null;

  function ensure() {
    if (el) return el;
    var st = document.createElement('style'); st.id = 'astro-contact-css'; st.textContent = css; document.head.appendChild(st);
    el = document.createElement('div');
    el.className = 'ac-back'; el.hidden = true;
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'acTitle');
    el.innerHTML =
      '<div class="ac-card">' +
      '<h3 id="acTitle"></h3><p id="acHint"></p>' +
      '<div class="ac-status" id="acStatus" role="status" aria-live="polite"></div>' +
      '<textarea class="ac-text" id="acText" readonly aria-label="Isi pesan"></textarea>' +
      '<div class="ac-actions">' +
      '<a class="ac-btn tg" id="acTg" target="_blank" rel="noopener noreferrer"><i class="fab fa-telegram" aria-hidden="true"></i> Buka Telegram</a>' +
      '<a class="ac-btn ig" id="acIg" target="_blank" rel="noopener noreferrer"><i class="fab fa-instagram" aria-hidden="true"></i> Buka Instagram</a>' +
      '<button class="ac-btn" id="acCopy" type="button"><i class="far fa-copy" aria-hidden="true"></i> Salin lagi</button>' +
      '<button class="ac-btn" id="acClose" type="button">Tutup</button>' +
      '</div></div>';
    document.body.appendChild(el);
    el.querySelector('#acTg').href = TELEGRAM_URL;
    el.querySelector('#acIg').href = INSTAGRAM_URL;
    el.addEventListener('click', function (e) { if (e.target === el) close(); });
    el.querySelector('#acClose').addEventListener('click', close);
    el.querySelector('#acCopy').addEventListener('click', function () { copy(el.querySelector('#acText').value).then(showStatus); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !el.hidden) close(); });
    return el;
  }

  function copy(text) {
    var done = function (ok) { return ok; };
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); }).then(done);
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    try {
      var t = document.createElement('textarea');
      t.value = text; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.appendChild(t); t.select(); t.setSelectionRange(0, text.length);
      var ok = document.execCommand('copy'); t.remove(); return !!ok;
    } catch (e) { return false; }
  }
  function showStatus(ok) {
    var s = el.querySelector('#acStatus');
    s.className = 'ac-status ' + (ok ? 'ok' : 'warn');
    s.innerHTML = ok
      ? '<i class="fas fa-circle-check" aria-hidden="true"></i><span>Data sudah disalin. Buka Telegram atau Instagram, lalu tempel (paste) dan kirim.</span>'
      : '<i class="fas fa-triangle-exclamation" aria-hidden="true"></i><span>Belum bisa disalin otomatis. Tekan "Salin lagi", atau blok teks di bawah lalu salin manual.</span>';
  }
  function close() { if (!el) return; el.hidden = true; document.body.style.overflow = ''; if (last && last.focus) { try { last.focus(); } catch (e) {} } }

  // message: teks lengkap yang akan ditempel pembeli di chat admin
  function send(message, opts) {
    opts = opts || {};
    ensure();
    last = document.activeElement;
    el.querySelector('#acTitle').textContent = opts.title || 'Kirim ke Admin';
    el.querySelector('#acHint').textContent = opts.hint || 'Pilih Telegram atau Instagram admin. Isi pesan di bawah sudah otomatis disalin, tinggal tempel di chat lalu kirim.';
    el.querySelector('#acText').value = message;
    el.hidden = false; document.body.style.overflow = 'hidden';
    copy(message).then(showStatus);
    setTimeout(function () { var b = el.querySelector('#acTg'); if (b) b.focus(); }, 30);
  }

  window.AstroContact = { send: send, close: close, telegram: TELEGRAM_URL, instagram: INSTAGRAM_URL };
})();
