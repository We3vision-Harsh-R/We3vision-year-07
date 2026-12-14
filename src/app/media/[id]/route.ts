import { canOpen } from "@/lib/admin-grants";
import { getAdmin } from "@/lib/auth";
import { db, hasDb } from "@/lib/db";

// A picture uploaded in the admin panel (table Media). The id of a picture never changes content (a new upload gets a new id), so it can be
// kept by the browser and by a CDN for a year.
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!hasDb || !/^[a-z0-9]{10,40}$/i.test(id)) return new Response("Not found", { status: 404 });
  const row = await db.media.findUnique({ where: { id }, select: { mime: true, data: true, name: true } });
  if (!row) return new Response("Not found", { status: 404 });
  // a picture is shown in the page; anything else (a resume sent to the Careers page) is only ever downloaded
  const isImage = row.mime.startsWith("image/");
  // a resume holds personal data: the link alone is not enough, the person must be signed in and allowed to open Careers
  if (!isImage) {
    const admin = await getAdmin();
    if (!admin || !canOpen(admin, "careers")) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  }
  return new Response(new Uint8Array(row.data), {
    headers: {
      "Content-Type": row.mime,
      ...(isImage ? {} : { "Content-Disposition": `attachment; filename="${row.name.replace(/[^\w.-]+/g, "_")}"` }),
      // a picture is public and never changes; a resume holds personal data: never kept in a shared cache or a CDN, never indexed
      "Cache-Control": isImage ? "public, max-age=31536000, immutable" : "private, no-store",
      ...(isImage ? {} : { "X-Robots-Tag": "noindex, nofollow" }),
      "Cross-Origin-Resource-Policy": "same-origin",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'",
    },
  });
}
