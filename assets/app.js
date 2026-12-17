(function () {
  var cfg = window.NODEVA_CFG || {}, $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var safeUrl = function (u) { return /^https?:\/\//i.test(u || '') ? u : ''; };
  var safeColor = function (c) { return /^#[0-9a-f]{3,8}$/i.test(c || '') ? c : '#7a2cf0'; };
  var ST = { available: 'متاح الآن', soon: 'قريباً', request: 'حسب الطلب' };
  var apps = [], S = {}, filter = 'all';
  document.documentElement.classList.add('js');

  function load() {
    if (cfg.url && cfg.anonKey) {
      var h = { apikey: cfg.anonKey, Authorization: 'Bearer ' + cfg.anonKey };
      return Promise.all([
        fetch(cfg.url + '/rest/v1/site_settings?select=company_name,tagline,about,whatsapp,email,phone,address,commercial_register,tax_id,socials&id=eq.1', { headers: h }).then(function (r) { return r.json(); }),
        fetch(cfg.url + '/rest/v1/site_apps?select=id,name,kind,status,summary,description,url,cover_url,accent,tags&published=eq.true&order=sort_order.asc&limit=80', { headers: h }).then(function (r) { return r.json(); })
      ]).then(function (r) { if (!Array.isArray(r[0]) || !Array.isArray(r[1]) || !r[1].length) throw new Error('bad'); return { settings: r[0][0] || {}, apps: r[1] }; });
    }
    return Promise.reject(new Error('no-cfg'));
  }
  function fallback() { return fetch('/defaults.json').then(function (r) { return r.json(); }); }

  /* شكل واجهة البرنامج (بيتولّد لكل نظام بلونه) — لو الأدمن رفع صورة حقيقية بتتعرض بدله */
  function mock(ac, seed) {
    var h = [38, 64, 46, 80, 58, 72, 50]; var bars = h.map(function (v, i) { return '<i style="height:' + Math.max(24, Math.min(100, v + ((seed * (i + 3)) % 22) - 8)) + '%"></i>'; }).join('');
    return '<div class="win" style="--ac:' + ac + '"><div class="bar"><i></i><i></i><i></i></div><div class="body"><div class="side"><i></i><i></i><i></i><i></i></div><div class="main"><div class="kp"><b></b><b></b><b></b></div><div class="bars">' + bars + '</div><div class="rows"><i></i><i></i><i></i></div></div></div></div>';
  }
  function seedOf(s) { var n = 0; for (var i = 0; i < s.length; i++) n += s.charCodeAt(i); return n; }
  function shot(a) {
    var ac = safeColor(a.accent);
    return '<div class="shot">' + (safeUrl(a.cover_url) ? '<img src="' + esc(a.cover_url) + '" alt="' + esc(a.name) + '" loading="lazy" decoding="async">' : mock(ac, seedOf(a.name))) + '</div>';
  }
  function ind(a) { return a.industry || (a.tags && a.tags[0]) || ''; }
  function renderChips() {
    var kinds = [['all', 'الكل'], ['program', 'برامج وأنظمة'], ['app', 'تطبيقات'], ['service', 'خدمات']];
    $('chips').innerHTML = kinds.map(function (k) { return '<button class="chip' + (filter === k[0] ? ' on' : '') + '" data-k="' + k[0] + '">' + k[1] + '</button>'; }).join('');
  }
  function renderApps() {
    var list = apps.map(function (a, i) { return [a, i]; }).filter(function (x) { return filter === 'all' || x[0].kind === filter; });
    $('grid').innerHTML = list.map(function (x) {
      var a = x[0]; return '<button class="card rv in" data-i="' + x[1] + '" style="--ac:' + safeColor(a.accent) + '">' + shot(a) + '<div class="cb"><h3 class="en">' + esc(a.name) + '</h3><span class="ind">' + esc(ind(a)) + '</span><p>' + esc(a.summary) + '</p><span class="st">' + (ST[a.status] || 'حسب الطلب') + '</span></div></button>';
    }).join('') || '<p class="lead">قريباً هنضيف الأنظمة هنا.</p>';
  }
  function fillSelect() {
    var opts = apps.filter(function (a) { return a.kind !== 'service' || true; }).map(function (a) { return '<option value="' + esc(a.name) + '">' + esc(a.name) + (ind(a) ? ' — ' + esc(ind(a)) : '') + '</option>'; });
    $('f_sys').innerHTML = opts.join('') + '<option value="نظام على مقاسي">نظام على مقاسي (مش في القائمة)</option>';
  }
  function wa(msg) { var n = String(S.whatsapp || '201033316070').replace(/\D/g, ''); return 'https://wa.me/' + n + (msg ? '?text=' + encodeURIComponent(msg) : ''); }
  function pick(name) { $('f_sys').value = name; var d = $('dlg'); if (d.open && d.close) d.close(); document.getElementById('order').scrollIntoView({ behavior: 'smooth' }); setTimeout(function () { $('f_name').focus({ preventScroll: true }); }, 700); }
  function openApp(i) {
    var a = apps[i]; if (!a) return; var d = $('dlg'), link = safeUrl(a.url), ac = safeColor(a.accent);
    d.innerHTML = '<button class="x" aria-label="إغلاق" id="dx">×</button><div style="--ac:' + ac + '">' + shot(a) + '</div><div class="dbody"><h3 class="en" style="font-size:24px">' + esc(a.name) + '</h3><span class="ind" style="color:' + ac + ';font-weight:500">' + esc(ind(a)) + '</span><p style="color:var(--ink2)">' + esc(a.description || a.summary) + '</p><div class="row"><button class="cta g" id="dp">اطلب النظام ده</button>' + (link && a.status === 'available' ? '<a class="cta line" target="_blank" rel="noopener" href="' + esc(link) + '">جرّب النظام</a>' : '') + '</div></div>';
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
    $('dx').onclick = function () { d.close ? d.close() : d.removeAttribute('open'); }; $('dp').onclick = function () { pick(a.name); };
  }
  function renderInfo() {
    $('cname').textContent = S.company_name || 'Nodeva'; $('about').textContent = S.about || '';
    var rows = []; var ph = S.phone || '01033316070';
    rows.push('<div><dt>واتساب / هاتف</dt><dd class="en" style="text-align:start">' + esc(ph) + '</dd></div>');
    if (S.email) rows.push('<div><dt>البريد</dt><dd class="en" style="text-align:start">' + esc(S.email) + '</dd></div>');
    if (S.address) rows.push('<div><dt>العنوان</dt><dd>' + esc(S.address) + '</dd></div>');
    $('info').innerHTML = rows.join('');
    var soc = S.socials || {}, names = { facebook: 'Facebook', instagram: 'Instagram', linkedin: 'LinkedIn', tiktok: 'TikTok', youtube: 'YouTube', x: 'X' };
    $('soc').innerHTML = Object.keys(names).filter(function (k) { return safeUrl(soc[k]); }).map(function (k) { return '<a target="_blank" rel="noopener" href="' + esc(soc[k]) + '">' + names[k] + '</a>'; }).join('');
    var leg = []; if (S.commercial_register) leg.push('سجل تجاري: ' + esc(S.commercial_register)); if (S.tax_id) leg.push('رقم ضريبي: ' + esc(S.tax_id)); $('leg').innerHTML = leg.join(' · ');
    var l = wa('أهلاً Nodeva، عايز أستفسر عن خدماتكم'); $('wa2').href = l; $('fab').href = l;
  }
  function paint(d) {
    S = d.settings || {}; apps = d.apps || [];
    renderInfo(); renderChips(); renderApps(); fillSelect();
    var n = apps.filter(function (a) { return a.kind !== 'service'; }).length; var c = document.querySelector('[data-n="21"]'); if (c) c.dataset.n = String(n || 21);
    counters();
  }
  function counters() {
    [].forEach.call(document.querySelectorAll('[data-n]'), function (el) { var t = +el.dataset.n, s = performance.now(); (function f(now) { var p = Math.min(1, (now - s) / 900); el.textContent = Math.round(t * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); })(s); });
  }
  /* نموذج الطلب → رسالة واتساب جاهزة */
  $('f').addEventListener('submit', function (e) {
    e.preventDefault(); var err = $('f_err'); err.textContent = '';
    var name = $('f_name').value.trim(), ph = $('f_ph').value.trim();
    if (name.length < 2) { err.textContent = 'اكتب اسمك.'; return; }
    if (ph.replace(/\D/g, '').length < 10) { err.textContent = 'اكتب رقم موبايل صحيح.'; return; }
    var msg = 'أهلاً Nodeva 👋\nعايز أطلب: ' + $('f_sys').value + '\nالاسم: ' + name + (($('f_co').value.trim()) ? '\nالشركة: ' + $('f_co').value.trim() : '') + '\nالموبايل: ' + ph + '\nعدد الموظفين: ' + $('f_emp').value + (($('f_note').value.trim()) ? '\nملاحظات: ' + $('f_note').value.trim() : '') + '\nأرجو التواصل لمناقشة التفاصيل والسعر.';
    $('wa').href = wa(msg); $('ok').classList.add('show'); $('ok').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  $('chips').addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (!b) return; filter = b.dataset.k; renderChips(); renderApps(); });
  $('grid').addEventListener('click', function (e) { var c = e.target.closest('.card'); if (c) openApp(+c.dataset.i); });
  $('dlg').addEventListener('click', function (e) { if (e.target === $('dlg')) $('dlg').close(); });
  $('yr').textContent = new Date().getFullYear();
  $('m1').innerHTML = mock('#7a2cf0', 7).replace('class="win"', 'class="win" style="--ac:#7a2cf0;box-shadow:none;border:0"');
  $('m2').innerHTML = mock('#2f8f5b', 3).replace('class="win"', 'class="win" style="--ac:#2f8f5b;box-shadow:none;border:0"');
  /* ظهور تدريجي + نقاط الأقسام */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { threshold: .12 });
    [].forEach.call(document.querySelectorAll('.rv'), function (el, i) { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
    var secs = [].slice.call(document.querySelectorAll('.slide')), dots = [].slice.call(document.querySelectorAll('.dots a'));
    var so = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { var k = secs.indexOf(x.target); dots.forEach(function (d, j) { d.classList.toggle('on', j === k); }); } }); }, { threshold: .45 }); secs.forEach(function (s) { so.observe(s); });
  } else { [].forEach.call(document.querySelectorAll('.rv'), function (el) { el.classList.add('in'); }); }
  setTimeout(function () { [].forEach.call(document.querySelectorAll('.rv:not(.in)'), function (el) { var r = el.getBoundingClientRect(); if (r.top < innerHeight) el.classList.add('in'); }); }, 1500);
  load().catch(fallback).then(paint).catch(function () { fallback().then(paint); });
})();
