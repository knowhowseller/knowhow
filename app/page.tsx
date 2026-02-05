import { prisma } from "../lib/prisma";
import { requireUser } from "../lib/session";
import { startOfUtcDay } from "../lib/date";
import ListCard from "../components/dashboard/ListCard";

export default async function HomePage() {
  const user = await requireUser();

  if (!user) {
    return (
      <section className="space-y-6">
        <div className="card space-y-3">
          <h1 className="text-xl font-semibold">NFC Habit Webapp MVP</h1>
          <p className="text-sm text-slate-600">
            NFC 태그 또는 개인 링크로 즉시 접속해 목표/습관을 관리하는 MVP입니다.
          </p>
          <div className="flex gap-3">
            <a className="btn" href="/register">회원가입</a>
            <a className="btn-outline" href="/login">로그인</a>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="card">
            <h2 className="text-sm font-semibold">NFC 진입</h2>
            <p className="text-xs text-slate-500">/t/[token] 링크로 개인 홈 접근</p>
          </div>
          <div className="card">
            <h2 className="text-sm font-semibold">목표 & 계획</h2>
            <p className="text-xs text-slate-500">주간/일일 계획 중심</p>
          </div>
          <div className="card">
            <h2 className="text-sm font-semibold">습관 체크</h2>
            <p className="text-xs text-slate-500">주간 달성률 & 연속일</p>
          </div>
        </div>
      </section>
    );
  }

  const today = startOfUtcDay(new Date());
  const [habits, plans] = await Promise.all([
    prisma.habit.findMany({
      where: { userId: user.id },
      include: { logs: { where: { date: { gte: today } } } }
    }),
    prisma.plan.findMany({
      where: { userId: user.id, type: "DAY", dueDate: { gte: today } },
      orderBy: { dueDate: "asc" }
    })
  ]);

  const habitItems = habits.map((habit) => {
    const todayLog = habit.logs.find((log) => startOfUtcDay(log.date).getTime() === today.getTime());
    return {
      id: habit.id,
      label: habit.title,
      value: todayLog?.completed ? "완료" : "미체크"
    };
  });

  const todayPlanItems = plans
    .filter((plan) => startOfUtcDay(plan.dueDate).getTime() === today.getTime())
    .map((plan) => ({
      id: plan.id,
      label: plan.title
    }));

  return (
    <section className="space-y-4">
      <h1 className="text-lg font-semibold">오늘 할 일</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <ListCard title="미체크 습관" items={habitItems} emptyMessage="등록된 습관이 없습니다." />
        <ListCard title="오늘 계획" items={todayPlanItems} emptyMessage="등록된 계획이 없습니다." />
      </div>
      <a className="btn w-fit" href="/dashboard">대시보드로 이동</a>
    </section>
  );
}
