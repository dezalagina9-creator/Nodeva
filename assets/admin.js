(function () {
  var cfg = window.NODEVA_CFG || {};
  var root = document.getElementById('root');
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var $ = function (id) { return document.getElementById(id); };
  if (!cfg.url || !cfg.anonKey || !window.supabase) {
    root.innerHTML = '<div class="login"><h1><img src="/n-mark.png" alt="">إدارة Nodeva</h1><div class="note">لوحة الإدارة لسه مش متوصّلة بقاعدة البيانات. بعد ربط مشروع Supabase في ملف config.js هتشتغل.</div></div>';
    return;
  }
  var sb = window.supabase.createClient(cfg.url, cfg.anonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
  var state = { tab: 'apps', apps: [], settings: {} };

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
    root.innerHTML = '<div class="bar2"><div class="brand"><img src="/n-mark.png" alt="" width="34" height="34">NODEVA</div><div><span class="msg" dir="ltr">' + esc(state.email) + '</span> <a class="btn sm" href="/" target="_blank">الموقع</a> <button class="btn sm" id="out">خروج</button></div></div>' +
      '<div class="tabs" role="tablist"><button role="tab" data-t="apps">الأعمال والبطاقات</button><button role="tab" data-t="co">بيانات الشركة</button></div><div id="view"></div><dialog id="dlg"></dialog>';
    $('out').onclick = function () { sb.auth.signOut().then(function () { loginView(); }); };
    root.querySelectorAll('.tabs button').forEach(function (b) { b.onclick = function () { state.tab = b.dataset.t; show(); }; });
    show();
  }
  function show() {
    root.querySelectorAll('.tabs button').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.t === state.tab); });
    if (state.tab === 'co') companyView(); else appsView();
  }

  var F = [['company_name', 'اسم الشركة'], ['tagline', 'العنوان الرئيسي للموقع'], ['phone', 'الهاتف'], ['whatsapp', 'رقم واتساب بالصيغة الدولية (مثال 201033316070)'], ['email', 'البريد الإلكتروني'], ['address', 'العنوان'], ['commercial_register', 'السجل التجاري'], ['tax_id', 'الرقم الضريبي']];
  var SOC = [['facebook', 'Facebook'], ['instagram', 'Instagram'], ['linkedin', 'LinkedIn'], ['tiktok', 'TikTok'], ['youtube', 'YouTube'], ['x', 'X']];
  function companyView() {
    var s = state.settings, so = s.socials || {};
    $('view').innerHTML = '<form class="form" id="cf">' + F.map(function (f) { return '<label>' + f[1] + '<input id="c_' + f[0] + '" value="' + esc(s[f[0]]) + '"></label>'; }).join('') +
      '<label class="full">نبذة عن الشركة<textarea id="c_about">' + esc(s.about) + '</textarea></label>' +
      '<div class="full" style="color:var(--mute)">روابط السوشيال (اتركه فاضي لو مفيش)</div>' + SOC.map(function (f) { return '<label>' + f[1] + '<input id="s_' + f[0] + '" dir="ltr" placeholder="https://" value="' + esc(so[f[0]]) + '"></label>'; }).join('') +
      '<div class="full"><button class="btn main" type="submit">حفظ ونشر</button> <span class="msg" id="cm"></span></div></form>';
    $('cf').onsubmit = function (e) {
      e.preventDefault(); say('cm', 'جاري الحفظ…');
      var row = { id: 1, about: $('c_about').value.trim(), socials: {}, updated_at: new Date().toISOString() };
      F.forEach(function (f) { row[f[0]] = $('c_' + f[0]).value.trim(); });
      SOC.forEach(function (f) { var v = $('s_' + f[0]).value.trim(); if (v) row.socials[f[0]] = v; });
      row.whatsapp = row.whatsapp.replace(/\D/g, '');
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
      '<label class="full">رابط الفتح (اختياري)<input id="a_url" dir="ltr" placeholder="https://" value="' + esc(a.url) + '"></label>' +
      '<label>اللون<input id="a_accent" type="color" value="' + esc(a.accent || '#3fd8e8') + '"></label>' +
      '<label>الترتيب (الأصغر أولاً)<input id="a_sort" type="number" value="' + esc(a.sort_order) + '"></label>' +
      '<label class="full">وسوم مفصولة بفاصلة<input id="a_tags" value="' + esc((a.tags || []).join('، ')) + '"></label>' +
      '<div class="full"><img class="thumb" id="th" alt="" ' + (a.cover_url ? 'src="' + esc(a.cover_url) + '"' : 'hidden') + '><label>صورة الغلاف (اختياري، تصميم Presentation من Moda مثلاً)<input id="a_file" type="file" accept="image/png,image/jpeg,image/webp"></label></div>' +
      '<label class="chk full"><input type="checkbox" id="a_pub"' + (a.published ? ' checked' : '') + '> منشور على الموقع</label>' +
      '<div class="full bar2"><div><button class="btn main" type="submit">حفظ</button> <button class="btn" type="button" id="cl">إلغاء</button></div>' + (isNew ? '' : '<button class="btn danger sm" type="button" id="del">حذف</button>') + '</div><div class="full msg" id="am"></div></form>';
    $('a_kind').value = a.kind; $('a_status').value = a.status;
    var cover = a.cover_url || '';
    $('a_file').onchange = function () {
      var f = this.files[0]; if (!f) return;
      if (f.size > 4 * 1024 * 1024) return say('am', 'الصورة أكبر من 4 ميجا.', 'err');
      say('am', 'جاري رفع الصورة…');
      var ext = (f.type.split('/')[1] || 'png').replace('jpeg', 'jpg'), path = 'covers/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
      sb.storage.from('site').upload(path, f, { contentType: f.type, upsert: false }).then(function (r) {
        if (r.error) return say('am', 'فشل الرفع: ' + r.error.message, 'err');
        cover = sb.storage.from('site').getPublicUrl(path).data.publicUrl; $('th').src = cover; $('th').hidden = false; say('am', 'اترفعت الصورة. اضغط حفظ.', 'ok');
      });
    };
    $('cl').onclick = function () { d.close(); };
    if (!isNew) $('del').onclick = function () {
      if (!confirm('تحذف «' + a.name + '» نهائياً؟')) return;
      sb.from('site_apps').delete().eq('id', a.id).select('id').then(function (r) { if (r.error || !r.data || !r.data.length) return say('am', 'ما اتحذفتش.', 'err'); state.apps = state.apps.filter(function (x) { return x.id !== a.id; }); d.close(); show(); });
    };
    $('af').onsubmit = function (e) {
      e.preventDefault(); say('am', 'جاري الحفظ…');
      var row = { name: $('a_name').value.trim(), kind: $('a_kind').value, status: $('a_status').value, summary: $('a_summary').value.trim(), description: $('a_desc').value.trim(), url: $('a_url').value.trim(), cover_url: cover, accent: $('a_accent').value, sort_order: parseInt($('a_sort').value, 10) || 100, published: $('a_pub').checked, tags: $('a_tags').value.split(/[,،]/).map(function (t) { return t.trim(); }).filter(Boolean), updated_at: new Date().toISOString() };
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

  sb.auth.onAuthStateChange(function (ev) { if (ev === 'SIGNED_IN' && !state.email) boot(); });
  boot();
})();
