# PRD – GoalYear (Web mục tiêu năm SMART)

Ngày: 2026-11-29 · Hạn nộp đồ án: 29/11/2026 · Đây là file yêu cầu để Claude Code làm theo. Giao diện và thương hiệu xem `DESIGN.md`.

## 1. Tổng quan

GoalYear là website giúp người dùng đặt mục tiêu năm theo tiêu chí SMART, check-in hàng tháng và nhìn lại kết quả cuối năm. Đồ án vibe coding: dùng được thật, không bán hàng, có CRUD, lưu dữ liệu ở Supabase, dùng API ngoài miễn phí (OpenRouter).

- **Vấn đề:** mục tiêu năm thường mơ hồ, ít được theo dõi, cuối năm khó biết mình đã đạt được gì.
- **Người dùng:** cá nhân tự quản lý mục tiêu, đăng nhập bằng tài khoản thật.
- **Thành công khi:** người dùng tạo được mục tiêu SMART, check-in đều mỗi tháng và xem được bản tổng kết cuối năm.

## 2. Phạm vi

**Làm:** đăng nhập/đăng ký (Supabase Auth, email + mật khẩu); CRUD mục tiêu SMART; CRUD check-in hàng tháng; AI kiểm tra SMART; dashboard tiến độ; tổng kết cuối năm kèm tóm tắt AI; 3 trang giới thiệu (Home, About, Detail).

**Không làm:** app mobile native (web chỉ cần co giãn vừa điện thoại), chia sẻ mục tiêu, email/push nhắc nhở, thanh toán, quảng cáo, bán hàng.

## 3. Các trang (map với đề kiểm tra)

Mọi trang dùng chung thanh menu có logo và link tới các trang khác (đề trừ điểm nếu các trang không liên kết).

| Route | Trang | Nội dung | Ghi chú đề |
|---|---|---|---|
| `/` | Trang chủ (Home) | Hero + nút "Bắt đầu đặt mục tiêu"; **video YouTube nhúng** hướng dẫn đặt mục tiêu SMART; 5 thẻ tiêu chí SMART, mỗi thẻ một ví dụ; 3 bước cách hoạt động | Trang 1, nhúng YouTube |
| `/about` | Về chúng tôi (About Us) | Câu chuyện thương hiệu GoalYear, giải thích SMART, công nghệ dùng, thông tin tác giả đồ án | Trang 2 |
| `/goals/[id]` | Chi tiết mục tiêu (Detail) | Đủ 5 phần SMART, % tiến độ, biểu đồ check-in theo tháng, danh sách check-in (thêm/sửa/xoá), nút sửa/xoá mục tiêu | Trang 3 |
| `/login`, `/register` | Đăng nhập, đăng ký | Form email + mật khẩu | |
| `/goals` | Dashboard mục tiêu | Danh sách mục tiêu của năm, % tiến độ, nút "Thêm mục tiêu" | Cần đăng nhập |
| `/goals/new` | Tạo / sửa mục tiêu | Form SMART + nút "Kiểm tra bằng AI" | Cần đăng nhập |
| `/review` | Tổng kết cuối năm | Từng mục tiêu: đạt / đạt một phần / chưa đạt, bài học, tóm tắt AI | Cần đăng nhập |

Menu: Trang chủ · Về chúng tôi · Mục tiêu của tôi · Đăng nhập (hoặc Đăng xuất khi đã đăng nhập).

## 4. Tính năng và CRUD

Có 3 nhóm CRUD (đề cần ít nhất 2 chức năng insert/update/delete). Mỗi người dùng chỉ thấy và sửa dữ liệu của mình (RLS).

| Tính năng | User story | CRUD |
|---|---|---|
| Đăng nhập | Là người dùng, tôi đăng nhập để dữ liệu được lưu cả năm và dùng được trên mọi thiết bị | - |
| Mục tiêu SMART | Tôi tạo mục tiêu gồm: cụ thể, đo lường (chỉ số + giá trị đích + đơn vị), khả thi, liên quan, hạn chót; sửa, xoá, hoặc đánh dấu tạm dừng | Create, Read, Update, Delete |
| Check-in hàng tháng | Mỗi tháng tôi nhập giá trị hiện tại và ghi chú cho từng mục tiêu; sửa được nếu nhập sai | Create, Read, Update, Delete |
| AI kiểm tra SMART | Khi viết mục tiêu, tôi bấm nút để AI chấm từng tiêu chí và gợi ý viết lại | - |
| Dashboard | Tôi xem % tiến độ mỗi mục tiêu và biểu đồ theo tháng | Read |
| Tổng kết cuối năm | Cuối năm tôi đánh dấu từng mục tiêu, viết bài học và xem tóm tắt do AI viết | Create, Read, Update, Delete |

Quy tắc tính tiến độ: `% = current_value mới nhất / target_value × 100`, tối đa hiển thị 100%.

## 5. Tích hợp AI qua OpenRouter

OpenRouter là API ngoài của đồ án. Gọi từ server (Next.js route handler `app/api/ai/*`), tuyệt đối không để lộ API key ở trình duyệt.

| Route | Đầu vào | Đầu ra |
|---|---|---|
| `POST /api/ai/check-smart` | Nội dung một mục tiêu | JSON: điểm và lý do cho S, M, A, R, T; câu viết lại gợi ý |
| `POST /api/ai/year-summary` | Mục tiêu, check-in, bài học của năm | Đoạn nhận xét ngắn: đã đạt gì, còn thiếu gì, nên làm gì năm sau |

Yêu cầu bắt buộc:
- Endpoint: `https://openrouter.ai/api/v1/chat/completions`, key lấy từ `OPENROUTER_API_KEY`, tên model lấy từ biến môi trường `OPENROUTER_MODEL`. **Không tự bịa tên model**: chọn một model có hậu tố `:free` đang có trên trang models của OpenRouter tại thời điểm làm.
- Model miễn phí giới hạn lượt gọi và có thể đổi hoặc ngừng: khi lỗi hoặc hết lượt, web vẫn dùng bình thường và chỉ báo "AI tạm thời không khả dụng".
- Giới hạn số lần gọi AI mỗi người dùng mỗi ngày (ví dụ 20) để không hết quota.
- Mục tiêu cá nhân được gửi sang bên thứ ba: ghi rõ điều này ở gần nút AI.

## 6. Công nghệ

| Thành phần | Công nghệ |
|---|---|
| Web | Next.js (App Router), TypeScript, Tailwind CSS |
| Đăng nhập + dữ liệu | Supabase Auth (email + mật khẩu), Postgres, Row Level Security |
| API ngoài | OpenRouter |
| Biểu đồ | Recharts |
| Deploy | Vercel (đề chấp nhận GitHub Pages, Cloudflare, Render...) |

Biến môi trường (`.env.local`, **không commit**, có `.env.example` chỉ chứa tên biến):
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`.

## 7. Mô hình dữ liệu (Supabase)

Mỗi bảng có `user_id` tham chiếu `auth.users`. RLS chỉ cho đọc/ghi dòng có `user_id = auth.uid()`.

```sql
create table goals (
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

create table checkins (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references goals(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  month int not null check (month between 1 and 12),
  current_value numeric not null,
  note text,
  created_at timestamptz not null default now(),
  unique (goal_id, month)
);

create table yearly_reviews (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null unique references goals(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  result text not null check (result in ('achieved','partial','missed')),
  lessons text,
  ai_summary text,
  created_at timestamptz not null default now()
);

alter table goals enable row level security;
alter table checkins enable row level security;
alter table yearly_reviews enable row level security;

create policy "own goals" on goals for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own checkins" on checkins for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own reviews" on yearly_reviews for all using (user_id = auth.uid()) with check (user_id = auth.uid());
```

Ngoài ra thêm vài mục tiêu mẫu (seed) để demo, gắn với tài khoản demo.

## 8. Thứ tự làm cho Claude Code

Làm theo thứ tự, xong bước nào commit bước đó (commit nhỏ, tin nhắn rõ). Ưu tiên CRUD trước AI.

1. Tạo logo theo `DESIGN.md` (`public/logo.svg`) **trước khi** code giao diện.
2. Khởi tạo dự án Next.js + Tailwind, layout chung với menu, font và màu theo `DESIGN.md`.
3. Dựng 3 trang tĩnh: `/` (kèm video YouTube), `/about`, khung `/goals/[id]`; kiểm tra các link menu chạy đúng.
4. Kết nối Supabase: chạy SQL ở mục 7, đăng nhập/đăng ký, bảo vệ route cần đăng nhập.
5. CRUD mục tiêu (`/goals`, `/goals/new`, sửa, xoá).
6. CRUD check-in và trang chi tiết mục tiêu có biểu đồ.
7. Tích hợp OpenRouter: `check-smart` rồi `year-summary`.
8. Trang tổng kết `/review`.
9. Kiểm thử bằng hai tài khoản khác nhau (RLS), kiểm tra giao diện điện thoại.
10. Viết `README.md`, điền `PROMPTS.md`, push GitHub (Public), deploy Vercel.

## 9. Đối chiếu đề kiểm tra cuối khoá

| Yêu cầu đề | Điểm | Đáp ứng bằng |
|---|---|---|
| Ít nhất 3 trang: Home, About Us, Detail | 3 | `/`, `/about`, `/goals/[id]` |
| Dùng database (CSV, SQLite, Supabase) | 3 | Supabase Postgres |
| Ít nhất 2 chức năng insert/update/delete | 2 | CRUD mục tiêu, check-in, tổng kết |
| Nhúng Google Map hoặc YouTube | 0,5 | Video YouTube ở trang chủ |
| Dùng file .MD | 0,5 | `PRD.md`, `DESIGN.md`, `README.md`, `PROMPTS.md` |
| Push GitHub Public | 0,5 | Repo Public, không chứa file `.env` |
| Deploy | 0,5 | Vercel |
| Tránh trừ điểm | | Các trang liên kết qua menu; thương hiệu hư cấu GoalYear có logo tạo trước và dùng đúng logo đó |

## 10. Rủi ro

- Thiếu thời gian: nếu trễ, cắt dashboard xuống một biểu đồ đơn giản, giữ CRUD và AI.
- OpenRouter hết lượt hoặc model đổi: có thông báo lỗi và đổi model qua biến môi trường.
- Lỗi phân quyền: kiểm tra bằng hai tài khoản trước khi deploy.
- Lộ khoá: không commit `.env.local`; chỉ `NEXT_PUBLIC_*` được phép xuất hiện ở trình duyệt.
