import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ToastProvider } from "@/components/Toast";
import { getUser } from "@/lib/supabase/server";

const font = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "GoalYear – Đặt mục tiêu rõ ràng, nhìn lại cả năm", template: "%s · GoalYear" },
  description: "Đặt mục tiêu năm theo tiêu chí SMART, check-in hàng tháng và tổng kết cuối năm.",
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = { themeColor: "#0F766E" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  return (
    <html lang="vi" className={font.variable}>
      <body className="flex min-h-screen flex-col font-sans">
        <ToastProvider>
          <Header email={user?.email ?? null} />
          <main className="flex-1">{children}</main>
          <Footer />
        </ToastProvider>
      </body>
    </html>
  );
}
