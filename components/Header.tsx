"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { btn } from "./ui";

const LINKS = [
  { href: "/", label: "Trang chủ" },
  { href: "/about", label: "Về chúng tôi" },
  { href: "/goals", label: "Mục tiêu của tôi" },
  { href: "/review", label: "Tổng kết năm" },
];

export function Header({ email }: { email: string | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  async function logout() {
    await createClient().auth.signOut();
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  const authButton = email ? (
    <button type="button" onClick={logout} className={btn.secondary}>
      Đăng xuất
    </button>
  ) : (
    <Link href="/login" className={btn.primary} onClick={() => setOpen(false)}>
      Đăng nhập
    </Link>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-card/95 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-content items-center justify-between px-4">
        <Link href="/" aria-label="GoalYear – về trang chủ" className="shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="GoalYear" className="h-8 w-auto sm:h-9" />
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`whitespace-nowrap rounded-btn px-2.5 py-2 text-caption font-medium transition-colors lg:px-3 ${
                isActive(l.href) ? "bg-primary-light text-primary-dark" : "text-muted hover:text-primary"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="hidden shrink-0 items-center gap-3 md:flex">
          {email && (
            <span className="hidden max-w-[180px] truncate text-caption text-muted lg:inline" title={email}>
              {email}
            </span>
          )}
          {authButton}
        </div>

        <button
          type="button"
          className="-mr-2 rounded-btn p-2 text-ink md:hidden"
          aria-label={open ? "Đóng menu" : "Mở menu"}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </nav>

      {open && (
        <div className="border-t border-line bg-card px-4 pb-4 md:hidden">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className={`block rounded-btn px-3 py-3 font-medium ${
                isActive(l.href) ? "bg-primary-light text-primary-dark" : "text-ink"
              }`}
            >
              {l.label}
            </Link>
          ))}
          <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
            <span className="min-w-0 truncate text-caption text-muted">{email ?? "Chưa đăng nhập"}</span>
            {authButton}
          </div>
        </div>
      )}
    </header>
  );
}
