import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { SetupNotice } from "@/components/ui";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getUser } from "@/lib/supabase/server";
import { safeNext } from "@/lib/safe-next";

export const metadata: Metadata = { title: "Đăng ký" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeNext((await searchParams).next);
  if (!isSupabaseConfigured) {
    return <div className="mx-auto max-w-md px-4 py-8 sm:py-12"><SetupNotice /></div>;
  }
  if (await getUser()) redirect(next);
  return <AuthForm mode="register" next={next} />;
}
