-- Dữ liệu mẫu để demo.
-- B1: đăng ký tài khoản demo@goalyear.app trên web (hoặc Authentication > Add user).
-- B2: chạy file này trong Supabase SQL Editor.
do $$
declare
  demo uuid;
  g1 uuid; g2 uuid; g3 uuid;
begin
  select id into demo from auth.users where email = 'demo@goalyear.app';
  if demo is null then
    raise exception 'Chưa có tài khoản demo@goalyear.app';
  end if;

  insert into goals (user_id, year, title, specific, metric_name, target_value, unit, achievable_note, relevant_note, deadline, status)
  values (demo, 2026, 'Đọc 24 cuốn sách', 'Đọc sách phát triển bản thân và văn học, mỗi tối 30 phút trước khi ngủ', 'Số sách đã đọc', 24, 'cuốn', 'Trung bình 2 cuốn/tháng, năm ngoái đã đọc 12 cuốn', 'Mở rộng kiến thức, giảm thời gian lướt điện thoại', '2026-12-31', 'active')
  returning id into g1;

  insert into goals (user_id, year, title, specific, metric_name, target_value, unit, achievable_note, relevant_note, deadline, status)
  values (demo, 2026, 'Chạy bộ 500 km', 'Chạy bộ 3 buổi mỗi tuần ở công viên gần nhà', 'Tổng quãng đường', 500, 'km', 'Mỗi tuần khoảng 10 km là vừa sức', 'Cải thiện sức khoẻ tim mạch, chuẩn bị chạy half marathon', '2026-12-31', 'active')
  returning id into g2;

  insert into goals (user_id, year, title, specific, metric_name, target_value, unit, achievable_note, relevant_note, deadline, status)
  values (demo, 2026, 'Tiết kiệm 60 triệu', 'Tự động chuyển 5 triệu vào tài khoản tiết kiệm ngay ngày nhận lương', 'Số tiền tiết kiệm', 60, 'triệu đồng', 'Chiếm khoảng 25% thu nhập, đã cắt bớt chi tiêu ăn ngoài', 'Quỹ dự phòng 6 tháng chi tiêu', '2026-12-31', 'active')
  returning id into g3;

  insert into checkins (goal_id, user_id, month, current_value, note) values
    (g1, demo, 1, 2, 'Khởi đầu tốt'), (g1, demo, 2, 3, 'Tháng Tết bận'), (g1, demo, 3, 6, null),
    (g1, demo, 4, 8, null), (g1, demo, 5, 10, null), (g1, demo, 6, 12, 'Đúng tiến độ'),
    (g1, demo, 7, 13, null), (g1, demo, 8, 15, null), (g1, demo, 9, 17, null),
    (g1, demo, 10, 19, null), (g1, demo, 11, 21, 'Còn 3 cuốn'),
    (g2, demo, 1, 30, null), (g2, demo, 2, 55, null), (g2, demo, 3, 90, null),
    (g2, demo, 4, 120, 'Bị đau gối 2 tuần'), (g2, demo, 5, 140, null), (g2, demo, 6, 180, null),
    (g2, demo, 7, 215, null), (g2, demo, 8, 250, null), (g2, demo, 9, 290, null),
    (g2, demo, 10, 330, null), (g2, demo, 11, 365, null),
    (g3, demo, 1, 5, null), (g3, demo, 2, 8, 'Chi Tết nhiều'), (g3, demo, 3, 13, null),
    (g3, demo, 4, 18, null), (g3, demo, 5, 23, null), (g3, demo, 6, 28, null),
    (g3, demo, 7, 33, null), (g3, demo, 8, 38, null), (g3, demo, 9, 43, null),
    (g3, demo, 10, 48, null), (g3, demo, 11, 53, null);
end $$;
