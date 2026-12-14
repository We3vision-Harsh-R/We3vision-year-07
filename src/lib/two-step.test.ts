import { describe, expect, it, vi } from "vitest";

// the table Setting, in memory
const rows = new Map<string, unknown>();
vi.mock("server-only", () => ({}));
vi.mock("@/lib/db", () => ({
  db: {
    setting: {
      findUnique: async ({ where }: { where: { key: string } }) => (rows.has(where.key) ? { value: rows.get(where.key) } : null),
      upsert: async ({ where, create }: { where: { key: string }; create: { value: unknown } }) => void rows.set(where.key, create.value),
      deleteMany: async ({ where }: { where: { key: string } }) => void rows.delete(where.key),
    },
  },
}));

const { checkTwoStep, confirmTwoStep, removeTwoStep, startTwoStep, twoStepStatus } = await import("./two-step");
const { totpAt } = await import("./totp");
const { readRevoked, revokeSession, tokenPrint } = await import("./revoked-sessions");

process.env.SESSION_SECRET = "x".repeat(40);
const now = () => Math.floor(Date.now() / 30_000);

describe("two-step login", () => {
  it("is off until a code of the app confirms it, then accepts each code and backup code once", async () => {
    const secret = await startTwoStep("u1");
    expect((await twoStepStatus("u1")).on).toBe(false);
    expect(await confirmTwoStep("u1", "000000x")).toBeNull();
    const codes = await confirmTwoStep("u1", totpAt(secret, now() - 1));
    expect(codes).toHaveLength(8);
    expect(JSON.stringify(rows.get("twoStep:u1"))).not.toContain(secret); // encrypted
    const next = totpAt(secret, now());
    expect(await checkTwoStep("u1", next)).toBe(true);
    expect(await checkTwoStep("u1", next)).toBe(false); // used
    expect(await checkTwoStep("u1", codes![0].toLowerCase())).toBe(true);
    expect(await checkTwoStep("u1", codes![0])).toBe(false);
    expect((await twoStepStatus("u1")).codesLeft).toBe(7);
    await removeTwoStep("u1");
    expect((await twoStepStatus("u1")).on).toBe(false);
  });
  it("remembers a signed-out login", async () => {
    await revokeSession("token-a", 60_000);
    expect((await readRevoked())[tokenPrint("token-a")]).toBeGreaterThan(Date.now());
    expect((await readRevoked())[tokenPrint("token-b")]).toBeUndefined();
  });
});
