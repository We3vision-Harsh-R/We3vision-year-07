import { resetTwoStepOf } from "@/actions/two-step";
import { TwoStepPanel } from "@/components/admin/two-step-panel";
import { btnSecondary, card } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { twoStepStatus } from "@/lib/two-step";

export const metadata = { title: "Account security" };

export default async function SecurityPage() {
  const me = await requireAdmin();
  const mine = await twoStepStatus(me.id);
  // only a master admin sees the others (to reset the two-step login of somebody who lost their phone)
  const others = me.isSuper ? await Promise.all((await db.adminUser.findMany({ where: { NOT: { id: me.id } }, select: { id: true, email: true }, orderBy: { email: "asc" } })).map(async (u) => ({ ...u, ...(await twoStepStatus(u.id)) }))) : [];
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Account security</h1>
        <p className="mt-1 text-sm text-zinc-500">{me.email}</p>
      </div>
      <TwoStepPanel {...mine} />
      {me.isSuper && others.length > 0 && (
        <div className={`${card} space-y-3`}>
          <h2 className="text-lg font-semibold">Team</h2>
          {others.map((u) => (
            <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <span>
                {u.email}: <b>{u.on ? "two-step on" : "two-step off"}</b>
              </span>
              {u.on && (
                <form action={resetTwoStepOf.bind(null, u.id)}>
                  <button className={btnSecondary}>Reset (lost phone)</button>
                </form>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
