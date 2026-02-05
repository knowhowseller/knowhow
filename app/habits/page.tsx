import { redirect } from "next/navigation";
import { prisma } from "../../lib/prisma";
import { requireUser } from "../../lib/session";
import HabitForm from "../../components/HabitForm";
import HabitList from "../../components/HabitList";

export default async function HabitsPage() {
  const user = await requireUser();
  if (!user) {
    redirect("/login");
  }

  const habits = await prisma.habit.findMany({
    where: { userId: user.id },
    include: { logs: true },
    orderBy: { createdAt: "desc" }
  });

  return (
    <section className="space-y-6">
      <HabitForm />
      <div className="card space-y-2">
        <h2 className="text-sm font-semibold">습관 목록</h2>
        <HabitList habits={habits} />
      </div>
    </section>
  );
}
