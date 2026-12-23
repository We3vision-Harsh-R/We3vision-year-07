import { describe, expect, it } from "vitest";
import { addFor, tabsFor } from "./menu-items";

const only = (...areas: string[]) => ({ isSuper: false, areas });

describe("phone tabs and add button follow the admin's access", () => {
  it("master admin gets the four daily tabs", () => {
    expect(tabsFor({ isSuper: true, areas: [] }).map((t) => t.label)).toEqual(["Home", "Careers", "Leads", "Alerts"]);
  });
  it("a team member only sees allowed screens, filled from the next ones", () => {
    expect(tabsFor(only("blog", "team")).map((t) => t.label)).toEqual(["Home", "Blog", "Team"]);
  });
  it("no 'post a job' button without the Job openings screen", () => {
    expect(addFor("/admin/careers", only("careers"))).toBeUndefined();
    expect(addFor("/admin/careers", only("careers", "jobs"))?.href).toBe("/admin/careers/jobs/new");
    expect(addFor("/admin/blog", only("blog"))?.label).toBe("Add article");
    expect(addFor("/admin/leads", only("leads"))).toBeUndefined();
  });
});
