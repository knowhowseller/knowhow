# 2~4단계: 구현/테스트/실행

## 구현
- 프론트: App Router 기반 페이지 및 폼 구성.
- 백엔드: Route Handler로 CRUD API 제공.
- DB: Prisma 스키마/시드 구성.

## 실행 방법
1. 의존성 설치
   ```bash
   npm install
   ```
2. 환경 변수 설정 (.env)
   ```bash
   DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/nfc_habit"
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="change-this-secret"
   ```
3. Prisma 마이그레이션
   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   ```
4. 시드 실행
   ```bash
   npm run seed
   ```
5. 개발 서버 실행
   ```bash
   npm run dev
   ```

## 테스트 실행 방법
```bash
npm run test
```

## 데모 계정
- 이메일: demo@example.com
- 비밀번호: password123
