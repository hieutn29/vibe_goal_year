import "server-only";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";
export const DAILY_AI_LIMIT = 20;
export const AI_UNAVAILABLE = "AI tạm thời không khả dụng";

export class AiError extends Error {
  constructor(message: string, public status = 503) {
    super(message);
  }
}

type Message = { role: "system" | "user"; content: string };

/** Gọi OpenRouter từ server. Key và model chỉ lấy từ biến môi trường. */
export async function chat(messages: Message[], opts: { json?: boolean } = {}) {
  const key = process.env.OPENROUTER_API_KEY;
  const model = process.env.OPENROUTER_MODEL;
  if (!key || !model) throw new AiError(AI_UNAVAILABLE);

  let res: Response;
  try {
    res = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        "X-Title": "GoalYear",
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.3,
        ...(opts.json ? { response_format: { type: "json_object" } } : {}),
      }),
      signal: AbortSignal.timeout(45_000),
    });
  } catch {
    throw new AiError(AI_UNAVAILABLE);
  }
  if (!res.ok) throw new AiError(AI_UNAVAILABLE);
  const data = await res.json().catch(() => null);
  const content: unknown = data?.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) throw new AiError(AI_UNAVAILABLE);
  return content.trim();
}

/** Lấy object JSON đầu tiên trong câu trả lời (model free hay bọc thêm ```json). */
export function extractJson(text: string): unknown {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) throw new AiError(AI_UNAVAILABLE);
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    throw new AiError(AI_UNAVAILABLE);
  }
}

/** Yêu cầu đăng nhập và tăng bộ đếm lượt gọi AI trong ngày. */
export async function requireUserWithQuota() {
  if (!isSupabaseConfigured) throw new AiError("Chưa cấu hình Supabase", 500);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new AiError("Bạn cần đăng nhập để dùng AI", 401);

  const day = new Date().toISOString().slice(0, 10);
  const { data: usage } = await supabase
    .from("ai_usage")
    .select("count")
    .eq("user_id", user.id)
    .eq("day", day)
    .maybeSingle();
  const count = usage?.count ?? 0;
  if (count >= DAILY_AI_LIMIT) {
    throw new AiError(`Bạn đã dùng hết ${DAILY_AI_LIMIT} lượt AI hôm nay, hãy thử lại vào ngày mai`, 429);
  }
  await supabase.from("ai_usage").upsert({ user_id: user.id, day, count: count + 1 });
  return { supabase, user };
}

export function aiErrorResponse(err: unknown) {
  if (err instanceof AiError) return NextResponse.json({ error: err.message }, { status: err.status });
  return NextResponse.json({ error: AI_UNAVAILABLE }, { status: 503 });
}
