# DESIGN – GoalYear

File này mô tả thương hiệu và giao diện để Claude Code dựng web nhất quán. Yêu cầu sản phẩm xem `PRD.md`.

## 1. Thương hiệu

- **Tên:** GoalYear (thương hiệu hư cấu, do tác giả đồ án đặt).
- **Lĩnh vực:** công cụ đặt mục tiêu năm theo SMART, check-in hàng tháng, tổng kết cuối năm.
- **Giọng điệu:** thân thiện, ngắn gọn, đi thẳng vào việc, tiếng Việt.
- **Slogan:** "Đặt mục tiêu rõ ràng, nhìn lại cả năm."

## 2. Logo (tạo trước, dùng đúng file này ở mọi nơi)

Logo gồm biểu tượng bia ngắm (3 vòng, chấm giữa màu vàng) và chữ "GoalYear". Lưu thành `public/logo.svg`, dùng ở menu, footer và favicon. Không đổi hình, không dùng logo khác.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 64" role="img" aria-label="GoalYear">
  <circle cx="32" cy="32" r="26" fill="none" stroke="#0F766E" stroke-width="5"/>
  <circle cx="32" cy="32" r="14" fill="none" stroke="#0F766E" stroke-width="5"/>
  <circle cx="32" cy="32" r="5" fill="#F59E0B"/>
  <text x="72" y="42" font-family="Be Vietnam Pro, Arial, sans-serif" font-size="30" font-weight="700" fill="#0F172A">Goal<tspan fill="#0F766E">Year</tspan></text>
</svg>
```

Favicon: chỉ phần biểu tượng bia ngắm (hình vuông 64×64, bỏ chữ), lưu `public/icon.svg`.

## 3. Màu sắc

| Vai trò | Mã màu | Dùng cho |
|---|---|---|
| Chủ đạo | `#0F766E` | Nút chính, link, thanh tiến độ |
| Nhấn | `#F59E0B` | Điểm nhấn, huy hiệu, chấm giữa logo |
| Nền | `#F8FAFC` | Nền trang |
| Thẻ | `#FFFFFF` | Nền thẻ, form |
| Chữ chính | `#0F172A` | Tiêu đề, nội dung |
| Chữ phụ | `#475569` | Mô tả, ghi chú |
| Viền | `#E2E8F0` | Viền thẻ, đường kẻ |
| Thành công | `#16A34A` | Mục tiêu đạt |
| Cảnh báo | `#D97706` | Đạt một phần |
| Lỗi | `#DC2626` | Chưa đạt, lỗi form |

Cấu hình các màu này trong `tailwind.config` thay vì gõ mã màu rải rác.

## 4. Chữ

- Font: **Be Vietnam Pro** (Google Fonts, hỗ trợ tiếng Việt), dự phòng `system-ui`.
- Tiêu đề trang 32/40 đậm; tiêu đề phần 24/32 đậm; nội dung 16/24; chú thích 14/20.

## 5. Bố cục chung

- Chiều rộng nội dung tối đa 1100px, căn giữa; khoảng cách theo bội số của 8px.
- Bo góc thẻ 12px, viền 1px, bóng rất nhẹ; nút bo 8px.
- **Thanh menu (mọi trang):** logo bên trái (bấm về `/`); link Trang chủ, Về chúng tôi, Mục tiêu của tôi; bên phải nút Đăng nhập / Đăng xuất. Trên điện thoại thu thành menu bấm mở.
- **Footer:** logo nhỏ, các link menu, dòng "Đồ án vibe coding · 2026".
- Giao diện co giãn tốt từ 360px (điện thoại) tới màn hình rộng.

## 6. Các trang

| Trang | Bố cục |
|---|---|
| `/` Home | Hero hai cột (chữ + nút "Bắt đầu đặt mục tiêu" bên trái, hình minh hoạ bia ngắm bên phải) → khối video YouTube nhúng bằng iframe tỉ lệ 16:9, có tiêu đề "Học cách đặt mục tiêu SMART trong vài phút" → 5 thẻ S-M-A-R-T → 3 bước "Đặt mục tiêu, check-in hàng tháng, nhìn lại cuối năm" → kêu gọi hành động |
| `/about` | Tiêu đề + câu chuyện thương hiệu → giải thích SMART → công nghệ dùng (Next.js, Supabase, OpenRouter) → thông tin tác giả |
| `/goals` | Lưới thẻ mục tiêu: tên, thanh tiến độ %, hạn chót, huy hiệu trạng thái; nút "Thêm mục tiêu" nổi bật |
| `/goals/new` | Form một cột, nhóm theo 5 chữ S-M-A-R-T, nút "Kiểm tra bằng AI" mở khung kết quả bên dưới (điểm từng tiêu chí + gợi ý viết lại) |
| `/goals/[id]` | Đầu trang: tên + trạng thái + thanh tiến độ; hai cột: bên trái 5 phần SMART, bên phải biểu đồ đường check-in theo tháng; dưới là bảng check-in có nút sửa/xoá và form thêm check-in |
| `/review` | Thẻ cho từng mục tiêu: chọn đạt / đạt một phần / chưa đạt (màu theo mục 3), ô bài học, khung "Tóm tắt của AI" |

## 7. Thành phần dùng lại

- **Button:** chính (nền chủ đạo, chữ trắng), phụ (viền), nguy hiểm (nền lỗi, cho xoá).
- **Card:** thẻ trắng, viền, bo 12px.
- **ProgressBar:** nền viền, phần đầy màu chủ đạo, hiện số %.
- **Badge trạng thái:** đang làm (chủ đạo), tạm dừng (chữ phụ), hoàn thành (thành công).
- **Hộp xác nhận** trước mọi thao tác xoá.
- **Thông báo:** toast ngắn khi lưu thành công hoặc lỗi.

## 8. Trạng thái và truy cập

- Mọi danh sách có trạng thái rỗng ("Chưa có mục tiêu, hãy tạo mục tiêu đầu tiên") và trạng thái đang tải.
- Form báo lỗi ngay dưới từng ô, bằng tiếng Việt.
- Nút AI khi lỗi hoặc hết lượt: hiện "AI tạm thời không khả dụng", không chặn việc lưu.
- Độ tương phản chữ đủ đọc; có `alt` cho ảnh; iframe video có `title`.
