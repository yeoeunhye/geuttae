-- 그때 5차: 관리자 비밀번호를 여러 번 틀리면 잠깐 막기 위한 칸 추가
-- Supabase 대시보드 > SQL Editor에 전체를 붙여 넣고 Run 하세요.
-- 이미 있는 방과 선택은 그대로 남고, 두 번 실행해도 괜찮습니다.

alter table public.rooms
  add column if not exists admin_fail_count smallint not null default 0, -- 이어서 틀린 횟수
  add column if not exists admin_locked_until timestamptz;               -- 이 시각까지 비밀번호를 받지 않음
