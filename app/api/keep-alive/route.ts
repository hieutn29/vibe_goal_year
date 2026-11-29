import { createClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "@/lib/supabase/config";

// Supabase gói Free tạm dừng project sau 7 ngày không có hoạt động.
// Vercel Cron gọi route này mỗi ngày (xem vercel.json) để chạy một truy vấn nhẹ vào database.
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  // Nếu đặt biến CRON_SECRET trên Vercel, Vercel Cron tự gửi header "Authorization: Bearer <CRON_SECRET>".
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  if (!isSupabaseConfigured) {
    return NextResponse.json({ ok: false, error: "Supabase chưa được cấu hình" }, { status: 500 });
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  // Gọi hàm keep_alive() (supabase/keep-alive.sql): một truy vấn thật vào Postgres nhưng không đọc bảng nào.
  const { data, error } = await supabase.rpc("keep_alive");

  if (error) {
    return NextResponse.json({ ok: false, error: error.message || error.code }, { status: 500 });
  }
  return NextResponse.json({ ok: true, dbTime: data });
}
