export type ActionResult = { ok: true; message: string } | { ok: false; error: string };

/** An id sent by the browser: a plain short string (cuid, w3c_… client id). Never an object, so a Prisma `where` cannot be widened. */
export const isId = (v: unknown): v is string => typeof v === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(v);
