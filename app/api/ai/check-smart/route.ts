import { NextResponse } from "next/server";
import { AiError, AI_UNAVAILABLE, aiErrorResponse, chat, extractJson, requireUserWithQuota } from "@/lib/openrouter";
import type { SmartCheckResult, SmartKey } from "@/lib/types";

const KEYS: SmartKey[] = ["S", "M", "A", "R", "T"];

const SYSTEM = `Bạn là huấn luyện viên đặt mục tiêu theo tiêu chí SMART.
Chấm mục tiêu người dùng gửi theo 5 tiêu chí, mỗi tiêu chí điểm từ 1 đến 5:
S (Specific - cụ thể), M (Measurable - đo lường được), A (Achievable - khả thi), R (Relevant - liên quan), T (Time-bound - có hạn chót).
Chỉ trả về đúng một object JSON, không thêm chữ nào khác, theo mẫu:
{"S":{"score":4,"reason":"..."},"M":{"score":3,"reason":"..."},"A":{"score":4,"reason":"..."},"R":{"score":5,"reason":"..."},"T":{"score":5,"reason":"..."},"rewrite":"..."}
"reason" là một câu ngắn bằng tiếng Việt. "rewrite" là một câu mục tiêu viết lại cho đủ SMART, bằng tiếng Việt.`;

function str(v: unknown, max = 2000) {
  return typeof v === "string" ? v.slice(0, max) : "";
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const goal = {
      title: str(body.title, 200),
      specific: str(body.specific),
      metric: `${str(body.metric_name, 200)}: ${str(body.target_value, 50)} ${str(body.unit, 50)}`,
      achievable: str(body.achievable_note),
      relevant: str(body.relevant_note),
      deadline: str(body.deadline, 20),
    };
    if (!goal.title && !goal.specific) {
      return NextResponse.json({ error: "Hãy nhập tên hoặc mô tả mục tiêu trước" }, { status: 400 });
    }

    await requireUserWithQuota();

    const content = await chat(
      [
        { role: "system", content: SYSTEM },
        {
          role: "user",
          content: `Tên mục tiêu: ${goal.title}
Cụ thể (S): ${goal.specific}
Đo lường (M): ${goal.metric}
Khả thi (A): ${goal.achievable || "(chưa ghi)"}
Liên quan (R): ${goal.relevant || "(chưa ghi)"}
Hạn chót (T): ${goal.deadline || "(chưa ghi)"}`,
        },
      ],
      { json: true }
    );

    const raw = extractJson(content) as Record<string, { score?: unknown; reason?: unknown } | unknown>;
    const result = { rewrite: str(raw.rewrite) } as SmartCheckResult;
    for (const k of KEYS) {
      const item = raw[k] as { score?: unknown; reason?: unknown } | undefined;
      const score = Math.round(Number(item?.score));
      if (!item || !Number.isFinite(score)) throw new AiError(AI_UNAVAILABLE);
      result[k] = { score: Math.max(1, Math.min(5, score)), reason: str(item.reason, 500) };
    }
    return NextResponse.json(result);
  } catch (err) {
    return aiErrorResponse(err);
  }
}
