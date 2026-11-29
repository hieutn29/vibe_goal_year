import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-card">
      <div className="mx-auto flex max-w-content flex-col gap-6 px-4 py-8 md:flex-row md:items-center md:justify-between">
        <div>
          <Link href="/" aria-label="GoalYear – về trang chủ">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.svg" alt="GoalYear" className="h-7 w-auto" />
          </Link>
          <p className="mt-2 text-caption text-muted">Đặt mục tiêu rõ ràng, nhìn lại cả năm.</p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-caption text-muted">
          <Link href="/" className="hover:text-primary">Trang chủ</Link>
          <Link href="/about" className="hover:text-primary">Về chúng tôi</Link>
          <Link href="/goals" className="hover:text-primary">Mục tiêu của tôi</Link>
          <Link href="/review" className="hover:text-primary">Tổng kết năm</Link>
        </nav>
        <p className="text-caption text-muted">Đồ án vibe coding · 2026</p>
      </div>
    </footer>
  );
}
