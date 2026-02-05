# 1단계: 기획/설계

## A) 아키텍처 설명
- **Next.js 14 (App Router)**: UI와 API(Route Handlers)를 동일 코드베이스에서 제공.
- **JWT 세션(Access/Refresh)**: 이메일/비밀번호 로그인, 서버 컴포넌트에서 토큰 검증.
- **Prisma + PostgreSQL**: ORM으로 데이터 접근, SQL Injection 방지.
- **NFC 개인 링크**: User.publicTokenHash로 `/t/[token]` 접근을 지원 (원문 토큰은 저장하지 않음).
- **대시보드 계산 로직**: lib/metrics.ts에서 주간 달성률/연속일 계산.

## B) DB 스키마(Prisma)
- User, Goal, Plan, Habit, HabitLog을 사용.
- Plan은 YEAR/MONTH/WEEK/DAY 타입 제공(연/월은 모델만 포함).
- HabitLog는 habitId + date 유니크로 날짜별 체크를 보장.
- 자세한 스키마는 `prisma/schema.prisma` 참고.

## C) API 설계
- 인증
  - `POST /api/auth/register`
    - Request: `{ name, email, password }`
    - Response: `{ id, email, name }`
- 토큰
  - `GET /api/tokens`
    - Response: `{ publicToken }`
  - `POST /api/tokens` (재발급)
    - Response: `{ publicToken }`
- 목표
  - `GET /api/goals`
    - Response: `{ goals: Goal[] }`
  - `POST /api/goals`
    - Request: `{ title, description?, status, startDate, endDate }`
    - Response: `{ goal }`
  - `PATCH /api/goals/[id]`
  - `DELETE /api/goals/[id]`
- 계획
  - `GET /api/plans`
  - `POST /api/plans`
  - `PATCH /api/plans/[id]`
  - `DELETE /api/plans/[id]`
- 습관
  - `GET /api/habits`
  - `POST /api/habits`
  - `PATCH /api/habits/[id]`
  - `DELETE /api/habits/[id]`
- 체크 로그
  - `GET /api/habit-logs?start=...&end=...`
  - `POST /api/habit-logs`
    - Request: `{ habitId, date, completed, memo? }`
- 대시보드
  - `GET /api/dashboard`
    - Response: `{ todayPlans, habitSummaries, goalProgress }`

## D) 화면 목록 + 라우팅
- `/` 홈
- `/login` 로그인
- `/register` 회원가입
- `/dashboard` 대시보드
- `/goals` 목표 관리
- `/habits` 습관 관리 + 체크
- `/t/[token]` NFC 개인 링크

## MVP 이후 TODO
- 연/월 계획 UI 추가
- 월간 대시보드 상세 집계
- 공용 템플릿/공유 기능
