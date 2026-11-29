import Link from "next/link";
import { btn } from "@/components/ui";

const YOUTUBE_ID = "jc5cKTYQG5o"; // "How to Set SMART GOALS (with specific examples)"

const SMART = [
  { letter: "S", name: "Specific – Cụ thể", desc: "Nói rõ bạn sẽ làm gì.", example: "“Đọc sách 30 phút mỗi tối” thay vì “đọc nhiều hơn”." },
  { letter: "M", name: "Measurable – Đo lường được", desc: "Có con số để biết mình đang ở đâu.", example: "Đích: 24 cuốn sách trong năm." },
  { letter: "A", name: "Achievable – Khả thi", desc: "Thách thức nhưng vừa sức.", example: "Năm ngoái đọc 12 cuốn, năm nay nhân đôi." },
  { letter: "R", name: "Relevant – Liên quan", desc: "Gắn với điều bạn thật sự quan tâm.", example: "Để mở rộng kiến thức nghề nghiệp." },
  { letter: "T", name: "Time-bound – Có hạn chót", desc: "Đặt mốc thời gian rõ ràng.", example: "Hoàn thành trước 31/12/2026." },
];

const STEPS = [
  { title: "Đặt mục tiêu", desc: "Viết mục tiêu theo 5 tiêu chí SMART, để AI chấm điểm và gợi ý viết lại cho rõ hơn." },
  { title: "Check-in hàng tháng", desc: "Mỗi tháng nhập con số hiện tại và ghi chú. GoalYear tự tính % và vẽ biểu đồ." },
  { title: "Nhìn lại cuối năm", desc: "Đánh dấu đạt / đạt một phần / chưa đạt, viết bài học và đọc tóm tắt do AI viết." },
];

function TargetIllustration() {
  return (
    <svg viewBox="0 0 320 320" className="h-auto w-full max-w-[240px] sm:max-w-[300px] md:max-w-[340px]" role="img" aria-label="Hình minh hoạ bia ngắm GoalYear">
      <circle cx="160" cy="160" r="150" fill="#CCFBF1" />
      <circle cx="160" cy="160" r="118" fill="none" stroke="#0F766E" strokeWidth="18" />
      <circle cx="160" cy="160" r="70" fill="none" stroke="#0F766E" strokeWidth="18" />
      <circle cx="160" cy="160" r="24" fill="#F59E0B" />
      <path d="M160 160 L268 52" stroke="#0F172A" strokeWidth="8" strokeLinecap="round" />
      <path d="M268 52 l-4 -26 l22 -6 l-4 22 l22 -6 l-6 22 Z" fill="#F59E0B" />
      <g fontFamily="Be Vietnam Pro, Arial, sans-serif" fontWeight="700" fontSize="20" fill="#0F172A">
        <rect x="14" y="40" width="70" height="34" rx="8" fill="#FFFFFF" stroke="#E2E8F0" />
        <text x="49" y="63" textAnchor="middle">2026</text>
        <rect x="216" y="250" width="92" height="34" rx="8" fill="#FFFFFF" stroke="#E2E8F0" />
        <text x="262" y="273" textAnchor="middle" fill="#0F766E">87%</text>
      </g>
    </svg>
  );
}

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="mx-auto grid max-w-content items-center gap-8 px-4 py-10 sm:py-12 md:grid-cols-2 md:gap-10 md:py-20">
        <div>
          <span className="inline-flex rounded-full bg-accent-light px-3 py-1 text-caption font-semibold text-warning">
            Công cụ mục tiêu năm theo SMART
          </span>
          <h1 className="mt-4 text-[30px] font-bold leading-[38px] text-ink sm:text-[36px] sm:leading-[44px] md:text-[44px] md:leading-[52px]">
            Đặt mục tiêu rõ ràng, <span className="text-primary">nhìn lại cả năm.</span>
          </h1>
          <p className="mt-4 text-body text-muted">
            GoalYear giúp bạn biến những dự định mơ hồ thành mục tiêu SMART, check-in mỗi tháng để không bỏ quên, và
            cuối năm biết chính xác mình đã đạt được gì.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href="/goals/new" className={`${btn.primary} px-6 py-3 text-body`}>
              Bắt đầu đặt mục tiêu
            </Link>
            <Link href="/about" className={`${btn.secondary} px-6 py-3 text-body`}>
              Tìm hiểu thêm
            </Link>
          </div>
        </div>
        <div className="flex justify-center">
          <TargetIllustration />
        </div>
      </section>

      {/* Video */}
      <section className="bg-card py-12 sm:py-16">
        <div className="mx-auto max-w-content px-4">
          <h2 className="text-center text-section-title text-ink">Học cách đặt mục tiêu SMART trong vài phút</h2>
          <p className="mx-auto mt-2 max-w-2xl text-center text-muted">
            Xem video ngắn dưới đây trước khi viết mục tiêu đầu tiên của bạn.
          </p>
          <div className="mx-auto mt-8 aspect-video w-full max-w-3xl overflow-hidden rounded-card border border-line shadow-soft">
            <iframe
              className="h-full w-full"
              src={`https://www.youtube-nocookie.com/embed/${YOUTUBE_ID}`}
              title="Video hướng dẫn đặt mục tiêu SMART"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* SMART */}
      <section className="mx-auto max-w-content px-4 py-12 sm:py-16">
        <h2 className="text-center text-section-title text-ink">5 tiêu chí SMART</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {SMART.map((s) => (
            <div key={s.letter} className="rounded-card border border-line bg-card p-5 shadow-soft">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-xl font-bold text-white">
                {s.letter}
              </div>
              <h3 className="mt-4 font-bold text-ink">{s.name}</h3>
              <p className="mt-1 text-caption text-muted">{s.desc}</p>
              <p className="mt-3 rounded-btn bg-accent-light px-3 py-2 text-caption text-ink">{s.example}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Steps */}
      <section className="bg-card py-12 sm:py-16">
        <div className="mx-auto max-w-content px-4">
          <h2 className="text-center text-section-title text-ink">Cách GoalYear hoạt động</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="rounded-card border border-line p-5 sm:p-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent font-bold text-ink">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-lg font-bold text-ink">{s.title}</h3>
                <p className="mt-2 text-muted">{s.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-content px-4 py-12 sm:py-16">
        <div className="rounded-card bg-primary px-5 py-10 text-center text-white sm:px-6 sm:py-12">
          <h2 className="text-section-title">Năm nay, hãy để mục tiêu của bạn thật rõ ràng</h2>
          <p className="mx-auto mt-2 max-w-xl text-primary-light">Miễn phí, chỉ cần một tài khoản email.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/register"
              className="inline-flex items-center rounded-btn bg-accent px-6 py-3 font-semibold text-ink hover:bg-amber-400"
            >
              Tạo tài khoản
            </Link>
            <Link
              href="/goals"
              className="inline-flex items-center rounded-btn border border-white/40 px-6 py-3 font-semibold text-white hover:bg-white/10"
            >
              Xem mục tiêu của tôi
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
