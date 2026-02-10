"use client";

import { useState } from "react";

export default function GoalForm() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const payload = {
      title: String(formData.get("title")),
      description: String(formData.get("description") || ""),
      status: String(formData.get("status")),
      startDate: String(formData.get("startDate")),
      endDate: String(formData.get("endDate"))
    };

    const response = await fetch("/api/goals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      setError("목표 등록에 실패했습니다.");
    } else {
      window.location.reload();
    }

    setLoading(false);
  }

  return (
    <form className="card space-y-3" onSubmit={handleSubmit}>
      <h2 className="text-sm font-semibold">새 목표</h2>
      <input className="input" name="title" placeholder="목표 제목" required />
      <input className="input" name="description" placeholder="설명" />
      <div className="grid grid-cols-2 gap-2">
        <input className="input" name="startDate" type="date" required />
        <input className="input" name="endDate" type="date" required />
      </div>
      <select className="input" name="status" defaultValue="IN_PROGRESS">
        <option value="IN_PROGRESS">진행</option>
        <option value="COMPLETED">완료</option>
        <option value="ON_HOLD">보류</option>
      </select>
      {error && <p className="text-xs text-red-500">{error}</p>}
      <button className="btn" type="submit" disabled={loading}>
        {loading ? "저장 중..." : "저장"}
      </button>
    </form>
  );
}
