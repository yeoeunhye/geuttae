-- 그때 탭 구조: 방 메모, 투표했는지, 확정한 약속 날짜를 담을 칸 추가
-- Supabase 대시보드 > SQL Editor에 전체를 붙여 넣고 Run 하세요.
-- 있던 방, 참여자, 선택은 그대로 남고, 두 번 실행해도 괜찮습니다.

begin;

-- 1) 방: 메모와 확정한 날짜. 비어 있어도 된다.
alter table public.rooms
  add column if not exists memo           text check (char_length(memo) <= 200),
  add column if not exists confirmed_date date,
  add column if not exists confirmed_part text check (confirmed_part in ('am', 'pm', 'day'));

-- 확정한 날짜와 시간대는 둘 다 있거나 둘 다 비어 있어야 한다
alter table public.rooms drop constraint if exists rooms_confirmed_both;
alter table public.rooms add constraint rooms_confirmed_both
  check ((confirmed_date is null) = (confirmed_part is null));

-- 2) 참여자: "적용하기"를 처음 누른 시각. 비어 있으면 아직 투표하지 않은 사람
alter table public.participants
  add column if not exists voted_at timestamptz;

commit;
