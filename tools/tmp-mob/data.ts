import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client";
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL!, max: 1 }) });
const day = (n: number) => new Date(Date.now() - n * 86400000);
const LONG = "Venkataraghavan Subramaniam Iyer Chandrasekhar";
async function main() {
  const role = await db.careerRole.create({ data: { title: "Senior Full Stack Developer (Next.js, Node and Three.js experience)", slug: "senior-full-stack-developer-nextjs-node-threejs", team: "Engineering and Product Development", active: true, summary: "Build sites.", description: "About.\n\nMore.", responsibilities: ["Build"], requirements: ["React"], openings: 12, closesAt: "2027-01-31", training: true } });
  await db.careerRole.create({ data: { title: "UI/UX Designer", slug: "uiux", team: "Design", active: false, sortOrder: 1 } });
  await db.careerQuestion.create({ data: { label: "Why do you want to join us, and what would you like to build here over the next two years?", kind: "textarea", required: true } });
  await db.careerQuestion.create({ data: { label: "Which city?", kind: "select", options: ["Surat", "Ahmedabad"], sortOrder: 1 } });
  const st = ["new", "new", "new", "contacted", "shortlisted", "interview", "offer", "hired", "rejected", "hold"];
  const at = new Date(Date.now() + 2 * 86400000).toISOString();
  for (let i = 0; i < 14; i++) {
    const a = await db.careerApplication.create({ data: { city: "Thiruvananthapuram", name: i === 0 ? LONG : `Test Person ${i}`, email: i === 0 ? "a.very.long.email.address.for.testing.the.layout.of.phones@example-company-domain.com" : `p${i}@example.com`, phone: "+91 90000 0000" + (i % 10), roleId: role.id, roleTitle: role.title, status: st[i % st.length], stage: "complete", source: "job", skills: "React, TypeScript, Node, PostgreSQL, Three.js, WebGL, Docker, Kubernetes", experience: "3 to 5 years", resume: "https://drive.google.com/file/d/abcdefghijklmnopqrstuvwxyz0123456789/view", linkedin: "https://www.linkedin.com/in/venkataraghavan-subramaniam-iyer-chandrasekhar-1234567890/", currentStatus: "Working, serving notice period", noticePeriod: "2 months", joinDate: "2027-03-01", answers: [{ q: "Why do you want to join us, and what would you like to build here over the next two years?", a: "I like the work and want to learn. ".repeat(6) }], createdAt: day(i), callSlot: i < 3 ? "Monday, 28 December, 10:00 AM - 11:00 AM" : "" } });
    if (i < 3) await db.setting.create({ data: { key: "careerApp:" + a.id, value: { starred: true, rating: 4, tags: ["very-long-tag-name-for-testing", "react", "call back"], assignee: "", interview: { at, mode: "video", link: "https://meet.google.com/abc-defg-hij", note: "" }, events: [{ at: day(1).toISOString(), by: "Admin", kind: "note", text: "Spoke on phone. ".repeat(8) }] } } }).catch(() => {});
  }
  for (let i = 0; i < 4; i++) await db.lead.create({ data: { name: i === 0 ? LONG + " Enterprises Private Limited" : `Lead ${i}`, email: i === 0 ? "a.very.long.email.address.for.testing@example-company-domain.com" : `lead${i}@example.com`, phone: "+91 98888 8888" + i, message: "Topic: Augmented and Virtual Reality Development\nWe want a new website. https://example.com/a-very-long-link-without-any-spaces-that-must-wrap-on-a-phone-screen-without-breaking", isRead: i > 1, createdAt: day(i) } });
  await db.blogPost.create({ data: { slug: "3d-web-design-trends-that-make-a-website-feel-alive", title: "3D web design trends that make a website feel alive in 2026 and beyond", category: "Design and Development", summary: "S", content: "## Hi\n\nText.", tags: ["3d"], faq: [{ question: "Q?", answer: "A" }], sortOrder: 1 } });
  await db.blogPost.create({ data: { slug: "b", title: "Draft article", category: "AI", sortOrder: 2, published: false } });
  const items = (["critical", "warning", "info"] as const).map((level, i) => ({ id: "al" + i, level, kind: "server", title: "Server error on /careers while saving the application form of a visitor", detail: "TypeError: cannot read properties of undefined at saveApplication (D:/very/long/path/without/spaces/actions/careers.ts:120:15) ".repeat(3), path: "/careers/senior-full-stack-developer-nextjs-node-threejs", ip: "2001:0db8:85a3:0000:0000:8a2e:0370:7334", count: 312, firstAt: day(2).toISOString(), lastAt: day(i).toISOString(), read: i > 0 }));
  await db.setting.upsert({ where: { key: "siteAlerts" }, update: { value: { items } }, create: { key: "siteAlerts", value: { items } } });
  const admin = await db.adminUser.findFirstOrThrow();
  await db.adminUser.create({ data: { email: "a.very.long.team.member.name@we3vision.com", name: LONG, passwordHash: admin.passwordHash } });
  await db.aiConnection.create({ data: { name: "Claude desktop on the office laptop of the marketing team", adminId: admin.id, tokenHash: "x1", tokenHint: "w3v_ab12", lastUsedAt: day(1) } });
  await db.oauthClient.create({ data: { name: "Claude web connector", redirectUris: ["https://claude.ai/api/mcp/auth_callback"] } as never }).catch(() => {});
  await db.contentSubmission.create({ data: { id: "subtest000001", contentType: "blog", title: "How AI helps small businesses in Surat grow their sales online", connectionName: "Claude desktop", data: { title: "How AI helps small businesses in Surat", category: "AI", summary: "Short.", content: "## Start\n\nText here.", tags: ["ai"], faq: [] }, events: { create: { action: "submitted", actor: "Claude" } } } });
  console.log("ok");
}
main().finally(() => db.$disconnect());
