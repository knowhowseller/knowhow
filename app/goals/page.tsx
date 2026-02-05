import { redirect } from "next/navigation";
import { prisma } from "../../lib/prisma";
import { requireUser } from "../../lib/session";
import GoalForm from "../../components/GoalForm";

export default async function GoalsPage() {
  const user = await requireUser();
  if (!user) {
    redirect("/login");
  }

  const goals = await prisma.goal.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" }
  });

  return (
    <section className="space-y-6">
      <GoalForm />
      <div className="card space-y-2">
        <h2 className="text-sm font-semibold">목표 목록</h2>
        <ul className="space-y-2 text-sm">
          {goals.length === 0 && <li className="text-slate-500">등록된 목표가 없습니다.</li>}
          {goals.map((goal) => (
            <li key={goal.id} className="rounded-lg border border-slate-200 p-3">
              <p className="font-semibold">{goal.title}</p>
              <p className="text-xs text-slate-500">{goal.description}</p>
              <p className="text-xs text-slate-500">
                {goal.status} · {goal.startDate.toLocaleDateString()} ~ {goal.endDate.toLocaleDateString()}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
