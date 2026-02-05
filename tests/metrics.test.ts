import { describe, expect, it } from "vitest";
import {
  calculateWeeklyAggregate,
  calculateWeeklyCompletion,
  calculateWeeklyTarget,
  calculateStreak
} from "../lib/metrics";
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

  it("calculates streak for consecutive days", () => {
    const today = new Date();
    const yesterday = new Date();
    yesterday.setUTCDate(today.getUTCDate() - 1);
    const logs = [
      makeLog(today.toISOString(), true),
      makeLog(yesterday.toISOString(), true)
    ];
    expect(calculateStreak(logs)).toBe(2);
  });

  it("stops streak when a day is missed", () => {
    const today = new Date();
    const twoDaysAgo = new Date();
    twoDaysAgo.setUTCDate(today.getUTCDate() - 2);
    const logs = [
      makeLog(today.toISOString(), true),
      makeLog(twoDaysAgo.toISOString(), true)
    ];
    expect(calculateStreak(logs)).toBe(1);
  });

  it("aggregates weekly totals across habits", () => {
    const logsA = [makeLog("2024-06-01", true), makeLog("2024-06-02", true)];
    const logsB = [makeLog("2024-06-03", false)];
    const aggregate = calculateWeeklyAggregate([
      { logs: logsA, frequencyType: "DAILY", targetCount: 7 },
      { logs: logsB, frequencyType: "WEEKLY", targetCount: 3 }
    ]);
    expect(aggregate.completed).toBe(2);
    expect(aggregate.target).toBe(10);
    expect(aggregate.rate).toBe(20);
  });
});
