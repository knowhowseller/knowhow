import { redirect } from "next/navigation";
import { prisma } from "../../lib/prisma";
import { requireUser } from "../../lib/session";
import { calculateWeeklyAggregate, calculateStreak } from "../../lib/metrics";
import { endOfWeekUTC, startOfUtcDay, startOfWeekUTC } from "../../lib/date";
import TokenCard from "../../components/TokenCard";
import StatCard from "../../components/dashboard/StatCard";
import ListCard from "../../components/dashboard/ListCard";

export default async function DashboardPage() {
  const user = await requireUser();
  if (!user) {
    redirect("/login");
  }

  const today = startOfUtcDay(new Date());
  const weekStart = startOfWeekUTC(new Date());
  const weekEnd = endOfWeekUTC(new Date());
  const monthStart = startOfUtcDay(new Date());
  monthStart.setUTCDate(monthStart.getUTCDate() - 28);

  const [habits, plans, goals] = await Promise.all([
    prisma.habit.findMany({
      where: { userId: user.id },
      include: { logs: { where: { date: { gte: monthStart } } } }
    }),
    prisma.plan.findMany({
      where: { userId: user.id, type: { in: ["WEEK", "DAY"] }, dueDate: { gte: weekStart, lt: weekEnd } }
    }),
    prisma.goal.findMany({ where: { userId: user.id } })
  ]);

  const todayPlans = plans.filter((plan) => {
    const due = startOfUtcDay(new Date(plan.dueDate));
    return due.getTime() === today.getTime();
  });

  const todayPlanItems = todayPlans.map((plan) => ({
    id: plan.id,
    label: plan.title
  }));

  const habitItems = habits.map((habit) => {
    const weeklyLogs = habit.logs.filter((log) => log.date >= weekStart && log.date < weekEnd);
    const todayLog = weeklyLogs.find((log) => startOfUtcDay(log.date).getTime() === today.getTime());
    return {
      id: habit.id,
      label: habit.title,
      value: todayLog?.completed ? "완료" : "미체크"
    };
  });

  const goalItems = goals.map((goal) => ({
    id: goal.id,
    label: goal.title,
    value: goal.status
  }));

  const weeklyAggregate = calculateWeeklyAggregate(
    habits.map((habit) => ({
      logs: habit.logs.filter((log) => log.date >= weekStart && log.date < weekEnd),
      frequencyType: habit.frequencyType,
      targetCount: habit.targetCount
    }))
  );

  const monthlyAggregate = calculateWeeklyAggregate(
    habits.map((habit) => ({
      logs: habit.logs.filter((log) => log.date >= monthStart),
      frequencyType: habit.frequencyType,
      targetCount: habit.targetCount
    }))
  );

  const weeklyStreak = habits.reduce(
    (max, habit) => Math.max(max, calculateStreak(habit.logs)),
    0
  );

  return (
    <section className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-4">
          <ListCard title="미체크 습관" items={habitItems} emptyMessage="등록된 습관이 없습니다." />
          <ListCard title="오늘 계획" items={todayPlanItems} emptyMessage="등록된 계획이 없습니다." />
        </div>
        <TokenCard initialToken={null} />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          title="주간 달성률"
          value={`${weeklyAggregate.rate}%`}
          subValue={`${weeklyAggregate.completed}/${weeklyAggregate.target}`}
        />
        <StatCard title="최대 연속일" value={`${weeklyStreak}일`} />
        <StatCard
          title="목표 진행률"
          value={`${goalItems.filter((goal) => goal.value === "COMPLETED").length}/${goalItems.length}`}
          subValue="완료/전체"
        />
      </div>

      <ListCard title="목표 진행률" items={goalItems} emptyMessage="등록된 목표가 없습니다." />

      <StatCard
        title="월간 요약"
        value={`${monthlyAggregate.rate}%`}
        subValue={`${monthlyAggregate.completed}/${monthlyAggregate.target}`}
        description="최근 4주 합산 기준 (MVP)"
      />
    </section>
  );
}
