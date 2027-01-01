/* The parents' board (2026-12-26). The therapist sends one private link; it opens this board signed in, with nothing to
 * type (no name, number or password), and every app opened from here is signed in too. Parents find, in one place: the
 * apps the therapist turned on, the goals being worked on, the plan, the time practised at home, and a way to write to
 * the therapist. What the therapist changes shows here by itself: a new app, an app locked for now, the whole board
 * locked for now (the switch on the clinic board; the database refuses the phone meanwhile, and it opens again by itself). Nothing of the therapist is ever shown here or in the apps opened from here: no therapist key, no
 * account switching. No percentages, tests or assessments either: stages in words, stars and time only.
 *
 * Data: children/{id} in the clinic database (assets/clinic.js; its `family` part is written by the clinic board, file
 * forms/dashboard/assets/family.js on the speech website), joined with what this phone saved while practising
 * (assets/app-data.js, the clinic board's own reader of the apps). The apps open inside the board in a window of the
 * same site, so they share the sign-in and their practice shows here at once.
 * A device in therapist mode keeps the old launcher with every app. #preview=<child> shows the therapist, signed in with
 * the clinic account, a child's board exactly as the parents see it, and the apps opened from it too (assets/suite-child.js
 * in each app reads VIEW); the board saves nothing from there, and the therapist's own sign-in is not touched. */
(() => {
    'use strict';
    // A copy on someone else's website does not open (same guard as in the apps' speech-entry.js).
    const host = window.location?.hostname || '';
    if (host.includes('.') && !/hamada013|ahmadghanem|^[\d.]+$|\.(local|localhost|lan|home|test)$/i.test(host)) {
        const shut = () => { window.document.body.innerHTML = '<main style="position:fixed;inset:0;z-index:2147483647;display:grid;place-content:center;justify-items:center;gap:16px;padding:24px;background:#fff;color:#1d3b2f;font:600 20px/1.7 system-ui;text-align:center"><p lang="ar" dir="rtl" style="margin:0">هذه نسخة غير مرخّصة</p><p lang="en" dir="ltr" style="margin:0">This is an unlicensed copy</p><a style="padding:14px 28px;border-radius:16px;background:#1f7a55;color:#fff;text-decoration:none" href="https://ahmadghanem-slp.pages.dev">Ahmad Ghanem</a></main>'; };
        if (window.document.body) shut(); window.document.addEventListener('DOMContentLoaded', () => { shut(); window.setTimeout(shut, 1500); });
        return;
    }
    const A = window.FDApps, Clinic = window.Clinic, app = document.getElementById('app');
    const ENTRY = 'speech-entry-v1', LINK = 'speech-entry-link-v1', CACHE = 'family-board-v1', LANG = 'family-board-lang', NOTES = 'family-notes-v1', FACE = 'family-face-v1', SEEN = 'family-seen-v1', HELLO = 'family-hello-v1', WHO = 'speech-child-profile-v1', KEY = 'speech-entry-key-v1', KNOWN = 'family-apps-v1', HEARTS = 'family-hearts-v1', VIEW = 'suite-family-view';
    const PHONE = '963988451245', SITE = 'https://ahmadghanem-slp.pages.dev';
    const get = (k, f = null) => { try { return JSON.parse(localStorage.getItem(k)) ?? f; } catch { return f; } };
    const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
    const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    let lang = get(LANG) === 'en' ? 'en' : 'ar'; const W = (ar, en) => lang === 'en' ? en : ar;
    // The key in a private link, or typed on its own: 12 letters and digits (no 0/O, 1/I/L).
    const keyIn = text => (/(?:^|[#&?]k=)([A-HJ-NP-Z2-9]{12})(?![A-Za-z0-9])/i.exec(String(text || '').trim()) || [])[1]?.toUpperCase() || '';
    // The key stays in the address on every phone (30/12/2026): a home-screen icon, «open in browser» from inside a message
    // app, or the address copied to the other parent then all open the board signed in. It used to leave the address, and
    // the family that copied it got an empty link and a box asking for the link.
    const address = tab => { const t = tab && tab !== 'home' ? tab : '', k = !S.preview && keyIn(get(KEY)); return location.pathname + (k ? '?k=' + k : location.search.replace(/[?&]k=[^&]*/g, '')) + (t ? '#' + t : ''); };
    const tabIn = () => { const h = location.hash.slice(1), t = /(?:^|&)t=([\w=-]+)/.exec(h); return t ? t[1] : /^\w*k=/.test(h) ? '' : h; };

    // ---- Words for numbers and dates (day/month/year, Western digits) ----
    const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const noon = () => { const d = new Date(); d.setHours(12, 0, 0, 0); return d; }, shift = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
    const date = iso => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ''); return m ? `<bdi dir="ltr">${+m[3]}/${+m[2]}/${m[1]}</bdi>` : ''; };
    const DAYS = [['أحد', 'Sun'], ['اثنين', 'Mon'], ['ثلاثاء', 'Tue'], ['أربعاء', 'Wed'], ['خميس', 'Thu'], ['جمعة', 'Fri'], ['سبت', 'Sat']];
    const MONTHS = [['ك2', 'Jan'], ['شباط', 'Feb'], ['آذار', 'Mar'], ['نيسان', 'Apr'], ['أيار', 'May'], ['حزيران', 'Jun'], ['تموز', 'Jul'], ['آب', 'Aug'], ['أيلول', 'Sep'], ['ت1', 'Oct'], ['ت2', 'Nov'], ['ك1', 'Dec']];
    const count = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : n >= 3 && n <= 10 ? `${n} ${few}` : `${n} ${many}`;
    const hours = n => W(count(n, 'ساعة', 'ساعتان', 'ساعات', 'ساعة'), `${n} h`), mins = n => W(count(n, 'دقيقة', 'دقيقتان', 'دقائق', 'دقيقة'), `${n} min`);
    const span = m => { const h = Math.floor(m / 60), r = m % 60; return h ? hours(h) + (r ? W(' و', ' ') + mins(r) : '') : m ? mins(m) : W('لا وقت بعد', 'none yet'); };
    const brief = m => m < 120 ? mins(m) : W(`${Math.floor(m / 60)} س${m % 60 ? ` ${m % 60} د` : ''}`, `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`);
    const daysWord = n => W(count(n, 'يوم', 'يومان', 'أيام', 'يوماً'), n === 1 ? '1 day' : `${n} days`), goalsWord = n => W(count(n, 'هدف', 'هدفان', 'أهداف', 'هدفاً'), n === 1 ? '1 goal' : `${n} goals`);

    // ---- Drawings ----
    const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
    const I = { home: svg('<path d="M4 11.5 12 5l8 6.5M6 10v9h12v-9"/><path d="M10 19v-5h4v5"/>'), goals: svg('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".6" fill="currentColor"/>'), plan: svg('<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h7a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h7"/>'),
        time: svg('<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>'), share: svg('<path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-6l-5 4v-4H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="M12 13.6s-3.2-1.8-3.2-3.8A1.6 1.6 0 0 1 12 9a1.6 1.6 0 0 1 3.2.8c0 2-3.2 3.8-3.2 3.8z"/>'),
        gear: svg('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'), close: svg('<path d="m6 6 12 12M18 6 6 18"/>'), lock: svg('<rect x="5" y="10.500" width="14" height="10" rx="3"/><path d="M8 10.500V7.500a4 4 0 0 1 8 0v3M12 14.500v2"/>'), back: svg('<path d="m9 6 6 6-6 6"/>'), check: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>'), whatsapp: svg('<path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/><path d="M9.2 9.3c.3 2 1.6 3.4 3.6 4.1l1.1-1.1 1.8.8-.4 1.6c-3.4.2-6.6-3-6.4-6.4l1.6-.4.8 1.8z"/>'),
        globe: svg('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.5 5.3 3.5 8.5s-1.1 6.1-3.5 8.5M12 3.5C9.6 5.9 8.5 8.8 8.5 12s1.1 6.1 3.5 8.5"/>') };
    const HEADS = window.VB_AVATARS || {}, NAMES = Object.keys(HEADS);
    const headOf = id => { const saved = get(FACE, {})[id]; if (HEADS[saved]) return saved; let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return NAMES[h % NAMES.length]; };
    const face = name => { const [bg, art] = HEADS[name] || ['#e3f0f2', '']; return `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="${bg}"/>${art}</svg>`; };
    const STAR = 'M12 3.6l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z', star = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR}" fill="currentColor"/></svg>`;

    // ---- State ----
    const S = { child: null, shut: '', stop: null, top: 0, tab: 'home', apps: [], banks: new Map(), preview: false, offline: false, uid: '', range: 'days', pick: null, timer: 0 };
    const first = () => String(S.child?.name || '').trim().split(/\s+/)[0] || '', shown = () => !S.child?.family?.off;
    const appInfo = id => S.apps.find(a => a.id === id), appName = a => W(a.name, a.en || A.APPS.find(x => x.id === a.id)?.en || a.name);
    const mine = () => S.apps.filter(a => (S.child?.apps || []).includes(a.id)), locked = () => S.apps.filter(a => (S.child?.locked || []).includes(a.id) && !(S.child?.apps || []).includes(a.id)), ended = c => !!c?.until && Date.parse(c.until) < Date.now();

    // ---- What this phone saved while the child practised (the apps' own records on this site) ----
    const groups = () => S.preview || !S.child ? [] : A.of(S.child.name).filter(g => (S.child.apps || []).includes(g.app.id));
    const WEEKS = 6, firstDay = () => { const d = noon(); return shift(d, -((d.getDay() + 1) % 7) - 7 * (WEEKS - 1)); };
    const between = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
    // Minutes per day and app: every phone at home the clinic knows of, with this phone's own newest numbers.
    function minutes() {
        const from = key(firstDay()), time = S.child.family?.time, phones = {}, late = time ? between(time.from, from) : 0;
        for (const [id, apps] of Object.entries(time?.phones || {})) for (const [a, row] of Object.entries(apps)) (phones[id] ||= {})[a] = late >= 0 ? row.slice(late) : [...Array(-late).fill(0), ...row];
        const usage = get('speech-usage-v1', {}), own = {};
        for (const g of groups()) for (const acc of g.accounts) for (const [day, sec] of Object.entries(usage[g.app.id]?.[acc.child.id] || {})) { const i = between(from, day); if (i >= 0) { const row = own[g.app.id] ||= []; row[i] = (row[i] || 0) + sec / 60; } }
        if (Object.keys(own).length) { const id = S.uid || 'this'; for (const [a, row] of Object.entries(own)) { const old = phones[id]?.[a] || []; (phones[id] ||= {})[a] = Array.from({ length: Math.max(row.length, old.length) }, (_, i) => Math.max(Math.round(row[i] || 0), old[i] || 0)); } }
        A.oncePerPhone(phones);
        const days = Array.from({ length: between(from, key(noon())) + 1 }, (_, i) => ({ d: shift(firstDay(), i), total: 0, apps: {} }));
        for (const apps of Object.values(phones)) for (const [a, row] of Object.entries(apps)) row.forEach((m, i) => { if (m && days[i]) { days[i].total += m; days[i].apps[a] = (days[i].apps[a] || 0) + m; } });
        return days;
    }
    const sum = list => { const out = { total: 0, days: 0, apps: {} }; for (const x of list) { out.total += x.total; if (x.total) out.days++; for (const [a, m] of Object.entries(x.apps)) out.apps[a] = (out.apps[a] || 0) + m; } return out; };
    // The clinic's goals, moved on by what was practised on this phone since; without any yet, this phone's own plan.
    const stage = p => p == null || p < 30 ? 1 : p < 60 ? 2 : 3;
    function goals() {
        if (!shown()) return [];
        const allowed = new Set(S.child.apps || []), list = structuredClone(S.child.family?.goals || []).filter(g => !g.app || allowed.has(g.app));
        for (const g of groups()) {
            const b = S.banks.get(g.app.id); if (!b) continue;
            let est = {}; try { est = b.estimate?.(g.child) || {}; } catch { /* old data */ }
            const known = list.filter(x => x.app === g.app.id);
            if (!known.length) { const st = A.goals(b, g.plan, g.child, g.level); if (st) for (const [state, rows, max] of [['now', st.working, 10], ['done', st.done, 24], ['next', st.next, 3]]) for (const r of rows.slice(0, max)) list.push({ id: `${g.app.id}:${r.id}`, app: g.app.id, area: r.area, long: r.long, text: r.text, state, on: typeof r.achieved === 'string' ? r.achieved.slice(0, 10) : '', step: stage(r.percent) }); }
            for (const x of known) { const e = est[x.id.slice(g.app.id.length + 1)]; if (!e || x.state === 'done') continue; if (e.achieved) { x.state = 'done'; x.on = String(e.achieved).slice(0, 10); } else { x.step = Math.max(x.step || 1, stage(e.percent)); if (x.state === 'next' && e.sessions) x.state = 'now'; } }
        }
        return list;
    }
    const by = (list, state) => list.filter(g => g.state === state), newest = list => by(list, 'done').sort((a, b) => String(b.on).localeCompare(String(a.on)));
    async function loadBanks() { await Promise.all(groups().map(async g => { if (!S.banks.has(g.app.id)) { const b = await A.bank(g.app); if (b) S.banks.set(g.app.id, b); } })); }

    // ---- Sign-in: the private link does it; there is nothing to type ----
    const wait = ms => new Promise(done => setTimeout(done, ms)), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    /** The first seconds: the board gets ready by itself, then greets the child by name with the child's own apps. */
    function opening() {
        document.title = W('لوحة طفلي', 'My child’s board'); page('opening');
        // The page itself may already show it (index.html), so the ring goes on without starting again.
        if (lang !== 'ar' || !app.querySelector('.opening')) app.innerHTML = `<main class="opening"><div class="ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="55"/><circle class="run" cx="60" cy="60" r="55" pathLength="100"/></svg><span class="pic"><img src="assets/logo.webp" width="132" height="132" alt=""></span></div>
            <div role="status"><h1>${W('أهلاً وسهلاً!', 'Welcome!')}</h1><p>${W('نفتح لوحة طفلكم…', 'Opening your child’s board…')}</p></div><div class="row" aria-hidden="true"></div></main>`;
        const box = app.querySelector('.opening'), from = Date.now();
        return async child => {
            const name = String(child.name || '').trim().split(/\s+/)[0], icons = (child.apps || []).map(id => S.apps.find(a => a.id === id)?.icon).filter(Boolean).slice(0, 6);
            if (!calm) await wait(Math.max(0, 1100 - (Date.now() - from)));
            if (!box.isConnected) return;
            box.classList.add('ready'); box.querySelector('.pic').innerHTML = `<span class="face">${face(headOf(child.id))}</span>`;
            box.querySelector('h1').textContent = W(`أهلاً ${name}!`, `Hello ${name}!`); box.querySelector('p').textContent = W('نجهّز التطبيقات…', 'Getting the apps ready…');
            box.querySelector('.row').innerHTML = icons.map((src, i) => `<img src="${esc(src)}" alt="" width="52" height="52" style="--i:${i}">`).join('');
            await wait(calm ? 700 : 1500 + icons.length * 110);
        };
    }
    async function enter(link) {
        const greet = opening();
        try {
            if (await Clinic.owner()) { const child = await Clinic.find(link); if (!child) throw Object.assign(Error(), { code: 'refused' }); await greet(child); return await show(child, true); }
            const child = await Clinic.join(link); put(KEY, link); remember(child); S.uid = await Clinic.uid(); await greet(child); await show(child);
        } catch (error) {
            const refused = String(error?.code || '') === 'refused';
            // An older link on a phone that is already signed in: the board opens as it is; the database decides.
            if (refused && get(ENTRY)?.mode === 'parent') { history.replaceState(null, '', address('home')); return boot(); }
            door(refused ? W('اللوحة لا تفتح الآن: ربما أُقفلت مؤقتاً، أو وصلكم رابط أحدث.', 'The board does not open now: it may be locked for a while, or you were sent a newer link.')
                : navigator.onLine ? W('تعذّر الاتصال.', 'Could not connect.') : W('أول مرة تحتاج إلى الإنترنت. ستُفتح اللوحة وحدها عند عودته.', 'The first time needs the internet. The board opens by itself when you are online.'), refused ? '' : link);
            if (!refused) addEventListener('online', () => { if (document.body.className === 'door') enter(link); }, { once: true });
        }
    }
    /** When there is nothing to open: no box to fill in. With a link that could not connect, one button tries again; otherwise
     *  one button asks for the link. The therapist's own field (the launcher, or a pasted link) opens by holding the picture. */
    function door(message = '', link = '') {
        document.title = W('لوحة طفلي', 'My child’s board'); page('door');
        const ask = `https://wa.me/${PHONE}?text=${encodeURIComponent(W('مرحباً، من فضلكم أرسلوا لنا رابط لوحة طفلنا.', 'Hello, please send us the link to our child’s board.'))}`;
        app.innerHTML = `<main class="door"><form novalidate><img src="assets/logo.webp" width="116" height="116" alt="" draggable="false"><h1>${W('لوحة طفلي', 'My child’s board')}</h1>
            <p class="hello" role="status">${message ? esc(message) : W('لكل عائلة رابط خاص. افتحوه من رسالة اختصاصي الكلام واللغة أحمد غانم، فتُفتح اللوحة وحدها.', 'Every family has its own link. Open it from SLP. Ahmad Ghanem’s message, and the board opens by itself.')}</p>
            <div class="own" hidden><input name="link" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="300" aria-label="${W('الرابط', 'The link')}"></div>
            ${link ? `<button type="button" class="main" data-retry>${W('حاولوا مجدداً', 'Try again')}</button><a class="text" href="${ask}" target="_blank" rel="noopener">${W('مراسلة اختصاصي الكلام واللغة أحمد غانم', 'Write to SLP. Ahmad Ghanem')}</a>` : `<a class="main" href="${ask}" target="_blank" rel="noopener">${W('اطلبوا الرابط من اختصاصي الكلام واللغة أحمد غانم', 'Ask SLP. Ahmad Ghanem for the link')}</a>`}</form><button type="button" class="text" data-lang>${W('English', 'العربية')}</button></main>`;
        const form = app.querySelector('form'), own = form.querySelector('.own'), logo = form.querySelector('img'); let held = 0;
        form.querySelector('[data-retry]')?.addEventListener('click', () => enter(link));
        logo.onpointerdown = () => { clearTimeout(held); held = setTimeout(() => { own.hidden = false; form.link.focus(); }, 1500); };
        logo.onpointerup = logo.onpointerleave = logo.onpointercancel = () => clearTimeout(held); logo.oncontextmenu = event => event.preventDefault();
        form.link.oninput = () => { const v = form.link.value.trim(), key = keyIn(v); if (v === '013') { put(ENTRY, { mode: 'therapist' }); boot(); } else if (key) enter(key); };
        form.onsubmit = event => event.preventDefault();
    }
    // The sign-in every app reads. Boy or girl, date of birth and version come from the clinic board and reach the apps here.
    const entryOf = ({ id, name, code, apps = [], locked = [], paused = false, until = null, gender = '', birth = '', group = '' }) => ({ mode: 'parent', child: { id, name, code, apps, locked, paused: !!paused, until, gender, birth, group } });
    function remember(child) {
        const entry = entryOf(child), { name, gender, birth, group } = entry.child;
        put(ENTRY, entry); put(CACHE, { id: child.id, uid: S.uid, doc: child }); put(WHO, { [child.id]: { name, gender, birth, group } });
    }

    // ---- The board ----
    const TABS = () => [['home', W('الرئيسية', 'Home'), I.home], ...(shown() ? [['goals', W('الأهداف', 'Goals'), I.goals], ['plan', W('الخطة', 'Plan'), I.plan]] : []), ['time', W('الوقت', 'Time'), I.time], ['share', W('رسائل', 'Messages'), I.share]];
    function page(kind) { document.documentElement.lang = lang; document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl'; document.body.className = kind; }
    async function show(child, preview = false) {
        S.child = child; S.preview = preview; S.tab = 'home'; S.shut = ''; if (preview) S.apps = await appList(); else history.replaceState(null, '', address('home'));
        draw(); if (!preview) { localStorage.removeItem(LINK); follow(); sendNotes(); }
        await loadBanks(); draw();
    }
    // What the therapist changes shows by itself: apps, locks, end date, goals. The board opens at once from what the phone remembers.
    async function took(child) {
        const wasOff = S.offline; S.offline = false; if (!child || child.removed) return refused({ code: 'permission-denied' });
        const was = S.child, wasShut = S.shut, same = JSON.stringify(child) === JSON.stringify(was); S.child = child; remember(child);
        if (child.paused || ended(child)) return shut(child.paused ? 'paused' : 'ended');
        S.shut = ''; const now = frame?.dataset.app;
        if (now && !(child.apps || []).includes(now)) { await closeFrame(true); lockedSheet(now); }
        if (!same || wasShut || wasOff || document.body.className !== 'board') { await loadBanks(); if (!frame) draw(); }
        const fresh = wasShut ? [] : (child.apps || []).filter(id => !(was?.apps || []).includes(id) && appInfo(id)); if (fresh.length && !frame) SuiteMotion.say(W(`تطبيق جديد: ${appName(appInfo(fresh[0]))}`, `A new app: ${appName(appInfo(fresh[0]))}`));
        sendNotes();
    }
    /** Deleted on the clinic board: this phone forgets the child and says so. Only after the database itself said «closed». */
    async function over() { S.stop?.(); S.stop = null; await closeFrame(); const child = S.child; await SpeechForget.device('parent', [child]); await Clinic.leave(); S.child = null; S.shut = ''; history.replaceState(null, '', location.pathname); overScreen(); }
    function overScreen() {
        document.title = W('لوحة طفلي', 'My child’s board'); dialog.close(); page('door');
        app.innerHTML = `<main class="door"><div class="ended"><img src="assets/logo.webp" width="116" height="116" alt=""><h1>${W('أُغلق هذا الحساب', 'This account is closed')}</h1><p class="hello">${W('أغلق اختصاصي الكلام واللغة أحمد غانم هذا الحساب، وأُزيلت بياناته من هذا الهاتف. إن كان عندكم سؤال فراسلوه.', 'SLP. Ahmad Ghanem has closed this account, and its data was removed from this phone. If you have a question, please write.')}</p><a class="main" href="https://wa.me/${PHONE}" target="_blank" rel="noopener">${W('واتساب', 'WhatsApp')}</a></div></main>`;
    }
    async function refused(error) {
        if (!S.child) return;
        if (!String(error?.code || '').includes('permission')) { S.offline = true; if (!frame && !S.shut && document.body.className === 'board') draw(); return; }
        const was = S.child; if (!S.preview && await Clinic.closed(was.id)) { if (S.child === was) await over(); return; } if (S.child !== was) return;
        const entry = get(ENTRY); if (entry?.mode === 'parent') { entry.child.refused = true; put(ENTRY, entry); }
        shut(ended(S.child) && !S.child.paused ? 'ended' : 'paused');
    }
    function follow() { S.stop?.(); if (S.preview || !S.child) return; S.stop = Clinic.watch(S.child.id, child => { Clinic.uid().then(id => { S.uid = id; }).catch(() => {}); took(child); }, error => { if (error?.code !== 'unavailable') S.stop = null; refused(error); }); }
    async function refresh() {
        if (S.preview || !S.child) return;
        // While the board follows the child's page, every change is already here: nothing is read again.
        if (S.stop && !S.shut && !S.offline) { S.uid = await Clinic.uid(); sendNotes(); return; }
        S.stop?.(); S.stop = null; follow();
        try { S.uid = await Clinic.uid(); } catch (error) { refused(error); }
    }
    // «مقفلة الآن»: no form and no way in. It asks again by itself, and opens as soon as the therapist switches it on.
    function shut(reason) {
        closeFrame(); dialog.close(); if (S.shut === reason && document.body.className === 'door') return; S.shut = reason; page('door');
        const [head, text] = reason === 'ended' ? [W(`انتهت مدة لوحة ${esc(first())}`, `${esc(first())}’s board has ended`), W('راسلوا اختصاصي الكلام واللغة أحمد غانم لتجديدها. كل ما تدرّبتم عليه محفوظ.', 'Write to SLP. Ahmad Ghanem to renew it. Everything you practised is saved.')]
            : [W(`لوحة ${esc(first())} مقفلة الآن`, `${esc(first())}’s board is locked for now`), W('أقفلها اختصاصي الكلام واللغة أحمد غانم مؤقتاً. كل ما تدرّبتم عليه محفوظ، وستُفتح وحدها حين يعيد فتحها. إن وصلكم رابط جديد، فافتحوه.', 'SLP. Ahmad Ghanem has locked it for a while. Everything you practised is saved, and it opens by itself when it is turned on again. If you were sent a new link, open that one.')];
        app.innerHTML = `<main class="door"><div class="ended"><span class="face shut">${face(headOf(S.child.id))}<i>${I.lock}</i></span><h1>${head}</h1><p class="hello">${text}</p><a class="main" href="https://wa.me/${PHONE}" target="_blank" rel="noopener">${W('واتساب', 'WhatsApp')}</a><button type="button" class="text" data-again>${W('إعادة المحاولة', 'Try again')}</button><p class="error" role="status"></p></div></main>`;
    }
    // Every 20 seconds for two minutes, then every three minutes, and at once when the phone comes back to the board.
    let tries = 0, tried = 0; setInterval(() => { if (!S.shut || document.visibilityState !== 'visible') { tries = 0; return; } if (navigator.onLine && Date.now() - tried >= (tries < 6 ? 20000 : 180000) - 500) { tries++; tried = Date.now(); refresh(); } }, 20000);
    const card = (cls, title, body, extra = '') => `<section class="card ${cls}">${title ? `<header><h2>${title}</h2>${extra}</header>` : ''}${body}</section>`;
    function draw() {
        if (!S.child) return; if (!S.preview && (S.child.paused || ended(S.child))) return shut(S.child.paused ? 'paused' : 'ended');
        const tabs = TABS(); if (!tabs.some(t => t[0] === S.tab)) S.tab = 'home';
        const keep = app.querySelector('main')?.scrollTop, list = goals(), days = minutes(), views = { home, goals: goalsView, plan: planView, time: timeView, share: shareView };
        document.title = W(`لوحة ${first()}`, `${first()}’s board`); page('board');
        SuiteMotion.handoff(app, `${S.preview ? `<p class="preview">${W('معاينة: هكذا يرى الأهل لوحتهم وتطبيقاتهم. ما تتدرّب عليه داخل تطبيق يُحسب لك، لا للأهل.', 'Preview: this is how the parents see the board and the apps. Practice inside an app counts as yours, not theirs.')}</p>` : ''}
            <header class="top"><button type="button" class="face" data-heads aria-label="${W('تغيير الصورة', 'Change the picture')}" title="${W('تغيير الصورة', 'Change the picture')}">${face(headOf(S.child.id))}</button><h1>${W(`لوحة ${esc(first())}`, `${esc(first())}’s board`)}${S.child.until ? `<small>${W('صالحة حتى', 'Valid until')} ${date(S.child.until.slice(0, 10))}</small>` : ''}</h1><button type="button" class="icon" data-settings aria-label="${W('الإعدادات', 'Settings')}" title="${W('الإعدادات', 'Settings')}">${I.gear}</button></header>
            <nav class="tabs" aria-label="${W('أقسام اللوحة', 'Board sections')}">${tabs.map(([id, name, icon]) => `<a href="#${id === 'home' ? '' : id}" data-tab="${id}" ${S.tab === id ? 'aria-current="page"' : ''}>${icon}<span>${name}</span></a>`).join('')}</nav>
            <main id="view" tabindex="-1">${S.offline ? `<p class="note">${W('لا يوجد اتصال. هذا آخر ما حُفظ على الهاتف.', 'You are offline. This is the last saved board.')}</p>` : ''}${views[S.tab](list, days)}</main>`);
        if (keep) app.querySelector('main').scrollTop = keep;
        if (S.tab === 'share') proudCard(); if (S.tab === 'home') shuffle();
    }
    const stageRow = g => { const n = g.step || 1, word = [W('بدأنا', 'Started'), W('نتقدّم', 'Moving on'), W('اقتربنا', 'Nearly there')][n - 1]; return `<span class="stage" role="img" aria-label="${word}">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}<b>${word}</b></span>`; };

    // Home: today's practice, the apps, the week, the newest achievement.
    function today(list, days) {
        const last7 = sum(days.slice(-7)), now = days.at(-1).apps, can = mine(); if (!can.length) return null;
        const open = by(list, 'now').filter(g => g.app && appInfo(g.app)), ids = [...new Set(open.map(g => g.app))], pool = ids.length ? can.filter(a => ids.includes(a.id)) : can;
        const a = pool.slice().sort((x, y) => (now[x.id] ? 1 : 0) - (now[y.id] ? 1 : 0) || (last7.apps[x.id] || 0) - (last7.apps[y.id] || 0))[0];
        return { a, goal: open.find(g => g.app === a.id && (g.step || 1) < 3) || open.find(g => g.app === a.id), done: days.at(-1).total };
    }
    function home(list, days) {
        const t = today(list, days), week = sum(days.slice(-7)), top = newest(list)[0], fresh = freshGoals(list), note = S.child.family?.note, recent = note && between(note.on, key(noon())) <= 14;
        const hello = !S.preview && get(HELLO) !== S.child.id;
        return `${hello ? `<section class="card hello-card"><img src="assets/logo.webp" width="92" height="92" alt=""><div><h2>${W('أهلاً وسهلاً!', 'Welcome!')}</h2><p>${W(`أنا اختصاصي الكلام واللغة أحمد غانم. سعيد بالعمل مع ${esc(first())}. هنا كل ما تحتاجونه للتدريب في البيت.`, `I am SLP. Ahmad Ghanem. I am happy to work with ${esc(first())}. Everything you need to practise at home is here.`)}</p><button type="button" class="soft" data-hello>${W('لنبدأ', 'Let’s start')}</button></div></section>` : ''}
            ${fresh.length && !hello ? `<section class="card win" aria-live="polite"><span class="medal">${star}</span><div><h2>${W('مبروك! هدف جديد تحقّق', 'Well done! A new goal achieved')}</h2><p dir="auto">${esc(fresh[0].text)}</p></div><div class="row"><button type="button" class="main" data-proud="${esc(fresh[0].id)}">${W('بطاقة للمشاركة', 'A card to share')}</button><button type="button" class="soft" data-seen>${W('حسناً', 'OK')}</button></div></section>` : ''}
            ${t ? `<section class="card today" style="--app:${esc(A.APPS.find(x => x.id === t.a.id)?.color || '#1f5e6d')}"><img src="${esc(t.a.icon)}" alt="" width="76" height="76"><div><small>${W('تدريب اليوم', 'Today’s practice')}</small><h2>${esc(appName(t.a))}</h2>${t.goal ? `<p dir="auto">${esc(t.goal.text)}</p>` : ''}</div><button type="button" class="main" data-open="${t.a.id}">${t.done ? W('نكمل', 'Continue') : W('لنبدأ', 'Start')}</button>${t.done ? `<p class="done-today">${I.check}<span>${W('تدرّبتم اليوم', 'Practised today')} ${span(t.done)}</span></p>` : ''}</section>` : `<p class="note">${W('لم تُفتح تطبيقات بعد. ستظهر هنا حين يفتحها اختصاصي الكلام واللغة أحمد غانم.', 'No apps yet. They show here when SLP. Ahmad Ghanem turns them on.')}</p>`}
            ${recent ? card('from', W('للبيت، من اختصاصي الكلام واللغة أحمد غانم', 'For home, from SLP. Ahmad Ghanem'), `<p class="letter" dir="auto">${esc(note.text)}</p><button type="button" class="heart" data-heart="${esc(note.at || note.on)}" aria-pressed="${!!hearts()[note.at || note.on]}" aria-label="${W('شكراً، قرأناها', 'Thank you, we read it')}" title="${W('شكراً، قرأناها', 'Thank you, we read it')}" ${S.preview ? 'disabled' : ''}>${SuiteMotion.heart()}</button>`, `<small>${date(note.on)}</small>`) : ''}
            ${mine().length + locked().length ? card('apps', W('التطبيقات', 'Apps'), `<div class="grid">${mine().map(a => `<button type="button" class="tile" data-open="${a.id}"><img src="${esc(a.icon)}" alt="" width="72" height="72" decoding="async">${isNew(a.id) ? `<mark>${W('جديد', 'New')}</mark>` : ''}<b>${esc(appName(a))}</b><small>${week.apps[a.id] ? `${brief(week.apps[a.id])} ${W('هذا الأسبوع', 'this week')}` : esc(W(a.about, ''))}</small></button>`).join('')}${locked().map(a => `<button type="button" class="tile shut" data-locked="${a.id}"><span class="pic"><img src="${esc(a.icon)}" alt="" width="72" height="72" decoding="async"><i>${I.lock}</i></span><b>${esc(appName(a))}</b><small>${W('مقفل الآن', 'Locked for now')}</small></button>`).join('')}</div>`) : ''}
            ${card('week', W('آخر 7 أيام', 'Last 7 days'), `<div class="dots">${days.slice(-7).map(x => `<span class="${x.total ? 'on' : ''}" role="img" aria-label="${W(...DAYS[x.d.getDay()])}: ${span(x.total)}"><i>${x.total ? I.check : ''}</i><small>${W(...DAYS[x.d.getDay()])}</small></span>`).join('')}</div><p class="sumline">${week.total ? `${daysWord(week.days)} · ${span(week.total)}` : W('ابدؤوا بدقائق قليلة اليوم.', 'Start with a few minutes today.')}</p>`, `<a class="soft" href="#time" data-tab="time">${W('التفاصيل', 'Details')}</a>`)}
            ${top && (hello || !fresh.length) ? card('proud', W('إنجازات', 'Achievements'), `<div class="pack">${pack(list)}</div><button type="button" class="soft" data-proud="${esc(newest(list)[S.top % Math.min(8, newest(list).length)].id)}">${W('بطاقة للمشاركة', 'A card to share')}</button>`, newest(list).length > 1 ? `<button type="button" class="icon" data-next-card aria-label="${W('الإنجاز التالي', 'Next achievement')}" title="${W('الإنجاز التالي', 'Next achievement')}">${I.back}</button>` : '') : ''}
            <section class="who" aria-label="${W('المعالج', 'Therapist')}"><p dir="rtl">اختصاصي الكلام واللغة<br>أحمد غانم</p><a class="icon" href="https://wa.me/${PHONE}" target="_blank" rel="noopener" aria-label="${W('واتساب', 'WhatsApp')} +963 988 451 245" title="${W('واتساب', 'WhatsApp')}">${I.whatsapp}</a><a class="icon" href="${SITE}" target="_blank" rel="noopener" aria-label="${W('الموقع', 'Website')}" title="${W('الموقع', 'Website')}">${I.globe}</a></section>`;
    }
    // The achievements as a pack of cards: the newest on top; a card thrown to either side goes to the back.
    const pack = list => { const all = newest(list).slice(0, 8), at = i => all[(S.top + i) % all.length], one = (g, cls) => `<div class="ach ${cls}" ${cls ? 'aria-hidden="true"' : 'data-card'}><span class="medal">${star}</span><p dir="auto">${esc(g.text)}<small>${date(g.on)}</small></p></div>`; return (all.length > 1 ? one(at(1), 'under') : '') + one(at(0), ''); };
    function shuffle() { const box = app.querySelector('.pack'); if (!box) return; const list = goals(), size = Math.min(8, newest(list).length); if (size < 2) return; const { go } = SuiteMotion.deck(box, { next: () => { S.top = (S.top + 1) % size; box.innerHTML = pack(list); const b = app.querySelector('.proud>[data-proud]'); if (b) b.dataset.proud = newest(list)[S.top].id; } }); app.querySelector('[data-next-card]').onclick = () => go(document.dir === 'rtl' ? 1 : -1); }
    // An app the therapist turned on since this phone last saw the list; the mark goes once the app was opened.
    function isNew(id) { if (S.preview) return false; const all = get(KNOWN, {}), seen = all[S.child.id]; if (!seen) { all[S.child.id] = [...(S.child.apps || [])]; put(KNOWN, all); return false; } return !seen.includes(id); }
    function sawApp(id) { const all = get(KNOWN, {}); all[S.child.id] = [...new Set([...(all[S.child.id] || []), id])]; put(KNOWN, all); }
    const hearts = () => get(HEARTS, {})[S.child.id] || {};
    // Goals achieved since the parents last looked (the last two weeks only, so a new phone does not celebrate old ones).
    function freshGoals(list) { if (S.preview) return []; const seen = new Set(get(SEEN, {})[S.child.id] || []), from = key(shift(noon(), -14)); return newest(list).filter(g => g.on >= from && !seen.has(g.id)); }

    // Goals being worked on now, by app, each with something to do at home.
    const tips = (area, n) => { const pool = window.HOME_TIPS[area] || window.HOME_TIPS.other; return [pool[n % pool.length], pool[(n + 1) % pool.length]].filter((x, i, all) => all.indexOf(x) === i); };
    const areaOf = g => window.HOME_TIPS[g.area] ? g.area : ({ aural: 'hearing', arabicsounds: 'hearing', 'auditory-rehabilitation': 'hearing', voc: 'language', senb: 'language', follow: 'language', songs: 'language', naming: 'language', bw: 'asd', taffaha: 'speech', articulation: 'speech', 'english-artic': 'speech', fluency: 'fluency' })[g.app] || 'other';
    function sections(list) { const out = new Map(); for (const g of list) { if (!out.has(g.app)) out.set(g.app, []); out.get(g.app).push(g); } return [...out].sort((a, b) => (a[0] ? 0 : 1) - (b[0] ? 0 : 1)); }
    const appHead = id => { const a = appInfo(id); return a ? `<header class="apphead"><img src="${esc(a.icon)}" alt="" width="44" height="44"><h2>${esc(appName(a))}</h2><button type="button" class="soft" data-open="${id}">${W('تدريب', 'Practise')}</button></header>` : `<header class="apphead"><span class="face">${face(headOf(S.child.id))}</span><h2>${W('في الجلسة مع اختصاصي الكلام واللغة أحمد غانم', 'In the session with SLP. Ahmad Ghanem')}</h2></header>`; };
    function goalsView(list) {
        const now = by(list, 'now'); let n = 0;
        if (!now.length) return empty(W('ستظهر أهداف طفلكم هنا بعد أول جلسة.', 'Your child’s goals show here after the first session.'));
        return `<h2 class="big">${W('نعمل عليها الآن', 'Working on now')} <small>${goalsWord(now.length)}</small></h2><div class="cols">${sections(now).map(([id, items]) => {
            const row = g => { const t = tips(areaOf(g), n++); return `<li><p dir="auto">${esc(g.text)}</p>${stageRow(g)}<details><summary>${W('في البيت', 'At home')}</summary><ul>${t.map(x => `<li>${W(...x)}</li>`).join('')}</ul></details></li>`; };
            return `<section class="card goals">${appHead(id)}<ul class="list">${items.slice(0, 3).map(row).join('')}</ul>${items.length > 3 ? `<details class="more"><summary>${W('أهداف أخرى', 'Other goals')} <b>${items.length - 3}</b></summary><ul class="list">${items.slice(3).map(row).join('')}</ul></details>` : ''}</section>`; }).join('')}</div>`;
    }
    const empty = text => `<section class="card empty"><span class="face">${face(headOf(S.child.id))}</span><p>${text}</p></section>`;

    // The plan: how many goals are achieved, under way and next; then every goal as a step on its path.
    function planView(list) {
        const done = newest(list), now = by(list, 'now'), next = by(list, 'next'), all = Math.max(S.child.family?.done || 0, done.length); if (!list.length) return empty(W('ستظهر خطة طفلكم هنا بعد أول جلسة.', 'Your child’s plan shows here after the first session.'));
        const part = (n, cls, name) => n ? `<div class="${cls}" style="flex:${n}"><b>${n}</b><span>${name}</span></div>` : '';
        const step = (g, cls, sub) => `<li class="${cls}"><i>${cls === 'done' ? I.check : ''}</i><div><p dir="auto">${esc(g.text)}</p>${sub ? `<small>${sub}</small>` : ''}</div>${cls === 'done' ? `<button type="button" class="icon" data-proud="${esc(g.id)}" aria-label="${W('بطاقة للمشاركة', 'A card to share')}" title="${W('بطاقة للمشاركة', 'A card to share')}">${star}</button>` : ''}</li>`;
        return `<h2 class="big">${W(`خطة ${esc(first())}`, `${esc(first())}’s plan`)}</h2><div class="parts" role="img" aria-label="${W(`تحقّق ${all}، نعمل على ${now.length}، قادم ${next.length}`, `${all} achieved, ${now.length} under way, ${next.length} next`)}">${part(all, 'done', W('تحقّق', 'Achieved'))}${part(now.length, 'now', W('الآن', 'Now'))}${part(next.length, 'next', W('قادم', 'Next'))}</div>
            ${monthsChart(done)}<div class="cols">${sections([...done, ...now, ...next]).map(([id, items]) => {
                const longs = [...new Set(items.map(g => g.long))].sort((a, b) => items.filter(g => g.long === b && g.state === 'now').length - items.filter(g => g.long === a && g.state === 'now').length);
                return `<section class="card plan">${appHead(id)}${longs.map(long => { const of = items.filter(g => g.long === long), d = of.filter(g => g.state === 'done').reverse(); return `${long ? `<h3 dir="auto">${esc(long)}</h3>` : ''}<ol class="path">${d.map(g => step(g, 'done', date(g.on))).join('')}${of.filter(g => g.state === 'now').map(g => step(g, 'now', W('نعمل عليه الآن', 'Working on it now'))).join('')}${of.filter(g => g.state === 'next').map(g => step(g, 'next', '')).join('')}</ol>`; }).join('')}</section>`; }).join('')}</div>`;
    }
    const bars = (rows, label) => { const top = Math.max(1, ...rows.map(r => r.v)); return `<div class="bars" style="--n:${rows.length}" role="group" aria-label="${label}">${rows.map((r, i) => `<button type="button" data-bar="${i}" aria-pressed="${S.pick === i}" aria-label="${esc(r.full)}"><span class="col"><b>${r.v || ''}</b><i style="--h:${r.v ? Math.max(.04, r.v / top) : 0}"></i></span><span class="name${r.now ? ' now' : ''}">${r.name}</span></button>`).join('')}</div>`; };
    function monthsChart(done) {
        const now = noon(), rows = Array.from({ length: 6 }, (_, i) => { const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1), k = key(d).slice(0, 7), v = done.filter(g => g.on.startsWith(k)).length; return { v, name: W(...MONTHS[d.getMonth()]), full: `${W(...MONTHS[d.getMonth()])}: ${goalsWord(v)}`, now: i === 5 }; });
        return rows.some(r => r.v) ? card('chart', W('أهداف تحققت كل شهر', 'Goals achieved each month'), `<div class="still">${bars(rows, W('أهداف تحققت كل شهر', 'Goals achieved each month'))}</div>`) : '';
    }

    // Time: hours and minutes at home, by day or by week, then by app with the goals it serves.
    function timeView(list, days) {
        const weekly = S.range === 'weeks', now = sum(weekly ? days : days.slice(-7)), before = sum(days.slice(-14, -7));
        const parts = weekly ? Array.from({ length: Math.ceil(days.length / 7) }, (_, i) => days.slice(i * 7, i * 7 + 7)) : days.slice(-7).map(x => [x]);
        const rows = parts.map((p, i) => { const s = sum(p), d = p[0].d, dm = `${d.getDate()}/${d.getMonth() + 1}`; return { v: s.total, s, now: i === parts.length - 1, name: weekly ? `<bdi dir="ltr">${dm}</bdi>` : W(...DAYS[d.getDay()]), full: `${weekly ? W(`الأسبوع من ${dm}`, `Week of ${dm}`) : `${W(...DAYS[d.getDay()])} ${dm}`}: ${span(s.total)}` }; });
        const at = rows[S.pick] || null, apps = Object.entries(now.apps).sort((a, b) => b[1] - a[1]), most = apps[0]?.[1] || 1, more = now.total - before.total, open = by(list, 'now');
        return `<h2 class="big">${W('وقت التدريب في البيت', 'Practice time at home')}</h2><div class="seg" role="group" aria-label="${W('المدة', 'Period')}"><button type="button" data-range="days" aria-pressed="${!weekly}">${W('آخر 7 أيام', 'Last 7 days')}</button><button type="button" data-range="weeks" aria-pressed="${weekly}">${W('آخر 6 أسابيع', 'Last 6 weeks')}</button></div>
            ${card('chart', '', `<p class="hero"><strong>${span(now.total)}</strong><span>${now.total ? W(`في ${daysWord(now.days)}`, `on ${daysWord(now.days)}`) : W('ابدؤوا بدقائق قليلة اليوم.', 'Start with a few minutes today.')}${!weekly && before.total && more > 0 ? W(` · أكثر من الأسبوع السابق بـ${more === 1 || more === 2 ? '' : ' '}${span(more)}`, ` · ${span(more)} more than the week before`) : ''}</span></p>
                ${bars(rows, W('دقائق التدريب', 'Minutes of practice'))}<p class="picked" aria-live="polite">${at ? `<b>${esc(at.full)}</b>${Object.entries(at.s.apps).sort((a, b) => b[1] - a[1]).map(([id, m]) => ` · ${esc(appInfo(id) ? appName(appInfo(id)) : id)} ${span(m)}`).join('')}` : now.total ? W('اضغطوا عموداً لتفاصيله.', 'Tap a bar for its details.') : ''}</p>`)}
            ${apps.length ? card('byapp', W('في كل تطبيق', 'In each app'), `<ul class="list">${apps.map(([id, m]) => { const a = appInfo(id), g = open.filter(x => x.app === id).slice(0, 2); return a ? `<li><img src="${esc(a.icon)}" alt="" width="44" height="44"><div><p><b>${esc(appName(a))}</b><strong>${brief(m)}</strong></p><span class="meter"><i style="inline-size:${Math.max(3, m / most * 100)}%"></i></span>${g.length ? `<small dir="auto">${W('يعمل على:', 'Works on:')} ${g.map(x => esc(x.text.replace(/\.$/, ''))).join('؛ ')}</small>` : ''}</div></li>` : ''; }).join('')}</ul>`) : ''}
            <p class="fine">${W('يُحسب الوقت والتطبيق مفتوح وطفلكم يستخدمه. يتوقف بعد دقيقتين بلا لمس.', 'Time counts while the app is open and in use. It stops after two minutes without a touch.')}</p>`;
    }

    // Messages: to the therapist, the week's summary, and the card to be proud of.
    const MOODS = () => [['good', W('ممتاز', 'Great')], ['ok', W('جيد', 'Good')], ['hard', W('صعب قليلاً', 'A bit hard')], ['ask', W('لدينا سؤال', 'A question')]];
    const notes = () => get(NOTES, {})[S.child.id] || [];
    function shareView(list) {
        const old = S.preview ? [] : notes().slice().reverse(), read = S.child.family?.read || '', done = newest(list);
        return `<h2 class="big">${W('رسالة إلى اختصاصي الكلام واللغة أحمد غانم', 'A message to SLP. Ahmad Ghanem')}</h2>${card('write', '', `<form data-note><fieldset><legend>${W('كيف كان التدريب؟', 'How did practice go?')}</legend><div class="chips">${MOODS().map(([id, name]) => `<label><input type="radio" name="mood" value="${id}"><span>${name}</span></label>`).join('')}</div></fieldset>
                <label class="field"><span>${W('ما تريدون قوله', 'What you want to say')}</span><textarea name="text" rows="3" maxlength="600" placeholder="${W('مثلاً: قالت «تفاحة» وحدها اليوم.', 'For example: said “apple” alone today.')}"></textarea></label><div class="row"><button type="submit" class="main" ${S.preview ? 'disabled' : ''}>${W('إرسال', 'Send')}</button></div><p class="error" role="alert"></p></form>`)}
            ${old.length ? card('sent', W('رسائلكم', 'Your messages'), `<ul class="list">${old.slice(0, 12).map(n => `<li><p><b>${esc(MOODS().find(m => m[0] === n.mood)?.[1] || W('رسالة', 'Message'))}</b> ${date(n.at)}</p>${n.text ? `<p dir="auto">${esc(n.text)}</p>` : ''}<small>${!n.sent ? W('تُرسل عند عودة الإنترنت', 'Will be sent when you are online') : n.at <= read ? W('قرأها اختصاصي الكلام واللغة أحمد غانم', 'Read by SLP. Ahmad Ghanem') : W('أُرسلت', 'Sent')}</small></li>`).join('')}</ul>`) : ''}
            ${card('summary', W('ملخص الأسبوع', 'This week’s summary'), `<p>${W('الوقت والأهداف في رسالة واحدة، لاختصاصي الكلام واللغة أحمد غانم أو للعائلة.', 'Time and goals in one message, for SLP. Ahmad Ghanem or the family.')}</p><div class="row"><a class="soft" target="_blank" rel="noopener" href="https://wa.me/${PHONE}?text=${encodeURIComponent(weekText())}">${W('إلى اختصاصي الكلام واللغة أحمد غانم', 'To SLP. Ahmad Ghanem')}</a><button type="button" class="soft" data-week>${W('إلى العائلة', 'To the family')}</button></div>`)}
            ${done.length ? card('proudbox', W('نفخر بطفلنا', 'Proud of our child'), `<canvas id="proud" width="1080" height="1350" role="img" aria-label="${W('بطاقة بآخر إنجاز', 'A card with the latest achievement')}"></canvas><div class="row"><button type="button" class="main" data-send-card>${W('مشاركة البطاقة', 'Share the card')}</button></div>`) : ''}`;
    }
    function weekText() {
        const list = goals(), t = sum(minutes().slice(-7)), done = newest(list).filter(g => g.on >= key(shift(noon(), -30))).slice(0, 3), now = by(list, 'now').slice(0, 4);
        return [W(`${S.child.name}: آخر 7 أيام`, `${S.child.name}: last 7 days`), '', W(`وقت التدريب في البيت: ${span(t.total)}${t.days ? `، في ${daysWord(t.days)}` : ''}`, `Practice at home: ${span(t.total)}${t.days ? `, on ${daysWord(t.days)}` : ''}`),
            ...Object.entries(t.apps).sort((a, b) => b[1] - a[1]).map(([id, m]) => `- ${appInfo(id) ? appName(appInfo(id)) : id}: ${span(m)}`),
            ...(done.length ? ['', W('تحقّق:', 'Achieved:'), ...done.map(g => `- ${g.text}`)] : []), ...(now.length ? ['', W('نعمل على:', 'Working on:'), ...now.map(g => `- ${g.text}`)] : [])].join('\n');
    }
    async function sendNotes(force = false) {
        if (S.preview || !S.child) return; const all = get(NOTES, {}), list = all[S.child.id] || [], day = key(noon()), waiting = list.some(n => !n.sent);
        if (!force && !waiting && get('family-opened-v1') === S.child.id + day) return;
        try {
            await Clinic.save(S.child.id, { v: 1, name: S.child.name, opened: new Date().toISOString(), notes: list.slice(-60).map(({ id, at, mood, text }) => ({ id, at, mood, text })), hearts: hearts() });
            put('family-opened-v1', S.child.id + day);
            if (waiting) { const now = get(NOTES, {}); (now[S.child.id] || []).forEach(n => { if (list.some(x => x.id === n.id)) n.sent = true; }); put(NOTES, now); if (!force && S.tab === 'share' && !frame) draw(); }
        } catch { /* offline: sent on the next visit */ }
    }

    // ---- The card to be proud of: a picture to send to grandparents ----
    let proudId = '';
    function proudGoal() { const done = newest(goals()); return done.find(g => g.id === proudId) || done[0]; }
    async function proudCard() {
        const canvas = document.getElementById('proud'), g = canvas && proudGoal(); if (!g) return;
        const c = canvas.getContext('2d'), rtl = lang === 'ar', t = sum(minutes()), w = 1080; await document.fonts?.load('800 60px Cairo', 'أبجد').catch(() => {});
        c.direction = rtl ? 'rtl' : 'ltr'; c.textAlign = 'center'; c.fillStyle = '#1f5e6d'; c.fillRect(0, 0, w, 1350);
        [['#5fb5c6', 110, 150, 34], ['#e5584c', 960, 120, 26], ['#8fd0b0', 210, 420, 20], ['#ffffff', 900, 380, 16], ['#e5584c', 90, 780, 18], ['#8fd0b0', 1000, 700, 30], ['#5fb5c6', 70, 1210, 26], ['#ffffff', 1010, 1130, 18], ['#8fd0b0', 540, 70, 14]].forEach(([f, x, y, r]) => { c.fillStyle = f; c.globalAlpha = .9; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }); c.globalAlpha = 1;
        c.fillStyle = '#fff'; c.beginPath(); c.roundRect(90, 330, 900, 830, 64); c.fill();
        const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(face(headOf(S.child.id)).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" ')); await img.decode().catch(() => {});
        c.beginPath(); c.arc(540, 330, 172, 0, 7); c.fill(); c.drawImage(img, 380, 170, 320, 320);
        c.fillStyle = '#17323c'; c.font = '800 84px Cairo, sans-serif'; c.fillText(first(), 540, 612);
        c.fillStyle = '#2f7a52'; c.font = '800 50px Cairo, sans-serif'; c.fillText(W('تحقّق هدف جديد', 'A new goal achieved'), 540, 700);
        c.fillStyle = '#17323c'; c.font = '600 44px Cairo, sans-serif'; c.direction = /[؀-ۿ]/.test(g.text) ? 'rtl' : 'ltr';
        const lines = []; let line = ''; for (const word of g.text.split(/\s+/)) { if (c.measureText(line + ' ' + word).width > 780 && line) { lines.push(line); line = word; } else line = line ? line + ' ' + word : word; } lines.push(line);
        lines.slice(0, 4).forEach((l, i) => c.fillText(i === 3 && lines.length > 4 ? l + '…' : l, 540, 790 + i * 68)); c.direction = rtl ? 'rtl' : 'ltr';
        const n = Math.max(S.child.family?.done || 0, newest(goals()).length), facts = [W(`${goalsWord(n)} ${n === 1 ? 'تحقّق' : 'تحققت'} حتى الآن`, `${goalsWord(n)} achieved so far`), t.total ? W(`${span(t.total)} تدريب في البيت`, `${span(t.total)} of practice at home`) : ''].filter(Boolean);
        c.fillStyle = '#54707a'; c.font = '700 38px Cairo, sans-serif'; facts.forEach((f, i) => c.fillText(f, 540, 1112 - (facts.length - 1 - i) * 56));
        c.fillStyle = '#fff'; c.font = `700 ${rtl ? 38 : 34}px Cairo, sans-serif`; c.fillText(W('مع اختصاصي الكلام واللغة أحمد غانم', 'With SLP. Ahmad Ghanem'), 540, 1258);
    }
    async function sendCard() {
        const canvas = document.getElementById('proud'), blob = await new Promise(r => canvas.toBlob(r, 'image/png')), file = new File([blob], 'proud.png', { type: 'image/png' });
        if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'proud.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    }

    // ---- An app, opened inside the board ----
    let frame = null;
    function openApp(id) {
        const a = appInfo(id); if (!a || frame) return; if (!(S.child.apps || []).includes(id)) return lockedSheet(id); if (!S.preview) sawApp(id);
        if (new URL(a.url, location.href).origin !== location.origin) { open(a.url, '_blank', 'noopener'); return; }
        if (S.preview) try { sessionStorage.setItem(VIEW, JSON.stringify(entryOf(S.child))); } catch { return; }
        frame = document.createElement('div'); frame.className = 'frame'; frame.dataset.app = id;
        frame.innerHTML = `<header><button type="button" class="icon" data-leave aria-label="${W(`العودة إلى لوحة ${esc(first())}`, `Back to ${esc(first())}’s board`)}" title="${W('العودة إلى اللوحة', 'Back to the board')}">${I.back}</button><b>${esc(appName(a))}</b></header><iframe title="${esc(appName(a))}" src="${esc(a.url)}" allow="autoplay; microphone; camera; fullscreen; clipboard-write; web-share; screen-wake-lock"></iframe>
            <div class="cover"><img src="${esc(a.icon)}" alt="" width="104" height="104"><span></span></div>`;
        // The app's picture stays until the app itself is drawn (the first time, an app opens the child and loads once more).
        const cover = frame.querySelector('.cover'), away = () => { cover.classList.add('gone'); setTimeout(() => cover.remove(), 320); }; let calm = 0;
        frame.querySelector('iframe').addEventListener('load', () => { clearTimeout(calm); calm = setTimeout(() => { let again = false; try { again = !!sessionStorage.getItem('speech-entry-reloaded'); } catch { /* private mode */ } if (!again) away(); }, 260); });
        setTimeout(away, 7000);
        document.body.append(frame); app.inert = true; history.pushState({ app: id }, '', address('app=' + id)); frame.querySelector('button').focus();
    }
    function lockedSheet(id) { const a = appInfo(id); if (!a) return; sheet(W(`${esc(appName(a))}: مقفل الآن`, `${esc(appName(a))}: locked for now`), `<div class="lockbox"><span class="pic"><img src="${esc(a.icon)}" alt="" width="96" height="96"><i>${I.lock}</i></span><p>${W('سيفتحه اختصاصي الكلام واللغة أحمد غانم حين يحين وقته في خطة طفلكم. باقي التطبيقات تعمل.', 'SLP. Ahmad Ghanem will open it when its time comes in your child’s plan. The other apps work.')}</p><a class="soft" href="https://wa.me/${PHONE}" target="_blank" rel="noopener">${W('مراسلة اختصاصي الكلام واللغة أحمد غانم', 'Write to SLP. Ahmad Ghanem')}</a></div>`); }
    const leaveView = () => { try { sessionStorage.removeItem(VIEW); } catch { /* private mode */ } };
    async function closeFrame(back = false) {
        if (!frame) return; const box = frame; frame = null; app.inert = false;
        if (back && history.state?.app) history.replaceState(null, '', address(S.tab));
        const opener = box.dataset.app; box.classList.add('leaving');
        // Let the app send what was just practised, but never keep the parents waiting.
        try { const w = box.querySelector('iframe').contentWindow; w.document.querySelectorAll('audio,video').forEach(m => m.pause()); await Promise.race([w.SpeechSync?.run?.(), new Promise(r => setTimeout(r, 1200))]); } catch { /* the app did not load */ }
        box.remove(); leaveView(); if (S.shut) return; await loadBanks(); if (S.shut) return; draw(); app.querySelector(`[data-open="${opener}"]`)?.focus();
    }

    // ---- Settings: the head, the language, the phone's home screen ----
    const dialog = document.getElementById('dialog'); let install = null;
    function sheet(title, body) { dialog.innerHTML = `<header><h2 id="dialog-title" tabindex="-1" autofocus>${title}</h2><button type="button" class="icon" data-close aria-label="${W('إغلاق', 'Close')}" title="${W('إغلاق', 'Close')}">${I.close}</button></header>${body}`; if (!dialog.open) dialog.showModal(); }
    function settings() {
        const ios = IOS, on = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
        sheet(W('الإعدادات', 'Settings'), `<dl><div><dt>${W('الاسم', 'Name')}</dt><dd>${esc(S.child.name)}</dd></div>${S.child.until ? `<div><dt>${W('صالحة حتى', 'Valid until')}</dt><dd>${date(S.child.until.slice(0, 10))}</dd></div>` : ''}</dl>
            <h3>${W('اللغة', 'Language')}</h3><div class="seg" role="group" aria-label="${W('اللغة', 'Language')}"><button type="button" data-to="ar" aria-pressed="${lang === 'ar'}" lang="ar">العربية</button><button type="button" data-to="en" aria-pressed="${lang === 'en'}" lang="en">English</button></div>
            ${on ? '' : `<h3>${W('اللوحة على شاشة الهاتف', 'The board on your home screen')}</h3>${install ? `<button type="button" class="soft" data-install>${W('تثبيت', 'Install')}</button>` : `<p>${ios ? W('اضغطوا زر المشاركة في المتصفح، ثم «إضافة إلى الشاشة الرئيسية».', 'Tap the browser’s share button, then “Add to Home Screen”.') : W('من قائمة المتصفح اختاروا «إضافة إلى الشاشة الرئيسية».', 'In the browser menu choose “Add to Home screen”.')}</p>`}`}`);
    }
    function heads() { const now = headOf(S.child.id); sheet(W('اختاروا صورة', 'Choose a picture'), `<div class="heads">${NAMES.map(n => `<button type="button" data-head="${n}" aria-label="${n}" aria-pressed="${n === now}">${face(n)}</button>`).join('')}</div>`); }

    // ---- The therapist's launcher (unchanged): every app, only on a device already in therapist mode ----
    function launcher() {
        lang = 'ar'; page('launcher'); document.title = 'تطبيقاتي';
        app.innerHTML = `<header class="top"><img src="icons/icon-192.png" alt="" width="48" height="48"><h1>تطبيقاتي</h1></header><main><nav class="grid" aria-label="التطبيقات">${S.apps.map(a => `<a class="tile" href="${esc(a.url)}">${a.icon ? `<img src="${esc(a.icon)}" alt="" width="80" height="80">` : `<span class="mono">${esc(a.name.replace(/^ال/, '')[0])}</span>`}<b>${esc(a.name)}</b><small>${esc(a.about)}</small></a>`).join('')}</nav></main>`;
    }

    // ---- Taps ----
    function go(tab) { S.tab = tab; S.pick = null; if (tabIn() !== (tab === 'home' ? '' : tab)) history.pushState(null, '', address(tab)); draw(); scrollTo(0, 0); document.getElementById('view')?.focus({ preventScroll: true }); }
    function setLang(to) { lang = to === 'en' ? 'en' : 'ar'; put(LANG, lang); }
    document.addEventListener('click', event => {
        const t = event.target.closest('button,a'); if (!t) return; const d = t.dataset;
        if ('leave' in d) return closeFrame(true);
        if (d.tab) { event.preventDefault(); return go(d.tab); }
        if (d.open) return openApp(d.open);
        if ('lang' in d) { setLang(lang === 'ar' ? 'en' : 'ar'); return door(); }
        if ('again' in d) { t.disabled = true; return refresh().then(() => { if (!t.isConnected) return; t.disabled = false; app.querySelector('.ended .error').textContent = navigator.onLine ? W('ما زالت مقفلة.', 'It is still locked.') : W('لا يوجد اتصال بالإنترنت.', 'No internet connection.'); }); }
        if (d.locked) return lockedSheet(d.locked);
        if (d.heart) { if (S.preview) return; const all = get(HEARTS, {}), on = t.getAttribute('aria-pressed') !== 'true'; t.setAttribute('aria-pressed', String(on)); const list = all[S.child.id] ||= {}; if (on) list[d.heart] = new Date().toISOString(); else delete list[d.heart]; put(HEARTS, all); return void sendNotes(true); }
        if ('settings' in d) return settings(); if ('heads' in d) return heads(); if ('close' in d) return dialog.close();
        if (d.to) { setLang(d.to); draw(); return settings(); }
        if (d.head) { const all = get(FACE, {}); all[S.child.id] = d.head; put(FACE, all); dialog.close(); return draw(); }
        if ('install' in d) { install?.prompt(); install = null; return dialog.close(); }
        if ('hello' in d) { put(HELLO, S.child.id); return draw(); }
        if ('seen' in d || d.proud) { const all = get(SEEN, {}); all[S.child.id] = [...new Set([...(all[S.child.id] || []), ...newest(goals()).map(g => g.id)])].slice(-200); if (!S.preview) put(SEEN, all); if (!d.proud) return draw(); proudId = d.proud; go('share'); return document.getElementById('proud')?.scrollIntoView({ block: 'center' }); }
        if (d.range) { S.range = d.range; S.pick = null; return draw(); }
        if (d.bar && S.tab === 'time') { const i = Number(d.bar); S.pick = S.pick === i ? null : i; draw(); return app.querySelector(`[data-bar="${i}"]`)?.focus(); }
        if ('sendCard' in d) return sendCard();
        if ('week' in d) { const text = weekText(); return navigator.share ? navigator.share({ text }).catch(() => {}) : void open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener'); }
    });
    document.addEventListener('submit', async event => {
        const form = event.target.closest('[data-note]'); if (!form) return; event.preventDefault(); if (S.preview) return;
        const mood = form.mood.value || '', text = form.text.value.trim(); if (!mood && !text) { form.querySelector('.error').textContent = W('اختاروا كيف كان التدريب، أو اكتبوا رسالة.', 'Choose how practice went, or write a message.'); return; }
        const all = get(NOTES, {}); (all[S.child.id] ||= []).push({ id: Date.now().toString(36), at: new Date().toISOString(), mood, text, sent: false }); put(NOTES, all);
        // Kept on the phone first; the ring turns into a check once it reached the therapist (offline: it goes later).
        await SuiteMotion.busy(form.querySelector('.main'), () => sendNotes(true), navigator.onLine ? W('أُرسلت', 'Sent') : W('تُرسل عند عودة الإنترنت', 'Will be sent when you are online')); if (S.tab === 'share' && !S.shut) draw();
    });
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    addEventListener('popstate', () => { const h = tabIn(); if (S.shut) return; if (frame && !h.startsWith('app=')) return void closeFrame(); if (S.child && !h.startsWith('app=') && !frame) { S.tab = h || 'home'; draw(); } });
    addEventListener('beforeinstallprompt', event => { event.preventDefault(); install = event; });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && (document.body.className === 'board' || S.shut)) refresh(); });
    addEventListener('online', () => { if (document.body.className === 'board' || S.shut) refresh(); });

    addEventListener('pagehide', leaveView);
    const appList = async () => { try { return await (await fetch('apps.json')).json(); } catch { return []; } };
    async function boot() {
        leaveView(); S.apps = await appList();
        const hash = new URLSearchParams(location.hash.slice(1)), preview = hash.get('preview');
        if (preview) {
            try { if (await Clinic.owner()) { const child = await Clinic.child(preview); if (child) return show(child, true); } } catch { /* no connection */ }
            return door(W('للمعاينة: سجّل الدخول إلى لوحة العيادة على هذا الجهاز أولاً.', 'To preview: sign in to the clinic board on this device first.'));
        }
        if (hash.get('l')) setLang(hash.get('l'));
        // A link sent before 26/12/2026 held the name and the number; it still opens on a phone that used it.
        let key = keyIn(location.search) || keyIn(location.hash); if (!key && /^\d{6}$/.test(hash.get('c') || '') && hash.get('n')) key = await Clinic.oldKey(hash.get('n').slice(0, 60), hash.get('c'));
        const entry = get(ENTRY), saved = get(CACHE);
        if (entry?.mode === 'therapist') {
            if (!key) return launcher();
            try { if (await Clinic.owner()) { const child = await Clinic.find(key); if (child) return show(child, true); } } catch { /* no connection */ }
            return door(W('هذا جهاز المعالج. افتح الرابط على هاتف الأهل، أو سجّل الدخول إلى لوحة العيادة لترى المعاينة.', 'This is the therapist’s device. Open the link on the parents’ phone, or sign in to the clinic board to see the preview.'));
        }
        if (key && (entry?.mode !== 'parent' || get(KEY) !== key)) { history.replaceState(null, '', `${location.pathname}?k=${key}`); return enter(key); }
        if (entry?.mode === 'parent' && entry.child?.closed) return overScreen();
        if (entry?.mode === 'parent' && entry.child) {
            S.uid = saved?.uid || ''; const child = saved?.id === entry.child.id ? { ...saved.doc, ...entry.child } : entry.child, tab = tabIn();
            S.child = child; S.tab = tab.startsWith('app=') ? 'home' : tab || 'home'; history.replaceState(null, '', address(S.tab));
            if (child.refused) { shut(ended(child) ? 'ended' : 'paused'); return refresh(); }
            draw(); loadBanks().then(() => { if (!frame && document.body.className === 'board') draw(); }); return refresh();
        }
        door();
    }
    boot();
    if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
