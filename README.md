# 그때

친구들 약속 날짜를 모아 주는 웹 서비스. 서비스 내용과 작업 순서는 [docs/SPEC.md](docs/SPEC.md)에 있다.

## 내 컴퓨터에서 실행하기

1. `npm install`
2. `.env.local.example`을 복사해 `.env.local`을 만들고 Supabase 값을 채운다.
3. Supabase SQL Editor에서 `supabase/migrations/0001_init.sql`을 한 번 실행한다.
4. `npm run dev` 후 http://localhost:3000 을 연다.
