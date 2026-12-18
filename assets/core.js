/* Nodeva — النواة المشتركة: اللغة، الهيدر، الفوتر، البيانات */
(function () {
  var cfg = window.NODEVA_CFG || {}, DATA = window.NV_DATA;
  var NV = window.NV = { S: {}, apps: [], posts: [], jobs: [] };
  var esc = NV.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  NV.safeUrl = function (u) { return /^https?:\/\//i.test(u || '') ? u : ''; };
  NV.safeColor = function (c) { return /^#[0-9a-f]{3,8}$/i.test(c || '') ? c : '#7a2cf0'; };
  var lang = 'ar'; try { lang = localStorage.getItem('nv_lang') || (/^ar/i.test(navigator.language || '') ? 'ar' : 'en'); } catch (e) {}
  if (lang !== 'ar' && lang !== 'en') lang = 'ar';
  NV.lang = function () { return lang; };
  NV.L = function (o) { return o ? (lang === 'en' ? (o.en != null ? o.en : o.ar) : o.ar) : ''; };
  NV.pick = function (ar, en) { return lang === 'en' ? (en || ar || '') : (ar || en || ''); };
  var D = {
    ar: { home: 'الرئيسية', about: 'من نحن', services: 'خدماتنا', solutions: 'الحلول', work: 'أعمالنا', blog: 'المدونة', careers: 'الوظائف', contact: 'تواصل معنا', start: 'ابدأ مشروعك', all: 'الكل', more: 'اعرف أكتر', back: 'رجوع', whatsapp: 'واتساب', call: 'اتصل', order: 'اطلب هذا النظام', try: 'جرّب النظام', status: { available: 'متاح الآن', soon: 'قريباً', request: 'حسب الطلب' }, legal: 'قانوني', privacy: 'سياسة الخصوصية', terms: 'الشروط والأحكام', rights: 'جميع الحقوق محفوظة', company: 'الشركة', quick: 'روابط سريعة', reach: 'تواصل', tagline: 'برمجة وتسويق إلكتروني', home_crumb: 'الرئيسية', loading: 'جاري التحميل…', none: 'لا يوجد محتوى حالياً.', read: 'اقرأ المقال', apply: 'قدّم الآن', send: 'ابعت الطلب', sent: 'اتسجّل طلبك. هنتواصل معاك قريب.', wa_send: 'كمّل على واتساب', err: 'حصل خطأ. جرّب تاني أو كلّمنا واتساب.', lang: 'English' },
    en: { home: 'Home', about: 'About', services: 'Services', solutions: 'Solutions', work: 'Work', blog: 'Blog', careers: 'Careers', contact: 'Contact', start: 'Start a project', all: 'All', more: 'Learn more', back: 'Back', whatsapp: 'WhatsApp', call: 'Call', order: 'Request this system', try: 'Try the system', status: { available: 'Available now', soon: 'Coming soon', request: 'On request' }, legal: 'Legal', privacy: 'Privacy Policy', terms: 'Terms & Conditions', rights: 'All rights reserved', company: 'Company', quick: 'Quick links', reach: 'Contact', tagline: 'Software & Digital Marketing', home_crumb: 'Home', loading: 'Loading…', none: 'Nothing here yet.', read: 'Read article', apply: 'Apply now', send: 'Send request', sent: 'Your request is in. We will contact you soon.', wa_send: 'Continue on WhatsApp', err: 'Something went wrong. Try again or message us on WhatsApp.', lang: 'العربية' }
  };
  NV.t = function (k) { return D[lang][k] != null ? D[lang][k] : k; };
  NV.status = function (s) { return D[lang].status[s] || D[lang].status.request; };

  /* ---------- بيانات ---------- */
  function headers() { return { apikey: cfg.anonKey, Authorization: 'Bearer ' + cfg.anonKey }; }
  NV.rest = function (path) { return fetch(cfg.url + '/rest/v1/' + path, { headers: headers() }).then(function (r) { if (!r.ok) throw new Error('http'); return r.json(); }); };
  NV.wa = function (msg) { var n = String(NV.S.whatsapp || '201033316070').replace(/\D/g, ''); return 'https://wa.me/' + n + (msg ? '?text=' + encodeURIComponent(msg) : ''); };
  NV.load = function () {
    var fb = fetch('/defaults.json').then(function (r) { return r.json(); }).catch(function () { return { settings: {}, apps: [] }; });
    if (!(cfg.url && cfg.anonKey)) return fb.then(function (d) { NV.S = d.settings || {}; NV.apps = d.apps || []; });
    return Promise.all([
      NV.rest('site_settings?select=*&id=eq.1').catch(function () { return null; }),
      NV.rest('site_apps?select=id,name,kind,status,summary,description,url,cover_url,accent,tags,en&published=eq.true&order=sort_order.asc&limit=100').catch(function () { return null; }),
      NV.rest('site_posts?select=id,slug,title_ar,title_en,excerpt_ar,excerpt_en,body_ar,body_en,cover_url,published_at&published=eq.true&order=published_at.desc&limit=50').catch(function () { return []; }),
      NV.rest('site_jobs?select=*&published=eq.true&order=sort_order.asc&limit=50').catch(function () { return []; }),
      fb
    ]).then(function (r) {
      var d = r[4]; NV.S = (r[0] && r[0][0]) || d.settings || {};
      NV.apps = (r[1] && r[1].length) ? r[1] : (d.apps || []); NV.posts = r[2] || []; NV.jobs = r[3] || [];
    });
  };
  NV.app = function (a) { var e = a.en || {}; return { id: a.id, kind: a.kind, status: a.status, url: a.url, cover_url: a.cover_url, gallery: Array.isArray(a.gallery) ? a.gallery.filter(function (u) { return NV.safeUrl(u); }).slice(0, 3) : [], accent: a.accent, name: lang === 'en' ? (e.name || a.name) : a.name, industry: lang === 'en' ? (e.industry || '') : (a.industry || (a.tags && a.tags[0]) || ''), summary: lang === 'en' ? (e.summary || a.summary) : a.summary, description: lang === 'en' ? (e.description || a.description || a.summary) : (a.description || a.summary), raw: a.name }; };

  /* ---------- شكل واجهة البرنامج (رسمة) ---------- */
  NV.mock = function (ac, seed) {
    var h = [38, 64, 46, 80, 58, 72, 50]; var bars = h.map(function (v, i) { return '<i style="height:' + Math.max(24, Math.min(100, v + ((seed * (i + 3)) % 22) - 8)) + '%"></i>'; }).join('');
    return '<div class="win" style="--ac:' + ac + '"><div class="bar"><i></i><i></i><i></i></div><div class="body"><div class="side"><i></i><i></i><i></i><i></i></div><div class="main"><div class="kp"><b></b><b></b><b></b></div><div class="bars">' + bars + '</div><div class="rows"><i></i><i></i><i></i></div></div></div></div>';
  };
  NV.seed = function (s) { var n = 0; for (var i = 0; i < s.length; i++) n += s.charCodeAt(i); return n; };
  NV.autoShot = function (u) { return 'https://image.thum.io/get/width/1100/crop/700/noanimate/' + u; };
  NV.shot = function (a) { var ac = NV.safeColor(a.accent); return '<div class="shot">' + (NV.safeUrl(a.cover_url) ? '<img src="' + esc(a.cover_url) + '" alt="' + esc(a.name) + '" loading="lazy" decoding="async">' : NV.mock(ac, NV.seed(a.raw || a.name))) + '</div>'; };

  /* ---------- الهيدر والفوتر ---------- */
  var PATHS = { home: '/', about: '/about', solutions: '/solutions', work: '/work', blog: '/blog', careers: '/careers', contact: '/contact' };
  var WA_SVG = '<svg viewBox="0 0 32 32" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11 19.8L3 29l6.4-2A13 13 0 1 0 16 3zm0 2.4a10.6 10.6 0 1 1-5.5 19.7l-.4-.2-3.8 1.2 1.2-3.7-.3-.4A10.6 10.6 0 0 1 16 5.4zm-4 5.3c-.3 0-.7.1-1 .5-.4.4-1.300 1.300-1.300 3.100s1.300 3.600 1.500 3.800c.2.300 2.600 4.100 6.400 5.600 3.100 1.200 3.700 1 4.400.9.700-.1 2.200-.9 2.500-1.800.3-.9.3-1.600.2-1.800-.1-.2-.4-.3-.8-.5l-2.600-1.200c-.3-.1-.6-.2-.9.200-.3.400-1 1.200-1.200 1.400-.2.200-.4.300-.8.100-.4-.2-1.600-.6-3.100-1.900-1.100-1-1.900-2.300-2.100-2.700-.2-.4 0-.6.200-.8l.6-.7c.2-.2.200-.4.400-.7.100-.3.100-.5 0-.7l-1.200-2.900c-.3-.7-.6-.7-.9-.7z"/></svg>';
  NV.waIcon = WA_SVG;
  function cur() { var p = location.pathname.replace(/\/+$/, '') || '/'; return p; }
  function header() {
    var c = cur(), act = function (p) { return (p === '/' ? c === '/' : c === p || c.indexOf(p + '/') === 0) ? ' class="on"' : ''; };
    var dd = DATA.services.map(function (s) { return '<a href="/services/' + s.s + '"><i>' + s.ic + '</i>' + esc(NV.pick(s.ar[0], s.en[0])) + '</a>'; }).join('');
    var links = '<li><a href="/"' + act('/') + '>' + NV.t('home') + '</a></li><li><a href="/about"' + act('/about') + '>' + NV.t('about') + '</a></li>' +
      '<li class="hasdd"><a href="/services"' + act('/services') + '>' + NV.t('services') + ' <small>▾</small></a><div class="dd">' + dd + '</div></li>' +
      '<li><a href="/solutions"' + act('/solutions') + '>' + NV.t('solutions') + '</a></li><li><a href="/work"' + act('/work') + '>' + NV.t('work') + '</a></li><li><a href="/blog"' + act('/blog') + '>' + NV.t('blog') + '</a></li><li><a href="/contact"' + act('/contact') + '>' + NV.t('contact') + '</a></li>';
    return '<header class="nav"><div class="wrap"><a href="/" aria-label="Nodeva" class="lg"><img src="/assets/logo-dark.png" alt="Nodeva" width="120" height="30"></a><ul class="menu">' + links + '</ul><div class="nr"><button class="lgbtn li" id="loginbtn" type="button">'+NV.pick('تسجيل الدخول','Sign in')+'</button><button class="lgbtn" id="lgbtn" type="button">' + NV.t('lang') + '</button><a class="wab" href="' + esc(NV.wa('')) + '" target="_blank" rel="noopener" aria-label="WhatsApp">' + WA_SVG + '</a><a class="cta g hide-s" href="/contact">' + NV.t('start') + '</a><button class="burger" id="burger" type="button" aria-label="Menu" aria-expanded="false"><span></span><span></span><span></span></button></div></div><div class="mnav" id="mnav"><ul>' + links.replace(/<div class="dd">[\s\S]*?<\/div>/, '').replace(/ <small>▾<\/small>/, '') + '</ul><button class="cta line" id="mlogin" type="button">' + NV.pick('تسجيل الدخول', 'Sign in') + '</button><a class="cta g" href="/contact">' + NV.t('start') + '</a></div></header>';
  }
  function footer() {
    var S = NV.S, ph = S.phone || '01033316070';
    var sv = DATA.services.slice(0, 7).map(function (s) { return '<a href="/services/' + s.s + '">' + esc(NV.pick(s.ar[0], s.en[0])) + '</a>'; }).join('');
    var soc = S.socials || {}, names = { facebook: 'Facebook', instagram: 'Instagram', linkedin: 'LinkedIn', tiktok: 'TikTok', youtube: 'YouTube', x: 'X' };
    var socs = Object.keys(names).filter(function (k) { return NV.safeUrl(soc[k]); }).map(function (k) { return '<a target="_blank" rel="noopener" href="' + esc(soc[k]) + '">' + names[k] + '</a>'; }).join('');
    var leg = []; if (S.commercial_register) leg.push(NV.pick('سجل تجاري: ', 'CR: ') + esc(S.commercial_register)); if (S.tax_id) leg.push(NV.pick('رقم ضريبي: ', 'Tax ID: ') + esc(S.tax_id));
    return '<footer class="ft"><div class="wrap"><div class="fg"><div><img src="/assets/logo-dark.png" alt="Nodeva" width="120" height="30"><p>' + esc(NV.pick(S.about || '', S.about_en || '') || NV.pick('Nodeva شركة برمجة وتسويق إلكتروني.', 'Nodeva is a software and digital marketing company.')) + '</p><div class="soc">' + socs + '</div></div>' +
      '<div><h4>' + NV.t('quick') + '</h4><a href="/about">' + NV.t('about') + '</a><a href="/solutions">' + NV.t('solutions') + '</a><a href="/work">' + NV.t('work') + '</a><a href="/blog">' + NV.t('blog') + '</a><a href="/careers">' + NV.t('careers') + '</a></div>' +
      '<div><h4>' + NV.t('services') + '</h4>' + sv + '</div>' +
      '<div><h4>' + NV.t('reach') + '</h4><a class="en" href="tel:' + esc(ph.replace(/\s/g, '')) + '" dir="ltr">' + esc(ph) + '</a><a href="' + esc(NV.wa('')) + '" target="_blank" rel="noopener">' + NV.t('whatsapp') + '</a>' + (S.email ? '<a class="en" dir="ltr" href="mailto:' + esc(S.email) + '">' + esc(S.email) + '</a>' : '') + (S.address ? '<span>' + esc(S.address) + '</span>' : '') + '</div></div>' +
      '<div class="fb"><span>© ' + new Date().getFullYear() + ' Nodeva. ' + NV.t('rights') + '</span><span>' + leg.join(' · ') + '</span><span><a href="/privacy">' + NV.t('privacy') + '</a> · <a href="/terms">' + NV.t('terms') + '</a></span></div></div></footer>' +
      '<a class="fab" href="' + esc(NV.wa('')) + '" target="_blank" rel="noopener" aria-label="WhatsApp">' + WA_SVG + '</a>';
  }
  NV.crumbs = function (items) { return '<nav class="crumbs" aria-label="breadcrumb"><a href="/">' + NV.t('home_crumb') + '</a>' + items.map(function (i) { return '<span>/</span>' + (i[1] ? '<a href="' + i[1] + '">' + esc(i[0]) + '</a>' : '<b>' + esc(i[0]) + '</b>'); }).join('') + '</nav>'; };
  NV.head = function (crumb, title, sub) { return '<section class="phead"><div class="wrap">' + NV.crumbs(crumb) + '<h1 class="rv">' + esc(title) + '</h1>' + (sub ? '<p class="lead rv">' + esc(sub) + '</p>' : '') + '</div></section>'; };

  /* ---------- عرض ---------- */
  var R = NV.pages = {};
  function reveal() {
    var els = [].slice.call(document.querySelectorAll('.rv:not(.in)'));
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { threshold: .1 });
    els.forEach(function (el, i) { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
    setTimeout(function () { els.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < innerHeight) el.classList.add('in'); }); }, 1200);
  }
  function setMeta(m) {
    if (!m) return; var t = NV.L(m.title); if (t) document.title = t + ' | Nodeva';
    var d = NV.L(m.desc); if (d) { var el = document.querySelector('meta[name=description]'); if (el) el.setAttribute('content', d); }
  }
  NV.render = function () {
    document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    var page = document.body.dataset.page, fn = R[page]; var out = fn ? fn() : { html: '' };
    document.getElementById('app').innerHTML = out.html || '';
    document.getElementById('hdr').innerHTML = header(); document.getElementById('ftr').innerHTML = footer();
    setMeta(out.meta);
    document.getElementById('loginbtn').onclick = NV.openLogin; document.getElementById('mlogin').onclick = function () { document.getElementById('mnav').classList.remove('open'); NV.openLogin(); }; try { if (/[?#&](code|access_token)=/.test(location.search + location.hash) || localStorage.getItem('sb-' + (cfg.url || '').split('//')[1].split('.')[0] + '-auth-token')) NV.userBadge(); } catch (e) {}
    document.getElementById('lgbtn').onclick = function () { lang = lang === 'ar' ? 'en' : 'ar'; try { localStorage.setItem('nv_lang', lang); } catch (e) {} NV.render(); window.scrollTo(0, 0); };
    var b = document.getElementById('burger'), m = document.getElementById('mnav'); b.onclick = function () { var o = m.classList.toggle('open'); b.setAttribute('aria-expanded', o); };
    if (out.after) out.after();
    document.documentElement.classList.add('js'); reveal();
  };

  /* ===== تسجيل الدخول (بطاقة) ===== */
  var _sb = null;
  function sbClient() {
    return new Promise(function (ok, no) {
      if (_sb) return ok(_sb);
      function mk() { _sb = window.supabase.createClient(cfg.url, cfg.anonKey); ok(_sb); }
      if (window.supabase) return mk();
      var sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js'; sc.onload = mk; sc.onerror = no; document.head.appendChild(sc);
    });
  }
  NV.openLogin = function () {
    var d = document.getElementById('authdlg');
    if (!d) { d = document.createElement('dialog'); d.id = 'authdlg'; document.body.appendChild(d); }
    var p = NV.pick, mode = 'in';
    function draw(msg, cls) {
      d.innerHTML = '<div class="auth"><button class="x" type="button" id="ax" aria-label="Close">×</button><h2>' + (mode === 'in' ? p('تسجيل الدخول', 'Sign in') : p('إنشاء حساب', 'Create account')) + '</h2>' +
        (NV.S && NV.S.google_client_id ? '<div id="gis" class="gis"></div>' : '') + '<button type="button" class="gbtn" id="ag"' + (NV.S && NV.S.google_client_id ? ' hidden' : '') + '><svg viewBox="0 0 48 48" width="20" height="20"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.5-4.1 7-10.2 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 010-9.4l-7.9-6.1a24 24 0 000 21.6l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>' + p('المتابعة باستخدام Google', 'Continue with Google') + '</button>' +
        '<div class="or"><span>' + p('أو بالبريد الإلكتروني', 'or with email') + '</span></div>' +
        '<form id="af"><label>' + p('البريد الإلكتروني', 'Email') + '<input id="ae" type="email" autocomplete="email" dir="ltr" required></label><label>' + p('كلمة المرور', 'Password') + '<input id="apw" type="password" autocomplete="' + (mode === 'in' ? 'current-password' : 'new-password') + '" minlength="8" dir="ltr" required></label>' +
        '<button class="cta g" type="submit">' + (mode === 'in' ? p('دخول', 'Sign in') : p('إنشاء الحساب', 'Create account')) + '</button></form>' +
        '<p class="am ' + (cls || '') + '" id="am" role="status">' + (msg || '') + '</p><button class="lnk" type="button" id="asw">' + (mode === 'in' ? p('معندكش حساب؟ إنشاء حساب', 'No account? Create one') : p('عندك حساب؟ تسجيل الدخول', 'Have an account? Sign in')) + '</button></div>';
      document.getElementById('ax').onclick = function () { d.close(); };
      if (NV.S && NV.S.google_client_id && document.getElementById('gis')) NV.gis(document.getElementById('gis'), function (sb) { done0(sb); });
      document.getElementById('asw').onclick = function () { mode = mode === 'in' ? 'up' : 'in'; draw(); };
      function say(m, c) { var e = document.getElementById('am'); e.textContent = m; e.className = 'am ' + (c || ''); }
      var done0 = function (sb) { done(sb); };
      function done(sb) { sb.rpc('site_is_admin').then(function (r) { if (r.data === true) location.href = '/admin'; else { d.close(); NV.userBadge(); } }); }
      document.getElementById('ag').onclick = function () { sbClient().then(function (sb) { return sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + '/' } }); }).then(function (r) { if (r && r.error) say(p('تسجيل Google لسه مش متفعّل على الموقع.', 'Google sign-in is not enabled yet.'), 'err'); }).catch(function () { say(p('تعذّر الاتصال. جرّب تاني.', 'Could not connect. Try again.'), 'err'); }); };
      document.getElementById('af').onsubmit = function (e) {
        e.preventDefault(); var em = document.getElementById('ae').value.trim(), pw = document.getElementById('apw').value; say(p('لحظة…', 'One moment…'));
        sbClient().then(function (sb) {
          if (mode === 'in') return sb.auth.signInWithPassword({ email: em, password: pw }).then(function (r) { if (r.error) return say(p('البريد أو كلمة المرور غلط.', 'Wrong email or password.'), 'err'); done(sb); });
          return sb.auth.signUp({ email: em, password: pw, options: { emailRedirectTo: location.origin + '/' } }).then(function (r) { if (r.error) return say(r.error.message, 'err'); if (r.data.session) return done(sb); say(p('اتبعتلك رسالة تأكيد على بريدك. اضغط الرابط وبعدها سجّل دخول.', 'We sent a confirmation email. Open the link, then sign in.'), 'ok'); });
        }).catch(function () { say(p('تعذّر الاتصال. جرّب تاني.', 'Could not connect. Try again.'), 'err'); });
      };
    }
    draw(); d.showModal();
  };
  /* تسجيل جوجل بزر Google نفسه (من غير ما يظهر رابط المشروع): الـClient ID بيتحط في لوحة الإدارة */
  NV.gis = function (box, ok) {
    function go() {
      sbClient().then(function (sb) {
        window.google.accounts.id.initialize({ client_id: NV.S.google_client_id, callback: function (r) { sb.auth.signInWithIdToken({ provider: 'google', token: r.credential }).then(function (x) { if (!x.error) ok(sb); else { var m = document.getElementById('am'); if (m) { m.textContent = NV.pick('تعذّر الدخول بجوجل.', 'Google sign-in failed.'); m.className = 'am err'; } } }); } });
        window.google.accounts.id.renderButton(box, { theme: 'filled_black', size: 'large', text: 'continue_with', shape: 'pill', width: Math.min(340, box.clientWidth || 340), locale: NV.lang() });
      });
    }
    if (window.google && window.google.accounts) return go();
    var sc = document.createElement('script'); sc.src = 'https://accounts.google.com/gsi/client'; sc.async = true; sc.onload = go; document.head.appendChild(sc);
  };
  NV.userBadge = function () {
    var b = document.getElementById('loginbtn'), mb = document.getElementById('mlogin'); if (!b) return;
    sbClient().then(function (sb) { return sb.auth.getSession(); }).then(function (r) {
      var u = r.data && r.data.session && r.data.session.user; if (!u) return;
      sbClient().then(function (sb) { return sb.rpc('site_is_admin'); }).then(function (x) { if (x.data !== true || document.getElementById('admlink')) return; var l = '<a class="lgbtn li" id="admlink" href="/admin">' + NV.pick('لوحة الإدارة', 'Admin panel') + '</a>'; b.insertAdjacentHTML('beforebegin', l); var mn = document.getElementById('mnav'); if (mn) mn.insertAdjacentHTML('afterbegin', '<a class="cta g" href="/admin">' + NV.pick('لوحة الإدارة', 'Admin panel') + '</a>'); });
      var out = function () { sbClient().then(function (sb) { return sb.auth.signOut(); }).then(function () { NV.render(); }); }; b.textContent = NV.pick('خروج', 'Sign out'); b.title = u.email || ''; if (!document.getElementById('whoami')) b.insertAdjacentHTML('beforebegin', '<span class="whoami" id="whoami" dir="ltr">' + String(u.email || '').replace(/[<>&"]/g, '') + '</span>'); if (/[?#&](code|access_token)=/.test(location.search + location.hash)) history.replaceState(null, '', location.pathname); b.onclick = out; if (mb) { mb.textContent = NV.pick('خروج', 'Sign out'); mb.onclick = out; }
    }).catch(function () {});
  };

  /* أي نافذة: الضغط برا حدودها (على الخلفية) يقفلها، والقائمة الجانبية تتقفل بالضغط برا */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t && t.tagName === 'DIALOG' && t.open) { var r = t.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) t.close(); return; }
    var m = document.getElementById('mnav'); if (m && m.classList.contains('open') && !m.contains(t) && !(t.closest && t.closest('#burger'))) { m.classList.remove('open'); var b = document.getElementById('burger'); if (b) b.setAttribute('aria-expanded', 'false'); }
  });
  NV.boot = function () {
    document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    NV.load().catch(function () {}).then(function () { NV.render(); });
  };
})();
