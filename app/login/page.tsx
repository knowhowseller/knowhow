"use client";

import { useState } from "react";

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email"));
    const password = String(formData.get("password"));

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    setLoading(false);

    if (!response.ok) {
      setError("로그인에 실패했습니다. 이메일/비밀번호를 확인하세요.");
    } else {
      window.location.href = "/dashboard";
    }
  }

  return (
    <div className="card max-w-md space-y-4">
      <h1 className="text-lg font-semibold">로그인</h1>
      <form className="space-y-3" onSubmit={handleSubmit}>
        <input className="input" name="email" placeholder="이메일" type="email" required />
        <input className="input" name="password" placeholder="비밀번호" type="password" required />
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button className="btn w-full" type="submit" disabled={loading}>
          {loading ? "로그인 중..." : "로그인"}
        </button>
      </form>
    </div>
  );
}
