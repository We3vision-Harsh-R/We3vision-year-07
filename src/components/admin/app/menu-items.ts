// The phone menu uses the SAME list as the sidebar (admin-menu.ts), so a new screen appears in both.
import { ADMIN_GROUPS, canSee } from "@/components/admin/admin-menu";

export { ADMIN_GROUPS, canSee, isItemActive } from "@/components/admin/admin-menu";
export const ADMIN_ITEMS_FLAT = ADMIN_GROUPS.flatMap((g) => g.items);

type Access = Parameters<typeof canSee>[1];

/** the tabs in order of importance; the first four the admin may open are shown */
const TAB_ORDER = [
  ["/admin", "Home"],
  ["/admin/careers", "Careers"],
  ["/admin/leads", "Leads"],
  ["/admin/alerts", "Alerts"],
  ["/admin/blog", "Blog"],
  ["/admin/projects", "Projects"],
  ["/admin/team", "Team"],
] as const;

export function tabsFor(access: Access) {
  return TAB_ORDER.flatMap(([href, label]) => {
    const item = ADMIN_ITEMS_FLAT.find((i) => i.href === href);
    return item && canSee(item, access) ? [{ ...item, label: label as string }] : [];
  }).slice(0, 4);
}

/** the button on the right of the app bar: the main "add" of a list screen. `needs` = the menu screen the new page belongs to */
const ADD: Record<string, { href: string; label: string; needs: string }> = {
  "/admin/projects": { href: "/admin/projects/new", label: "Add project", needs: "/admin/projects" },
  "/admin/blog": { href: "/admin/blog/new", label: "Add article", needs: "/admin/blog" },
  "/admin/careers": { href: "/admin/careers/jobs/new", label: "Post a job", needs: "/admin/careers/jobs" },
  "/admin/careers/jobs": { href: "/admin/careers/jobs/new", label: "Post a job", needs: "/admin/careers/jobs" },
};

export function addFor(pathname: string, access: Access) {
  const add = ADD[pathname];
  const item = add && ADMIN_ITEMS_FLAT.find((i) => i.href === add.needs);
  return item && canSee(item, access) ? add : undefined;
}
