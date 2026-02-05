# nfc-habit-webapp

NFC 태그(또는 URL)로 개인 페이지에 진입해 목표/습관을 관리하는 MVP입니다.

## 요구사항 체크리스트 (MVP)
- [x] 이메일/비밀번호 회원가입/로그인 (JWT Access/Refresh)
- [x] NFC 개인 토큰 발급 및 재발급 (해시 저장)
- [x] Goal/Plan(일/주) CRUD
- [x] Habit/HabitLog CRUD + 달성률/연속일 계산
- [x] 대시보드(주간/월간 요약)
- [x] Zod 유효성 검증 + 공통 응답 포맷

## 확장 TODO
- 결제 플랜(유료 기능)
- 그룹/코칭 기능
- 캘린더 연동
- 푸시 알림/리마인더

---

## 1) Node.js 설치 확인
```bash
node -v
npm -v
```

## 2) 환경 변수 설정
```bash
cp .env.example .env
```
`.env` 안의 `DATABASE_URL`, `AUTH_SECRET`, `REFRESH_SECRET` 값을 환경에 맞게 설정하세요.

## 3) PostgreSQL 준비 (Docker 예시)
```bash
docker run --name nfc-habit-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=nfc_habit -p 5432:5432 -d postgres:16
```

## 4) 설치/마이그레이션/시드/실행
```bash
npm install
npm run prisma:migrate
npm run seed
npm run dev
```

## 5) 접속 URL 및 테스트 계정
- 접속: http://localhost:3000
- 테스트 계정: `demo@example.com` / `password123`

## 6) 문제 발생 시 해결 팁 (3가지)
1. **포트 충돌**: `lsof -i :3000` 또는 `lsof -i :5432`로 점유 프로세스를 확인하세요.
2. **DB 연결 실패**: `.env`의 `DATABASE_URL`이 현재 DB 계정/포트와 일치하는지 확인하세요.
3. **마이그레이션 오류**: `prisma migrate reset` 후 다시 `npm run prisma:migrate`를 실행하세요.

---

## API 예시 (curl)
### 회원가입
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"홍길동","email":"hong@example.com","password":"password123"}'
```

### 로그인
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","password":"password123"}' \
  -c cookie.txt
```

### 토큰 재발급
```bash
curl -X POST http://localhost:3000/api/tokens/rotate \
  -b cookie.txt
```

### 습관 체크
```bash
curl -X POST http://localhost:3000/api/habits/{habitId}/check \
  -H "Content-Type: application/json" \
  -b cookie.txt \
  -d '{"date":"2024-06-10","completed":true,"memo":"운동 완료"}'
```

---

## 테스트
```bash
npm run test
```
