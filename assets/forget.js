/* A case closed on the clinic board also leaves the devices that used it (2027-01-02). One file for the whole site: the
 * boards load it, and every app's assets/speech-sync.js asks for it only after the database itself said «closed» (the
 * nameless marker joinCodes/gone-<id>, see closed() there). Never used for a lock, an ended period, an unlinked phone, a
 * new link or a missing connection: then everything stays.
 *
 *   SpeechForget.kids([{ id, name }], { names })   takes these children out of every app on this device. names: also by
 *                                                  their name (a family's or a specialist's own device); without it only
 *                                                  the accounts linked to the clinic child (the owner's devices).
 *   SpeechForget.device('parent' | 'specialist', kids)   the same, then this device's own sign-in and what its board kept.
 *                                                  The next screen says that the account is closed, with no name on it. */
((root) => {
    'use strict';
    const MAP = 'speech-sync-map-v1', ENTRY = 'speech-entry-v1';
    const plain = name => String(name || '').normalize('NFKC').replace(/[ً-ٰٟـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim().toLocaleLowerCase();
    const store = () => root.localStorage, keys = () => Array.from({ length: store().length }, (_, i) => store().key(i)).filter(Boolean);
    const parse = text => { try { return JSON.parse(text); } catch { return undefined; } };
    const ID = ['id', 'sharedId', 'childId', 'clinicId', 'cloudChildId'];
    async function kids(list, { names = false } = {}) {
        const clinic = new Set(list.map(kid => kid.id).filter(Boolean)), called = new Set(names ? list.map(kid => plain(kid.name)).filter(Boolean) : []), local = new Set();
        if (!clinic.size && !called.size) return [];
        for (const app of Object.values(parse(store().getItem(MAP)) || {})) for (const [id, to] of Object.entries(app || {})) if (clinic.has(to)) local.add(id);
        if (called.size) for (const key of keys()) { const data = parse(store().getItem(key)); if (Array.isArray(data?.children)) for (const kid of data.children) if (kid?.id && called.has(plain(kid.name))) local.add(kid.id); }
        // What an app keeps under the child's name only (boy or girl for the voice): gone too, unless another child here has the same name.
        const everyone = keys().flatMap(name => { const d = parse(store().getItem(name)); return Array.isArray(d?.children) ? d.children.filter(kid => kid?.name) : []; }), profile = parse(store().getItem('speech-child-profile-v1')) || {};
        const theirs = new Set([...everyone.filter(kid => local.has(kid.id)).map(kid => plain(kid.name)), ...list.map(kid => plain(kid.name || profile[kid.id]?.name))].filter(Boolean)); for (const kid of everyone) if (!local.has(kid.id) && !called.has(plain(kid.name))) theirs.delete(plain(kid.name));
        const gone = id => typeof id === 'string' && (clinic.has(id) || local.has(id)), mine = value => !!value && typeof value === 'object' && !Array.isArray(value) && (ID.some(key => gone(value[key])) || gone(value.child?.id) || (called.size && called.has(plain(value.details?.child?.name)) && !!value.details));
        // «app:account» is how the sync keeps what it already sent.
        const key = name => gone(name) || gone(name.slice(name.indexOf(':') + 1)) || called.has(plain(name)) || theirs.has(plain(name));
        function clean(value, depth = 0) {
            if (!value || typeof value !== 'object' || depth > 6) return value;
            if (Array.isArray(value)) return value.filter(item => !mine(item) && !gone(item)).map(item => clean(item, depth + 1));
            const out = {}; for (const [name, inner] of Object.entries(value)) { if (name === 'deletedChildren') { out[name] = inner; continue; } if (key(name) || mine(inner)) continue; if (gone(inner)) { if (name === 'active') out[name] = null; continue; } out[name] = clean(inner, depth + 1); }
            return out;
        }
        for (const name of keys()) {
            const text = store().getItem(name) || '', data = parse(text);
            if (data === undefined) { if ([...clinic, ...local].some(id => id.length > 7 && text.includes(id))) store().removeItem(name); continue; }
            if (name === ENTRY) continue; // the sign-in of this device: device() below
            if (typeof data === 'string' ? [...clinic].some(id => data.startsWith(id)) : mine(data)) { store().removeItem(name); continue; }
            if (!data || typeof data !== 'object') continue;
            const next = clean(data), held = Array.isArray(data.children) && data.children.filter(kid => gone(kid?.id)).map(kid => kid.id);
            // An app that is open right now must not write the child back: the account counts as deleted there.
            if (held?.length) next.deletedChildren = { ...(data.deletedChildren || {}), ...Object.fromEntries(held.map(id => [id, new Date().toISOString()])) };
            const after = JSON.stringify(next); if (after !== JSON.stringify(data)) store().setItem(name, after);
        }
        await ownWords([...local]); return [...local];
    }
    // «ما اسمي؟» keeps the family's own words and pictures outside localStorage.
    async function ownWords(ids) {
        if (!ids.length || !root.indexedDB) return;
        try {
            if (root.indexedDB.databases && !(await root.indexedDB.databases()).some(d => d.name === 'naming-own-words')) return;
            await new Promise(done => {
                const ask = root.indexedDB.open('naming-own-words'); ask.onerror = ask.onblocked = done; ask.onupgradeneeded = () => ask.transaction.abort();
                ask.onsuccess = () => { const db = ask.result; if (!db.objectStoreNames.contains('words')) { db.close(); return done(); } const t = db.transaction('words', 'readwrite'), all = t.objectStore('words').openCursor(); all.onsuccess = () => { const at = all.result; if (!at) return; if (ids.includes(at.value?.child)) at.delete(); at.continue(); }; t.oncomplete = t.onerror = t.onabort = () => { db.close(); done(); }; };
            });
        } catch { /* a private window: nothing was kept */ }
    }
    async function device(mode, list) {
        await kids(list, { names: true });
        const drop = mode === 'specialist' ? ['speech-pro-key-v1', 'speech-pro-children-v1', 'speech-hub-child-v1', 'pro-portal-v1', 'pro-portal-child-v1'] : ['speech-entry-key-v1', 'speech-entry-link-v1', 'family-board-v1', 'family-opened-v1', 'family-seen-v1', 'family-hello-v1', 'speech-child-birth-v1'];
        for (const name of [...drop, 'speech-sync-state-v1']) store().removeItem(name);
        const closed = { id: '', name: '', apps: [], closed: true, refused: true };
        store().setItem(ENTRY, JSON.stringify(mode === 'specialist' ? { mode, specialist: closed } : { mode, child: closed }));
    }
    root.SpeechForget = { kids, device };
})(globalThis);
