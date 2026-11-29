"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { btn, Card, FieldError, inputClass, Spinner } from "./ui";
import { useToast } from "./Toast";

type Mode = "login" | "register";

function translateError(msg: string) {
  if (/invalid login credentials/i.test(msg)) return "Email hoặc mật khẩu không đúng";
  if (/already registered|already exists/i.test(msg)) return "Email này đã được đăng ký";
  if (/email not confirmed/i.test(msg)) return "Email chưa được xác nhận, hãy kiểm tra hộp thư";
  if (/rate limit/i.test(msg)) return "Thao tác quá nhanh, hãy thử lại sau ít phút";
  return "Có lỗi xảy ra: " + msg;
}

export function AuthForm({ mode, next }: { mode: Mode; next: string }) {
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  function validate() {
    const e: Record<string, string> = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) e.email = "Email không hợp lệ";
    if (password.length < 6) e.password = "Mật khẩu cần ít nhất 6 ký tự";
    if (mode === "register" && confirm !== password) e.confirm = "Mật khẩu nhập lại không khớp";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    setFormError("");
    setInfo("");
    if (!validate()) return;
    setLoading(true);
    const supabase = createClient();
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return setFormError(translateError(error.message));
        toast("Đăng nhập thành công");
        router.push(next);
        router.refresh();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/login` },
        });
        if (error) return setFormError(translateError(error.message));
        if (data.session) {
          toast("Tạo tài khoản thành công");
          router.push(next);
          router.refresh();
        } else {
          setInfo("Đã tạo tài khoản. Hãy mở email để xác nhận, sau đó đăng nhập.");
        }
      }
    } catch {
      setFormError("Không kết nối được máy chủ, hãy thử lại");
    } finally {
      setLoading(false);
    }
  }

  const isLogin = mode === "login";
  return (
    <div className="mx-auto max-w-md px-4 py-8 sm:py-12">
      <Card>
        <h1 className="text-page-title text-ink">{isLogin ? "Đăng nhập" : "Đăng ký"}</h1>
        <p className="mt-1 text-caption text-muted">
          {isLogin ? "Tiếp tục theo dõi mục tiêu của bạn." : "Tạo tài khoản để lưu mục tiêu cả năm, trên mọi thiết bị."}
        </p>

        <form className="mt-6 space-y-4" onSubmit={onSubmit} noValidate>
          <div>
            <label htmlFor="email" className="mb-1 block text-caption font-semibold text-ink">Email</label>
            <input id="email" type="email" autoComplete="email" className={inputClass} value={email}
              onChange={(e) => setEmail(e.target.value)} placeholder="ban@vidu.com" />
            <FieldError message={errors.email} />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-caption font-semibold text-ink">Mật khẩu</label>
            <input id="password" type="password" autoComplete={isLogin ? "current-password" : "new-password"}
              className={inputClass} value={password} onChange={(e) => setPassword(e.target.value)} />
            <FieldError message={errors.password} />
          </div>
          {!isLogin && (
            <div>
              <label htmlFor="confirm" className="mb-1 block text-caption font-semibold text-ink">Nhập lại mật khẩu</label>
              <input id="confirm" type="password" autoComplete="new-password" className={inputClass} value={confirm}
                onChange={(e) => setConfirm(e.target.value)} />
              <FieldError message={errors.confirm} />
            </div>
          )}

          {formError && <p className="rounded-btn bg-danger-light px-3 py-2 text-caption text-danger">{formError}</p>}
          {info && <p className="rounded-btn bg-success-light px-3 py-2 text-caption text-success">{info}</p>}

          <button type="submit" className={`${btn.primary} w-full py-3`} disabled={loading}>
            {loading && <Spinner />}
            {isLogin ? "Đăng nhập" : "Tạo tài khoản"}
          </button>
        </form>

        <p className="mt-6 text-center text-caption text-muted">
          {isLogin ? "Chưa có tài khoản? " : "Đã có tài khoản? "}
          <Link
            href={`${isLogin ? "/register" : "/login"}${next !== "/goals" ? `?next=${encodeURIComponent(next)}` : ""}`}
            className="font-semibold text-primary hover:underline"
          >
            {isLogin ? "Đăng ký" : "Đăng nhập"}
          </Link>
        </p>
      </Card>
    </div>
  );
}
