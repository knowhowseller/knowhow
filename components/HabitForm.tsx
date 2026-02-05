"use client";

import { useState } from "react";

export default function HabitForm() {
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
      frequencyType: String(formData.get("frequencyType")),
      targetCount: Number(formData.get("targetCount"))
    };

    const response = await fetch("/api/habits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      setError("습관 등록에 실패했습니다.");
    } else {
      window.location.reload();
    }

    setLoading(false);
  }

  return (
    <form className="card space-y-3" onSubmit={handleSubmit}>
      <h2 className="text-sm font-semibold">새 습관</h2>
      <input className="input" name="title" placeholder="습관 제목" required />
      <input className="input" name="description" placeholder="설명" />
      <select className="input" name="frequencyType" defaultValue="DAILY">
        <option value="DAILY">매일</option>
        <option value="WEEKLY">주 N회</option>
      </select>
      <input className="input" name="targetCount" type="number" min="1" max="7" defaultValue="3" />
      {error && <p className="text-xs text-red-500">{error}</p>}
      <button className="btn" type="submit" disabled={loading}>
        {loading ? "저장 중..." : "저장"}
      </button>
    </form>
  );
}
