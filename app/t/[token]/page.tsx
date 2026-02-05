import { redirect } from "next/navigation";
import { prisma } from "../../../lib/prisma";
import { requireUser } from "../../../lib/session";
import { hashPublicToken } from "../../../lib/token";

interface TokenPageProps {
  params: { token: string };
}

export default async function TokenPage({ params }: TokenPageProps) {
  const tokenHash = hashPublicToken(params.token);
  const tokenOwner = await prisma.user.findUnique({ where: { publicTokenHash: tokenHash } });
  const sessionUser = await requireUser();

  if (!tokenOwner) {
    return (
      <div className="card">
        <h1 className="text-lg font-semibold">유효하지 않은 토큰</h1>
        <p className="text-sm text-slate-600">NFC 태그를 확인하거나 토큰을 재발급하세요.</p>
      </div>
    );
  }

  if (sessionUser && sessionUser.id === tokenOwner.id) {
    redirect("/dashboard");
  }

  if (sessionUser && sessionUser.id !== tokenOwner.id) {
    return (
      <div className="card">
        <h1 className="text-lg font-semibold">세션 연결 불가</h1>
        <p className="text-sm text-slate-600">현재 로그인한 계정과 토큰 소유자가 다릅니다.</p>
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <div className="card">
        <h1 className="text-lg font-semibold">{tokenOwner.name}님의 NFC 홈</h1>
        <p className="text-sm text-slate-600">
          보안을 위해 자동 로그인하지 않습니다. 로그인 후 세션을 연결하세요.
        </p>
        <div className="mt-3 flex gap-2">
          <a className="btn" href="/login">로그인</a>
          <a className="btn-outline" href="/register">회원가입</a>
        </div>
      </div>
    </section>
  );
}
