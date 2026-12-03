import "server-only";

// A few seconds of memory for the things EVERY admin page asks first (who is signed in, what the menu badges say).
// Why: the database is far from the server (about 370 ms for one round trip), so two or three lookups in a row meant more than a second of
// waiting before any admin screen started. Rules of this cache:
//  * it lives in this Node process only (a restart or another server simply asks the database again);
//  * every change that matters (a password, a login removed, the screens of a person, a lead read) calls the matching drop function below,
//    so the next page already sees it. The time limits (TTL) are only the safety net;
//  * a failed lookup is never kept.

type Slot<T> = { at: number; value: T };
type Store = { sessions: Map<string, Slot<unknown>>; badges?: Slot<unknown>; refreshing?: boolean };
const g = globalThis as unknown as { __adminCache?: Store };
const store: Store = (g.__adminCache ??= { sessions: new Map() });

const SESSION_TTL = 20_000;

/** the signed-in admin of a login cookie, kept for 20 s (key = user id + cookie version) */
export function cachedSession<T>(key: string): T | undefined {
  const hit = store.sessions.get(key);
  if (!hit) return undefined;
  if (Date.now() - hit.at > SESSION_TTL) {
    store.sessions.delete(key);
    return undefined;
  }
  return hit.value as T;
}
export function rememberSession(key: string, value: unknown) {
  if (store.sessions.size > 200) store.sessions.clear(); // a handful of people use the admin; this is only a guard
  store.sessions.set(key, { at: Date.now(), value });
}
/** a password changed, a login was added or removed, the screens of somebody changed: forget everybody (they are looked up again once) */
export function dropAdminSessions() {
  store.sessions.clear();
}

const BADGE_FRESH = 8_000; // younger than this: used as it is
const BADGE_STALE = 120_000; // older than this: wait for a new answer; in between: use the old one now and refresh it in the background

/**
 * The menu badges (leads, alerts, applications, submissions): the last answer is shown at once and refreshed in the background when it is a few
 * seconds old, so moving between admin screens does not wait for the database. Only the very first call (or after a drop) waits.
 */
export async function badgesOnce<T>(load: () => Promise<T>): Promise<T> {
  const hit = store.badges as Slot<T> | undefined;
  const age = hit ? Date.now() - hit.at : Infinity;
  if (hit && age < BADGE_FRESH) return hit.value;
  if (hit && age < BADGE_STALE) {
    if (!store.refreshing) {
      store.refreshing = true;
      load()
        .then((value) => {
          store.badges = { at: Date.now(), value };
        })
        .catch(() => {})
        .finally(() => {
          store.refreshing = false;
        });
    }
    return hit.value;
  }
  const value = await load();
  store.badges = { at: Date.now(), value };
  return value;
}
/** a lead was read, an application changed, an alert was solved, a submission was decided: the next page asks for the real numbers */
export function dropAdminBadges() {
  store.badges = undefined;
}
