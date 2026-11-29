import Link from "next/link";
import { btn } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icon.svg" alt="" className="mx-auto h-16 w-16" />
      <h1 className="mt-6 text-page-title text-ink">Không tìm thấy trang</h1>
      <p className="mt-2 text-muted">Trang hoặc mục tiêu này không tồn tại, hoặc không thuộc tài khoản của bạn.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/" className={btn.secondary}>Trang chủ</Link>
        <Link href="/goals" className={btn.primary}>Mục tiêu của tôi</Link>
      </div>
    </div>
  );
}
