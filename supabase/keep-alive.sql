-- Hàm nhẹ để cron /api/keep-alive gọi mỗi ngày, giữ project Supabase gói Free không bị tạm dừng.
-- Không đọc bảng nào, chỉ trả về giờ của database. Chạy một lần trong SQL Editor.
create or replace function public.keep_alive()
returns timestamptz
language sql
stable
as $$ select now() $$;

grant execute on function public.keep_alive() to anon, authenticated;
