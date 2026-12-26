/* The parents' board and the clinic's database (Firebase project speech-clinic). A parents' phone signs in with the
 * child's name and number (the ticket the therapist's «مشاركة مع الأهل» made), may read only its own child's document,
 * and may write only its own record. The same sign-in opens every app on this site, because the apps look for the same
 * saved keys (assets/speech-entry.js and assets/speech-sync.js in each app). */
((root) => {
    'use strict';
    const VERSION = '13.4.0', BASE = `https://www.gstatic.com/firebasejs/${VERSION}/`;
    const CONFIG = { apiKey: 'AIzaSyCkKI0KqGy6EeJRkRsR2T71VvT5waraDeY', authDomain: 'speech-clinic.firebaseapp.com', projectId: 'speech-clinic',
        storageBucket: 'speech-clinic.firebasestorage.app', messagingSenderId: '81493283329', appId: '1:81493283329:web:eaefcee2183ca173342600' };
    const STATE = 'speech-sync-state-v1', LABEL = 'جهاز الأهل';
    const normalizeName = name => String(name || '').normalize('NFKC').replace(/[ً-ٰٟـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim().toLocaleLowerCase();
    let loading = null;
    function load() {
        return loading ||= (async () => {
            const [app, auth, store] = await Promise.all(['firebase-app.js', 'firebase-auth.js', 'firebase-firestore.js'].map(file => import(BASE + file)));
            const firebase = app.getApps().length ? app.getApp() : app.initializeApp(CONFIG), a = auth.getAuth(firebase); await a.authStateReady();
            return { auth, store, a, db: store.getFirestore(firebase) };
        })().catch(error => { loading = null; throw error; });
    }
    const fail = code => Object.assign(Error(code), { code });
    async function key(name, code) {
        const bytes = new TextEncoder().encode(normalizeName(name) + '|' + String(code).replace(/\D/g, ''));
        return [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(b => b.toString(16).padStart(2, '0')).join('');
    }
    const read = async ref => { const { store } = await load(), entry = await store.getDoc(ref); return entry.exists() ? { id: ref.id || entry.id, ...entry.data() } : null; };
    // The therapist's own device (signed in with the clinic's Google account): it may look, it never becomes a parents' phone.
    async function owner() { const { a } = await load(); return !!a.currentUser && !a.currentUser.isAnonymous; }
    async function find(name, code) {
        const { store, db } = await load();
        return (await store.getDocs(store.collection(db, 'children'))).docs.map(d => ({ id: d.id, ...d.data() })).find(c => c.code === code && normalizeName(c.name) === normalizeName(name)) || null;
    }
    /** Signs this phone in for one child. Errors: 'wrong' (name or number), 'other' (the phone belongs to another child). */
    async function join(name, code) {
        const { auth, store, a, db } = await load(), user = a.currentUser || (await auth.signInAnonymously(a)).user, id = await key(name, code);
        const ticket = await store.getDoc(store.doc(db, 'joinCodes', id)).catch(error => { if (String(error?.code || '').includes('permission')) return null; throw error; });
        if (!ticket?.exists()) throw fail('wrong');
        const t = ticket.data(), mine = await store.getDoc(store.doc(db, 'devices', user.uid)).catch(() => null);
        if (!mine?.exists()) await store.setDoc(store.doc(db, 'devices', user.uid), { code: id, all: t.all, children: t.children, role: t.role, label: LABEL, joined: new Date().toISOString() });
        else if (!(mine.data().children || []).includes(t.children[0])) throw fail('other');
        const child = await read(store.doc(db, 'children', t.children[0])); if (!child) throw fail('wrong');
        try { localStorage.setItem(STATE, JSON.stringify({ mode: 'device', label: LABEL, role: 'parents' })); } catch { /* private mode */ }
        return { ...child, id: t.children[0] };
    }
    /** The child's document now (apps, end date, goals…). Null when it is gone; 'permission-denied' when the period ended. */
    async function child(id) { const { store, a, db } = await load(); if (!a.currentUser) throw fail('permission-denied'); const doc = await read(store.doc(db, 'children', id)); return doc && { ...doc, id }; }
    const uid = async () => (await load()).a.currentUser?.uid || '';
    /** What the parents send to the therapist: their notes, and the day they last opened the board. */
    async function save(id, value) {
        const { store, a, db } = await load(), me = a.currentUser?.uid; if (!me) throw fail('permission-denied');
        await store.setDoc(store.doc(db, 'children', id, 'records', `family_${me}`), { app: 'family', device: me, label: 'لوحة الأهل', role: 'parents', updated: new Date().toISOString(), data: JSON.stringify(value) });
    }
    root.Clinic = { join, child, find, owner, uid, save, normalizeName };
})(globalThis);
