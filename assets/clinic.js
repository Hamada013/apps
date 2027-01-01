/* The parents' board and the clinic's database (Firebase project speech-clinic). A parents' phone signs in by itself with
 * the key inside the private link the therapist sent («مشاركة مع الأهل»), may read only its own child's document, and may
 * write only its own record. The therapist's switch (or a new link) closes the key, and the database refuses the phone. The same sign-in opens every app on this site, because the apps look for the same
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
    // The old links carried the child's name and number: their key was this hash of the two.
    async function oldKey(name, code) {
        const bytes = new TextEncoder().encode(normalizeName(name) + '|' + String(code).replace(/\D/g, ''));
        return [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(b => b.toString(16).padStart(2, '0')).join('');
    }
    const read = async ref => { const { store } = await load(), entry = await store.getDoc(ref); return entry.exists() ? { id: ref.id || entry.id, ...entry.data() } : null; };
    // The therapist's own device (signed in with the clinic's Google account): it may look, it never becomes a parents' phone.
    async function owner() { const { a } = await load(); return !!a.currentUser && !a.currentUser.isAnonymous; }
    async function find(link) {
        const { store, db } = await load();
        const ticket = await read(store.doc(db, 'joinCodes', link)), id = ticket?.children?.[0], doc = id && await read(store.doc(db, 'children', id)); return doc ? { ...doc, id } : null;
    }
    /** Signs this phone in with the key of a private link. Error 'refused': locked, ended, or replaced by a newer link. */
    async function join(link) {
        const { auth, store, a, db } = await load(); let user = a.currentUser || (await auth.signInAnonymously(a)).user;
        const ticket = await store.getDoc(store.doc(db, 'joinCodes', link)).catch(error => { if (String(error?.code || '').includes('permission')) return null; throw error; });
        if (!ticket?.exists()) throw fail('refused');
        const t = ticket.data(), at = () => store.doc(db, 'children', t.children[0]), add = () => store.setDoc(store.doc(db, 'devices', user.uid), { code: link, all: t.all, children: t.children, role: t.role, label: LABEL, joined: new Date().toISOString() });
        const mine = await store.getDoc(store.doc(db, 'devices', user.uid)).catch(() => null);
        if (!mine?.exists()) await add();
        // Joined before with a link that was replaced, or for another child: this phone starts again as a new device.
        else if (!(mine.data().children || []).includes(t.children[0]) || !await read(at()).catch(() => null)) { await auth.signOut(a); user = (await auth.signInAnonymously(a)).user; await add(); }
        const child = await read(at()); if (!child) throw fail('refused');
        try { localStorage.setItem(STATE, JSON.stringify({ mode: 'device', label: LABEL, role: 'parents' })); } catch { /* private mode */ }
        return { ...child, id: t.children[0] };
    }
    /** «unavailable»: no connection yet (the database kit answers from an empty memory); it goes on following by itself.
     *  Follows the child's document: next(child) at once and on every change; fail(error) when the database refuses. Returns stop(). */
    function watch(id, next, failed) {
        let stop = () => {}, over = false;
        load().then(({ store, a, db }) => { if (over) return; if (!a.currentUser) return failed(fail('permission-denied')); stop = store.onSnapshot(store.doc(db, 'children', id), { includeMetadataChanges: true }, snap => { if (snap.metadata?.fromCache) { if (!snap.exists() && !over) failed(fail('unavailable')); return; } if (over) return; next(snap.exists() ? { ...snap.data(), id } : null); }, failed); }).catch(failed);
        return () => { over = true; stop(); };
    }
    /** The child's document now (apps, end date, goals…). Null when it is gone; 'permission-denied' when the period ended. */
    async function child(id) { const { store, a, db } = await load(); if (!a.currentUser) throw fail('permission-denied'); const doc = await read(store.doc(db, 'children', id)); return doc && { ...doc, id }; }
    const uid = async () => (await load()).a.currentUser?.uid || '';
    /** What the parents send to the therapist: their notes, and the day they last opened the board. */
    async function save(id, value) {
        const { store, a, db } = await load(), me = a.currentUser?.uid; if (!me) throw fail('permission-denied');
        await store.setDoc(store.doc(db, 'children', id, 'records', `family_${me}`), { app: 'family', device: me, label: 'لوحة الأهل', role: 'parents', updated: new Date().toISOString(), data: JSON.stringify(value) });
    }
    /** Deleted on the clinic board? Only the marker the database keeps (no name in it) says so; a refusal alone does not. */
    async function closed(id) { try { const { store, a, db } = await load(); if (!a.currentUser) return false; const snap = await store.getDoc(store.doc(db, 'joinCodes', `gone-${id}`)); return snap.exists() && snap.data().role === 'gone'; } catch { return false; } }
    /** This device's quiet sign-in ends and is deleted (never the owner's account). */
    async function leave() { try { const { auth, a } = await load(); if (!a.currentUser?.isAnonymous) return; try { await auth.deleteUser(a.currentUser); } catch { await auth.signOut(a); } } catch { /* offline */ } }
    root.Clinic = { closed, leave, load, join, watch, child, find, oldKey, owner, uid, save, normalizeName };
})(globalThis);
