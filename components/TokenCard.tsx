"use client";

import { useState } from "react";

interface TokenCardProps {
  initialToken: string;
}

export default function TokenCard({ initialToken }: TokenCardProps) {
  const [token, setToken] = useState(initialToken);
  const [loading, setLoading] = useState(false);

  async function handleRegenerate() {
    setLoading(true);
    const response = await fetch("/api/tokens", { method: "POST" });
    const data = await response.json();
    setToken(data.publicToken);
    setLoading(false);
  }

  return (
    <div className="card space-y-2">
      <h2 className="text-sm font-semibold">NFC 개인 링크</h2>
      <p className="break-all text-xs text-slate-600">/t/{token}</p>
      <button className="btn-outline" onClick={handleRegenerate} disabled={loading}>
        {loading ? "재발급 중..." : "토큰 재발급"}
      </button>
    </div>
  );
}
