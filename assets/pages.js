/* Nodeva — صفحات الموقع (عربي / English) */
(function () {
  var NV = window.NV, D = window.NV_DATA, R = NV.pages, esc = NV.esc, P = NV.pick, T = NV.t;
  var cfg = window.NODEVA_CFG || {};
  function sv(s) { return { s: s.s, ic: s.ic, name: P(s.ar[0], s.en[0]), desc: P(s.ar[1], s.en[1]), pts: NV.lang() === 'en' ? s.en[2] : s.ar[2] }; }
  function svcCard(s) { s = sv(s); return '<a class="scard rv" href="/services/' + s.s + '"><span class="ic">' + s.ic + '</span><h3>' + esc(s.name) + '</h3><p>' + esc(s.desc) + '</p><span class="go">' + T('more') + '</span></a>'; }
  function appCard(raw, i) {
    var a = NV.app(raw); return '<button class="card rv" data-i="' + i + '" style="--ac:' + NV.safeColor(a.accent) + '">' + NV.shot(a) + '<div class="cb"><h3 class="en">' + esc(a.name) + '</h3><span class="ind">' + esc(a.industry) + '</span><p>' + esc(a.summary) + '</p><span class="st">' + esc(NV.status(a.status)) + '</span></div></button>';
  }
  function openApp(i, list) {
    var raw = list[i]; if (!raw) return; var a = NV.app(raw), d = document.getElementById('dlg'), ac = NV.safeColor(a.accent), link = NV.safeUrl(a.url);
    d.innerHTML = '<button class="x" aria-label="Close" id="dx">×</button><div style="--ac:' + ac + '">' + NV.shot(a) + '</div><div class="dbody"><h3 class="en" style="font-size:24px">' + esc(a.name) + '</h3><span class="ind" style="color:' + ac + ';font-weight:500">' + esc(a.industry) + '</span><p style="color:var(--ink2)">' + esc(a.description) + '</p><div class="row"><a class="cta g" href="/contact?sys=' + encodeURIComponent(raw.name) + '">' + T('order') + '</a>' + (link && a.status === 'available' ? '<a class="cta line" target="_blank" rel="noopener" href="' + esc(link) + '">' + T('try') + '</a>' : '') + '</div></div>';
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
    document.getElementById('dx').onclick = function () { d.close ? d.close() : d.removeAttribute('open'); };
  }
  function bindApps(list) {
    var g = document.getElementById('grid'); if (g) g.addEventListener('click', function (e) { var c = e.target.closest('.card'); if (c) openApp(+c.dataset.i, list); });
    var d = document.getElementById('dlg'); if (d) d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
  }
  function ctaBand() { return '<section class="band"><div class="wrap"><h2 class="rv">' + P('عندك فكرة أو مشكلة في شغلك؟', 'Have an idea or a problem in your business?') + '</h2><p class="lead rv">' + P('احكيلنا عنها ونرجعلك بحل وتكلفة واضحة.', 'Tell us about it and we will come back with a clear solution and cost.') + '</p><div class="row rv"><a class="cta g" href="/contact">' + T('start') + '</a><a class="cta line" target="_blank" rel="noopener" href="' + esc(NV.wa('')) + '">' + T('whatsapp') + '</a></div></div></section>'; }
  function steps() {
    var st = NV.lang() === 'en' ? [['Discover', 'We listen, learn how you work, and define what success looks like.'], ['Design', 'We draw the screens and flows and agree on them with you.'], ['Build', 'We build in short stages and show you working results each time.'], ['Launch & support', 'We deploy, train your team, and stay with you after launch.']] : [['نفهم شغلك', 'بنسمعك ونفهم طريقة شغلك ونحدد النجاح يبقى شكله إيه.'], ['نصمّم', 'بنرسم الشاشات والخطوات ونتفق عليها معاك.'], ['ننفّذ', 'بنبني على مراحل قصيرة ونوريك نتيجة شغالة كل مرة.'], ['نسلّم وندعم', 'بننشر ونعلّم فريقك وبنفضل معاك بعد التسليم.']];
    return '<ol class="proc">' + st.map(function (x) { return '<li class="rv"><b>' + x[0] + '</b><span>' + x[1] + '</span></li>'; }).join('') + '</ol>';
  }
  function postCard(p) { var t = P(p.title_ar, p.title_en), ex = P(p.excerpt_ar, p.excerpt_en); return '<a class="pcard rv" href="/blog/' + esc(p.slug || p.id) + '">' + (NV.safeUrl(p.cover_url) ? '<img src="' + esc(p.cover_url) + '" alt="" loading="lazy">' : '<div class="pimg"></div>') + '<div class="cb"><small>' + new Date(p.published_at).toLocaleDateString(NV.lang() === 'en' ? 'en-GB' : 'ar-EG') + '</small><h3>' + esc(t) + '</h3><p>' + esc(ex) + '</p><span class="go">' + T('read') + '</span></div></a>'; }

  /* ---------------- الرئيسية ---------------- */
  R.home = function () {
    var apps = NV.apps.filter(function (a) { return a.kind !== 'service'; }); var prev = apps.slice(0, 6);
    var ind = D.solutions.map(function (x) { return '<span>' + esc(P(x.ar[0], x.en[0])) + '</span>'; }).join('');
    var html = '<section class="hero"><div class="wrap hg"><div><span class="kick rv">' + P('برمجة · تسويق إلكتروني', 'Software · Digital Marketing') + '</span>' +
      '<h1 class="rv">' + (NV.lang() === 'en' ? 'We build the software that <em>runs your business</em>, and bring it to your customers' : 'بنبني البرنامج اللي <em>بيشغّل شغلك</em>، وبنوصّله لعملائك') + '</h1>' +
      '<p class="lead rv">' + P('اختار نظام جاهز لمجال شغلك من أكتر من 20 نظام، أو اطلب برنامج على مقاسك. وبنعمل لك التسويق اللي يجيبلك عملاء.', 'Pick a ready system for your industry from 20+ systems, or ask for software built to your size. And we run the marketing that brings you customers.') + '</p>' +
      '<div class="row rv"><a class="cta g" href="/contact">' + T('start') + '</a><a class="cta line" href="/work">' + P('شوف الأنظمة', 'See the systems') + '</a></div></div>' +
      '<div class="stage" aria-hidden="true"><svg class="ribbon" viewBox="0 0 600 400"><defs><linearGradient id="rg" x1="0" x2="1"><stop offset="0" stop-color="#3b5bff"/><stop offset=".5" stop-color="#7a2cf0"/><stop offset=".8" stop-color="#ff2d87"/><stop offset="1" stop-color="#ff7a4d"/></linearGradient></defs><path d="M60 300C150 420 270 260 300 200S450 -20 540 90 450 330 360 220 210 20 120 120 20 250 60 300Z" fill="none" stroke="url(#rg)" stroke-width="26" stroke-linecap="round" opacity=".9"/></svg><div class="win float a">' + NV.mock('#7a2cf0', 7).replace('class="win"', 'class="win" style="--ac:#7a2cf0;box-shadow:none;border:0"') + '</div><div class="win float b">' + NV.mock('#2f8f5b', 3).replace('class="win"', 'class="win" style="--ac:#2f8f5b;box-shadow:none;border:0"') + '</div></div></div></section>' +
      '<div class="marq" aria-hidden="true"><div class="mt">' + ind + ind + '</div></div>' +
      '<section class="sec"><div class="wrap"><span class="kick rv">' + T('services') + '</span><h2 class="rv">' + P('كل اللي شغلك محتاجه في مكان واحد', 'Everything your business needs, in one place') + '</h2><div class="sgrid">' + D.services.map(svcCard).join('') + '</div></div></section>' +
      '<section class="sec alt"><div class="wrap"><span class="kick rv">' + T('work') + '</span><h2 class="rv">' + P('أنظمة جاهزة لمجال شغلك', 'Ready systems for your industry') + '</h2><div class="grid" id="grid">' + prev.map(function (a, i) { return appCard(a, i); }).join('') + '</div><div class="row rv" style="margin-top:26px"><a class="cta line" href="/work">' + P('كل الأنظمة', 'All systems') + '</a></div></div></section>' +
      '<section class="sec"><div class="wrap"><span class="kick rv">' + P('طريقة شغلنا', 'How we work') + '</span><h2 class="rv">' + P('من الفكرة للتشغيل في 4 خطوات', 'From idea to live in four steps') + '</h2>' + steps() + '</div></section>' +
      (NV.posts.length ? '<section class="sec alt"><div class="wrap"><span class="kick rv">' + T('blog') + '</span><h2 class="rv">' + P('أحدث المقالات', 'Latest articles') + '</h2><div class="pgrid">' + NV.posts.slice(0, 3).map(postCard).join('') + '</div></div></section>' : '') + ctaBand() +
      '<dialog id="dlg"></dialog>';
    return { html: html, meta: { title: { ar: 'برمجة وتسويق إلكتروني', en: 'Software & Digital Marketing' }, desc: { ar: 'Nodeva شركة برمجة وتسويق إلكتروني. أنظمة جاهزة لأكتر من 20 مجال.', en: 'Nodeva is a software and digital marketing company with ready systems for 20+ industries.' } }, after: function () { bindApps(prev); } };
  };
  /* ---------------- من نحن ---------------- */
  R.about = function () {
    var vals = NV.lang() === 'en' ? [['Clear', 'Plain language, fixed scope and honest estimates.'], ['Practical', 'We build what your team will actually use every day.'], ['Close', 'You talk to the people building your system.']] : [['وضوح', 'كلام بسيط ونطاق شغل واضح وتقدير صريح.'], ['عملي', 'بنبني اللي فريقك هيستخدمه فعلاً كل يوم.'], ['قرب', 'بتتكلم مع اللي بيبني نظامك مباشرة.']];
    return { html: NV.head([[T('about')]], T('about'), P('شركة برمجة وتسويق إلكتروني بتساعد الشركات تشتغل بنظام وتوصل لعملائها.', 'A software and digital marketing company helping businesses run on a system and reach their customers.')) +
      '<section class="sec"><div class="wrap two"><div><h2 class="rv">' + P('إحنا مين', 'Who we are') + '</h2><p class="lead rv">' + P('Nodeva فريق مهندسين ومسوقين. بنصمّم وننفّذ أنظمة لإدارة الشركات والمصانع والمحلات، وبنقدّم التسويق الإلكتروني اللي يوصّلك لعملاء جداد. منتجنا الأساسي Nodeva ERP نظام شغّال، وبنبني عليه أنظمة متخصصة لمجالات كتير.', 'Nodeva is a team of engineers and marketers. We design and build systems to run companies, factories and shops, and we provide the digital marketing that brings new customers. Our core product, Nodeva ERP, is a working system and we build specialised systems for many industries on top of it.') + '</p></div><div class="vals">' + vals.map(function (v) { return '<div class="val rv"><b>' + v[0] + '</b><span>' + v[1] + '</span></div>'; }).join('') + '</div></div></section>' +
      '<section class="sec alt"><div class="wrap"><h2 class="rv">' + P('طريقة شغلنا', 'How we work') + '</h2>' + steps() + '</div></section>' + ctaBand(), meta: { title: { ar: 'من نحن', en: 'About' } } };
  };
  /* ---------------- الخدمات ---------------- */
  R.services = function () { return { html: NV.head([[T('services')]], T('services'), P('من الموقع والتطبيق لحد النظام الكامل والتسويق.', 'From a website and app to a full system and marketing.')) + '<section class="sec"><div class="wrap"><div class="sgrid">' + D.services.map(svcCard).join('') + '</div></div></section>' + ctaBand(), meta: { title: { ar: 'خدماتنا', en: 'Services' } } }; };
  R.service = function () {
    var slug = decodeURIComponent((location.pathname.match(/\/services\/([^/]+)/) || [])[1] || ''); var s = D.services.filter(function (x) { return x.s === slug; })[0];
    if (!s) return R.services();
    var v = sv(s), others = D.services.filter(function (x) { return x.s !== slug; }).slice(0, 3);
    return { html: NV.head([[T('services'), '/services'], [v.name]], v.name, v.desc) + '<section class="sec"><div class="wrap two"><div><h2 class="rv">' + P('اللي هتاخده', 'What you get') + '</h2><ul class="ticks">' + v.pts.map(function (p) { return '<li class="rv">' + esc(p) + '</li>'; }).join('') + '</ul><div class="row rv" style="margin-top:22px"><a class="cta g" href="/contact?svc=' + esc(s.s) + '">' + T('start') + '</a></div></div><div class="svis rv"><span>' + s.ic + '</span></div></div></section><section class="sec alt"><div class="wrap"><h2 class="rv">' + P('خطوات التنفيذ', 'How it goes') + '</h2>' + steps() + '</div></section><section class="sec"><div class="wrap"><h2 class="rv">' + P('خدمات تانية', 'Other services') + '</h2><div class="sgrid">' + others.map(svcCard).join('') + '</div></div></section>' + ctaBand(), meta: { title: { ar: v.name, en: v.name }, desc: { ar: v.desc, en: v.desc } } };
  };
  /* ---------------- الحلول ---------------- */
  R.solutions = function () {
    return { html: NV.head([[T('solutions')]], T('solutions'), P('اختار مجال شغلك وشوف النظام المناسب.', 'Pick your industry and see the matching system.')) + '<section class="sec"><div class="wrap"><div class="sgrid">' + D.solutions.map(function (x) { return '<a class="scard rv" href="/contact?sys=' + encodeURIComponent(x.p) + '"><span class="ic">◆</span><h3>' + esc(P(x.ar[0], x.en[0])) + '</h3><p>' + esc(P(x.ar[1], x.en[1])) + '</p><span class="go">' + x.p + '</span></a>'; }).join('') + '</div></div></section>' + ctaBand(), meta: { title: { ar: 'الحلول', en: 'Solutions' } } };
  };
  /* ---------------- الأعمال (الأنظمة) ---------------- */
  var filter = 'all';
  R.work = function () {
    var kinds = [['all', T('all')], ['program', P('برامج وأنظمة', 'Systems')], ['app', P('تطبيقات', 'Apps')], ['service', T('services')]];
    var list = NV.apps.filter(function (a) { return filter === 'all' || a.kind === filter; });
    return { html: NV.head([[T('work')]], T('work'), P('اضغط على أي نظام تشوف تفاصيله وتطلبه.', 'Open any system to see details and request it.')) + '<section class="sec"><div class="wrap"><div class="chips">' + kinds.map(function (k) { return '<button class="chip' + (filter === k[0] ? ' on' : '') + '" data-k="' + k[0] + '">' + k[1] + '</button>'; }).join('') + '</div><div class="grid" id="grid">' + (list.map(function (a) { return appCard(a, NV.apps.indexOf(a)); }).join('') || '<p class="lead">' + T('none') + '</p>') + '</div></div></section>' + ctaBand() + '<dialog id="dlg"></dialog>', meta: { title: { ar: 'أعمالنا', en: 'Work' } },
      after: function () { bindApps(NV.apps); document.querySelectorAll('.chip').forEach(function (b) { b.onclick = function () { filter = b.dataset.k; NV.render(); }; }); } };
  };
  /* ---------------- المدونة ---------------- */
  R.blog = function () { return { html: NV.head([[T('blog')]], T('blog'), P('أفكار ونصايح عن البرمجة والتسويق وإدارة الشغل.', 'Ideas and tips on software, marketing and running a business.')) + '<section class="sec"><div class="wrap">' + (NV.posts.length ? '<div class="pgrid">' + NV.posts.map(postCard).join('') + '</div>' : '<p class="lead">' + P('لسه ماتنشرش مقالات. ارجع قريب.', 'No articles yet. Check back soon.') + '</p>') + '</div></section>', meta: { title: { ar: 'المدونة', en: 'Blog' } } }; };
  R.post = function () {
    var slug = decodeURIComponent((location.pathname.match(/\/blog\/([^/]+)/) || [])[1] || ''); var p = NV.posts.filter(function (x) { return x.slug === slug || x.id === slug; })[0];
    if (!p) return { html: NV.head([[T('blog'), '/blog']], T('blog'), '') + '<section class="sec"><div class="wrap"><p class="lead">' + T('none') + '</p></div></section>' };
    var body = P(p.body_ar, p.body_en) || ''; var paras = body.split(/\n\s*\n/).map(function (x) { return '<p>' + esc(x).replace(/\n/g, '<br>') + '</p>'; }).join('');
    var t = P(p.title_ar, p.title_en);
    return { html: NV.head([[T('blog'), '/blog'], [t]], t, new Date(p.published_at).toLocaleDateString(NV.lang() === 'en' ? 'en-GB' : 'ar-EG')) + '<section class="sec"><div class="wrap art">' + (NV.safeUrl(p.cover_url) ? '<img class="acover" src="' + esc(p.cover_url) + '" alt="">' : '') + paras + '</div></section>' + ctaBand(), meta: { title: { ar: t, en: t }, desc: { ar: P(p.excerpt_ar, p.excerpt_en), en: P(p.excerpt_ar, p.excerpt_en) } } };
  };
  /* ---------------- الوظائف ---------------- */
  R.careers = function () {
    var jobs = NV.jobs.map(function (j) { var t = P(j.title_ar, j.title_en); return '<div class="job rv"><div><h3>' + esc(t) + '</h3><small>' + esc([j.kind, j.location].filter(Boolean).join(' · ')) + '</small><p>' + esc(P(j.desc_ar, j.desc_en)) + '</p></div><a class="cta g" target="_blank" rel="noopener" href="' + esc(NV.wa((NV.lang() === 'en' ? 'I would like to apply for: ' : 'عايز أقدّم على وظيفة: ') + t)) + '">' + T('apply') + '</a></div>'; }).join('');
    return { html: NV.head([[T('careers')]], T('careers'), P('انضم لفريق بيبني برامج بتشتغل فعلاً.', 'Join a team that builds software that actually runs.')) + '<section class="sec"><div class="wrap">' + (jobs || '<p class="lead">' + P('مفيش وظائف مفتوحة دلوقتي. ابعتلنا سيرتك الذاتية على واتساب وهنتواصل معاك لما تتوفر فرصة.', 'No open roles right now. Send your CV on WhatsApp and we will reach out when something opens.') + '</p><div class="row" style="margin-top:16px"><a class="cta wa" target="_blank" rel="noopener" href="' + esc(NV.wa(P('أهلاً، دي سيرتي الذاتية', 'Hello, here is my CV'))) + '">' + T('whatsapp') + '</a></div>') + '</div></section>', meta: { title: { ar: 'الوظائف', en: 'Careers' } } };
  };
  /* ---------------- تواصل ---------------- */
  R.contact = function () {
    var q = new URLSearchParams(location.search), preSys = q.get('sys') || '', preSvc = q.get('svc') || '';
    var opts = '<optgroup label="' + P('الخدمات', 'Services') + '">' + D.services.map(function (s) { var n = P(s.ar[0], s.en[0]); return '<option value="' + esc(n) + '"' + (s.s === preSvc ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</optgroup><optgroup label="' + P('الأنظمة الجاهزة', 'Ready systems') + '">' + NV.apps.filter(function (a) { return a.kind !== 'service'; }).map(function (a) { var x = NV.app(a); return '<option value="' + esc(a.name) + '"' + (a.name === preSys ? ' selected' : '') + '>' + esc(x.name + (x.industry ? ' — ' + x.industry : '')) + '</option>'; }).join('') + '</optgroup><option value="' + P('استشارة عامة', 'General consultation') + '">' + P('استشارة عامة', 'General consultation') + '</option>';
    var S = NV.S, ph = S.phone || '01033316070';
    var f = '<form class="form" id="f" novalidate><div class="two2"><label>' + P('الاسم الكامل', 'Full name') + ' *<input id="f_name" autocomplete="name" required></label><label>' + P('البريد الإلكتروني', 'Email') + '<input id="f_email" type="email" dir="ltr" autocomplete="email"></label></div>' +
      '<div class="two2"><label>' + P('الموبايل / واتساب', 'Phone / WhatsApp') + ' *<input id="f_ph" type="tel" dir="ltr" inputmode="tel" autocomplete="tel" required></label><label>' + P('الدولة', 'Country') + '<select id="f_co">' + D.countries.map(function (c) { return '<option value="' + c[1] + '">' + P(c[0], c[1]) + '</option>'; }).join('') + '</select></label></div>' +
      '<div class="two2"><label>' + P('اسم الشركة', 'Company') + '<input id="f_company" autocomplete="organization"></label><label>' + P('عدد الموظفين', 'Employees') + '<select id="f_emp"><option>1 - 5</option><option>6 - 20</option><option>21 - 50</option><option>51 - 200</option><option>' + P('أكتر من 200', 'Over 200') + '</option></select></label></div>' +
      '<label>' + P('الخدمة أو النظام المطلوب', 'Service or system') + ' *<select id="f_sys">' + opts + '</select></label>' +
      '<label>' + P('الميزانية التقريبية', 'Approximate budget') + '<select id="f_bud">' + D.budgets.map(function (b) { return '<option value="' + b[1] + '">' + P(b[0], b[1]) + '</option>'; }).join('') + '</select></label>' +
      '<label>' + P('وصف المشروع', 'Project description') + ' *<textarea id="f_msg" rows="4" required></textarea></label>' +
      '<input id="f_hp" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;inset-inline-start:-9999px;opacity:0">' +
      '<label class="chk"><input id="f_ok" type="checkbox"> <span>' + P('أوافق على ', 'I agree to the ') + '<a href="/privacy" target="_blank">' + T('privacy') + '</a></span></label>' +
      '<div class="err" id="f_err" role="alert"></div><button class="cta g" type="submit" style="justify-content:center">' + T('send') + '</button>' +
      '<div class="ok" id="ok"><b>' + T('sent') + '</b><a class="cta wa" id="wa" target="_blank" rel="noopener" style="justify-content:center">' + T('wa_send') + '</a></div></form>';
    var info = '<aside class="cinfo"><h3>' + P('بيانات التواصل', 'Contact details') + '</h3><dl><div><dt>' + T('whatsapp') + '</dt><dd><a class="en" dir="ltr" target="_blank" rel="noopener" href="' + esc(NV.wa('')) + '">' + esc(ph) + '</a></dd></div><div><dt>' + T('call') + '</dt><dd><a class="en" dir="ltr" href="tel:' + esc(ph.replace(/\s/g, '')) + '">' + esc(ph) + '</a></dd></div>' + (S.email ? '<div><dt>' + P('البريد', 'Email') + '</dt><dd class="en" dir="ltr">' + esc(S.email) + '</dd></div>' : '') + (S.address ? '<div><dt>' + P('العنوان', 'Address') + '</dt><dd>' + esc(S.address) + '</dd></div>' : '') + '</dl><h3 style="margin-top:26px">' + P('بعد ما تبعت', 'What happens next') + '</h3><ol class="proc small"><li><b>' + P('نتواصل معاك', 'We contact you') + '</b></li><li><b>' + P('استشارة مجانية', 'Free consultation') + '</b></li><li><b>' + P('عرض سعر واضح', 'A clear quote') + '</b></li></ol></aside>';
    return { html: NV.head([[T('contact')]], T('contact'), P('احكيلنا عن مشروعك وهنرجعلك بسرعة.', 'Tell us about your project and we will get back to you quickly.')) + '<section class="sec"><div class="wrap cgrid"><div class="rv">' + f + '</div>' + info + '</div></section>', meta: { title: { ar: 'تواصل معنا', en: 'Contact' } },
      after: function () {
        var form = document.getElementById('f'); if (!form) return; var $ = function (id) { return document.getElementById(id); };
        form.addEventListener('submit', function (e) {
          e.preventDefault(); var err = $('f_err'); err.textContent = '';
          if ($('f_hp').value) return;
          var name = $('f_name').value.trim(), ph2 = $('f_ph').value.trim(), msg = $('f_msg').value.trim();
          if (name.length < 2) { err.textContent = P('اكتب اسمك.', 'Enter your name.'); return; }
          if (ph2.replace(/\D/g, '').length < 8) { err.textContent = P('اكتب رقم موبايل صحيح.', 'Enter a valid phone number.'); return; }
          if (msg.length < 5) { err.textContent = P('اكتب وصف بسيط للمشروع.', 'Add a short project description.'); return; }
          if (!$('f_ok').checked) { err.textContent = P('لازم توافق على سياسة الخصوصية.', 'Please agree to the privacy policy.'); return; }
          var row = { name: name, email: $('f_email').value.trim() || null, phone: ph2, country: $('f_co').value, company: $('f_company').value.trim() || null, service: $('f_sys').value, budget: $('f_bud').value, employees: $('f_emp').value, message: msg, lang: NV.lang(), source: location.pathname };
          var text = (NV.lang() === 'en' ? 'Hello Nodeva,\nService: ' : 'أهلاً Nodeva،\nالمطلوب: ') + row.service + '\n' + (NV.lang() === 'en' ? 'Name: ' : 'الاسم: ') + name + (row.company ? '\n' + (NV.lang() === 'en' ? 'Company: ' : 'الشركة: ') + row.company : '') + '\n' + (NV.lang() === 'en' ? 'Phone: ' : 'الموبايل: ') + ph2 + '\n' + (NV.lang() === 'en' ? 'Employees: ' : 'عدد الموظفين: ') + row.employees + '\n' + (NV.lang() === 'en' ? 'Details: ' : 'التفاصيل: ') + msg;
          var btn = form.querySelector('button[type=submit]'); btn.disabled = true;
          var done = function () { $('wa').href = NV.wa(text); $('ok').classList.add('show'); btn.style.display = 'none'; };
          if (cfg.url && cfg.anonKey) {
            fetch(cfg.url + '/rest/v1/site_leads', { method: 'POST', headers: { apikey: cfg.anonKey, Authorization: 'Bearer ' + cfg.anonKey, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(row) })
              .then(function (r) { if (!r.ok) throw new Error('x'); done(); }).catch(function () { btn.disabled = false; err.textContent = T('err'); $('wa').href = NV.wa(text); });
          } else done();
        });
      } };
  };
  /* ---------------- قانوني ---------------- */
  function legal(title, ar, en) { var arr = NV.lang() === 'en' ? en : ar; return { html: NV.head([[title]], title, '') + '<section class="sec"><div class="wrap art">' + arr.map(function (x) { return '<h3>' + esc(x[0]) + '</h3><p>' + esc(x[1]) + '</p>'; }).join('') + '</div></section>', meta: { title: { ar: title, en: title } } }; }
  R.privacy = function () { return legal(T('privacy'), [['البيانات اللي بنجمعها', 'لما تملأ نموذج التواصل بنحفظ الاسم ووسيلة التواصل وتفاصيل طلبك فقط.'], ['استخدام البيانات', 'بنستخدمها للرد عليك وتجهيز عرض سعر. مش بنبيعها ومش بنشاركها مع أي طرف تاني غير مزودي الاستضافة اللازمين لتشغيل الموقع.'], ['الاحتفاظ والحذف', 'تقدر تطلب حذف بياناتك في أي وقت بالتواصل معانا على واتساب أو البريد.'], ['ملفات الارتباط', 'الموقع بيحفظ لغتك المفضلة في متصفحك فقط.']], [['Data we collect', 'When you fill the contact form we store only your name, contact details and request details.'], ['How we use it', 'To reply and prepare a quote. We do not sell your data or share it with anyone except the hosting providers needed to run the site.'], ['Retention and deletion', 'You can ask us to delete your data at any time via WhatsApp or email.'], ['Cookies', 'The site only stores your preferred language in your browser.']]); };
  R.terms = function () { return legal(T('terms'), [['استخدام الموقع', 'محتوى الموقع للتعريف بخدماتنا. استخدامك له يعني موافقتك على هذه الشروط.'], ['العروض والأسعار', 'أي عرض سعر بيتم تحديده كتابة بعد مناقشة التفاصيل، ولا يعتبر الموقع عرضاً ملزماً.'], ['الملكية الفكرية', 'الشعارات والتصميمات والنصوص ملك Nodeva إلا لو اتذكر غير كده.'], ['التواصل', 'لأي استفسار عن الشروط تواصل معانا.']], [['Using the site', 'The site describes our services. Using it means you accept these terms.'], ['Quotes and prices', 'Any quote is set in writing after discussing the details. The site itself is not a binding offer.'], ['Intellectual property', 'Logos, designs and text belong to Nodeva unless stated otherwise.'], ['Contact', 'Reach out to us with any question about these terms.']]); };
  NV.boot();
})();
