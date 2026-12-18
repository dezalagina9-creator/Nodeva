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
    d.innerHTML = '<button class="x" aria-label="Close" id="dx">×</button><div style="--ac:' + ac + '">' + (a.gallery && a.gallery.length > 1 ? '<div class="gal">' + a.gallery.map(function (u) { return '<img src="' + esc(u) + '" alt="' + esc(a.name) + '" loading="lazy">'; }).join('') + '</div>' : NV.shot(a)) + '</div><div class="dbody"><h3 class="en" style="font-size:24px">' + esc(a.name) + '</h3><span class="ind" style="color:' + ac + ';font-weight:500">' + esc(a.industry) + '</span><p style="color:var(--ink2)">' + esc(a.description) + '</p><div class="row"><a class="cta g" href="/contact?sys=' + encodeURIComponent(raw.name) + '">' + T('order') + '</a><a class="cta line" href="/contact?trial=1&sys=' + encodeURIComponent(raw.name) + '">' + P('جرّب 15 يوم', 'Try 15 days') + '</a>' + (link ? '<a class="cta line" target="_blank" rel="noopener" href="' + esc(link) + '">' + T('try') + '</a>' : '') + '</div></div>';
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
    document.getElementById('dx').onclick = function () { d.close ? d.close() : d.removeAttribute('open'); };
  }
  function bindApps(list) {
    var g = document.getElementById('grid'); if (g) g.addEventListener('click', function (e) { var c = e.target.closest('.card'); if (c && list[+c.dataset.i]) location.href = '/systems/' + encodeURIComponent(list[+c.dataset.i].id); });
    var d = document.getElementById('dlg'); if (d) d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
  }
  function ctaBand() { return '<section class="band"><div class="wrap"><h2 class="rv">' + P('عندك فكرة أو مشكلة في شغلك؟', 'Have an idea or a problem in your business?') + '</h2><p class="lead rv">' + P('احكيلنا عنها ونرجعلك بحل وتكلفة واضحة.', 'Tell us about it and we will come back with a clear solution and cost.') + '</p><div class="row rv"><a class="cta g" href="/contact">' + T('start') + '</a><a class="cta line" target="_blank" rel="noopener" href="' + esc(NV.wa('')) + '">' + T('whatsapp') + '</a></div></div></section>'; }
  function steps() {
    var st = NV.lang() === 'en' ? [['Discover', 'We listen, learn how you work, and define what success looks like.'], ['Design', 'We draw the screens and flows and agree on them with you.'], ['Build', 'We build in short stages and show you working results each time.'], ['Launch & support', 'We deploy, train your team, and stay with you after launch.']] : [['نفهم شغلك', 'بنسمعك ونفهم طريقة شغلك ونحدد النجاح يبقى شكله إيه.'], ['نصمّم', 'بنرسم الشاشات والخطوات ونتفق عليها معاك.'], ['ننفّذ', 'بنبني على مراحل قصيرة ونوريك نتيجة شغالة كل مرة.'], ['نسلّم وندعم', 'بننشر ونعلّم فريقك وبنفضل معاك بعد التسليم.']];
    return '<ol class="proc">' + st.map(function (x) { return '<li class="rv"><b>' + x[0] + '</b><span>' + x[1] + '</span></li>'; }).join('') + '</ol>';
  }
  function postCard(p) { var t = P(p.title_ar, p.title_en), ex = P(p.excerpt_ar, p.excerpt_en); return '<a class="pcard rv" href="/blog/' + esc(p.slug || p.id) + '">' + (NV.safeUrl(p.cover_url) ? '<img src="' + esc(p.cover_url) + '" alt="" loading="lazy">' : '<div class="pimg"></div>') + '<div class="cb"><small>' + new Date(p.published_at).toLocaleDateString(NV.lang() === 'en' ? 'en-GB' : 'ar-EG') + '</small><h3>' + esc(t) + '</h3><p>' + esc(ex) + '</p><span class="go">' + T('read') + '</span></div></a>'; }


  function counters() {
    var els = document.querySelectorAll('[data-n]'); if (!els.length) return;
    els.forEach(function (el) { var n = +el.dataset.n, t0 = null; if (matchMedia('(prefers-reduced-motion:reduce)').matches) { el.textContent = n; return; } (function f(t) { t0 = t0 || t; var k = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); })(performance.now()); });
  }
  function builder() {
    var o = document.getElementById('bo'); if (!o) return;
    function set(slug) { var x = D.services.filter(function (v) { return v.s === slug; })[0]; if (!x) return; var v = sv(x); o.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.s === slug); }); document.getElementById('bt').textContent = v.name; document.getElementById('bd').textContent = v.desc; document.getElementById('bg').href = '/contact?svc=' + encodeURIComponent(slug); }
    o.querySelectorAll('button').forEach(function (b) { b.onclick = function () { set(b.dataset.s); }; }); set(o.querySelector('button').dataset.s);
  }
  /* ---------------- الرئيسية ---------------- */
  R.home = function () {
    var apps = NV.apps.filter(function (a) { return a.kind !== 'service'; }); var prev = apps.slice(0, 6);
    var ind = D.solutions.map(function (x) { return '<span>' + esc(P(x.ar[0], x.en[0])) + '</span>'; }).join('');
    var en = NV.lang() === 'en';
    var tech = ['React', 'Next.js', 'Supabase', 'Flutter', 'Node.js', 'SEO', 'Meta Ads', 'Google Ads', 'ERP', 'CRM', 'POS', 'WhatsApp API', 'Cloud'];
    var tk = function (a) { return a.map(function (x) { return '<span>' + esc(x) + '</span><i>✦</i>'; }).join(''); };
    var stats = [[NV.apps.length || 21, P('نظام جاهز', 'Ready systems')], [D.services.length, P('خدمة', 'Services')], [20, P('مجال شغل', 'Industries'), '+'], [2, P('لغتين: عربي وإنجليزي', 'Languages: Arabic and English')]];
    var html = '<section class="hero"><div class="aur" aria-hidden="true"><i></i><i></i><i></i></div><div class="wrap hg1"><span class="pill2 rv"><b></b>' + P('شركة برمجة وتسويق إلكتروني · متاحون لمشاريع جديدة', 'Software & digital marketing · Open for new projects') + '</span>' +
      '<h1 class="rv">' + (en ? 'We build the software that <em>runs your business</em> and the marketing that fills it' : 'بنبني البرنامج اللي <em>بيشغّل شغلك</em> والتسويق اللي يملاه عملاء') + '</h1>' +
      '<p class="lead rv">' + P('اختار نظام جاهز لمجال شغلك من أكتر من 20 نظام، أو اطلب برنامج على مقاسك.', 'Pick a ready system for your industry from 20+ systems, or ask for software built to your size.') + '</p>' +
      '<div class="row rv"><a class="cta g" href="/contact">' + T('start') + '</a><a class="cta line" href="/contact?trial=1">' + P('جرّب 15 يوم مجاناً', 'Try free for 15 days') + '</a></div>' +
      '<div class="stats2 rv">' + stats.map(function (x) { return '<div><b><span data-n="' + x[0] + '">0</span>' + (x[2] || '') + '</b><small>' + x[1] + '</small></div>'; }).join('') + '</div></div>' +
      '<div class="tick" aria-hidden="true"><div class="tr a">' + tk(tech) + tk(tech) + '</div><div class="tr b">' + tk(D.services.map(function (x) { return en ? x.en[0] : x.ar[0]; })) + tk(D.services.map(function (x) { return en ? x.en[0] : x.ar[0]; })) + '</div></div></section>' +
      '<section class="sec" id="intro"><div class="wrap two"><div><span class="num rv">01</span><h2 class="rv">' + P('إحنا فريق بيشتغل على شغلك زي ما هو', 'A team that works on your business as it is') + '</h2></div><p class="lead rv">' + P('بنبني أنظمة لإدارة الشركات والمحلات والمصانع، وبنقدّم الموقع والتطبيق والتسويق في مكان واحد. بتتكلم مع الناس اللي بتبني نظامك، وبتشوف شغل شغّال في كل مرحلة.', 'We build systems to run companies, shops and factories, and offer the website, the app and the marketing in one place. You talk to the people building your system and see working results at every stage.') + '</p></div></section>' +
      '<div class="marq" aria-hidden="true"><div class="mt">' + ind + ind + '</div></div>' + '<section class="sec"><div class="wrap"><span class="num rv">02</span><h2 class="rv">' + P('كل اللي شغلك محتاجه في مكان واحد', 'Everything your business needs, in one place') + '</h2><div class="sgrid">' + D.services.map(svcCard).join('') + '</div></div></section>' +
      '<section class="sec" id="build"><div class="wrap"><span class="num rv">03</span><h2 class="rv">' + P('عايز تبني إيه؟', 'What do you want to build?') + '</h2><div class="bld rv"><div class="opts" id="bo">' + D.services.slice(0, 8).map(function (x, i) { return '<button type="button" data-s="' + x.s + '" class="' + (i === 0 ? 'on' : '') + '">' + esc(en ? x.en[0] : x.ar[0]) + '</button>'; }).join('') + '</div><div class="est"><h3 id="bt"></h3><p id="bd"></p><a class="cta g" id="bg" href="/contact">' + T('start') + '</a></div></div></div></section>' +
      '<section class="sec alt"><div class="wrap"><span class="num rv">04</span><h2 class="rv">' + P('أنظمة جاهزة لمجال شغلك', 'Ready systems for your industry') + '</h2><div class="grid" id="grid">' + prev.map(function (a, i) { return appCard(a, i); }).join('') + '</div><div class="row rv" style="margin-top:26px"><a class="cta line" href="/work">' + P('كل الأنظمة', 'All systems') + '</a></div></div></section>' +
      '<section class="sec"><div class="wrap"><span class="num rv">05</span><h2 class="rv">' + P('من الفكرة للتشغيل في 4 خطوات', 'From idea to live in four steps') + '</h2>' + steps() + '</div></section>' +
      '<section class="sec alt"><div class="wrap"><span class="num rv">06</span><h2 class="rv">' + P('طرق التعاقد', 'Ways to work with us') + '</h2><div class="mods">' + (en ? [['Ready system', 'Pick a system from the catalogue, we set it up and train your team.'], ['Custom build', 'Fixed scope and clear stages for software made to your size.'], ['Monthly plan', 'Ongoing development, support and marketing for a fixed monthly fee.']] : [['نظام جاهز', 'بتختار نظام من الكتالوج ونجهّزه ونديّب فريقك عليه.'], ['برنامج مخصص', 'نطاق شغل ثابت ومراحل واضحة لبرنامج على مقاسك.'], ['اشتراك شهري', 'تطوير ودعم وتسويق مستمر بمبلغ شهري ثابت.']]).map(function (x, i) { return '<div class="mod rv' + (i === 1 ? ' hot' : '') + '">' + (i === 1 ? '<em>' + P('الأكثر طلباً', 'Most requested') + '</em>' : '') + '<h3>' + x[0] + '</h3><p>' + x[1] + '</p><a class="cta ' + (i === 1 ? 'g' : 'line') + '" href="/contact">' + T('start') + '</a></div>'; }).join('') + '</div></div></section>' +
      '<section class="sec"><div class="wrap"><span class="num rv">07</span><h2 class="rv">' + P('أسئلة شائعة', 'Frequently asked questions') + '</h2><div class="faq">' + (en ? [['How long does a ready system take to set up?', 'Usually days, not months: we load your data, set up your users and train your team.'], ['Can the system be changed to fit us?', 'Yes. Ready systems can be adjusted, or we build a custom version.'], ['Do you also do marketing?', 'Yes. Websites, SEO and paid campaigns are part of what we offer.'], ['How do we start?', 'Send us your request on the contact page and we reply on WhatsApp.']] : [['إزاي بيتجهّز النظام الجاهز وياخد وقت قد إيه؟', 'عادةً أيام مش شهور: بنحمّل بياناتك ونجهّز المستخدمين وندرّب فريقك.'], ['ينفع النظام يتعدّل على شغلنا؟', 'أيوه. الأنظمة الجاهزة بتتعدّل، أو بنبني نسخة مخصصة.'], ['بتعملوا تسويق كمان؟', 'أيوه. المواقع والـSEO والحملات المدفوعة من ضمن خدماتنا.'], ['نبدأ إزاي؟', 'ابعت طلبك من صفحة تواصل معنا ونرد عليك على واتساب.']]).map(function (x) { return '<details class="rv"><summary>' + x[0] + '</summary><p>' + x[1] + '</p></details>'; }).join('') + '</div></div></section>' +
      '<section class="big"><div class="wrap"><div class="bw rv" aria-hidden="true">LET\u2019S BUILD</div><a class="cta g" href="/contact">' + T('start') + '</a></div></section>' +
      (NV.posts.length ? '<section class="sec alt"><div class="wrap"><span class="kick rv">' + T('blog') + '</span><h2 class="rv">' + P('أحدث المقالات', 'Latest articles') + '</h2><div class="pgrid">' + NV.posts.slice(0, 3).map(postCard).join('') + '</div></div></section>' : '') +
      '<dialog id="dlg"></dialog>';
    return { html: html, meta: { title: { ar: 'برمجة وتسويق إلكتروني', en: 'Software & Digital Marketing' }, desc: { ar: 'Nodeva شركة برمجة وتسويق إلكتروني. أنظمة جاهزة لأكتر من 20 مجال.', en: 'Nodeva is a software and digital marketing company with ready systems for 20+ industries.' } }, after: function () { bindApps(prev); counters(); builder(); } };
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
  R.contact = function (opts) {
    var q = new URLSearchParams(location.search), preSys = (opts && opts.sys) || q.get('sys') || '', preSvc = q.get('svc') || '';
    var opts = '<optgroup label="' + P('الخدمات', 'Services') + '">' + D.services.map(function (s) { var n = P(s.ar[0], s.en[0]); return '<option value="' + esc(n) + '"' + (s.s === preSvc ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</optgroup><optgroup label="' + P('الأنظمة الجاهزة', 'Ready systems') + '">' + NV.apps.filter(function (a) { return a.kind !== 'service'; }).map(function (a) { var x = NV.app(a); return '<option value="' + esc(a.name) + '"' + (a.name === preSys ? ' selected' : '') + '>' + esc(x.name + (x.industry ? ' — ' + x.industry : '')) + '</option>'; }).join('') + '</optgroup><option value="' + P('استشارة عامة', 'General consultation') + '">' + P('استشارة عامة', 'General consultation') + '</option>';
    var S = NV.S, ph = S.phone || '01033316070'; var preTrial = (opts && opts.trial) || q.get('trial') === '1';
    var f = '<form class="form" id="f" novalidate><div class="two2"><label>' + P('الاسم الكامل', 'Full name') + ' *<input id="f_name" autocomplete="name" required></label><label>' + P('البريد الإلكتروني', 'Email') + '<input id="f_email" type="email" dir="ltr" autocomplete="email"></label></div>' +
      '<div class="two2"><label>' + P('الموبايل / واتساب', 'Phone / WhatsApp') + ' *<input id="f_ph" type="tel" dir="ltr" inputmode="tel" autocomplete="tel" required></label><label>' + P('الدولة', 'Country') + '<select id="f_co">' + D.countries.map(function (c) { return '<option value="' + c[1] + '">' + P(c[0], c[1]) + '</option>'; }).join('') + '</select></label></div>' +
      '<div class="two2"><label>' + P('اسم الشركة', 'Company') + '<input id="f_company" autocomplete="organization"></label><label>' + P('عدد الموظفين', 'Employees') + '<select id="f_emp"><option>1 - 5</option><option>6 - 20</option><option>21 - 50</option><option>51 - 200</option><option>' + P('أكتر من 200', 'Over 200') + '</option></select></label></div>' +
      '<label>' + P('الخدمة أو النظام المطلوب', 'Service or system') + ' *<select id="f_sys">' + opts + '</select></label>' +
      '<label class="chk"><input id="f_trial" type="checkbox"' + (preTrial ? ' checked' : '') + '> <span><b>' + P('عايز نسخة تجريبية 15 يوم', 'I want a 15-day free trial') + '</b></span></label>' +
      '<label>' + P('الميزانية التقريبية', 'Approximate budget') + '<select id="f_bud">' + D.budgets.map(function (b) { return '<option value="' + b[1] + '">' + P(b[0], b[1]) + '</option>'; }).join('') + '</select></label>' +
      '<label>' + P('وصف المشروع', 'Project description') + ' *<textarea id="f_msg" rows="4" required></textarea></label>' +
      '<input id="f_hp" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;inset-inline-start:-9999px;opacity:0">' +
      '<label class="chk"><input id="f_ok" type="checkbox"> <span>' + P('أوافق على ', 'I agree to the ') + '<a href="/privacy" target="_blank">' + T('privacy') + '</a></span></label>' +
      '<div class="err" id="f_err" role="alert"></div><button class="cta g" type="submit" style="justify-content:center">' + T('send') + '</button>' +
      '<div class="ok" id="ok"><b>' + T('sent') + '</b><a class="cta wa" id="wa" target="_blank" rel="noopener" style="justify-content:center">' + T('wa_send') + '</a></div></form>';
    var info = '<aside class="cinfo"><h3>' + P('بيانات التواصل', 'Contact details') + '</h3><dl><div><dt>' + T('whatsapp') + '</dt><dd><a class="en" dir="ltr" target="_blank" rel="noopener" href="' + esc(NV.wa('')) + '">' + esc(ph) + '</a></dd></div><div><dt>' + T('call') + '</dt><dd><a class="en" dir="ltr" href="tel:' + esc(ph.replace(/\s/g, '')) + '">' + esc(ph) + '</a></dd></div>' + (S.email ? '<div><dt>' + P('البريد', 'Email') + '</dt><dd class="en" dir="ltr">' + esc(S.email) + '</dd></div>' : '') + (S.address ? '<div><dt>' + P('العنوان', 'Address') + '</dt><dd>' + esc(S.address) + '</dd></div>' : '') + '</dl><h3 style="margin-top:26px">' + P('بعد ما تبعت', 'What happens next') + '</h3><ol class="proc small"><li><b>' + P('نتواصل معاك', 'We contact you') + '</b></li><li><b>' + P('استشارة مجانية', 'Free consultation') + '</b></li><li><b>' + P('عرض سعر واضح', 'A clear quote') + '</b></li></ol></aside>';
    var out = { html: NV.head([[T('contact')]], T('contact'), P('احكيلنا عن مشروعك وهنرجعلك بسرعة.', 'Tell us about your project and we will get back to you quickly.')) + '<section class="sec"><div class="wrap cgrid"><div class="rv">' + f + '</div>' + info + '</div></section>', meta: { title: { ar: 'تواصل معنا', en: 'Contact' } },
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
          var row = { name: name, email: $('f_email').value.trim() || null, phone: ph2, country: $('f_co').value, company: $('f_company').value.trim() || null, service: ($('f_trial').checked ? (NV.lang() === 'en' ? 'FREE TRIAL 15 days - ' : 'نسخة تجريبية 15 يوم - ') : '') + $('f_sys').value, budget: $('f_bud').value, employees: $('f_emp').value, message: msg, lang: NV.lang(), source: location.pathname };
          var text = (NV.lang() === 'en' ? 'Hello Nodeva,\n' + ($('f_trial').checked ? 'I want a 15-day free trial.\n' : '') + 'Service: ' : 'أهلاً Nodeva،\n' + ($('f_trial').checked ? 'عايز نسخة تجريبية 15 يوم.\n' : '') + 'المطلوب: ') + row.service + '\n' + (NV.lang() === 'en' ? 'Name: ' : 'الاسم: ') + name + (row.company ? '\n' + (NV.lang() === 'en' ? 'Company: ' : 'الشركة: ') + row.company : '') + '\n' + (NV.lang() === 'en' ? 'Phone: ' : 'الموبايل: ') + ph2 + '\n' + (NV.lang() === 'en' ? 'Employees: ' : 'عدد الموظفين: ') + row.employees + '\n' + (NV.lang() === 'en' ? 'Details: ' : 'التفاصيل: ') + msg;
          var btn = form.querySelector('button[type=submit]'); btn.disabled = true;
          var done = function () { $('wa').href = NV.wa(text); $('ok').classList.add('show'); btn.style.display = 'none'; };
          if (cfg.url && cfg.anonKey) {
            fetch(cfg.url + '/rest/v1/site_leads', { method: 'POST', headers: { apikey: cfg.anonKey, Authorization: 'Bearer ' + cfg.anonKey, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(row) })
              .then(function (r) { if (!r.ok) throw new Error('x'); done(); }).catch(function () { btn.disabled = false; err.textContent = T('err'); $('wa').href = NV.wa(text); });
          } else done();
        });
      } };
    if (opts && opts.bare) out.html = f;
    return out;
  };

  /* ---------------- صفحة نظام ---------------- */
  R.system = function () {
    var id = decodeURIComponent((location.pathname.match(/\/systems\/([^/]+)/) || [])[1] || ''); var a = NV.apps.filter(function (x) { return String(x.id) === id; })[0];
    if (!a) return { html: NV.head([[T('work'), '/work']], T('work'), '') + '<section class="sec"><div class="wrap"><p class="lead">' + T('none') + '</p><a class="cta g" href="/work">' + T('work') + '</a></div></section>' };
    var link = NV.safeUrl(a.url), ac = NV.safeColor(a.accent);
    var img = NV.safeUrl(a.cover_url) ? '<img class="sysimg" src="' + esc(a.cover_url) + '" alt="' + esc(a.name) + '">' : NV.mock(ac, NV.seed(a.raw || a.name));
    var c = R.contact({ sys: a.raw || a.name, bare: true });
    return { html: NV.head([[T('work'), '/work'], [a.name]], a.name, a.industry || '') + '<section class="sec"><div class="wrap sysgrid"><div class="rv"><div class="sysbox" style="--ac:' + ac + '">' + img + '</div><h2 style="margin-top:22px">' + esc(a.name) + '</h2>' + (a.industry ? '<p class="kick">' + esc(a.industry) + '</p>' : '') + '<p class="lead">' + esc(a.description || a.summary || '') + '</p>' + (link ? '<a class="cta line" target="_blank" rel="noopener" href="' + esc(link) + '">' + P('ادخل النظام', 'Open the system') + '</a>' : '') + '</div><div class="rv"><h3 style="margin-bottom:14px">' + P('ابعت بياناتك ونتواصل معاك', 'Send your details and we will contact you') + '</h3>' + c.html + '</div></div></section>', meta: { title: { ar: a.name, en: a.name } }, after: c.after };
  };

  /* ---------------- قانوني ---------------- */
  function legal(title, ar, en) { var arr = NV.lang() === 'en' ? en : ar; return { html: NV.head([[title]], title, '') + '<section class="sec"><div class="wrap art">' + arr.map(function (x) { return '<h3>' + esc(x[0]) + '</h3><p>' + esc(x[1]) + '</p>'; }).join('') + '</div></section>', meta: { title: { ar: title, en: title } } }; }
  R.privacy = function () { return legal(T('privacy'), [['البيانات اللي بنجمعها', 'لما تملأ نموذج التواصل بنحفظ الاسم ووسيلة التواصل وتفاصيل طلبك فقط.'], ['استخدام البيانات', 'بنستخدمها للرد عليك وتجهيز عرض سعر. مش بنبيعها ومش بنشاركها مع أي طرف تاني غير مزودي الاستضافة اللازمين لتشغيل الموقع.'], ['الاحتفاظ والحذف', 'تقدر تطلب حذف بياناتك في أي وقت بالتواصل معانا على واتساب أو البريد.'], ['ملفات الارتباط', 'الموقع بيحفظ لغتك المفضلة في متصفحك فقط.']], [['Data we collect', 'When you fill the contact form we store only your name, contact details and request details.'], ['How we use it', 'To reply and prepare a quote. We do not sell your data or share it with anyone except the hosting providers needed to run the site.'], ['Retention and deletion', 'You can ask us to delete your data at any time via WhatsApp or email.'], ['Cookies', 'The site only stores your preferred language in your browser.']]); };
  R.terms = function () { return legal(T('terms'), [['استخدام الموقع', 'محتوى الموقع للتعريف بخدماتنا. استخدامك له يعني موافقتك على هذه الشروط.'], ['العروض والأسعار', 'أي عرض سعر بيتم تحديده كتابة بعد مناقشة التفاصيل، ولا يعتبر الموقع عرضاً ملزماً.'], ['الملكية الفكرية', 'الشعارات والتصميمات والنصوص ملك Nodeva إلا لو اتذكر غير كده.'], ['التواصل', 'لأي استفسار عن الشروط تواصل معانا.']], [['Using the site', 'The site describes our services. Using it means you accept these terms.'], ['Quotes and prices', 'Any quote is set in writing after discussing the details. The site itself is not a binding offer.'], ['Intellectual property', 'Logos, designs and text belong to Nodeva unless stated otherwise.'], ['Contact', 'Reach out to us with any question about these terms.']]); };
  NV.boot();
})();
