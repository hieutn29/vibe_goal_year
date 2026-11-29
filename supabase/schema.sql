-- GoalYear – chạy toàn bộ file này trong Supabase SQL Editor (PRD.md mục 7).

create table if not exists goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  year int not null,
  title text not null,
  specific text not null,
  metric_name text not null,
  target_value numeric not null check (target_value > 0),
  unit text not null,
  achievable_note text,
  relevant_note text,
  deadline date not null,
  status text not null default 'active' check (status in ('active','paused','done')),
  created_at timestamptz not null default now()
);

create table if not exists checkins (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references goals(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  month int not null check (month between 1 and 12),
  current_value numeric not null,
  note text,
  created_at timestamptz not null default now(),
  unique (goal_id, month)
);

create table if not exists yearly_reviews (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null unique references goals(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  result text not null check (result in ('achieved','partial','missed')),
  lessons text,
  ai_summary text,
  created_at timestamptz not null default now()
);

-- Đếm số lần gọi AI mỗi người mỗi ngày (giới hạn quota, PRD mục 5).
create table if not exists ai_usage (
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  day date not null default current_date,
  count int not null default 0,
  primary key (user_id, day)
);

-- Cấp quyền cho người dùng đã đăng nhập (RLS bên dưới vẫn giới hạn theo từng user).
-- Project Supabase mới không tự cấp quyền cho bảng tạo bằng SQL.
grant select, insert, update, delete on goals, checkins, yearly_reviews, ai_usage to authenticated;

alter table goals enable row level security;
alter table checkins enable row level security;
alter table yearly_reviews enable row level security;
alter table ai_usage enable row level security;

create policy "own goals" on goals for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own checkins" on checkins for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own reviews" on yearly_reviews for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own ai usage" on ai_usage for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Hàm cho cron /api/keep-alive (giữ project gói Free không bị tạm dừng). Xem supabase/keep-alive.sql.
create or replace function public.keep_alive() returns timestamptz language sql stable as $$ select now() $$;
grant execute on function public.keep_alive() to anon, authenticated;
