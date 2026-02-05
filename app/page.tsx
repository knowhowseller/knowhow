export default function HomePage() {
  return (
    <section className="space-y-6">
      <div className="card space-y-3">
        <h1 className="text-xl font-semibold">NFC Habit Webapp MVP</h1>
        <p className="text-sm text-slate-600">
          NFC 태그 또는 개인 링크로 즉시 접속해 목표/습관을 관리하는 MVP입니다.
        </p>
        <div className="flex gap-3">
          <a className="btn" href="/register">회원가입</a>
          <a className="btn-outline" href="/login">로그인</a>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="card">
          <h2 className="text-sm font-semibold">NFC 진입</h2>
          <p className="text-xs text-slate-500">/t/[token] 링크로 개인 홈 접근</p>
        </div>
        <div className="card">
          <h2 className="text-sm font-semibold">목표 & 계획</h2>
          <p className="text-xs text-slate-500">주간/일일 계획 중심</p>
        </div>
        <div className="card">
          <h2 className="text-sm font-semibold">습관 체크</h2>
          <p className="text-xs text-slate-500">주간 달성률 & 연속일</p>
        </div>
      </div>
    </section>
  );
}
