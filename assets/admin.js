(function () {
  var cfg = window.NODEVA_CFG || {};
  var root = document.getElementById('root');
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var $ = function (id) { return document.getElementById(id); };
  if (!cfg.url || !cfg.anonKey || !window.supabase) {
    root.innerHTML = '<div class="login"><h1><img src="/assets/logo-dark.png" alt="Nodeva" style="height:30px;width:auto"> <span>الإدارة</span></h1><div class="note">لوحة الإدارة لسه مش متوصّلة بقاعدة البيانات. بعد ربط مشروع Supabase في ملف config.js هتشتغل.</div></div>';
    return;
  }
  var sb = window.supabase.createClient(cfg.url, cfg.anonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
  var state = { tab: 'leads', apps: [], settings: {} };

  function say(id, text, cls) { var el = $(id); if (el) { el.textContent = text || ''; el.className = 'msg ' + (cls || ''); } }

  function loginView(note) {
    root.innerHTML = '<form class="login" id="lf"><h1><img src="/n-mark.png" alt="">إدارة Nodeva</h1>' + (note ? '<div class="note">' + esc(note) + '</div>' : '') +
      '<label>البريد الإلكتروني<input id="em" type="email" autocomplete="username" required dir="ltr"></label>' +
      '<label>كلمة المرور<input id="pw" type="password" autocomplete="current-password" required minlength="8" dir="ltr"></label>' +
      '<button class="btn main" type="submit">دخول</button><button class="btn" type="button" id="gg">المتابعة باستخدام Google</button>' +
      '<button class="btn sm" type="button" id="su">إنشاء حساب الأدمن (أول مرة)</button><div class="msg" id="lm"></div></form>';
    $('lf').onsubmit = function (e) { e.preventDefault(); say('lm', 'جاري الدخول…'); sb.auth.signInWithPassword({ email: $('em').value.trim(), password: $('pw').value }).then(function (r) { if (r.error) say('lm', 'بيانات الدخول غلط أو الحساب مش مفعّل.', 'err'); else boot(); }); };
    $('su').onclick = function () { var em = $('em').value.trim(), pw = $('pw').value; if (!em || pw.length < 8) return say('lm', 'اكتب البريد وكلمة مرور 8 حروف على الأقل.', 'err'); sb.auth.signUp({ email: em, password: pw }).then(function (r) { if (r.error) say('lm', 'تعذّر إنشاء الحساب: ' + r.error.message, 'err'); else say('lm', r.data.session ? 'اتعمل الحساب.' : 'اتبعتلك رسالة تأكيد على البريد. أكّد الحساب وبعدها ادخل.', 'ok'); if (r.data && r.data.session) boot(); }); };
    $('gg').onclick = function () { sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + '/admin' } }).then(function (r) { if (r.error) say('lm', 'تعذّر الدخول بجوجل: ' + r.error.message, 'err'); }); };
    sb.from('site_settings').select('google_client_id').eq('id', 1).maybeSingle().then(function (r) {
      var cid = r.data && r.data.google_client_id; if (!cid) return;
      var box = document.createElement('div'); $('gg').replaceWith(box);
      function go() { window.google.accounts.id.initialize({ client_id: cid, callback: function (x) { sb.auth.signInWithIdToken({ provider: 'google', token: x.credential }).then(function (y) { if (y.error) say('lm', 'تعذّر الدخول بجوجل.', 'err'); else boot(); }); } }); window.google.accounts.id.renderButton(box, { theme: 'filled_black', size: 'large', text: 'continue_with', shape: 'pill', width: 300 }); }
      if (window.google && window.google.accounts) return go(); var sc = document.createElement('script'); sc.src = 'https://accounts.google.com/gsi/client'; sc.onload = go; document.head.appendChild(sc);
    });
  }

  function boot() {
    sb.auth.getSession().then(function (r) {
      if (!r.data.session) return loginView();
      sb.rpc('site_is_admin').then(function (a) {
        if (a.error || a.data !== true) { sb.auth.signOut(); return loginView('الحساب ده مش مصرّح له بالدخول للإدارة.'); }
        return Promise.all([
          sb.from('site_settings').select('*').eq('id', 1).maybeSingle(),
          sb.from('site_apps').select('*').order('sort_order', { ascending: true }).limit(200)
        ]).then(function (x) { state.settings = x[0].data || { id: 1 }; state.apps = x[1].data || []; state.email = r.data.session.user.email; panel(); });
      });
    });
  }

  function panel() {
    root.innerHTML = '<div class="bar2"><a class="brand" href="/admin" aria-label="Nodeva"><img src="/assets/logo-dark.png" alt="Nodeva" width="120" height="30"></a><div class="who"><span class="msg" dir="ltr">' + esc(state.email) + '</span><span class="acts"><a class="btn sm" href="/" target="_blank">الموقع</a> <button class="btn sm" id="out">خروج</button></span></div></div>' +
      '<div class="tabs" role="tablist"><button role="tab" data-t="leads">الطلبات</button><button role="tab" data-t="apps">الأنظمة والبطاقات</button><button role="tab" data-t="posts">المقالات</button><button role="tab" data-t="jobs">الوظائف</button><button role="tab" data-t="co">بيانات الشركة</button></div><div id="view"></div><dialog id="dlg"></dialog>';
    $('out').onclick = function () { sb.auth.signOut().then(function () { loginView(); }); };
    root.querySelectorAll('.tabs button').forEach(function (b) { b.onclick = function () { state.tab = b.dataset.t; show(); }; });
    show();
  }
  function show() {
    root.querySelectorAll('.tabs button').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.t === state.tab); });
    if (state.tab === 'co') companyView(); else if (state.tab === 'leads') leadsView(); else if (state.tab === 'posts' || state.tab === 'jobs') genView(state.tab); else appsView();
  }

  var F = [['google_client_id', 'Google Client ID (يخلّي تسجيل جوجل من غير ما يظهر رابط المشروع)'], ['company_name', 'اسم الشركة'], ['tagline', 'العنوان الرئيسي للموقع'], ['phone', 'الهاتف'], ['whatsapp', 'رقم واتساب بالصيغة الدولية (مثال 201033316070)'], ['email', 'البريد الإلكتروني'], ['address', 'العنوان'], ['commercial_register', 'السجل التجاري'], ['tax_id', 'الرقم الضريبي']];
  var SOC = [['facebook', 'Facebook'], ['instagram', 'Instagram'], ['linkedin', 'LinkedIn'], ['tiktok', 'TikTok'], ['youtube', 'YouTube'], ['x', 'X']];
  function companyView() {
    var s = state.settings, so = s.socials || {};
    $('view').innerHTML = '<form class="form" id="cf">' + F.map(function (f) { return '<label>' + f[1] + '<input id="c_' + f[0] + '"' + (/^(google_client_id|phone|whatsapp|email|commercial_register|tax_id)$/.test(f[0]) ? ' dir="ltr"' : '') + ' value="' + esc(s[f[0]]) + '"></label>'; }).join('') +
      '<label class="full">نبذة عن الشركة<textarea id="c_about">' + esc(s.about) + '</textarea></label>' +
      '<div class="full" style="color:var(--mute)">روابط السوشيال (اتركه فاضي لو مفيش)</div>' + SOC.map(function (f) { return '<label>' + f[1] + '<input id="s_' + f[0] + '" dir="ltr" placeholder="https://" value="' + esc(so[f[0]]) + '"></label>'; }).join('') +
      '<div class="full"><button class="btn main" type="submit">حفظ ونشر</button> <span class="msg" id="cm"></span></div></form>';
    $('cf').onsubmit = function (e) {
      e.preventDefault(); say('cm', 'جاري الحفظ…');
      var row = { id: 1, about: $('c_about').value.trim(), socials: {}, updated_at: new Date().toISOString() };
      F.forEach(function (f) { row[f[0]] = $('c_' + f[0]).value.trim(); });
      SOC.forEach(function (f) { var v = $('s_' + f[0]).value.trim(); if (v) row.socials[f[0]] = v; });
      row.whatsapp = row.whatsapp.replace(/\D/g, '');
      var gm = String(row.google_client_id || '').match(/\d{6,}-[a-z0-9]+\.apps\.googleusercontent\.com/i);
      if (row.google_client_id && !gm) return say('cm', 'الـ Client ID شكله غلط. لازم يبقى زي 123456-abcdef.apps.googleusercontent.com، انسخه من Google Cloud نسخ مش كتابة.', 'err');
      row.google_client_id = gm ? gm[0] : null;
      sb.from('site_settings').upsert(row).select().then(function (r) { if (r.error || !r.data || !r.data.length) say('cm', 'ما اتحفظش: ' + (r.error ? r.error.message : 'الصلاحية رفضت'), 'err'); else { state.settings = r.data[0]; say('cm', 'اتحفظ واتنشر.', 'ok'); } });
    };
  }

  function appsView() {
    var KT = { app: 'تطبيق', program: 'برنامج', service: 'خدمة' };
    $('view').innerHTML = '<div class="head"><h2 style="font-size:22px">البطاقات (' + state.apps.length + ')</h2><button class="btn main" id="add">+ بطاقة جديدة</button></div><div class="list" id="ls" style="margin-top:16px">' +
      (state.apps.map(function (a, i) { return '<div class="item"><span class="dot" style="background:' + esc(a.accent) + '"></span><div class="t"><b>' + esc(a.name) + '</b><small>' + (KT[a.kind] || '') + ' · ' + (a.status === 'soon' ? 'قريباً' : a.status === 'request' ? 'حسب الطلب' : 'متاح الآن') + ' · ترتيب ' + a.sort_order + '</small></div><span class="pill' + (a.published ? ' on' : '') + '">' + (a.published ? 'منشور' : 'مسودة') + '</span><button class="btn sm" data-e="' + i + '">تعديل</button></div>'; }).join('') || '<p class="msg">لسه مفيش بطاقات. اضغط «بطاقة جديدة».</p>') + '</div>';
    $('add').onclick = function () { editor(null); };
    root.querySelectorAll('[data-e]').forEach(function (b) { b.onclick = function () { editor(state.apps[+b.dataset.e]); }; });
  }

  function editor(a) {
    var isNew = !a; a = a || { name: '', kind: 'app', status: 'soon', summary: '', description: '', url: '', cover_url: '', accent: '#3fd8e8', tags: [], sort_order: (state.apps.length + 1) * 10, published: true };
    var d = $('dlg');
    d.innerHTML = '<form class="form" id="af"><h2 class="full" style="font-size:22px">' + (isNew ? 'بطاقة جديدة' : 'تعديل البطاقة') + '</h2>' +
      '<label class="full">الاسم<input id="a_name" required value="' + esc(a.name) + '"></label>' +
      '<label>النوع<select id="a_kind"><option value="app">تطبيق</option><option value="program">برنامج</option><option value="service">خدمة</option></select></label>' +
      '<label>الحالة<select id="a_status"><option value="available">متاح الآن</option><option value="request">حسب الطلب</option><option value="soon">قريباً</option></select></label>' +
      '<label class="full">وصف قصير (يظهر على البطاقة)<input id="a_summary" value="' + esc(a.summary) + '"></label>' +
      '<label class="full">الوصف الكامل<textarea id="a_desc">' + esc(a.description) + '</textarea></label>' +
      '<div class="full" style="color:var(--mute)">النسخة الإنجليزية (تظهر لما الزائر يختار English)</div>' +
      '<label>Name<input id="e_name" dir="ltr" value="' + esc((a.en || {}).name) + '"></label><label>Industry<input id="e_ind" dir="ltr" value="' + esc((a.en || {}).industry) + '"></label>' +
      '<label class="full">Summary<input id="e_sum" dir="ltr" value="' + esc((a.en || {}).summary) + '"></label><label class="full">Description<textarea id="e_desc" dir="ltr">' + esc((a.en || {}).description) + '</textarea></label>' +
      '<label class="full">رابط الفتح (اختياري)<input id="a_url" dir="ltr" placeholder="https://" value="' + esc(a.url) + '"></label>' +
      '<label>اللون<input id="a_accent" type="color" value="' + esc(a.accent || '#3fd8e8') + '"></label>' +
      '<label>الترتيب (الأصغر أولاً)<input id="a_sort" type="number" value="' + esc(a.sort_order) + '"></label>' +
      '<label class="full">وسوم مفصولة بفاصلة<input id="a_tags" value="' + esc((a.tags || []).join('، ')) + '"></label>' +
      '<div class="full"><div style="color:var(--mute);margin-bottom:6px">صورة النظام (صورة واحدة بتظهر في البطاقة وفي صفحة النظام)</div><div class="slots" id="slots"></div></div>' +
      '<label class="chk full"><input type="checkbox" id="a_pub"' + (a.published ? ' checked' : '') + '> منشور على الموقع</label>' +
      '<div class="full bar2"><div><button class="btn main" type="submit">حفظ</button> <button class="btn" type="button" id="cl">إلغاء</button></div>' + (isNew ? '' : '<button class="btn danger sm" type="button" id="del">حذف</button>') + '</div><div class="full msg" id="am"></div></form>';
    $('a_kind').value = a.kind; $('a_status').value = a.status;
    var imgs = ((a.gallery && a.gallery.length) ? a.gallery : (a.cover_url ? [a.cover_url] : [])).slice(0, 1);
    function drawSlots() {
      var box = $('slots'); box.innerHTML = [0].map(function (k) { return '<div class="slot"><div class="ph">' + (imgs[k] ? '<img src="' + esc(imgs[k]) + '" alt="">' : '<span>صورة ' + (k + 1) + '</span>') + '</div><input type="file" accept="image/png,image/jpeg,image/webp" data-k="' + k + '">' + (imgs[k] ? '<button class="btn sm" type="button" data-r="' + k + '">إزالة</button>' : '') + '</div>'; }).join('');
      box.querySelectorAll('input[type=file]').forEach(function (inp) { inp.onchange = function () {
        var f = inp.files[0], k = +inp.dataset.k; if (!f) return;
        if (f.size > 4 * 1024 * 1024) return say('am', 'الصورة أكبر من 4 ميجا.', 'err');
        say('am', 'جاري رفع الصورة…');
        var ext = (f.type.split('/')[1] || 'png').replace('jpeg', 'jpg'), path = 'covers/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
        sb.storage.from('site').upload(path, f, { contentType: f.type, upsert: false }).then(function (r) {
          if (r.error) return say('am', 'فشل الرفع: ' + r.error.message, 'err');
          imgs[k] = sb.storage.from('site').getPublicUrl(path).data.publicUrl; imgs = imgs.filter(Boolean).concat(); drawSlots(); say('am', 'اترفعت الصورة. اضغط حفظ.', 'ok');
        });
      }; });
      box.querySelectorAll('[data-r]').forEach(function (b) { b.onclick = function () { imgs.splice(+b.dataset.r, 1); drawSlots(); }; });
    }
    drawSlots();
    $('cl').onclick = function () { d.close(); };
    if (!isNew) $('del').onclick = function () {
      if (!confirm('تحذف «' + a.name + '» نهائياً؟')) return;
      sb.from('site_apps').delete().eq('id', a.id).select('id').then(function (r) { if (r.error || !r.data || !r.data.length) return say('am', 'ما اتحذفتش.', 'err'); state.apps = state.apps.filter(function (x) { return x.id !== a.id; }); d.close(); show(); });
    };
    $('af').onsubmit = function (e) {
      e.preventDefault(); say('am', 'جاري الحفظ…');
      var row = { en: { name: $('e_name').value.trim(), industry: $('e_ind').value.trim(), summary: $('e_sum').value.trim(), description: $('e_desc').value.trim() }, name: $('a_name').value.trim(), kind: $('a_kind').value, status: $('a_status').value, summary: $('a_summary').value.trim(), description: $('a_desc').value.trim(), url: $('a_url').value.trim(), cover_url: imgs[0] || '', gallery: imgs.filter(Boolean).slice(0, 1), accent: $('a_accent').value, sort_order: parseInt($('a_sort').value, 10) || 100, published: $('a_pub').checked, tags: $('a_tags').value.split(/[,،]/).map(function (t) { return t.trim(); }).filter(Boolean), updated_at: new Date().toISOString() };
      if (row.url && !/^https?:\/\//i.test(row.url)) return say('am', 'الرابط لازم يبدأ بـ https://', 'err');
      var q = isNew ? sb.from('site_apps').insert(row).select() : sb.from('site_apps').update(row).eq('id', a.id).select();
      q.then(function (r) {
        if (r.error || !r.data || !r.data.length) return say('am', 'ما اتحفظش: ' + (r.error ? r.error.message : 'الصلاحية رفضت'), 'err');
        if (isNew) state.apps.push(r.data[0]); else state.apps = state.apps.map(function (x) { return x.id === a.id ? r.data[0] : x; });
        state.apps.sort(function (x, y) { return x.sort_order - y.sort_order; }); d.close(); show();
      });
    };
    d.showModal();
  }


  /* ===== الطلبات / المقالات / الوظائف ===== */
  var GEN = {
    posts: { table: 'site_posts', title: 'المقالات', order: ['published_at', false], newRow: function () { return { title_ar: '', title_en: '', slug: '', excerpt_ar: '', excerpt_en: '', body_ar: '', body_en: '', cover_url: '', published: false }; },
      fields: [['title_ar', 'العنوان بالعربي', 'text'], ['title_en', 'Title (English)', 'text', 'ltr'], ['slug', 'الرابط (حروف إنجليزي وشرطات، مثال: why-erp)', 'text', 'ltr'], ['excerpt_ar', 'ملخص بالعربي', 'text'], ['excerpt_en', 'Summary (English)', 'text', 'ltr'], ['body_ar', 'النص بالعربي (سطر فاضي بين كل فقرة)', 'area'], ['body_en', 'Body (English)', 'area', 'ltr'], ['cover_url', 'صورة الغلاف', 'image'], ['published', 'منشور على الموقع', 'check']],
      label: function (r) { return r.title_ar || r.title_en || '(بدون عنوان)'; }, sub: function (r) { return (r.published ? 'منشور' : 'مسودة') + ' · ' + new Date(r.published_at).toLocaleDateString('ar-EG'); } },
    jobs: { table: 'site_jobs', title: 'الوظائف', order: ['sort_order', true], newRow: function () { return { title_ar: '', title_en: '', kind: 'دوام كامل', location: '', desc_ar: '', desc_en: '', sort_order: 100, published: true }; },
      fields: [['title_ar', 'المسمى بالعربي', 'text'], ['title_en', 'Title (English)', 'text', 'ltr'], ['kind', 'نوع الوظيفة (دوام كامل / جزئي / ريموت)', 'text'], ['location', 'المكان', 'text'], ['desc_ar', 'الوصف بالعربي', 'area'], ['desc_en', 'Description (English)', 'area', 'ltr'], ['sort_order', 'الترتيب', 'number'], ['published', 'منشورة على الموقع', 'check']],
      label: function (r) { return r.title_ar || r.title_en || '(بدون عنوان)'; }, sub: function (r) { return r.published ? 'منشورة' : 'مخفية'; } }
  };
  function genView(k) {
    var G = GEN[k];
    sb.from(G.table).select('*').order(G.order[0], { ascending: G.order[1] }).limit(300).then(function (r) {
      var rows = r.data || [];
      $('view').innerHTML = '<div class="head"><h2 style="font-size:22px">' + G.title + ' (' + rows.length + ')</h2><button class="btn main" id="gadd">+ جديد</button></div><div class="list" style="margin-top:16px">' +
        (rows.map(function (x, i) { return '<div class="item"><div class="t"><b>' + esc(G.label(x)) + '</b><small>' + esc(G.sub(x)) + '</small></div><button class="btn sm" data-g="' + i + '">تعديل</button></div>'; }).join('') || '<p class="msg">لسه مفيش حاجة. اضغط «جديد».</p>') + '</div>';
      $('gadd').onclick = function () { genEditor(k, null, rows); };
      root.querySelectorAll('[data-g]').forEach(function (b) { b.onclick = function () { genEditor(k, rows[+b.dataset.g], rows); }; });
    });
  }
  function genEditor(k, row, rows) {
    var G = GEN[k], isNew = !row; row = row || G.newRow(); var d = $('dlg'), cover = row.cover_url || '';
    d.innerHTML = '<form class="form" id="gf"><h2 class="full" style="font-size:22px">' + (isNew ? 'جديد' : 'تعديل') + '</h2>' + G.fields.map(function (f) {
      var id = 'g_' + f[0], v = row[f[0]] == null ? '' : row[f[0]], dir = f[3] ? ' dir="' + f[3] + '"' : '';
      if (f[2] === 'area') return '<label class="full">' + f[1] + '<textarea id="' + id + '" rows="7"' + dir + '>' + esc(v) + '</textarea></label>';
      if (f[2] === 'check') return '<label class="chk full"><input type="checkbox" id="' + id + '"' + (row[f[0]] ? ' checked' : '') + '> ' + f[1] + '</label>';
      if (f[2] === 'image') return '<div class="full"><img class="thumb" id="g_th" alt="" ' + (cover ? 'src="' + esc(cover) + '"' : 'hidden') + '><label>' + f[1] + '<input id="g_file" type="file" accept="image/png,image/jpeg,image/webp"></label></div>';
      return '<label class="full">' + f[1] + '<input id="' + id + '"' + (f[2] === 'number' ? ' type="number"' : '') + dir + ' value="' + esc(v) + '"></label>';
    }).join('') + '<div class="full bar2"><div><button class="btn main" type="submit">حفظ</button> <button class="btn" type="button" id="gcl">إلغاء</button></div>' + (isNew ? '' : '<button class="btn danger sm" type="button" id="gdel">حذف</button>') + '</div><div class="full msg" id="gm"></div></form>';
    var fi = $('g_file'); if (fi) fi.onchange = function () {
      var f = this.files[0]; if (!f) return; if (f.size > 4 * 1024 * 1024) return say('gm', 'الصورة أكبر من 4 ميجا.', 'err'); say('gm', 'جاري رفع الصورة…');
      var ext = (f.type.split('/')[1] || 'png').replace('jpeg', 'jpg'), path = 'covers/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
      sb.storage.from('site').upload(path, f, { contentType: f.type }).then(function (r) { if (r.error) return say('gm', 'فشل الرفع: ' + r.error.message, 'err'); cover = sb.storage.from('site').getPublicUrl(path).data.publicUrl; $('g_th').src = cover; $('g_th').hidden = false; say('gm', 'اترفعت. اضغط حفظ.', 'ok'); });
    };
    $('gcl').onclick = function () { d.close(); };
    if (!isNew) $('gdel').onclick = function () { if (!confirm('تحذف نهائياً؟')) return; sb.from(G.table).delete().eq('id', row.id).select('id').then(function (r) { if (r.error || !r.data || !r.data.length) return say('gm', 'ما اتحذفش.', 'err'); d.close(); genView(k); }); };
    $('gf').onsubmit = function (e) {
      e.preventDefault(); say('gm', 'جاري الحفظ…'); var out = {};
      G.fields.forEach(function (f) { var el = $('g_' + f[0]); if (f[2] === 'image') out.cover_url = cover; else if (f[2] === 'check') out[f[0]] = el.checked; else if (f[2] === 'number') out[f[0]] = parseInt(el.value, 10) || 0; else out[f[0]] = el.value.trim(); });
      if (k === 'posts') { out.slug = (out.slug || '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '') || null; if (!out.title_ar && !out.title_en) return say('gm', 'اكتب عنوان.', 'err'); }
      out.updated_at = new Date().toISOString();
      var q = isNew ? sb.from(G.table).insert(out).select() : sb.from(G.table).update(out).eq('id', row.id).select();
      q.then(function (r) { if (r.error || !r.data || !r.data.length) return say('gm', 'ما اتحفظش: ' + (r.error ? r.error.message : 'الصلاحية رفضت'), 'err'); d.close(); genView(k); });
    };
    d.showModal();
  }
  var LST = [['new', 'جديد'], ['contacted', 'اتم التواصل'], ['quoted', 'اتبعت عرض سعر'], ['won', 'اتم الاتفاق'], ['lost', 'مش مهتم']];
  function leadsView() {
    sb.from('site_leads').select('*').order('created_at', { ascending: false }).limit(300).then(function (r) {
      var rows = r.data || [];
      $('view').innerHTML = '<div class="head"><h2 style="font-size:22px">الطلبات (' + rows.length + ')</h2></div><div class="list" style="margin-top:16px">' +
        (rows.map(function (x, i) {
          var wa = 'https://wa.me/' + String(x.phone || '').replace(/\D/g, '');
          return '<div class="item" style="align-items:flex-start;flex-wrap:wrap"><div class="t"><b>' + esc(x.name) + ' <span class="pill">' + esc(x.service || '') + '</span></b><small>' + new Date(x.created_at).toLocaleString('ar-EG') + ' · ' + esc(x.country || '') + (x.company ? ' · ' + esc(x.company) : '') + (x.employees ? ' · ' + esc(x.employees) + ' موظف' : '') + (x.budget ? ' · ' + esc(x.budget) : '') + '</small>' +
            '<p style="margin-top:6px;white-space:pre-wrap">' + esc(x.message) + '</p><small dir="ltr">' + esc(x.phone || '') + (x.email ? ' · ' + esc(x.email) : '') + '</small></div>' +
            '<div style="display:grid;gap:6px"><select data-ls="' + i + '">' + LST.map(function (o) { return '<option value="' + o[0] + '"' + (x.status === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select><a class="btn sm" target="_blank" rel="noopener" href="' + esc(wa) + '">واتساب</a><button class="btn danger sm" data-ld="' + i + '">حذف</button></div></div>';
        }).join('') || '<p class="msg">لسه مفيش طلبات.</p>') + '</div>';
      root.querySelectorAll('[data-ls]').forEach(function (el) { el.onchange = function () { sb.from('site_leads').update({ status: el.value }).eq('id', rows[+el.dataset.ls].id).then(function (r) { if (r.error) alert('ما اتحفظش'); }); }; });
      root.querySelectorAll('[data-ld]').forEach(function (el) { el.onclick = function () { if (!confirm('تحذف الطلب نهائياً؟')) return; sb.from('site_leads').delete().eq('id', rows[+el.dataset.ld].id).select('id').then(function () { leadsView(); }); }; });
    });
  }

  document.addEventListener('click', function (e) { var t = e.target; if (t && t.tagName === 'DIALOG' && t.open) { var r = t.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) t.close(); } });
  sb.auth.onAuthStateChange(function (ev) { if (ev === 'SIGNED_IN' && !state.email) boot(); });
  boot();
})();
