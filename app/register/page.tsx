"use client";

import { useState } from "react";

export default function RegisterPage() {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(false);

    const formData = new FormData(event.currentTarget);
    const payload = {
      name: String(formData.get("name")),
      email: String(formData.get("email")),
      password: String(formData.get("password"))
    };

    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      setError("회원가입에 실패했습니다. 입력값을 확인하세요.");
      return;
    }

    const result = await response.json();
    setToken(result?.data?.publicToken ?? null);
    setSuccess(true);
  }

  return (
    <div className="card max-w-md space-y-4">
      <h1 className="text-lg font-semibold">회원가입</h1>
      <form className="space-y-3" onSubmit={handleSubmit}>
        <input className="input" name="name" placeholder="이름" required />
        <input className="input" name="email" placeholder="이메일" type="email" required />
        <input className="input" name="password" placeholder="비밀번호(8자 이상)" type="password" required />
        {error && <p className="text-sm text-red-500">{error}</p>}
        {success && (
          <div className="space-y-1 text-sm text-green-600">
            <p>회원가입 완료! 로그인하세요.</p>
            {token && (
              <p className="break-all text-xs text-slate-600">
                NFC 개인 링크 토큰: <span className="font-medium">/t/{token}</span>
              </p>
            )}
          </div>
        )}
        <button className="btn w-full" type="submit">
          회원가입
        </button>
      </form>
    </div>
  );
}
