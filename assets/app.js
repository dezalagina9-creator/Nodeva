(function () {
  var cfg = window.NODEVA_CFG || {};
  var $ = function (id) { return document.getElementById(id); };
  var KIND = { app: 'APP', program: 'SOFTWARE', service: 'SERVICE' };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var safeUrl = function (u) { return /^https?:\/\//i.test(u || '') ? u : ''; };
  var safeColor = function (c) { return /^#[0-9a-f]{3,8}$/i.test(c || '') ? c : '#3fd8e8'; };
  var apps = [], S = {};

  function load() {
    if (cfg.url && cfg.anonKey) {
      var h = { apikey: cfg.anonKey, Authorization: 'Bearer ' + cfg.anonKey };
      return Promise.all([
        fetch(cfg.url + '/rest/v1/site_settings?select=company_name,tagline,about,whatsapp,email,phone,address,commercial_register,tax_id,socials&id=eq.1', { headers: h }).then(function (r) { return r.json(); }),
        fetch(cfg.url + '/rest/v1/site_apps?select=id,name,kind,status,summary,description,url,cover_url,accent,tags&published=eq.true&order=sort_order.asc&limit=60', { headers: h }).then(function (r) { return r.json(); })
      ]).then(function (r) {
        if (!Array.isArray(r[0]) || !Array.isArray(r[1])) throw new Error('bad');
        return { settings: r[0][0] || {}, apps: r[1] };
      });
    }
    return Promise.reject(new Error('no-cfg'));
  }
  function fallback() { return fetch('/defaults.json').then(function (r) { return r.json(); }); }

  function art(ac) {
    return '<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="' + ac + '" stroke-width="1" opacity=".5"><path d="M0 150H90L120 120H200L230 150H320M0 60H60L90 30H170M240 30H320M200 200V160M120 200V170"/></g><g fill="' + ac + '"><circle cx="90" cy="150" r="3"/><circle cx="200" cy="120" r="3"/><circle cx="60" cy="60" r="3"/><circle cx="170" cy="30" r="3"/></g></svg>';
  }
  function cover(a, large) {
    var ac = safeColor(a.accent);
    var img = a.cover_url && safeUrl(a.cover_url) ? '<img src="' + esc(a.cover_url) + '" alt="" loading="lazy" decoding="async">' : art(ac);
    var soon = a.status === 'soon';
    return '<div class="cover" style="--ac:' + ac + '">' + img + '<span class="kind">' + (KIND[a.kind] || 'APP') + '</span><span class="badge' + (soon ? ' soon' : '') + '">' + (soon ? 'قريباً' : 'متاح') + '</span>' + (a.cover_url ? '' : '<div class="big">' + esc(a.name) + '</div>') + '</div>';
  }
  function renderApps() {
    var g = $('grid');
    if (!apps.length) { g.innerHTML = '<p class="sub">قريباً هنضيف أعمالنا هنا.</p>'; return; }
    g.innerHTML = apps.map(function (a, i) {
      return '<button class="card" data-i="' + i + '" style="--ac:' + safeColor(a.accent) + '">' + cover(a) + '<div class="cbody"><h3' + (a.cover_url ? '' : ' class="sr"') + '>' + esc(a.name) + '</h3><p>' + esc(a.summary) + '</p><div class="tags">' + (a.tags || []).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div></div></button>';
    }).join('');
  }
  function wa(msg) { var n = String(S.whatsapp || '201033316070').replace(/\D/g, ''); return 'https://wa.me/' + n + (msg ? '?text=' + encodeURIComponent(msg) : ''); }
  function openApp(i) {
    var a = apps[i]; if (!a) return;
    var d = $('dlg');
    var link = safeUrl(a.url);
    d.innerHTML = '<button class="x" aria-label="إغلاق" id="dx">×</button>' + cover(a) + '<div class="dbody"><h3>' + esc(a.name) + '</h3><p>' + esc(a.description || a.summary) + '</p><div class="tags">' + (a.tags || []).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div><div class="cta" style="margin:6px 0 0">' +
      (link && a.status !== 'soon' ? '<a class="btn main" target="_blank" rel="noopener" href="' + esc(link) + '">افتح ' + esc(a.name) + '</a>' : '') +
      '<a class="btn wa" target="_blank" rel="noopener" href="' + esc(wa('أهلاً Nodeva، عايز أعرف أكتر عن ' + a.name)) + '">اسأل على واتساب</a></div></div>';
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
    $('dx').onclick = function () { d.close ? d.close() : d.removeAttribute('open'); };
  }
  function renderInfo() {
    var rows = [];
    if (S.phone) rows.push('<div><dt>الهاتف</dt><dd class="en" dir="ltr" style="text-align:start">' + esc(S.phone) + '</dd></div>');
    if (S.email) rows.push('<div><dt>البريد</dt><dd class="en" dir="ltr" style="text-align:start">' + esc(S.email) + '</dd></div>');
    if (S.address) rows.push('<div><dt>العنوان</dt><dd>' + esc(S.address) + '</dd></div>');
    $('info').innerHTML = rows.join('') || '<div><dt>واتساب</dt><dd class="en" dir="ltr" style="text-align:start">' + esc(S.phone || '01033316070') + '</dd></div>';
    var soc = S.socials || {}, names = { facebook: 'Facebook', instagram: 'Instagram', linkedin: 'LinkedIn', tiktok: 'TikTok', youtube: 'YouTube', x: 'X' };
    $('soc').innerHTML = Object.keys(names).filter(function (k) { return safeUrl(soc[k]); }).map(function (k) { return '<a target="_blank" rel="noopener" href="' + esc(soc[k]) + '">' + names[k] + '</a>'; }).join('');
    var leg = []; if (S.commercial_register) leg.push('سجل تجاري: ' + esc(S.commercial_register)); if (S.tax_id) leg.push('رقم ضريبي: ' + esc(S.tax_id));
    $('legal').innerHTML = leg.join(' · ') || 'Software Engineering &amp; Development';
    $('copy').textContent = '© ' + new Date().getFullYear() + ' ' + String(S.company_name || 'Nodeva').toUpperCase();
  }
  function paint(data) {
    S = data.settings || {}; apps = data.apps || [];
    if (S.tagline) $('tagline').textContent = S.tagline;
    if (S.about) $('about').textContent = S.about;
    ['waTop', 'waHero', 'waBig', 'fab'].forEach(function (id) { var el = $(id); el.href = wa('أهلاً Nodeva، عايز أستفسر'); el.target = '_blank'; el.rel = 'noopener'; });
    renderApps(); renderInfo();
  }
  document.addEventListener('click', function (e) { var c = e.target.closest && e.target.closest('.card'); if (c) openApp(+c.dataset.i); var d = $('dlg'); if (e.target === d) d.close(); });
  load().catch(fallback).then(paint).catch(function () { $('grid').innerHTML = '<p class="sub">تعذّر تحميل الأعمال دلوقتي.</p>'; });
})();
