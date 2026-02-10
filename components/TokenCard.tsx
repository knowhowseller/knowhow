"use client";

import { useState } from "react";

interface TokenCardProps {
  initialToken?: string | null;
}

export default function TokenCard({ initialToken }: TokenCardProps) {
  const [token, setToken] = useState(initialToken ?? "");
  const [loading, setLoading] = useState(false);

  async function handleRegenerate() {
    setLoading(true);
    const response = await fetch("/api/tokens/rotate", { method: "POST" });
    const data = await response.json();
    if (data?.success) {
      setToken(data.data.publicToken);
    }
    setLoading(false);
  }

  return (
    <div className="card space-y-2">
      <h2 className="text-sm font-semibold">NFC 개인 링크</h2>
      {token ? (
        <p className="break-all text-xs text-slate-600">/t/{token}</p>
      ) : (
        <p className="text-xs text-slate-500">토큰은 재발급 시에만 표시됩니다.</p>
      )}
      <button className="btn-outline" onClick={handleRegenerate} disabled={loading}>
        {loading ? "재발급 중..." : "토큰 재발급"}
      </button>
    </div>
  );
}
