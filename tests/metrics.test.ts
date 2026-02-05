import { describe, expect, it } from "vitest";
import { calculateWeeklyCompletion, calculateWeeklyTarget, calculateStreak } from "../lib/metrics";
import type { HabitLog } from "@prisma/client";

function makeLog(date: string, completed: boolean): HabitLog {
  return {
    id: "1",
    userId: "user",
    habitId: "habit",
    date: new Date(date),
    completed,
    memo: null,
    createdAt: new Date(),
    updatedAt: new Date()
  };
}

describe("metrics", () => {
  it("calculates weekly target", () => {
    expect(calculateWeeklyTarget("DAILY", 1)).toBe(7);
    expect(calculateWeeklyTarget("WEEKLY", 3)).toBe(3);
  });

  it("calculates weekly completion rate", () => {
    const logs = [makeLog("2024-06-01", true), makeLog("2024-06-02", false)];
    const completion = calculateWeeklyCompletion(logs, 2);
    expect(completion.completedCount).toBe(1);
    expect(completion.rate).toBe(50);
  });

  it("calculates streak", () => {
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    const logs = [
      makeLog(today.toISOString(), true),
      makeLog(yesterday.toISOString(), true)
    ];
    expect(calculateStreak(logs)).toBe(2);
  });
});
