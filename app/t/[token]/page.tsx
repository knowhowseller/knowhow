import { prisma } from "../../../lib/prisma";

interface TokenPageProps {
  params: { token: string };
}

export default async function TokenPage({ params }: TokenPageProps) {
  const user = await prisma.user.findUnique({ where: { publicToken: params.token } });

  if (!user) {
    return (
      <div className="card">
        <h1 className="text-lg font-semibold">유효하지 않은 토큰</h1>
        <p className="text-sm text-slate-600">NFC 태그를 확인하거나 토큰을 재발급하세요.</p>
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <div className="card">
        <h1 className="text-lg font-semibold">{user.name}님의 NFC 홈</h1>
        <p className="text-sm text-slate-600">개인 대시보드를 확인하려면 로그인하세요.</p>
        <div className="mt-3 flex gap-2">
          <a className="btn" href="/login">로그인</a>
          <a className="btn-outline" href="/register">회원가입</a>
        </div>
      </div>
    </section>
  );
}
