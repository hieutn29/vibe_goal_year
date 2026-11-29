# GoalYear

Website đặt mục tiêu năm theo tiêu chí SMART, check-in hàng tháng và tổng kết cuối năm. Đồ án cuối khoá vibe coding.

- Link website: https://vibe-goal-year.vercel.app/
- Link GitHub: https://github.com/hieutn29/vibe_goal_year
- Tài khoản demo: demo@goalyear.app - demo@123
## Mô tả dự án

- **Lĩnh vực:** Công cụ quản lý mục tiêu cá nhân.
- **Thương hiệu:** GoalYear (hư cấu), logo ở `public/logo.svg`.
- **Người dùng:** cá nhân muốn đặt và theo dõi mục tiêu cả năm.

## Các trang

| Trang | Đường dẫn | Mô tả |
|---|---|---|
| Trang chủ | `/` | Giới thiệu, video YouTube hướng dẫn SMART |
| Về chúng tôi | `/about` | Thương hiệu, công nghệ, tác giả |
| Chi tiết mục tiêu | `/goals/[id]` | 5 phần SMART, biểu đồ và danh sách check-in |
| Mục tiêu của tôi | `/goals` | Dashboard, cần đăng nhập |
| Tạo / sửa mục tiêu | `/goals/new` | Form SMART + kiểm tra bằng AI |
| Tổng kết năm | `/review` | Kết quả, bài học, tóm tắt AI |
| Đăng nhập / đăng ký | `/login`, `/register` | Supabase Auth |

## Chức năng

- Đăng ký, đăng nhập, đăng xuất.
- CRUD mục tiêu SMART.
- CRUD check-in hàng tháng, tự tính % tiến độ.
- AI kiểm tra mục tiêu có đủ SMART không và gợi ý viết lại (OpenRouter).
- Biểu đồ tiến độ theo tháng.
- Tổng kết cuối năm kèm tóm tắt do AI viết.
- Video YouTube nhúng ở trang chủ.

## Công nghệ

Next.js (App Router), TypeScript, Tailwind CSS, Supabase (Auth + Postgres + RLS), OpenRouter, Recharts, Vercel.

## Chạy trên máy

```bash
npm install
cp .env.example .env.local   # rồi điền giá trị thật
npm run dev                  # mở http://localhost:3000
```

Biến môi trường (xem `.env.example`; không commit `.env.local`):

| Biến | Ý nghĩa |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL project Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon key của Supabase |
| `OPENROUTER_API_KEY` | API key OpenRouter (chỉ dùng ở server) |
| `OPENROUTER_MODEL` | Tên model `:free` trên OpenRouter |

### Chuẩn bị Supabase

1. Tạo project trên [supabase.com](https://supabase.com), lấy URL và anon key ở *Project Settings → API*.
2. Mở *SQL Editor*, chạy toàn bộ `supabase/schema.sql` (4 bảng `goals`, `checkins`, `yearly_reviews`, `ai_usage` kèm RLS).
3. (Tuỳ chọn) Đăng ký tài khoản `demo@goalyear.app` trên web, rồi chạy `supabase/seed.sql` để có 3 mục tiêu mẫu.
4. Muốn đăng ký xong dùng ngay, tắt *Confirm email* ở *Authentication → Providers → Email*.

### Chọn model OpenRouter

Vào [openrouter.ai/models](https://openrouter.ai/models), lọc giá *Free*, chép tên một model có đuôi `:free` vào `OPENROUTER_MODEL`. Nếu thiếu key/model hoặc model lỗi, web vẫn chạy và chỉ báo "AI tạm thời không khả dụng". Mỗi tài khoản được 20 lượt AI/ngày.

## Các file .md

| File | Chức năng |
|---|---|
| `PRD.md` | Tài liệu yêu cầu sản phẩm: mục tiêu, trang, tính năng, dữ liệu, thứ tự làm. Claude Code đọc để biết làm gì |
| `DESIGN.md` | Tài liệu thiết kế: thương hiệu, logo, màu, font, bố cục. Claude Code đọc để giao diện nhất quán |
| `README.md` | Giới thiệu repo và hướng dẫn chạy, deploy |
| `PROMPTS.md` | Thứ tự các prompt trong conversation và kết quả từng prompt (dùng cho báo cáo) |

## Deploy

Deploy trên Vercel: import repo GitHub, khai báo 4 biến môi trường ở trên, bấm Deploy.

## Cấu trúc thư mục

```
app/                  # Các trang (App Router) và API route
  api/ai/check-smart  # POST: AI chấm SMART
  api/ai/year-summary # POST: AI tóm tắt cuối năm
  goals/              # Dashboard, tạo mới, chi tiết [id], sửa [id]/edit
  review/             # Tổng kết năm
components/           # Header, Footer, GoalForm, CheckinSection, ReviewCard, ProgressChart, Toast, ConfirmDialog…
lib/                  # Supabase client, OpenRouter, tính tiến độ, kiểu dữ liệu
supabase/             # schema.sql (bảng + RLS), seed.sql (dữ liệu mẫu)
public/               # logo.svg, icon.svg
middleware.ts         # Làm mới session, chặn trang cần đăng nhập
```
