/* The specialists' portal (hamada013.github.io/apps/pro/?s=<key>), 2026-12-31.
   A colleague opens the private link the owner sent («مشاركة الرابط» on the clinic board): no name, number or password. First
   comes the message that Ahmad Ghanem follows the children added here; the portal and the apps stay locked until they agree.
   - Children are added here only: first name, age, boy or girl, and the tick that the parents agreed. They reach every device
     of this specialist, and every app chosen for them. The specialist never sees the owner's cases or another colleague's.
   - An app opens on the picked child with the therapist's tools open. Assessments show only when the owner switched them on.
   - Locked on the board: this page and the apps say so at once, and the database refuses this device.
   What it keeps on this device (the apps read the same keys, assets/speech-entry.js and speech-sync.js in each app):
   speech-entry-v1 { mode: 'specialist', specialist }, speech-sync-state-v1, speech-pro-children-v1, speech-hub-child-v1.
   On the owner's own signed-in device the page is only a preview: nothing is kept or changed. */
(() => {
    'use strict';
    // A copy on someone else's website does not open (same guard as in the apps' speech-entry.js).
    const host = window.location?.hostname || '';
    if (host.includes('.') && !/hamada013|ahmadghanem|^[\d.]+$|\.(local|localhost|lan|home|test)$/i.test(host)) {
        const shut = () => { window.document.body.innerHTML = '<main style="position:fixed;inset:0;z-index:2147483647;display:grid;place-content:center;justify-items:center;gap:16px;padding:24px;background:#fff;color:#1d3b2f;font:600 20px/1.7 system-ui;text-align:center"><p lang="ar" dir="rtl" style="margin:0">هذه نسخة غير مرخّصة</p><p lang="en" dir="ltr" style="margin:0">This is an unlicensed copy</p><a style="padding:14px 28px;border-radius:16px;background:#1f7a55;color:#fff;text-decoration:none" href="https://ahmadghanem-slp.pages.dev">Ahmad Ghanem</a></main>'; };
        if (window.document.body) shut(); window.document.addEventListener('DOMContentLoaded', () => { shut(); window.setTimeout(shut, 1500); });
        return;
    }
    const A = window.FDApps, C = window.Clinic, SITE = 'https://hamada013.github.io/', F = SITE + 'speech-website/forms/';
    const ENTRY = 'speech-entry-v1', STATE = 'speech-sync-state-v1', KIDS = 'speech-pro-children-v1', KEY = 'speech-pro-key-v1', HUB = 'speech-hub-child-v1', MAP = 'speech-sync-map-v1', CACHE = 'pro-portal-v1', PICK = 'pro-portal-child-v1';
    const NAME = 'اختصاصي الكلام واللغة أحمد\u00a0غانم', app = document.getElementById('app'), dialog = document.getElementById('dialog');
    const get = (k, f = null) => { try { return JSON.parse(localStorage.getItem(k)) ?? f; } catch { return f; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } }, drop = k => { try { localStorage.removeItem(k); } catch { /* private mode */ } };
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), norm = C.normalizeName;
    const svg = path => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
    const I = { eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>', home: '<path d="M3 11 12 4l9 7M5 10v10h14V10"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="3"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', tick: '<path d="m5 12 5 5 9-10"/>', pen: '<path d="M4 20h4L19 9l-4-4L4 16v4ZM13 7l4 4"/>' };
    const LOGO = '../assets/logo.webp', faces = window.VB_AVATARS || {}, face = k => { const a = faces[k] || Object.values(faces)[0]; return a ? `<span class="face" style="background:${a[0]}"><svg viewBox="0 0 64 64" aria-hidden="true">${a[1]}</svg></span>` : ''; };
    const dmy = v => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(v || '')); return m ? `<bdi dir="ltr">${+m[3]}/${+m[2]}/${m[1]}</bdi>` : ''; }, iso = d => { const t = new Date(d); return Number.isNaN(t.getTime()) ? '' : `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; };
    // The board's app list, with my-board (it has no results to read). Same names as on the owner's board.
    const APPS = [...A.APPS, { id: 'board', name: 'لوحتي', url: SITE + 'my-board/', logo: SITE + 'my-board/assets/icons/icon-192.png' }];
    // The owner's assessments (the same ids as FORMS on the clinic board, forms/dashboard/assets/dashboard.js).
    const FORMS = [['case-history', 'تاريخ الحالة', F + 'case-history/index.html'], ['ac-ec', 'بطارية اللغة العربية', SITE + 'ac-ec/'], ['first-words', 'الكلمات الأولى', SITE + 'ac-ec/words.html'], ['vocabulary', 'اختبار المفردات', SITE + 'ac-ec/vocab.html'],
        ['articulation-test', 'اختبار النطق', SITE + 'speech-sound-arctic-/test/'], ['english-articulation-test', 'اختبار النطق بالإنجليزية', SITE + 'English-speech-artic/test/'], ['speech-perception', 'إدراك الكلام', F + 'Hearing/speech-perception/index.html'], ['auditory-checklist', 'المهارات السمعية', F + 'Hearing/auditory-checklist/index.html'],
        ['vb-mapp', 'VB-MAPP', SITE + 'vb-mapp/'], ['m-chat', 'M-CHAT', F + 'ASD/M-CHAT/index.html'], ['blaf', 'ملاحظة مهارات التواصل BLAF', F + 'ASD/BALF/index.html'], ['oases', 'تأثير التأتأة OASES', F + 'stuttering/oases/index.html'], ['my-speech', 'أنا وكلامي', F + 'stuttering/my-speech/index.html'],
        ['voice-assessment', 'تقييم الصوت', F + 'voice/assessment%20arabic/index.html'], ['svhi', 'إعاقة الصوت في الغناء SVHI', F + 'voice/SVHI/svhi.html'], ['aphasia-language', 'التقييم المعرفي واللغوي', F + 'aphasia/langiuage-cognitive/index.html'], ['aphasia-language-en', 'التقييم المعرفي واللغوي بالإنجليزية', F + 'aphasia/langiuage-cognitive/index.html', '&lang=en']];
    const formName = id => FORMS.find(f => f[0] === id)?.[1] || id;

    let key = '', me = null, kids = [], kid = '', recs = new Map(), tests = new Map(), preview = false, declined = false, offline = false, stop = () => {};

    // ---- The clinic's database ----
    const fail = code => Object.assign(Error(code), { code }), refused = e => /permission|refused/.test(String(e?.code || ''));
    async function join() {
        const { auth, store, a, db } = await C.load(), at = (...p) => store.doc(db, ...p), read = async ref => { const s = await store.getDoc(ref); return s.exists() ? s.data() : null; };
        if (a.currentUser && !a.currentUser.isAnonymous) {
            const t = await read(at('joinCodes', key)).catch(() => null), who = t?.specialist && await read(at('specialists', t.specialist)); if (!who) throw fail('refused');
            preview = true; me = { ...who, id: t.specialist }; return;
        }
        let user = a.currentUser || (await auth.signInAnonymously(a)).user;
        const t = await read(at('joinCodes', key)).catch(e => { if (refused(e)) return null; throw e; }), mine = await read(at('devices', user.uid)).catch(() => null);
        // An ended period closes the ticket: a device that joined before may still read why.
        if (!t && !(mine?.code === key && mine.specialist)) throw fail('refused');
        if (t && !t.specialist) throw fail('refused');
        const sid = t?.specialist || mine.specialist;
        if (mine?.code !== key) {
            // Joined before with another link: this device starts again as a new one.
            if (mine) { await auth.signOut(a); user = (await auth.signInAnonymously(a)).user; }
            await store.setDoc(at('devices', user.uid), { code: key, all: false, children: [], role: 'specialist', specialist: sid, label: 'جهاز الاختصاصي', joined: new Date().toISOString() });
        }
        const who = await read(at('specialists', sid)); if (!who) throw fail('refused');
        me = { ...who, id: sid }; put(KEY, key); put(STATE, { mode: 'device', role: 'specialist', label: who.name });
    }
    const keep = () => { if (preview) return; put(ENTRY, { mode: 'specialist', specialist: { id: me.id, name: me.name, apps: me.apps || [], assess: !!me.assess, forms: me.forms || [], agreed: !!me.agreed, paused: !!me.paused, until: me.until || null } }); put(CACHE, { key, me, kids }); };
    const limit = () => me.cases || 10, full = () => kids.length >= limit();
    const ended = () => Date.parse(me.until) < Date.now(), open = () => me.agreed && !me.paused && !ended();
    const answer0 = snap => { if (snap.metadata?.fromCache) throw fail('unavailable'); return snap; }; // without internet the kit answers from an empty memory
    async function loadKids() {
        const { store, db } = await C.load(), before = kids;
        kids = answer0(await store.getDocs(store.query(store.collection(db, 'children'), store.where('specialist', '==', me.id)))).docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => String(a.created).localeCompare(String(b.created)));
        if (!preview) { put(KIDS, kids.map(({ id, name }) => ({ id, name }))); const gone = []; for (const kid of before) if (!kidOf(kid.id) && await C.closed(kid.id)) gone.push(kid); if (gone.length) await window.SpeechForget.kids(gone, { names: true }); } keep();
    }
    async function loadKid(id) {
        const { store, db } = await C.load(), part = async name => answer0(await store.getDocs(store.collection(db, 'children', id, name))).docs.map(d => ({ id: d.id, ...d.data() }));
        const [r, t] = await Promise.all([part('records'), me.assess ? part('assessments').catch(() => []) : []]);
        recs.set(id, r.flatMap(x => { try { return [{ ...x, child: JSON.parse(x.data) }]; } catch { return []; } })); tests.set(id, t.filter(x => x.form !== 'rehab-plan')); delete kidOf(id)?.groups;
    }
    // The owner's switches (locked, apps, assessments) show here at once.
    async function follow() {
        const { store, db } = await C.load(); stop();
        stop = store.onSnapshot(store.doc(db, 'specialists', me.id), { includeMetadataChanges: true }, s => { if (s.metadata?.fromCache) return; if (!s.exists()) return gone(); const was = JSON.stringify([me.paused, me.agreed, me.until, me.cases, me.apps, me.assess, me.forms, me.name]), opened = open(); me = { ...s.data(), id: me.id }; keep(); if (JSON.stringify([me.paused, me.agreed, me.until, me.cases, me.apps, me.assess, me.forms, me.name]) !== was) { if (!opened && open()) start(); else draw(); } }, e => { if (refused(e)) gone(); });
    }
    async function answer(yes) {
        if (preview) return say('معاينة فقط: الجواب للاختصاصي.');
        const { store, db } = await C.load(), on = new Date().toISOString();
        await store.setDoc(store.doc(db, 'specialists', me.id), { agreed: yes, agreedOn: yes ? on : '' }, { merge: true });
        me.agreed = yes; me.agreedOn = yes ? on : ''; keep();
    }

    // Tests finished without internet wait on this device («speech-forms-unlinked», written by the forms): they go to the child with the same name.
    const WAIT = 'speech-forms-unlinked';
    async function sendWaiting() {
        const list = get(WAIT, []); if (preview || !me.assess || !Array.isArray(list) || !list.length) return;
        const { store, db } = await C.load();
        for (const x of list) {
            const d = x.details || {}, k = kids.find(c => norm(c.name) === norm(d.child?.name)); if (!k || !(me.forms || []).includes(d.form)) continue;
            const examiner = !d.examiner || /ghanem|غانم/i.test(d.examiner) ? me.name : d.examiner, id = String(x.id || '').replace(/[^\w-]/g, '') || Date.now().toString(36);
            await store.setDoc(store.doc(db, 'children', k.id, 'assessments', id), { form: d.form, title: d.title || '', date: d.date || null, examiner, sections: d.sections || [], saved: new Date().toISOString() });
            put(WAIT, get(WAIT, []).filter(y => y.id !== x.id)); tests.delete(k.id); recs.delete(k.id);
        }
    }

    // ---- Screens ----
    const li = (n, t) => `<li>${svg(I[n])}<span>${t}</span></li>`;
    const MESSAGE = `<ul class="says">${li('eye', `يتابع ${NAME} الحالات التي تضيفونها هنا.`)}${li('list', 'يرى الاسم الأول والعمر والجنس، والتطبيقات المستعملة، والجلسات والنتائج.')}${li('home', 'أضيفوا الطفل بعد موافقة أهله على ذلك.')}${li('lock', 'تبقى البوابة مقفلة إلى أن توافقوا.')}</ul>`;
    const gate = (title, text, button = '') => { document.body.className = ''; app.innerHTML = `<main class="gate"><section class="card mid"><img src="${LOGO}" alt=""><h1 tabindex="-1">${title}</h1><p>${text}</p>${button}</section></main>`; };
    const WRITE = '<a class="main" href="https://wa.me/963988451245" target="_blank" rel="noopener">واتساب</a>';
    const overText = () => gate('أُغلقت هذه البوابة', `أغلق ${NAME} هذه البوابة، وأُزيلت بياناتها من هذا الجهاز. إن كان عندكم سؤال فراسلوه.`, WRITE);
    async function gone() {
        stop(); const id = me?.id || get(ENTRY)?.specialist?.id;
        // Closed for good, or only an old link? Only the database's own marker removes anything from this device.
        if (!preview && id && get(ENTRY)?.mode === 'specialist' && await C.closed(id)) { await window.SpeechForget.device('specialist', kids.length ? kids : get(KIDS, [])); await C.leave(); kids = []; me = null; history.replaceState(null, '', location.pathname); return overText(); }
        if (!preview) { const e = get(ENTRY); if (e?.mode === 'specialist' && !e.specialist.closed) { e.specialist.refused = true; put(ENTRY, e); } drop(CACHE); } gate('هذا الرابط لم يعد يعمل', `اطلبوا رابطاً جديداً من ${NAME}. حالاتكم محفوظة.`, WRITE);
    }
    const kidOf = id => kids.find(k => k.id === id), first = name => String(name || '').split(' ')[0];
    function age(birth) {
        if (!birth) return ''; const [y, m, d] = birth.split('-').map(Number), n = new Date(); let months = (n.getFullYear() - y) * 12 + n.getMonth() + 1 - m - (n.getDate() < d ? 1 : 0); if (months < 0) months = 0;
        const years = Math.floor(months / 12), rest = months % 12, Y = years === 1 ? 'سنة' : years === 2 ? 'سنتان' : years <= 10 ? `${years} سنوات` : `${years} سنة`, M = rest === 1 ? 'شهر' : rest === 2 ? 'شهران' : rest <= 10 ? `${rest} أشهر` : `${rest} شهراً`;
        return !years ? (rest ? M : 'أقل من شهر') : rest && years < 13 ? `${Y} و${M}` : Y;
    }
    function draw() {
        document.title = 'بوابة الاختصاصي'; const bar = preview ? `<p class="preview">معاينة: هكذا تظهر بوابة ${esc(me.name)}</p>` : '';
        if (me.paused) return gate('البوابة مقفلة الآن', `أوقف ${NAME} الدخول مؤقتاً. حالاتكم محفوظة.`, WRITE);
        if (ended()) return gate('انتهت مدة البوابة', `راسلوا ${NAME} لتجديدها. حالاتكم محفوظة.`, WRITE);
        if (!me.agreed && !preview) {
            if (declined) return gate('البوابة مقفلة', 'لا تُفتح التطبيقات قبل الموافقة على متابعة الحالات.', '<button type="button" class="main" data-again>قراءة الرسالة من جديد</button>');
            document.body.className = ''; app.innerHTML = `<main class="gate"><section class="card"><img src="${LOGO}" alt=""><h1 tabindex="-1">أهلاً ${esc(me.name)}</h1>${MESSAGE}<p class="error" role="alert" hidden></p><div class="row"><button type="button" class="main" data-yes>أوافق</button><button type="button" class="soft" data-no>لا أوافق</button></div></section></main>`; return;
        }
        document.body.className = ''; const k = kidOf(kid);
        app.innerHTML = `${bar}<main class="sp"><header class="sp-top"><img src="${LOGO}" alt=""><h1>بوابة الاختصاصي<small>${[esc(me.name), esc(me.place || ''), `حتى ${dmy(me.until)}`].filter(Boolean).join(' · ')}</small></h1></header>
            ${offline ? '<p class="note" role="status">لا يوجد اتصال بالإنترنت. التطبيقات المحفوظة على الجهاز تعمل، ويصل التقدّم عند الاتصال.</p>' : ''}
            <div class="sec"><h2>الأطفال <small>${kids.length} من ${limit()}</small></h2><button type="button" class="icon" data-add aria-label="إضافة طفل" title="إضافة طفل">${svg(I.plus)}</button></div>
            ${kids.length ? `<div class="kids">${kids.map(x => `<button type="button" class="kid" data-kid="${esc(x.id)}" aria-pressed="${x.id === kid}">${face(x.face)}<span><b>${esc(x.name)}</b><small>${[age(x.birth), x.gender === 'female' ? 'بنت' : x.gender === 'male' ? 'صبي' : ''].filter(Boolean).join(' · ')}</small></span></button>`).join('')}</div>` : `<section class="card empty">${face('fox')}<p>أضيفوا أول طفل لتبدأ الجلسة.</p><button type="button" class="main" data-add>إضافة طفل</button></section>`}
            ${k ? child(k) : kids.length ? '<p class="note">اختاروا طفلاً لفتح تطبيقاته.</p>' : ''}
            <footer class="sp-foot"><button type="button" class="text" data-message>رسالة المتابعة</button><button type="button" class="text" data-leave>إنهاء البوابة على هذا الجهاز</button></footer></main>`;
    }
    const groupsOf = k => k.groups ||= A.of(k.name, recs.get(k.id) || [], { local: !preview });
    function child(k) {
        const allowed = APPS.filter(a => (me.apps || []).includes(a.id)), forms = me.assess ? FORMS.filter(f => (me.forms || []).includes(f[0])) : [];
        const head = `<div class="sec"><h2>${esc(k.name)}</h2><button type="button" class="icon" data-edit aria-label="تعديل بيانات ${esc(k.name)}" title="تعديل البيانات">${svg(I.pen)}</button></div>`;
        const tiles = `<section class="card apps wide"><header><h2>التطبيقات</h2></header><div class="grid">${allowed.map(a => `<button type="button" class="tile" data-app="${a.id}"><img src="${a.logo}" alt="" width="78" height="78" decoding="async"><b>${esc(a.name)}</b></button>`).join('')}</div></section>`;
        const visits = tests.get(k.id) || [], assess = forms.length ? `<section class="card"><header><h2>التقييمات</h2></header><div class="chips">${forms.map(f => `<button type="button" data-form="${f[0]}">${f[1]}</button>`).join('')}</div></section>` : '';
        const ready = recs.has(k.id) || offline, groups = ready ? groupsOf(k) : [];
        return `${head}<div class="two">${tiles}${assess}${ready ? `${testGraphs(visits)}${progress(groups)}${goals(groups)}${sessions(groups)}` : '<section class="card"><p class="fine" role="status">جارٍ تحميل التقدّم…</p></section>'}</div>`;
    }
    // ---- Graphs: one line an app or a skill, dashed 80% line, the latest value in the legend, a hidden table for screen readers ----
    const COLORS = ['#0e7490', '#9a3412', '#6d28d9', '#15803d', '#be185d', '#334155'];
    function graph(days, lines, title, scale = null) {
        if (!days.length || !lines.length) return '';
        const small = innerWidth < 600, W = small ? 380 : 500, H = 230, L = 52, R = 18, T = 14, B = 32, max = scale?.max || 100, min = scale?.min || 0, unit = scale ? '' : '%', x = i => days.length < 2 ? (L + W - R) / 2 : L + 14 + (W - L - R - 28) * i / (days.length - 1), y = v => T + (H - T - B) * (1 - (v - min) / (max - min)), every = Math.max(1, Math.ceil(days.length / (small ? 4 : 7))), short = d => { const p = d.split('-'); return `${+p[2]}/${+p[1]}`; };
        return `<figure class="graph"><figcaption>${esc(title)}${scale?.note ? `<small>${esc(scale.note)}</small>` : ''}</figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}" direction="ltr">${(scale?.ticks || [0, 50, 100]).map(v => `<path class="g" d="M${L} ${y(v)}H${W - R}"/><text x="${L - 8}" y="${y(v) + 5}" text-anchor="end">${v}${unit}</text>`).join('')}${scale ? '' : `<path class="g80" d="M${L} ${y(80)}H${W - R}"/><text class="t80" x="${L - 8}" y="${y(80) + 5}" text-anchor="end">80%</text>`}
            ${days.map((d, i) => i % every && i !== days.length - 1 || i !== days.length - 1 && days.length - 1 - i < every && every > 1 ? '' : `<text x="${x(i)}" y="${H - 8}" text-anchor="middle">${short(d)}</text>`).join('')}${lines.map(([, pts], n) => `<path d="M${pts.map(p => `${x(p.x)} ${y(p.y)}`).join('L')}" stroke="${COLORS[n % COLORS.length]}" stroke-width="3"/>${pts.map(p => `<circle cx="${x(p.x)}" cy="${y(p.y)}" r="5" fill="#fff" stroke="${COLORS[n % COLORS.length]}" stroke-width="3"/>`).join('')}`).join('')}</svg>
            <ul class="legend">${lines.map(([name, pts], n) => `<li><i style="background:${COLORS[n % COLORS.length]}"></i>${esc(name)} <b><bdi dir="ltr">${pts.at(-1).y}${unit}</bdi></b></li>`).join('')}</ul>
            <table class="sr-only"><caption>${esc(title)}</caption>${lines.map(([name, pts]) => pts.map(p => `<tr><th>${esc(name)}</th><td>${short(days[p.x])}</td><td>${p.y}${unit}</td></tr>`).join('')).join('')}</table></figure>`;
    }
    const chunks = (list, n) => list.length ? [list.slice(0, n), ...chunks(list.slice(n), n)] : [];
    function progress(groups) {
        const rows = groups.map(g => { const by = new Map(); for (const s of g.sessions) { const v = A.scoreOf(s), d = iso(s.date); if (v != null && d) by.set(d, [...(by.get(d) || []), v]); } return { g, by }; }).filter(r => r.by.size).sort((a, b) => b.g.sessions.length - a.g.sessions.length);
        const graphs = chunks(rows, 4).map(part => { const days = [...new Set(part.flatMap(r => [...r.by.keys()]))].sort(); return graph(days, part.map(r => [r.g.app.name, [...r.by].sort((a, b) => a[0].localeCompare(b[0])).map(([d, v]) => ({ x: days.indexOf(d), y: Math.round(v.reduce((a, b) => a + b, 0) / v.length) }))]), 'نتائج التطبيقات عبر الأيام'); }).join('');
        return `<section class="card"><header><h2>التقدّم</h2></header>${graphs || '<p class="fine">تظهر الرسوم هنا بعد أول جلسة.</p>'}</section>`;
    }
    // Points instead of %: the same scales as on the clinic board (POINTS in forms/dashboard/assets/dashboard.js).
    const SCALES = { oases: { min: 1, max: 5, ticks: [1, 2, 3, 4, 5], note: 'من 1 إلى 5، الأقل أفضل', re: /^(\d+(?:\.\d+)?) من/ }, 'my-speech': { max: 100, ticks: [0, 50, 100], note: 'من 0 إلى 100، الأقل أفضل', re: /^(\d+(?:\.\d+)?) من/ }, 'voice-assessment': { max: 40, ticks: [0, 20, 40], note: 'VHI-10 من 40، الأقل أفضل', re: /^(\d+) من 40/ }, svhi: { max: 144, ticks: [0, 72, 144], note: 'من 144، الأقل أفضل', re: /^(\d+) من 144/ },
        'm-chat': { max: 23, ticks: [0, 3, 8, 23], note: 'من 23، الأقل أفضل', re: /^(\d+) من 23/ }, blaf: { min: 12, max: 60, ticks: [12, 36, 60], note: 'المجموع من 60، الأعلى أفضل', re: /^(\d+) من 60/ }, 'ac-ec': { max: 156, ticks: [0, 36, 72, 108, 144], note: 'العمر بالأشهر', re: /بالأشهر: (\d+)/ } };
    function testGraphs(visits) {
        const out = FORMS.map(([id, name]) => {
            const mine = visits.filter(a => a.form === id).sort((a, b) => String(a.date).localeCompare(String(b.date))); if (!mine.length) return '';
            const days = mine.map(a => String(a.date || a.saved).slice(0, 10)), lines = new Map();
            mine.forEach((a, x) => (a.sections || []).find(s => s.title === 'النتائج')?.items.forEach(it => { const m = (SCALES[id]?.re || /(\d+)%/).exec(it.value); if (!m) return; if (!lines.has(it.label)) lines.set(it.label, []); lines.get(it.label).push({ x, y: Number(m[1]) }); }));
            return chunks([...lines], 6).map(part => graph(days, part, name, SCALES[id])).join('') || `<p class="fine">${esc(name)} · ${dmy(days.at(-1))}</p>`;
        }).join('');
        return out ? `<section class="card"><header><h2>نتائج التقييمات</h2></header>${out}</section>` : '';
    }
    const banks = new Map();
    function goals(groups) {
        const rows = groups.flatMap(g => { const id = g.app.goalsId || g.app.id; if (!banks.has(id)) { banks.set(id, null); Promise.resolve(A.bank(g.app)).then(b => { banks.set(id, b); if (b && kid) draw(); }).catch(() => {}); } const st = banks.get(id) && g.plan?.goals?.length ? A.goals(banks.get(id), g.plan, g.child, g.level) : null; return st ? [...st.working.map(r => ({ r, g })), ...st.done.map(r => ({ r, g, met: true }))] : []; });
        const row = ({ r, g, met }) => { const p = met ? Math.max(80, r.percent || 0) : r.percent; return `<div class="goal"><span dir="auto">${esc(r.text)}</span><b>${p == null ? '—' : `<bdi dir="ltr">${p}%</bdi>`}</b><span class="bar ${met ? 'met' : ''}"><i style="width:${p || 0}%"></i></span><small>${esc(g.app.name)}${met ? ' · تحقق' : ''}</small></div>`; };
        return rows.length ? `<section class="card goals"><header><h2>الأهداف</h2><small>الخط المتقطع: <bdi dir="ltr">80%</bdi></small></header>${rows.slice(0, 5).map(row).join('')}${rows.length > 5 ? `<details><summary>باقي الأهداف</summary>${rows.slice(5).map(row).join('')}</details>` : ''}</section>` : '';
    }
    function sessions(groups) {
        const list = groups.flatMap(g => g.sessions.map(s => ({ g, s }))).filter(x => iso(x.s.date)).sort((a, b) => Date.parse(b.s.date) - Date.parse(a.s.date)).slice(0, 8);
        return list.length ? `<section class="card"><header><h2>آخر الجلسات</h2></header><table class="sess"><tr><th>اليوم</th><th>التطبيق</th><th>النتيجة</th></tr>${list.map(({ g, s }) => { const v = A.scoreOf(s); return `<tr><td>${dmy(iso(s.date))}</td><td>${esc(g.app.name)}</td><td>${v == null ? 'تدريب' : `<bdi dir="ltr">${v}%</bdi>`}</td></tr>`; }).join('')}</table></section>` : '';
    }
    function say(text) { document.querySelector('.say')?.remove(); const p = document.createElement('p'); p.className = 'say'; p.setAttribute('role', 'status'); p.textContent = text; (dialog.open ? dialog : document.body).append(p); setTimeout(() => p.remove(), 3200); }
    const showDialog = html => { dialog.innerHTML = html; if (!dialog.open) dialog.showModal(); };
    const closeButton = `<button type="button" class="icon" data-x aria-label="إغلاق">${svg(I.x)}</button>`;

    // ---- A child: adding and correcting ----
    const fullNote = () => showDialog(`<header><h2 id="dialog-title">اكتمل عدد الحالات</h2>${closeButton}</header><p>عدد الحالات المفتوحة لكم ${limit()}. لإضافة حالة جديدة، اطلبوا زيادة العدد من ${NAME}. حالاتكم الحالية تعمل كما هي.</p><div class="row"><a class="main" href="https://wa.me/963988451245?text=${encodeURIComponent('مرحباً، أرجو زيادة عدد الحالات في بوابتي.')}" target="_blank" rel="noopener">واتساب</a></div>`);
    function childForm(k) {
        if (!k && full() && !preview) return fullNote();
        let gender = k?.gender || ''; const now = new Date(), [y, m, d] = (k?.birth || '').split('-').map(Number), months = k?.birth ? Math.max(0, (now.getFullYear() - y) * 12 + now.getMonth() + 1 - m - (now.getDate() < d ? 1 : 0)) : null;
        showDialog(`<header><h2 id="dialog-title">${k ? 'بيانات الطفل' : 'إضافة طفل'}</h2>${closeButton}</header><form class="add" novalidate>
            <label class="f">الاسم الأول<input type="text" name="n" autocomplete="off" maxlength="30" value="${esc(k?.name || '')}"></label>
            <div class="pair"><label class="f">العمر: السنوات<input type="number" name="y" min="0" max="99" inputmode="numeric" value="${months == null ? '' : Math.floor(months / 12)}"></label><label class="f">والأشهر<input type="number" name="m" min="0" max="11" inputmode="numeric" value="${months == null ? '' : months % 12}"></label></div>
            <div class="chips" role="group" aria-label="صبي أو بنت"><button type="button" data-g="male" aria-pressed="${gender === 'male'}">صبي</button><button type="button" data-g="female" aria-pressed="${gender === 'female'}">بنت</button></div>
            ${k ? '' : `<label class="tick"><input type="checkbox" name="ok"><i>${svg(I.tick)}</i>وافق الأهل على متابعة الحالة</label>`}
            <p class="error" role="alert"></p><button type="submit" class="main">${k ? 'حفظ' : 'إضافة'}</button></form>`);
        const form = dialog.querySelector('form'), err = form.querySelector('.error');
        form.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { gender = b.dataset.g; form.querySelectorAll('[data-g]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
        const digits = v => String(v).trim() === '' ? 0 : Number(v);
        form.onsubmit = async event => {
            event.preventDefault(); err.textContent = '';
            const name = form.n.value.normalize('NFKC').replace(/\s+/g, ' ').trim(), years = digits(form.y.value), rest = digits(form.m.value), total = years * 12 + rest;
            const wrong = !name ? 'اكتبوا الاسم الأول.' : name.split(' ').length > 2 ? 'اكتبوا الاسم الأول فقط.' : !(years >= 0 && years < 100 && rest >= 0 && rest < 12 && Number.isInteger(total) && total > 0) ? 'اكتبوا العمر.' : !gender ? 'اختاروا صبي أو بنت.' : !k && !form.ok.checked ? 'تلزم موافقة الأهل لإضافة الطفل.'
                : kids.some(x => x.id !== k?.id && norm(x.name) === norm(name)) ? `عندكم طفل باسم ${name}. أضيفوا حرفاً بعد الاسم، مثل: ${first(name)} ك.` : '';
            if (wrong) { err.textContent = wrong; return; }
            if (preview) { dialog.close(); return say('معاينة فقط: لا يُحفظ شيء.'); }
            const button = form.querySelector('[type=submit]'); button.disabled = true;
            try {
                const { store, db } = await C.load(), on = new Date().toISOString(), b = new Date(now.getFullYear(), now.getMonth() - total, 1); b.setDate(Math.min(now.getDate(), new Date(b.getFullYear(), b.getMonth() + 1, 0).getDate()));
                const birth = k && total === months ? k.birth : iso(b), free = Object.keys(faces).filter(f => !kids.some(x => x.face === f));
                if (k) { const changes = { name, birth, gender, updated: on }; await store.setDoc(store.doc(db, 'children', k.id), changes, { merge: true }); if (name !== k.name) renameHere(k, name); Object.assign(k, changes); delete k.groups; }
                else { const ref = store.doc(store.collection(db, 'children')), value = { name, birth, gender, face: free[Math.floor(Math.random() * free.length)] || 'cat', specialist: me.id, consent: true, created: on, updated: on }; await store.setDoc(ref, value); kids.push({ id: ref.id, ...value }); recs.set(ref.id, []); tests.set(ref.id, []); pick(ref.id); }
                put(KIDS, kids.map(x => ({ id: x.id, name: x.name }))); keep(); dialog.close(); draw(); say(k ? 'حُفظت البيانات.' : `أُضيف ${name}.`);
            } catch (e) { button.disabled = false; err.textContent = refused(e) ? 'البوابة مقفلة الآن.' : 'تعذّر الحفظ. تحققوا من الاتصال وأعيدوا المحاولة.'; }
        };
        if (!k) form.n.focus();
    }
    const pick = id => { kid = id; put(PICK, id); };

    // ---- Opening an app or a test on the picked child ----
    const localOf = a => { const data = get(a.key); return data && Array.isArray(data.children) ? data : { schema: 1, revision: 0, active: null, children: [], deletedChildren: {} }; };
    const linked = (a, k, data = localOf(a)) => { const map = get(MAP, {})[a.id] || {}; return data.children.find(c => map[c.id] === k.id) || data.children.find(c => norm(c.name) === norm(k.name)); };
    function renameHere(k, name) { for (const a of A.APPS) { const data = localOf(a), mine = linked(a, k, data); if (mine) { mine.name = name; put(a.key, data); } } }
    // The app's account on this device follows the child: the newest saved progress, from whichever device it came.
    async function prepare(a, k) {
        const data = localOf(a), { a: auth } = await C.load(), uid = auth.currentUser?.uid, all = (recs.get(k.id) || []).filter(r => r.app === a.id).sort((x, y) => String(y.updated).localeCompare(String(x.updated))), best = all[0], sent = all.find(r => r.device === uid);
        const plain = c => { const { _usage, _by, homeNote, ...rest } = c || {}; return rest; };
        let mine = linked(a, k, data);
        if (!mine && best) { mine = plain(best.child); data.children = data.children.filter(c => c.id !== mine.id); data.children.push(mine); }
        else if (mine && best && best.device !== uid && (!sent || JSON.stringify(plain(sent.child)) === JSON.stringify(mine))) { const id = mine.id; Object.keys(mine).forEach(f => delete mine[f]); Object.assign(mine, plain(best.child), { id }); }
        if (!mine) return;
        mine.name = k.name; data.active = mine.id; put(a.key, data);
        const map = get(MAP, {}); (map[a.id] ||= {})[mine.id] = k.id; put(MAP, map);
    }
    async function openApp(id) {
        const k = kidOf(kid), a = APPS.find(x => x.id === id); if (!k || !a) return;
        if (preview) return say(`معاينة فقط: عند الاختصاصي يُفتح «${a.name}» لهذا الطفل.`);
        const own = a.read ? A.versionFor(a, k) : a;
        if (own.key) await prepare(own, k).catch(() => {});
        put(HUB, { id: k.id, name: k.name, apps: me.apps, at: Date.now() }); location.href = own.url;
    }
    async function openForm(id) {
        const f = FORMS.find(x => x[0] === id), k = kidOf(kid); if (!f || !k) return;
        if (preview) return say(`معاينة فقط: عند الاختصاصي يُفتح «${f[1]}» لهذا الطفل.`);
        // The articulation tests work on the accounts of the articulation apps.
        const own = A.APPS.find(a => a.id === { 'articulation-test': 'articulation', 'english-articulation-test': 'english-artic' }[id]);
        if (own) { await prepare(own, k).catch(() => {}); put(HUB, { id: k.id, name: k.name, apps: [own.id], at: Date.now() }); }
        location.href = `${f[2]}?case=${encodeURIComponent(k.id)}${f[3] || ''}`;
    }

    // ---- Taps ----
    const twice = (b, text, run) => { if (b.dataset.armed) return run(); b.dataset.armed = '1'; const was = b.textContent; b.textContent = text; setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.textContent = was; } }, 4000); };
    document.addEventListener('click', async event => {
        const c = s => event.target.closest(s), b = c('button'); if (!b) return;
        if (c('[data-x]')) return dialog.close();
        if (c('[data-yes]')) { b.disabled = true; try { await answer(true); await start(); scrollTo(0, 0); } catch { b.disabled = false; const p = app.querySelector('.error'); if (p) { p.hidden = false; p.textContent = 'تعذّر الحفظ. تحققوا من الاتصال وأعيدوا المحاولة.'; } } return; }
        if (c('[data-no]')) { declined = true; draw(); return void answer(false).catch(() => {}); }
        if (c('[data-again]')) { declined = false; return draw(); }
        if (c('[data-add]')) return childForm(); if (c('[data-edit]')) return childForm(kidOf(kid));
        if (c('[data-kid]')) { const id = c('[data-kid]').dataset.kid; pick(id); draw(); app.querySelector(`[data-kid="${CSS.escape(id)}"]`)?.focus(); if (!recs.has(id)) await loadKid(id).catch(() => { offline = !navigator.onLine; }); if (kid === id) draw(); return; }
        if (c('[data-app]')) { b.disabled = true; try { await openApp(c('[data-app]').dataset.app); } finally { b.disabled = false; } return; }
        if (c('[data-form]')) return openForm(c('[data-form]').dataset.form);
        if (c('[data-message]')) return showDialog(`<header><h2 id="dialog-title">رسالة المتابعة</h2>${closeButton}</header>${MESSAGE}<div class="row"><button type="button" class="soft" data-withdraw>إيقاف الموافقة</button></div>`);
        if (c('[data-withdraw]')) return twice(b, 'اضغطوا مرة ثانية: تُقفل البوابة', async () => { dialog.close(); await answer(false).catch(() => say('تعذّر الحفظ.')); declined = true; draw(); });
        if (c('[data-leave]')) return preview ? say('معاينة فقط.') : twice(b, 'اضغطوا مرة ثانية للإنهاء', () => { stop(); [ENTRY, STATE, KIDS, KEY, HUB, CACHE, PICK].forEach(drop); history.replaceState(null, '', location.pathname); gate('أُنهيت البوابة على هذا الجهاز', 'افتحوا الرابط الخاص من جديد حين تحتاجون إليها. حالاتكم محفوظة.'); });
        if (c('[data-take]')) { drop(ENTRY); boot(); }
    });
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });

    // ---- Start ----
    async function start() {
        if (open() || preview) { await loadKids(); await sendWaiting().catch(() => {}); if (!kidOf(kid)) { const last = get(PICK); kid = kidOf(last) ? last : kids.length === 1 ? kids[0].id : ''; } }
        draw(); if (kidOf(kid)) { const id = kid; await loadKid(id).catch(() => {}); if (kid === id) draw(); }
    }
    async function boot() {
        const inLink = /[?&#]s=([A-HJ-NP-Z2-9]{12})/i.exec(location.search + location.hash)?.[1]?.toUpperCase(), entry = get(ENTRY), from = Date.now(), saved = get(CACHE);
        key = inLink || get(KEY) || '';
        if (!inLink && entry?.specialist?.closed) return overText();
        if (!key) return gate('بوابة الاختصاصي', `افتحوا الرابط الخاص الذي أرسله ${NAME}، فتُفتح البوابة وحدها.`, WRITE);
        // Seen before on this device: the page shows at once, and the database corrects it.
        const known = saved?.key === key && entry?.mode === 'specialist' && !entry.specialist?.refused; if (known) { me = saved.me; kids = saved.kids || []; kid = get(PICK) || ''; draw(); }
        try {
            const owner = await C.owner();
            // A clinic device that is not signed in: opening the link must not turn it into a colleague's device by accident.
            if (!owner && entry?.mode === 'therapist') return gate('هذا جهاز من أجهزة العيادة', 'افتحوا الرابط على جهاز الاختصاصي، أو استعملوا هذا الجهاز للبوابة.', '<button type="button" class="main" data-take>استعمال هذا الجهاز للبوابة</button>');
            await join(); keep();
            if (!known) { document.body.classList.add('ready'); const h = app.querySelector('h1'); if (h) h.textContent = `أهلاً ${first(me.name)}!`; if (open() || preview) await loadKids(); await new Promise(r => setTimeout(r, Math.max(0, 1900 - (Date.now() - from)))); }
            offline = false; await start(); follow().catch(() => {});
        } catch (e) {
            if (refused(e)) return gone();
            offline = true; if (known) draw(); else gate('لا يوجد اتصال', 'تحتاج أول مرة إلى الإنترنت. تحققوا من الاتصال ثم أعيدوا فتح الرابط.', '<button type="button" class="main" onclick="location.reload()">إعادة المحاولة</button>');
        }
    }
    // Coming back from an app: the new results.
    let last = Date.now(), listed = Date.now(), away = false; addEventListener('pagehide', () => { away = true; }); const back = async () => { if (document.visibilityState !== 'visible' || !me || offline || !(open() || preview) || Date.now() - last < 4000) return; last = Date.now(); const id = kid; try { if (Date.now() - listed > 30 * 60000) { listed = Date.now(); await loadKids(); } if (kidOf(id) && away) await loadKid(id); away = false; if (kid === id && !dialog.open) draw(); } catch { /* offline: keep the page */ } };
    document.addEventListener('visibilitychange', back); addEventListener('pageshow', e => { if (e.persisted) back(); }); addEventListener('online', () => { if (offline) boot(); });
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('../sw.js', { scope: '../' }).catch(() => {});
    boot();
})();
