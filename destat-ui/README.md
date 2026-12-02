# destat-ui

블록체인 설문조사 시스템 DESTAT의 프론트엔드 (React Router v7 + Tailwind + shadcn/ui).

## 실행

```bash
npm install
npm run dev   # http://localhost:5173
```

## 빌드

```bash
npm run build
npm run start
```

## Supabase

설문 이미지, 조회수, 응답 기록 같은 오프체인 데이터는 Supabase에 저장한다.
스키마는 `app/features/*/schema.ts`(drizzle), 마이그레이션은 `db/migration/`에 있다.

```bash
cp .env.example .env   # Supabase URL, publishable key, DATABASE_URL 입력
npm run db:migrate     # 테이블, RLS 정책, RPC 함수, images 버킷 생성
```
