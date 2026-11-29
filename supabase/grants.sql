-- Chạy file này nếu đã chạy schema.sql bản cũ và gặp lỗi "permission denied" (42501).
grant select, insert, update, delete on goals, checkins, yearly_reviews, ai_usage to authenticated;
