/* Shared by the agreement, set-up and admin pages for offers with their own journey. */
window.OFFER = (function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], esc = NSP.esc, gbp = NSP.money;
  const q = new URLSearchParams(location.search), id = q.get('id') || '', preview = q.get('preview') === '1';
  const logo = '<div class="logo"><svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#67e8f9"/><stop offset="1" stop-color="#4f46e5"/></linearGradient></defs><rect width="24" height="24" rx="6.5" fill="url(#g)"/><path d="M5.5 16 10 11l3.2 3.2L18.5 8" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>night<em>scale</em><i>.</i></span></div>';
  const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
  // Keeps the last page for this visit only, so moving between pages doesn't start with a wait.
  const keep = (k, v) => { try { if (v === undefined) return JSON.parse(sessionStorage.getItem('ns_page_' + k)); sessionStorage.setItem('ns_page_' + k, JSON.stringify(v)); } catch (e) { return null; } };
  const S = {}; // what's been typed on this page
  const inp = (k, l, h = '', type = 'text', ac = 'off') => `<label for="f-${k}">${l}${h ? `<small>${h}</small>` : ''}<input id="f-${k}" data-k="${k}" type="${type}" autocomplete="${ac}" value="${esc(S[k] || '')}"></label>`;
  const sel = (k, l, o, h = '') => `<label for="f-${k}">${l}${h ? `<small>${h}</small>` : ''}<select id="f-${k}" data-k="${k}">${o.map(([v, t]) => `<option value="${v}"${String(S[k] || '') === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`;
  const chk = (k, l) => `<label class="tick" for="f-${k}"><input type="checkbox" id="f-${k}" data-k="${k}"${S[k] ? ' checked' : ''}><span>${l}</span></label>`;
  const mailOK = v => /^\S+@\S+\.\S+$/.test(v || ''), txt = v => !!String(v || '').trim();
  // Marks the boxes that need attention and explains the first one.
  function need(list) {
    $$('.err').forEach(e => e.classList.remove('err'));
    const bad = list.filter(x => !x[1]); bad.forEach(x => { const f = $('#f-' + x[0]); if (f) f.closest('label').classList.add('err'); });
    if (bad.length) { say(bad[0][2] || 'Please fill in the boxes marked in red.'); const f = $('#f-' + bad[0][0]); if (f) f.focus(); }
    return !bad.length;
  }
  const say = (t, good) => { const m = $('.msg'); if (m) { m.textContent = t; m.classList.toggle('good', !!good); } };
  // Agreement wording arrives from us with only the reader's own details missing; those fill in as they type.
  const GAP = { AGENCY: 'agency’s legal name', AGENCY_ADDRESS: 'registered address', COMPANY_NUMBER: 'company number', AGENCY_EMAIL: 'main contact email', BILLING_NAME: 'billing contact', BILLING_EMAIL: 'billing email', PRIVACY_EMAIL: 'email for data questions', AGENCY_PHONE: 'office number', LAWFUL_BASIS: 'the reason you confirm', AGENCY_RETENTION: 'how long you keep records', EMAIL_ABROAD: 'where your email is stored', DATE: 'the date you approve it', CAP: 'limit on claims' };
  const fill = (html, v = {}) => html.replace(/\{\{(\w+)\}\}/g, (m, k) => v[k] ? esc(v[k]) : `<span class="ph">[${GAP[k] || k}]</span>`);
  const doc = (k, title) => `<details class="doc"><summary>${title}</summary><div class="text" tabindex="0" data-doc="${k}"></div></details>`;
  // Fills in the wording that's open now, or as soon as it's opened. It's long, so it isn't redrawn on every letter while closed.
  function redraw(fn) {
    const go = d => { const h = fn(d.dataset.doc); if (d._h !== h) { d._h = h; d.innerHTML = h; } };
    $$('details.doc').forEach(x => { if (x.open) $$('[data-doc]', x).forEach(go); x.ontoggle = () => { if (x.open) $$('[data-doc]', x).forEach(go); }; });
  }
  // One press at a time, with any problem shown beside the button.
  let busy = false;
  async function run(btn, fn, words = 'One moment…') {
    if (busy) return; busy = true; const l = btn && btn.innerHTML; if (btn) { btn.disabled = true; btn.setAttribute('aria-busy', 'true'); btn.textContent = words; }
    try { await fn(); } catch (e) { say(/fetch|network|load failed/i.test(e.message) ? 'We couldn’t connect. Please check your internet and try again.' : e.message); if (btn && btn.isConnected) { btn.disabled = false; btn.removeAttribute('aria-busy'); btn.innerHTML = l; } } finally { busy = false; }
  }
  const sorry = m => { $('#app').innerHTML = logo + `<h1>We couldn’t open this page</h1><p class="lead">${esc(m)}</p><p>If the link in your email doesn’t work, please reply to it.</p>`; };
  // Tells us the page was opened, as proposals do. Off in preview and on Tom's own browser.
  function track() {
    if (preview || localStorage.getItem('nsp_admin')) return;
    let dev = localStorage.getItem('nsp_dev'); if (!dev) { dev = Math.random().toString(36).slice(2, 12); localStorage.setItem('nsp_dev', dev); }
    NSP.api('view', { id, device: dev }).catch(() => {});
  }
  document.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.k; if (!k) return; S[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; const l = e.target.closest('label'); if (l) l.classList.remove('err'); say(''); document.dispatchEvent(new CustomEvent('typed', { detail: k })); });
  return { $, $$, esc, gbp, id, q, preview, logo, store, keep, S, inp, sel, chk, mailOK, txt, need, say, fill, doc, redraw, run, sorry, track };
})();
