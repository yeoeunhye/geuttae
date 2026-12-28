-- 그때 1차: rooms, participants, selections 테이블 만들기
-- Supabase 대시보드 > SQL Editor에 전체를 붙여 넣고 한 번만 Run 하세요.
-- begin ~ commit 으로 묶여 있어서, 중간에 실패하면 아무것도 만들어지지 않습니다.

begin;

-- 1) 방
create table public.rooms (
  code                text primary key check (code ~ '^[A-Z0-9]{6,}$'),
  name                text not null check (btrim(name) <> ''),
  max_people          smallint not null check (max_people between 1 and 10),
  start_date          date not null,
  end_date            date not null,
  is_anonymous        boolean not null default false,
  split_half_day      boolean not null default false,
  deadline_at         timestamptz not null,
  closed_at           timestamptz,            -- 관리자가 종료한 시각. 비어 있으면 아직 종료 안 함
  admin_password_hash text not null,          -- 비밀번호 원문이 아니라 bcrypt 해시만 저장
  created_at          timestamptz not null default now(),
  check (start_date <= end_date)
);

-- 2) 참여자
create table public.participants (
  id         uuid primary key default gen_random_uuid(),
  room_code  text not null references public.rooms (code) on delete cascade,
  nickname   text not null check (btrim(nickname) <> ''),
  color      text not null,
  token      text not null unique,            -- 재입장용 비밀 토큰. 클라이언트로는 본인 것만 보냄
  created_at timestamptz not null default now(),
  unique (room_code, nickname),               -- 같은 방에서 닉네임 중복 불가
  unique (room_code, color)                   -- 같은 방에서 색 중복 불가(동시에 눌러도 한 명만 성공)
);

-- 3) 고른 날짜
create table public.selections (
  participant_id uuid not null references public.participants (id) on delete cascade,
  date           date not null,
  part           text not null check (part in ('am', 'pm', 'day')),
  primary key (participant_id, date, part)    -- 같은 칸을 두 번 저장할 수 없음
);

-- 4) 보안: 브라우저용 공개 키(anon, authenticated)는 전부 막고 서버만 허용
--    RLS를 켜고 정책을 만들지 않으면 공개 키로는 한 줄도 읽을 수 없습니다.
alter table public.rooms        enable row level security;
alter table public.participants enable row level security;
alter table public.selections   enable row level security;

revoke all on public.rooms, public.participants, public.selections from anon, authenticated;
grant select, insert, update, delete
  on public.rooms, public.participants, public.selections to service_role;

commit;
