import { badgesOnce } from "@/lib/admin-cache";
import { readAlerts } from "@/lib/alerts";
import { db } from "@/lib/db";
import { countPending } from "@/lib/ai-content/server/submissions";

// The little numbers shown next to the admin menu items and on the dashboard tiles (keys = the "badge" field in components/admin/admin-menu.ts).
export type AdminBadges = { leads: number; alerts: number; applications: number; submissions: number };

/** ONE question to the database for all four numbers (the alerts are counted inside the database: their stored list is about 150 KB and used to be downloaded on every page). */
async function loadBadges(): Promise<AdminBadges> {
  try {
    const rows = await db.$queryRaw<{ leads: number; alerts: number; applications: number; submissions: number }[]>`
      SELECT
        (SELECT count(*) FROM "Lead" WHERE "isRead" = false)::int AS leads,
        (SELECT count(*) FROM "Setting" s, jsonb_array_elements(CASE WHEN jsonb_typeof(s.value->'items') = 'array' THEN s.value->'items' ELSE '[]'::jsonb END) a
           WHERE s.key = 'siteAlerts' AND COALESCE(a->>'read', 'false') <> 'true' AND COALESCE(a->>'level', '') <> 'info')::int AS alerts,
        (SELECT count(*) FROM "CareerApplication" WHERE status = 'new' AND stage = 'complete')::int AS applications,
        (SELECT count(*) FROM "ContentSubmission" WHERE status = 'pending_review')::int AS submissions`;
    const r = rows[0];
    if (r) return { leads: r.leads, alerts: r.alerts, applications: r.applications, submissions: r.submissions };
  } catch (error) {
    console.error("getAdminBadges: one-query version failed, using the slow one", error);
  }
  const [leads, alerts, applications, submissions] = await Promise.all([
    db.lead.count({ where: { isRead: false } }),
    readAlerts(),
    db.careerApplication.count({ where: { status: "new", stage: "complete" } }),
    countPending(),
  ]);
  return { leads, alerts: alerts.filter((a) => !a.read && a.level !== "info").length, applications, submissions };
}

/** the numbers of the menu: the last answer is used at once and renewed in the background (lib/admin-cache.ts); an action that changes them calls dropAdminBadges() */
export const getAdminBadges = (): Promise<AdminBadges> => badgesOnce(loadBadges);
