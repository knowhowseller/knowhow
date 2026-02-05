"use client";

import { useState } from "react";
import type { Habit, HabitLog } from "@prisma/client";

interface HabitWithLogs extends Habit {
  logs: HabitLog[];
}

interface HabitListProps {
  habits: HabitWithLogs[];
}

export default function HabitList({ habits }: HabitListProps) {
  const [items, setItems] = useState(habits);

  async function toggleToday(habitId: string, current: boolean) {
    const now = new Date();
    const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
      now.getDate()
    ).padStart(2, "0")}`;

    const response = await fetch(`/api/habits/${habitId}/check`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date,
        completed: !current
      })
    });

    if (!response.ok) {
      return;
    }

    setItems((prev) =>
      prev.map((habit) => {
        if (habit.id !== habitId) {
          return habit;
        }
        const updatedLogs = habit.logs.filter((log) => {
          const logDate = new Date(log.date);
          logDate.setHours(0, 0, 0, 0);
          const today = new Date(date);
          today.setHours(0, 0, 0, 0);
          return logDate.getTime() !== today.getTime();
        });
        updatedLogs.push({
          id: "temp",
          userId: habit.userId,
          habitId,
          date: new Date(date),
          completed: !current,
          memo: null,
          createdAt: new Date(),
          updatedAt: new Date()
        });
        return { ...habit, logs: updatedLogs };
      })
    );
  }

  return (
    <ul className="space-y-2 text-sm">
      {items.length === 0 && <li className="text-slate-500">등록된 습관이 없습니다.</li>}
      {items.map((habit) => {
        const todayLog = habit.logs.find((log) => {
          const logDate = new Date(log.date);
          logDate.setHours(0, 0, 0, 0);
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          return logDate.getTime() === today.getTime();
        });
        return (
          <li key={habit.id} className="rounded-lg border border-slate-200 p-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold">{habit.title}</p>
                <p className="text-xs text-slate-500">{habit.description}</p>
              </div>
              <button
                className={todayLog?.completed ? "btn" : "btn-outline"}
                onClick={() => toggleToday(habit.id, todayLog?.completed ?? false)}
              >
                {todayLog?.completed ? "완료" : "미체크"}
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
