/* Nightscale proposals: shared renderer + API client.
   Used by /admin/proposals/ (editable preview) and /p/ (client page). */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = v => { const n = parseFloat(String(v == null ? '' : v).replace(/[£,\s]/g, '')); return isFinite(n) ? n : 0; };
  const money = v => '£' + num(v).toLocaleString('en-GB', { minimumFractionDigits: num(v) % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const fmtDate = d => { const x = d ? new Date(d) : new Date(); return isNaN(x) ? '' : x.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); };
  const fmtDateTime = d => { const x = new Date(d); return isNaN(x) ? '' : x.toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZoneName: 'short' }); };
  const PILLARS = ['#0891b2', '#6366F1', '#4f46e5'];

  const DEFAULT_TERMS = [
    'Payment. 50% of the build fee is due on signing and work starts once it is paid. The remaining 50% is due when the build is complete, meaning the scope above has been delivered and handed over.',
    'Faults. For one month after handover, we fix any fault in what we built free of charge. This doesn’t cover changes made by someone else, or changes to other companies’ software.',
    'Monthly support. Support is optional, and we recommend at least 6 months. It starts one month after handover, is collected by Direct Debit and has no minimum term. Either side can stop it with 30 days’ written notice. It covers up to 6 hours a month of fixes, small changes and updates, Monday to Friday, 12pm to 4pm. Unused hours don’t carry over.',
    'Coming back. If you don’t have monthly support and need us later, it’s {comeback} for one month, covering the same work and hours. New builds are quoted separately.',
    'Your part. You give us timely access to the tools, data and people needed. Delays on access can move the timeline.',
    'Third-party costs. Software subscriptions and usage fees (for example AI, data or email tools) are paid by you directly unless stated above.',
    'Ownership. Once paid in full, the workflows, documents and content built for you are yours. We may reuse general know-how and non-confidential components.',
    'Confidentiality and data. Both sides keep the other’s confidential information private. We process any personal data only to deliver this work and in line with UK GDPR.',
    'Changes. Work outside the scope above is quoted separately before it starts.',
    'Liability. Our total liability is limited to the fees paid under this proposal. Neither side is liable for indirect or consequential loss.',
    'This agreement is governed by the laws of England and Wales.'
  ].join('\n');

  // Monthly support: why it's worth it. Editable per proposal.
  const DEFAULT_SUPPORT = [
    { h: 'We watch it', p: 'We’re alerted when a step fails, so we can sort it before it causes you a problem.' },
    { h: 'We keep it working', p: 'Software updates, logins expire and files move. When they do, we fix it.' },
    { h: 'We keep improving it', p: 'Small changes, better wording and new cases, up to 6 hours a month.' },
    { h: 'You see the whole month', p: 'A monthly report brings every week together: what it handled, what it caught and what we’d improve next.' }
  ];
  // Newer proposals (supportV 2) make support a choice after the balance is paid. Older ones keep the wording they were sent with.
  const supportOptional = doc => num(doc.supportV) >= 2 && num(doc.retainer) > 0;
  // One month's help without support: the figure typed in, or £549 or a third above the monthly fee, whichever is higher.
  const comeback = doc => num(doc.comeback) || Math.max(549, Math.round(num(doc.retainer) * 4 / 3));

  function totals(doc) {
    const total = (doc.items || []).reduce((a, it) => a + num(it.amount), 0);
    const pct = num(doc.depositPct || 50);
    const deposit = Math.round(total * pct) / 100;
    return { total, pct, deposit, balance: Math.round((total - deposit) * 100) / 100, retainer: num(doc.retainer) };
  }

  // Editable text: in edit mode each piece of copy is contenteditable and bound to a path in the doc.
  function t(tag, path, val, ed, cls) {
    const c = cls ? ` class="${cls}"` : '';
    return ed ? `<${tag}${c} contenteditable="true" spellcheck="true" data-k="${path}">${esc(val)}</${tag}>` : `<${tag}${c}>${esc(val)}</${tag}>`;
  }

  function render(doc, opts) {
    opts = opts || {};
    const ed = !!opts.editable;
    const T = totals(doc);
    const valid = new Date(doc.date || Date.now()); valid.setDate(valid.getDate() + num(doc.validDays || 30));
    const days = (doc.timeline || []).reduce((a, s) => a + num(s.days), 0);
    const first = (doc.contact || '').trim().split(/\s+/)[0] || 'there';
    const optional = supportOptional(doc), back = money(comeback(doc)), support = doc.support || [];
    const problems = doc.problems || [], sol = doc.solution || [], scope = doc.scope || [], tl = doc.timeline || [], items = doc.items || [];
    return `
<article class="pdoc">
  <header class="pd-head">
    <div class="pd-brand"><span class="mark" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none"><path d="M2 11.5 6 7l3 3 5-6" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="ns-w">night<span class="ns-sc">scale</span><span class="ns-st">.</span></span></div>
    <div class="pd-kick">Proposal for ${esc(doc.company || 'Client')}</div>
    ${t('h1', 'title', doc.title || 'Your new system', ed)}
    <div class="pd-meta"><span>Prepared for <b>${esc(doc.contact || '')}</b></span><span>${fmtDate(doc.date)}</span><span>Valid until ${fmtDate(valid)}</span></div>
  </header>

  <section class="pd-sec">
    <div class="pd-num">01</div><div class="pd-body">
    <h2>What we heard</h2>
    ${ed ? '' : `<p class="pd-hi">Hi ${esc(first)},</p>`}
    ${t('p', 'intro', doc.intro, ed, 'pd-lead')}
    <ol class="pd-probs">${problems.map((p, i) => `<li><span class="pd-n">${i + 1}</span><div>${t('b', `problems.${i}.h`, p.h, ed)} ${t('span', `problems.${i}.p`, p.p, ed)}</div></li>`).join('')}</ol>
  </div></section>

  <section class="pd-sec">
    <div class="pd-num">02</div><div class="pd-body">
    <h2>What we'll build</h2>
    ${t('p', 'solutionName', doc.solutionName, ed, 'pd-solname')}
    <div class="pd-sol">${sol.map((s, i) => `<div class="pd-solitem" style="--c:${PILLARS[i % 3]}">${t('b', `solution.${i}.h`, s.h, ed)}${t('p', `solution.${i}.p`, s.p, ed)}</div>`).join('')}</div>
  </div></section>

  <section class="pd-sec">
    <div class="pd-num">03</div><div class="pd-body">
    <h2>What's included</h2>
    <ul class="pd-ticks">${scope.map((s, i) => t('li', `scope.${i}`, s, ed)).join('')}</ul>
    ${doc.excluded || ed ? `<p class="pd-small"><b>Not included:</b> ${t('span', 'excluded', doc.excluded, ed)}</p>` : ''}
    ${tl.length ? `<div class="pd-tl">${tl.map((s, i) => `<div class="pd-step"><span class="pd-dot">${i + 1}</span><b>${esc(s.phase)}</b>${t('span', `timeline.${i}.what`, s.what, ed)}<em>${num(s.days)} day${num(s.days) === 1 ? '' : 's'}</em></div>`).join('')}</div>
    <p class="pd-small">About <b>${days} working days</b> from your deposit${doc.startNote ? '. ' : '.'}${doc.startNote || ed ? t('span', 'startNote', doc.startNote, ed) : ''}</p>` : ''}
  </div></section>

  <section class="pd-sec">
    <div class="pd-num">04</div><div class="pd-body">
    <h2>Your investment</h2>
    <table class="pd-price"><tbody>
      ${items.map(it => `<tr><td>${esc(it.name)}</td><td>${money(it.amount)}</td></tr>`).join('')}
      <tr class="pd-total"><td>Total build (fixed price)</td><td>${money(T.total)}</td></tr>
    </tbody></table>
    <div class="pd-pay">
      <div class="pd-due"><span>Due today to start</span><b>${money(T.deposit)}</b><small>${T.pct}% of ${money(T.total)}</small></div>
      <div><span>On completion</span><b>${money(T.balance)}</b><small>remaining ${100 - T.pct}%, when the build is delivered</small></div>
      ${T.retainer && !optional ? `<div><span>${esc(doc.retainerName || 'Growth partnership')}</span><b>${money(T.retainer)}<i>/month</i></b><small>from completion by Direct Debit, ${num(doc.minMonths || 6)}-month minimum</small></div>` : ''}
    </div>
    ${T.retainer && !optional && (doc.retainerIncludes || ed) ? `<p class="pd-small">${t('span', 'retainerIncludes', doc.retainerIncludes, ed)}</p>` : ''}
    <p class="pd-small pd-mute">Prices are in GBP. No VAT is charged.</p>
  </div></section>

  ${optional ? `<section class="pd-sec">
    <div class="pd-num">05</div><div class="pd-body">
    <h2>After handover: monthly support</h2>
    <p class="pd-lead">You own the system, and it runs without us. With support, someone is watching it, fixing it and improving it, so your team doesn’t have to.</p>
    <div class="pd-sup">${support.map((s, i) => `<div class="pd-solitem" style="--c:${PILLARS[i % 3]}">${t('b', `support.${i}.h`, s.h, ed)}${t('p', `support.${i}.p`, s.p, ed)}</div>`).join('')}</div>
    <table class="pd-cmp"><thead><tr><th></th><th>With support<b>${money(T.retainer)}<i>/month</i></b></th><th>Without<b>${money(0)}</b></th></tr></thead><tbody>
      <tr><td>First month after handover</td><td>Our faults fixed free</td><td>Our faults fixed free</td></tr>
      <tr><td>If something breaks later</td><td>We spot it and fix it</td><td>You spot it, then ${back} for one month’s help</td></tr>
      <tr><td>Small changes and updates</td><td>Included, up to 6 hours a month</td><td>${back} for one month’s help</td></tr>
      <tr><td>Monthly report</td><td>Included</td><td>Not included</td></tr>
    </tbody></table>
    ${doc.supportWhy || ed ? `<p class="pd-why">${t('span', 'supportWhy', doc.supportWhy, ed)}</p>` : ''}
    <p class="pd-small">It’s your choice, and you don’t need to decide today. We recommend at least 6 months. Support starts one month after handover, with no minimum term and 30 days’ notice to stop.</p>
  </div></section>` : ''}

  <section class="pd-sec pd-agree">
    <div class="pd-num">${optional ? '06' : '05'}</div><div class="pd-body">
    <h2>Agreement</h2>
    <p>By signing below, <b>${esc(doc.company || 'the client')}</b> agrees to the scope, timeline and investment above and to the terms below. Once you sign, you'll go straight to secure payment for the ${money(T.deposit)} deposit, and work begins.</p>
    <details class="pd-terms" ${opts.openTerms ? 'open' : ''}><summary>Terms</summary>${(doc.terms || DEFAULT_TERMS).replace(/\{comeback\}/g, () => back).split('\n').filter(Boolean).map(l => { const m = l.match(/^([^.]{2,40})\.\s(.*)$/); return m ? `<p><b>${esc(m[1])}.</b> ${esc(m[2])}</p>` : `<p>${esc(l)}</p>`; }).join('')}</details>
    <div id="signSlot"></div>
    <p class="pd-small pd-mute">Nightscale is a trading name of Tom Collins (sole trader), Bartle House, 9 Oxford Court, Manchester M2 3WQ.</p>
  </div></section>
</article>`;
  }

  // Set a value by "a.0.b" path.
  function setPath(obj, path, val) {
    const ks = path.split('.'); let o = obj;
    for (let i = 0; i < ks.length - 1; i++) { const k = /^\d+$/.test(ks[i]) ? +ks[i] : ks[i]; if (o[k] == null) o[k] = /^\d+$/.test(ks[i + 1]) ? [] : {}; o = o[k]; }
    o[ks[ks.length - 1]] = val;
  }

  // ---- API client. Sends text/plain JSON so the browser skips the CORS pre-flight. ----
  const CFG = window.NS_PROPOSALS || {};
  // The system goes to sleep after about 15 seconds. While someone fills in a form, a quiet request keeps it awake, so their press is quick.
  let last = 0, warms = 0, warmer = null;
  function warm(more) { if (more) warms = 0; if (!warmer || CFG.demo || Date.now() - last < 11000 || ++warms > 12) return; api(...warmer()).catch(() => {}); }
  const keepWarm = f => { if (!warmer) ['focusin', 'change', 'input'].forEach(n => document.addEventListener(n, e => { if (e.target.matches && e.target.matches('input,select,textarea')) warm(); }));
    if (!warmer) document.addEventListener('pointerover', e => { if (e.target.closest && e.target.closest('button')) warm(); }); warmer = f; };
  // Back from the payment page with the browser's Back button: start fresh, or the pressed button stays stuck.
  addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
  async function api(action, data) {
    if (CFG.demo) return window.NS_DEMO_API(action, data || {});
    last = Date.now();
    const res = await fetch(CFG.api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify(Object.assign({ action }, data || {})) });
    let out = null; try { out = await res.json(); } catch (e) { /* empty */ }
    if (Array.isArray(out)) out = out[0];
    if (!res.ok || !out || out.ok === false) throw new Error((out && out.error) || ('Server error ' + res.status));
    return out;
  }
  function beacon(action, data) {
    const body = JSON.stringify(Object.assign({ action }, data));
    if (CFG.demo) return window.NS_DEMO_API(action, data);
    try { if (navigator.sendBeacon && navigator.sendBeacon(CFG.api, new Blob([body], { type: 'text/plain' }))) return; } catch (e) { /* fall through */ }
    fetch(CFG.api, { method: 'POST', body, keepalive: true, headers: { 'Content-Type': 'text/plain' } }).catch(() => {});
  }

  window.NSP = { render, totals, money, num, esc, fmtDate, fmtDateTime, setPath, api, beacon, warm, keepWarm, supportOptional, comeback, DEFAULT_TERMS, DEFAULT_SUPPORT };
})();
