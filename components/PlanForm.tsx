"use client";

import { useState } from "react";

export default function PlanForm() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const payload = {
      goalId: String(formData.get("goalId") || "") || undefined,
      type: String(formData.get("type")),
      title: String(formData.get("title")),
      detail: String(formData.get("detail") || ""),
      dueDate: String(formData.get("dueDate")),
      completed: false
    };

    const response = await fetch("/api/plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      setError("계획 등록에 실패했습니다.");
    } else {
      window.location.reload();
    }

    setLoading(false);
  }

  return (
    <form className="card space-y-3" onSubmit={handleSubmit}>
      <h2 className="text-sm font-semibold">새 계획 (일/주)</h2>
      <input className="input" name="title" placeholder="계획 제목" required />
      <input className="input" name="detail" placeholder="상세 내용" />
      <div className="grid grid-cols-2 gap-2">
        <select className="input" name="type" defaultValue="DAY">
          <option value="DAY">일간</option>
          <option value="WEEK">주간</option>
        </select>
        <input className="input" name="dueDate" type="date" required />
      </div>
      <input className="input" name="goalId" placeholder="목표 ID (선택)" />
      {error && <p className="text-xs text-red-500">{error}</p>}
      <button className="btn" type="submit" disabled={loading}>
        {loading ? "저장 중..." : "저장"}
      </button>
    </form>
  );
}
