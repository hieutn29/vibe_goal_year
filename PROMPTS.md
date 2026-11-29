# PROMPTS – Nhật ký prompt và kết quả (GoalYear)

Đề yêu cầu báo cáo ghi rõ thứ tự các prompt trong conversation và kết quả của từng prompt. Bảng dưới ghi các prompt của đồ án GoalYear.

| # | Prompt (tóm tắt) | Kết quả |
|---|---|---|
| 1 | Chốt ý tưởng: trang web cho phép đặt mục tiêu năm theo tiêu chí SMART, theo dõi hàng tháng và cuối năm nhìn lại đã đạt được gì | Chốt ý tưởng mới, đề xuất thêm AI kiểm tra SMART và hỏi các thông tin còn thiếu |
| 2 | Dùng OpenRouter làm API ngoài, đăng nhập thật, hạn nộp 29/11, công nghệ đơn giản vẫn dùng Supabase, cần một bản PRD ngắn | Tạo bản PRD trong doc: tổng quan, phạm vi, tính năng và CRUD, tích hợp OpenRouter, công nghệ, dữ liệu Supabase, kế hoạch 6 ngày |
| 3 | Đối chiếu file PRD với đề kiểm tra cuối khoá đính kèm | Bảng đối chiếu từng yêu cầu của đề; chỉ ra thiếu 3 trang, nhúng YouTube/Map, file .md, GitHub, thương hiệu và logo, báo cáo |
| 4 | Thêm trang Home vào PRD, nhúng video YouTube hướng dẫn đặt mục tiêu SMART | Thêm mục Trang chủ vào PRD gồm các khối của trang, kèm link video và mã nhúng iframe |
| 5 | Từ PRD, tạo các file MD để Claude Code hoàn thành dự án (thương hiệu GoalYear; gồm PRD, DESIGN, README, PROMPTS) | Tạo `PRD.md`, `DESIGN.md` (kèm logo SVG), `README.md`, `PROMPTS.md` |
| 6 | Dựa vào các file md, xây dựng website | Claude Code dựng toàn bộ web Next.js: logo, layout + menu, Home (video YouTube), About, đăng nhập/đăng ký Supabase, CRUD mục tiêu, CRUD check-in + biểu đồ, AI kiểm tra SMART và tóm tắt năm qua OpenRouter (giới hạn 20 lượt/ngày), trang tổng kết; thêm `supabase/schema.sql`, `supabase/seed.sql`; build thành công |
