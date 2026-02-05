import { redirect } from "next/navigation";
import { prisma } from "../../lib/prisma";
import { requireUser } from "../../lib/session";
import { calculateWeeklyCompletion, calculateWeeklyTarget, calculateStreak } from "../../lib/metrics";
import TokenCard from "../../components/TokenCard";

function startOfWeek(date: Date) {
  const d = new Date(date);
  const day = d.getDay() || 7;
  if (day !== 1) {
    d.setHours(-24 * (day - 1));
  }
  d.setHours(0, 0, 0, 0);
  return d;
}

export default async function DashboardPage() {
  const user = await requireUser();
  if (!user) {
    redirect("/login");
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const weekStart = startOfWeek(new Date());

  const [habits, plans, goals] = await Promise.all([
    prisma.habit.findMany({
      where: { userId: user.id },
      include: { logs: { where: { date: { gte: weekStart } } } }
    }),
    prisma.plan.findMany({
      where: { userId: user.id, type: { in: ["WEEK", "DAY"] }, dueDate: { gte: weekStart } }
    }),
    prisma.goal.findMany({ where: { userId: user.id } })
  ]);

  const todayPlans = plans.filter((plan) => {
    const due = new Date(plan.dueDate);
    due.setHours(0, 0, 0, 0);
    return due.getTime() === today.getTime();
  });

  return (
    <section className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="card space-y-2">
          <h1 className="text-lg font-semibold">오늘 해야할 것</h1>
          <div>
            <p className="text-xs font-semibold text-slate-500">미체크 습관</p>
            <ul className="mt-2 space-y-1 text-sm">
              {habits.map((habit) => {
                const todayLog = habit.logs.find((log) => {
                  const logDate = new Date(log.date);
                  logDate.setHours(0, 0, 0, 0);
                  return logDate.getTime() === today.getTime();
                });
                return (
                  <li key={habit.id} className="flex items-center justify-between">
                    <span>{habit.title}</span>
                    <span className="text-xs text-slate-500">
                      {todayLog?.completed ? "완료" : "미체크"}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">오늘 계획</p>
            <ul className="mt-2 space-y-1 text-sm">
              {todayPlans.length === 0 && <li className="text-slate-500">등록된 계획이 없습니다.</li>}
              {todayPlans.map((plan) => (
                <li key={plan.id}>{plan.title}</li>
              ))}
            </ul>
          </div>
        </div>
        <TokenCard initialToken={user.publicToken} />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {habits.map((habit) => {
          const target = calculateWeeklyTarget(habit.frequencyType, habit.targetCount);
          const completion = calculateWeeklyCompletion(habit.logs, target);
          const streak = calculateStreak(habit.logs);
          return (
            <div key={habit.id} className="card space-y-1">
              <p className="text-sm font-semibold">{habit.title}</p>
              <p className="text-xs text-slate-500">
                주간 달성률: {completion.rate}% ({completion.completedCount}/{target})
              </p>
              <p className="text-xs text-slate-500">연속일: {streak}일</p>
            </div>
          );
        })}
      </div>

      <div className="card space-y-2">
        <h2 className="text-sm font-semibold">목표 진행률</h2>
        <ul className="space-y-1 text-sm">
          {goals.map((goal) => (
            <li key={goal.id} className="flex items-center justify-between">
              <span>{goal.title}</span>
              <span className="text-xs text-slate-500">{goal.status}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="card space-y-2">
        <h2 className="text-sm font-semibold">월간 요약</h2>
        <p className="text-xs text-slate-500">주간 카드 합산으로 간단 집계 (MVP).</p>
      </div>
    </section>
  );
}
