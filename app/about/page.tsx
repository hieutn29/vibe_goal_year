import type { Metadata } from "next";
import Link from "next/link";
import { btn, Card } from "@/components/ui";

export const metadata: Metadata = { title: "Về chúng tôi" };

const SMART = [
  ["S", "Specific", "Cụ thể: mục tiêu trả lời được câu hỏi “làm gì, ở đâu, như thế nào”."],
  ["M", "Measurable", "Đo lường được: có chỉ số, giá trị đích và đơn vị, ví dụ 500 km."],
  ["A", "Achievable", "Khả thi: dựa trên năng lực và thời gian thực tế của bạn."],
  ["R", "Relevant", "Liên quan: gắn với giá trị và kế hoạch lớn hơn của bạn."],
  ["T", "Time-bound", "Có hạn chót: biết rõ khi nào phải hoàn thành."],
];

const TECH = [
  ["Next.js", "Khung web React (App Router, TypeScript) cho cả giao diện và API phía server."],
  ["Tailwind CSS", "Dựng giao diện nhanh, nhất quán theo bộ màu GoalYear."],
  ["Supabase", "Đăng nhập email, cơ sở dữ liệu Postgres và Row Level Security để mỗi người chỉ thấy dữ liệu của mình."],
  ["OpenRouter", "Cổng gọi mô hình AI miễn phí để chấm SMART và viết tóm tắt cuối năm."],
  ["Recharts", "Vẽ biểu đồ tiến độ check-in theo tháng."],
  ["Vercel", "Triển khai website lên Internet."],
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-content px-4 py-8 sm:py-12">
      <h1 className="text-page-title text-ink">Về GoalYear</h1>
      <p className="mt-2 text-muted">Đặt mục tiêu rõ ràng, nhìn lại cả năm.</p>

      <section className="mt-10 grid gap-8 md:grid-cols-[1fr_280px] md:items-center">
        <div className="space-y-4 text-ink">
          <h2 className="text-section-title">Câu chuyện thương hiệu</h2>
          <p>
            Mỗi dịp đầu năm, rất nhiều người viết ra danh sách mục tiêu: đọc nhiều sách hơn, chạy bộ đều hơn, tiết kiệm
            nhiều hơn. Nhưng chỉ vài tuần sau, danh sách ấy bị quên, và đến tháng 12 thì khó biết mình thật sự đã đi được
            bao xa.
          </p>
          <p>
            <strong>GoalYear</strong> ra đời để giải quyết đúng vấn đề đó. Chúng tôi tin rằng một mục tiêu tốt cần{" "}
            <em>rõ ràng ngay từ đầu</em>, <em>được nhắc lại mỗi tháng</em> và <em>được nhìn lại một cách trung thực</em>{" "}
            vào cuối năm. Biểu tượng bia ngắm với chấm vàng ở giữa nhắc bạn luôn hướng về đích.
          </p>
        </div>
        <div className="flex justify-center rounded-card border border-line bg-card p-6 shadow-soft sm:p-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="Logo GoalYear" className="w-full max-w-[220px]" />
        </div>
      </section>

      <section className="mt-14">
        <h2 className="text-section-title text-ink">SMART là gì?</h2>
        <p className="mt-2 max-w-3xl text-muted">
          SMART là cách viết mục tiêu được dùng phổ biến trong công việc và đời sống. Một mục tiêu SMART đáp ứng đủ 5 tiêu
          chí dưới đây — GoalYear có AI giúp bạn kiểm tra từng tiêu chí.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SMART.map(([l, en, vi]) => (
            <Card key={l} className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-white">
                {l}
              </span>
              <div>
                <p className="font-bold text-ink">{en}</p>
                <p className="text-caption text-muted">{vi}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="mt-14">
        <h2 className="text-section-title text-ink">Công nghệ sử dụng</h2>
        <div className="mt-6 overflow-hidden rounded-card border border-line bg-card">
          {TECH.map(([name, desc], i) => (
            <div key={name} className={`flex flex-col gap-1 px-5 py-4 sm:flex-row sm:gap-6 sm:px-6 ${i ? "border-t border-line" : ""}`}>
              <span className="w-36 shrink-0 font-semibold text-primary">{name}</span>
              <span className="text-muted">{desc}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14">
        <h2 className="text-section-title text-ink">Tác giả</h2>
        <Card className="mt-6">
          <p className="text-ink">
            GoalYear là <strong>đồ án cuối khoá vibe coding</strong> năm 2026. Thương hiệu GoalYear là thương hiệu hư cấu
            do tác giả đồ án đặt ra, không bán hàng và không thu phí.
          </p>
          <ul className="mt-4 space-y-1 text-caption text-muted">
            <li>Tác giả: <em>Trần Ngọc Hiếu</em></li>
            <li>Lớp / khoá: <em>KHTN_AVC1_317C7N</em></li>
            <li>Mã nguồn: <em>https://github.com/hieutn29/vibe_goal_year</em></li>
          </ul>
        </Card>
      </section>

      <div className="mt-12 flex flex-wrap gap-3">
        <Link href="/goals/new" className={btn.primary}>Bắt đầu đặt mục tiêu</Link>
        <Link href="/" className={btn.secondary}>Về trang chủ</Link>
      </div>
    </div>
  );
}
