-- 그때 5차 수정: 관리자 비밀번호 잠금을 방 전체가 아니라 틀린 기기만 막도록 바꾸기
-- Supabase 대시보드 > SQL Editor에 전체를 붙여 넣고 Run 하세요.
-- 방, 참여자, 선택은 그대로 남고, 두 번 실행해도 괜찮습니다.

begin;

-- 방마다, 기기마다(그리고 IP마다) 틀린 횟수
create table if not exists public.admin_attempts (
  room_code      text not null references public.rooms (code) on delete cascade,
  client         text not null,           -- 기기 또는 IP를 알아볼 수 없게 바꾼 값
  fail_count     smallint not null,
  last_failed_at timestamptz not null,
  primary key (room_code, client)
);

-- 다른 테이블처럼 브라우저용 공개 키는 막고 서버만 허용
alter table public.admin_attempts enable row level security;
revoke all on public.admin_attempts from anon, authenticated;
grant select, insert, update, delete on public.admin_attempts to service_role;

-- 0002에서 만든 방 전체 잠금용 칸은 이제 쓰지 않는다
alter table public.rooms
  drop column if exists admin_fail_count,
  drop column if exists admin_locked_until;

commit;
