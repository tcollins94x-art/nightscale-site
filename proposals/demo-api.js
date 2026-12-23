/* Demo mode only (config.js demo:true): fakes the n8n API in this browser's storage so the
   pages can be tried with no backend. Nothing is saved to the Sheet, emailed or charged. */
(function () {
  const K = 'nsp_demo_db';
  const db = () => JSON.parse(localStorage.getItem(K) || '{}');
  const put = d => localStorage.setItem(K, JSON.stringify(d));
  const rid = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(36).padStart(2, '0')).join('').slice(0, 24);
  const now = () => new Date().toISOString();
  const pub = r => ({ id: r.id, doc: r.doc, status: r.status, version: r.version,
    signed: r.signed_at ? { name: r.signed_name, role: r.signed_role, at: r.signed_at, ip: r.signed_ip } : null,
    deposit_paid: !!r.deposit_paid_at, final_ready: !!r.completed_at, final_paid: !!r.final_paid_at,
    support_active: !!r.support_at, support_from: r.completed_at ? new Date(Date.parse(r.completed_at) + 30 * 864e5).toISOString() : '' });
  const sum = r => ({ id: r.id, company: r.doc.company, contact: r.doc.contact, email: r.doc.email, title: r.doc.title, total: NSP.totals(r.doc).total,
    retainer: NSP.totals(r.doc).retainer, status: r.status, created_at: r.created_at, sent_at: r.sent_at, first_view_at: r.first_view_at, last_view_at: r.last_view_at,
    views: r.views || 0, seconds: r.seconds || 0, devices: (r.devices || '').split(',').filter(Boolean).length, signed_at: r.signed_at,
    deposit_paid_at: r.deposit_paid_at, completed_at: r.completed_at, final_paid_at: r.final_paid_at, followups: r.followups || 0,
    support_optional: NSP.supportOptional(r.doc), support_active: !!r.support_at });
  window.NS_DEMO_API = async function (action, d) {
    await new Promise(r => setTimeout(r, 250));
    const all = db(); const r = d.id ? all[d.id] : null;
    const need = () => { if (!r) throw new Error('Proposal not found'); };
    switch (action) {
      case 'login': if (!d.key) throw new Error('Wrong password'); return { ok: true };
      case 'list': return { ok: true, proposals: Object.values(all).map(sum).sort((a, b) => (b.created_at || '').localeCompare(a.created_at || '')) };
      case 'get_admin': need(); return { ok: true, proposal: Object.assign(sum(r), { doc: r.doc, version: r.version, signed_name: r.signed_name, signed_ip: r.signed_ip }) };
      case 'save': {
        if (r && r.signed_at) throw new Error('Already signed, so it can’t be edited');
        const id = d.id || rid(); const x = all[id] || { id, status: 'draft', created_at: now() };
        x.doc = d.doc; x.version = now(); all[id] = x; put(all); return { ok: true, id, version: x.version };
      }
      case 'send': need(); r.status = r.status === 'draft' ? 'sent' : r.status; r.sent_at = r.sent_at || now(); put(all);
        console.log('[demo] email to', d.to, d.subject); return { ok: true, sent_at: r.sent_at };
      case 'complete': need(); r.completed_at = now(); r.status = 'build_complete'; put(all); return { ok: true };
      case 'ai_draft': throw new Error('AI drafting needs the n8n workflow (not available in demo mode)');
      case 'get': need(); return { ok: true, proposal: pub(r) };
      case 'view': if (!r) return { ok: true };
        r.views = (r.views || 0) + 1; r.first_view_at = r.first_view_at || now(); r.last_view_at = now();
        if (!(r.devices || '').split(',').includes(d.device)) r.devices = [r.devices, d.device].filter(Boolean).join(',');
        if (r.status === 'sent') r.status = 'viewed'; put(all); return { ok: true };
      case 'leave': if (r) { r.seconds = (r.seconds || 0) + Math.min(3600, Math.round(d.seconds || 0)); put(all); } return { ok: true };
      case 'sign': need(); if (r.signed_at) throw new Error('Already signed');
        if (d.version !== r.version) throw new Error('This proposal was just updated. Please reload the page and check it again before signing.');
        Object.assign(r, { signed_name: d.name, signed_role: d.role, signed_at: now(), signed_ip: '203.0.113.7 (demo)', status: 'signed' }); put(all);
        return { ok: true, url: location.pathname + '?id=' + r.id + '&paid=deposit&demo_pay=1' };
      case 'pay': need();
        return { ok: true, url: location.pathname + '?id=' + r.id + '&paid=' + d.stage + '&demo_pay=1' };
      case 'demo_paid': need(); if (d.stage === 'support') r.support_at = now(); else if (d.stage === 'final') { r.final_paid_at = now(); r.status = 'final_paid'; } else { r.deposit_paid_at = now(); r.status = 'deposit_paid'; } put(all); return { ok: true };
      default: throw new Error('Unknown action ' + action);
    }
  };
})();
