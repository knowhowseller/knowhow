export default function NotFound() {
  return (
    <div className="card">
      <h1 className="text-lg font-semibold">페이지를 찾을 수 없습니다.</h1>
      <p className="text-sm text-slate-600">주소를 확인하거나 홈으로 이동하세요.</p>
      <a className="btn mt-4" href="/">홈으로</a>
    </div>
  );
}
