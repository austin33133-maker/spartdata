"use client";



import { useState, useEffect, type FormEvent } from "react";

import { X, Loader2, Eye, EyeOff } from "lucide-react";

import { useAuth } from "@/lib/auth-context";

import { loginNewApi, registerNewApi } from "@/lib/newapi-auth";

import { TurnstileWidget, readTurnstileToken } from "@/components/platform/TurnstileWidget";

import { OAuthButtons } from "@/components/platform/OAuthButtons";

import { ShowcaseImage } from "@/components/platform/ShowcaseImage";

import { getFeaturedShowcase } from "@/lib/showcase";

import { useTranslations } from "@/lib/i18n";

import { DAILY_BONUS_QUOTA } from "@/lib/quota";

import type { AuthMode } from "@/lib/auth-modal-context";



interface AuthModalProps {

  open: boolean;

  mode: AuthMode;

  onClose: () => void;

  onModeChange: (mode: AuthMode) => void;

}



export function AuthModal({ open, mode, onClose, onModeChange }: AuthModalProps) {

  const { signIn } = useAuth();

  const { t, tf, locale } = useTranslations();

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [error, setError] = useState("");

  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  const [turnstileToken, setTurnstileToken] = useState<string | undefined>();

  const [turnstileLoading, setTurnstileLoading] = useState(true);

  const [turnstileActive, setTurnstileActive] = useState(false);

  const [website, setWebsite] = useState("");

  const [oauthCount, setOauthCount] = useState(0);
  const [emailVerification, setEmailVerification] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [codeSending, setCodeSending] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [codeCooldown, setCodeCooldown] = useState(0);

  const featured = getFeaturedShowcase(locale);



  useEffect(() => {

    if (!open || !turnstileActive) return;

    const sync = () => {

      const token = readTurnstileToken(turnstileToken);

      if (token && token !== turnstileToken) setTurnstileToken(token);

    };

    sync();

    const id = window.setInterval(sync, 400);

    return () => window.clearInterval(id);

  }, [open, turnstileToken, turnstileActive]);



  useEffect(() => {

    if (!open) return;

    setError("");

  }, [open, mode]);



  useEffect(() => {

    if (!open) return;

    let cancelled = false;

    fetch("/api/studio/auth/register-config", { cache: "no-store" })

      .then((r) => r.json())

      .then((body: { data?: { emailVerification?: boolean } }) => {

        if (!cancelled) setEmailVerification(body.data?.emailVerification === true);

      })

      .catch(() => {

        if (!cancelled) setEmailVerification(false);

      });

    return () => {

      cancelled = true;

    };

  }, [open]);



  useEffect(() => {

    if (codeCooldown <= 0) return;

    const id = window.setInterval(() => {

      setCodeCooldown((s) => (s <= 1 ? 0 : s - 1));

    }, 1000);

    return () => window.clearInterval(id);

  }, [codeCooldown]);



  useEffect(() => {

    if (!open || mode !== "register") return;

    setVerificationCode("");

    setCodeSent(false);

    setCodeCooldown(0);

  }, [open, mode, email]);



  if (!open) return null;



  const turnstileVerified = Boolean(readTurnstileToken(turnstileToken));
  const otpRegisterReady =
    mode === "register" && emailVerification && verificationCode.trim().length > 0;
  const turnstileRequired = mode === "register";
  // Unblock submit as soon as Turnstile token exists — do not wait on loading flag
  // (CF widget can show 成功 while React loading state is still true).
  // After sending email code, Turnstile token is consumed — OTP flow skips re-check.
  const turnstileBlocking =
    turnstileRequired && turnstileActive && !turnstileVerified && !otpRegisterReady;



  const sendVerificationCode = async () => {

    setError("");

    const ident = email.trim();

    if (!ident) {

      setError("请填写邮箱");

      return;

    }

    const token = readTurnstileToken(turnstileToken);

    if (turnstileActive && !token) {

      setError("请先完成人机验证，再发送验证码");

      return;

    }

    setCodeSending(true);

    try {

      const res = await fetch("/api/studio/auth/send-verification", {

        method: "POST",

        headers: { "Content-Type": "application/json" },

        credentials: "include",

        body: JSON.stringify({ email: ident, turnstileToken: token }),

      });

      const data = (await res.json().catch(() => ({}))) as { success?: boolean; message?: string };

      if (!res.ok || data.success === false) {

        throw new Error(data.message || "验证码发送失败");

      }

      setCodeSent(true);

      setCodeCooldown(60);

    } catch (err) {

      setError(err instanceof Error ? err.message : "验证码发送失败");

    } finally {

      setCodeSending(false);

    }

  };



  const handleSubmit = async (e: FormEvent) => {

    e.preventDefault();

    setError("");

    const ident = email.trim();

    if (!ident) {

      setError(mode === "login" ? "请输入邮箱" : "请填写邮箱");

      return;

    }

    if (!password) {

      setError("请输入密码");

      return;

    }

    const token = readTurnstileToken(turnstileToken);
    const otpRegisterReady =
      mode === "register" && emailVerification && verificationCode.trim().length > 0;

    if (mode === "register" && turnstileActive && !token && !otpRegisterReady) {
      setError("请先勾选上方人机验证，再点击注册");
      return;
    }

    if (mode === "register" && emailVerification && !verificationCode.trim()) {

      setError("请填写邮箱验证码");

      return;

    }

    setLoading(true);

    try {

      const session =

        mode === "login"

          ? await loginNewApi(ident, password, token)

          : await registerNewApi(ident, password, token, website, verificationCode);

      await signIn(session, { redirectAfterLogin: true });

      onClose();

    } catch (err) {

      const msg = err instanceof Error ? err.message : "Request failed";

      setError(
        msg === "Failed to fetch"
          ? "网络连接失败。请使用 https://www.spartdata.com 访问（不要用 spartdata.com），然后重试。"
          : msg.includes("Request failed (500)") || msg.includes("服务器暂时不可用")
            ? "登录服务暂时不可用，请稍后重试"
            : msg.includes("incorrect") || msg.includes("密码") || msg.includes("banned")
              ? "邮箱或密码错误，或账号已被禁用"
              : msg
      );

    } finally {

      setLoading(false);

    }

  };



  return (

    <div

      className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[6px]"

      onClick={onClose}

      role="dialog"

      aria-modal="true"

    >

      <div

        className="relative flex max-h-[min(720px,92vh)] w-full max-w-[880px] flex-col overflow-hidden rounded-[16px] border border-[var(--border)] bg-white shadow-premium-lg md:max-h-[min(640px,90vh)] md:flex-row"

        onClick={(e) => e.stopPropagation()}

      >

        <button

          type="button"

          onClick={onClose}

          className="btn-ghost absolute right-3 top-3 z-10 min-h-[40px] min-w-[40px] p-2 text-slate-400"

          aria-label="Close"

        >

          <X className="h-5 w-5" />

        </button>



        <div className="relative hidden w-[42%] overflow-hidden border-r border-[var(--border)] bg-[var(--bg-muted)] p-10 md:flex md:flex-col md:justify-between">

          <div className="relative">

            <div className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-surface)] bg-hermes text-base font-bold text-white">

              S

            </div>

            <p className="mt-6 text-[24px] font-semibold leading-tight tracking-tight text-ink">Spart Data</p>

            <p className="mt-2 text-[14px] text-slate-600">AI 创作 · 一键生成</p>

          </div>

          <div className="relative">

            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-hermes">

              Spart Studio

            </p>

            <h2 className="mt-3 text-xl font-semibold leading-snug tracking-tight text-ink">{t.auth.heroTitle}</h2>

            <p className="mt-3 text-sm leading-relaxed text-slate-600">{tf(t.auth.heroSub)}</p>

          </div>

          <div className="relative grid grid-cols-2 gap-3">

            {[

              tf(t.auth.perkDaily, { daily: String(DAILY_BONUS_QUOTA) }),

              t.auth.perkModels,

              t.auth.perkStorage,

              t.auth.perkApi,

            ].map((item) => (

              <div

                key={item}

                className="surface-panel bg-[var(--bg-base)] px-3 py-3 text-[12px] font-medium text-slate-700"

              >

                {item}

              </div>

            ))}

          </div>

          <div className="relative mt-6 overflow-hidden rounded-[var(--radius-surface)] ring-1 ring-[var(--border)]">

            <ShowcaseImage
              seed={featured.id}
              alt={featured.title}
              className="h-52 w-full"
            />

            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/50 to-transparent px-4 py-3">

              <p className="text-xs font-semibold text-white">{featured.title}</p>

            </div>

          </div>

        </div>



        <div className="flex min-h-0 w-full flex-1 flex-col overflow-y-auto px-8 py-8 md:w-[58%] md:px-10 md:py-10">

          <div className="mb-6 flex rounded-[var(--radius-button)] bg-[var(--bg-subtle)] p-1 ring-1 ring-[var(--border)]">

            {(["login", "register"] as const).map((tab) => (

              <button

                key={tab}

                type="button"

                onClick={() => {

                  if (tab === mode) return;

                  setError("");

                  onModeChange(tab);

                }}

                className={`flex-1 rounded-[var(--radius-button)] py-2.5 text-[13px] font-semibold transition duration-150 ${

                  mode === tab

                    ? "bg-white text-ink shadow-sm ring-1 ring-[var(--border)]"

                    : "text-slate-500 hover:text-slate-700"

                }`}

              >

                {tab === "login" ? t.auth.submitLogin : t.auth.submitRegister}

              </button>

            ))}

          </div>



          <div className="mb-6">

            <h1 className="text-[22px] font-semibold tracking-tight text-ink">

              {mode === "login" ? t.auth.loginTitle : t.auth.registerTitle}

            </h1>

            <p className="mt-1.5 text-[13px] text-slate-500">

              {mode === "login"

                ? t.auth.loginSub

                : emailVerification

                  ? t.auth.registerSubVerify

                  : t.auth.registerSub}

            </p>

          </div>



          <OAuthButtons

            disabled={loading || turnstileBlocking}

            onError={(msg) => setError(msg)}

            onProvidersLoaded={setOauthCount}

          />



          {oauthCount > 0 && (

          <div className="relative my-5">

            <div className="absolute inset-0 flex items-center">

              <div className="w-full border-t border-[var(--border)]" />

            </div>

            <div className="relative flex justify-center text-[11px] uppercase tracking-wide">

              <span className="bg-white px-3 text-slate-400">{t.auth.or}</span>

            </div>

          </div>

          )}



          <form onSubmit={handleSubmit} className="space-y-4">

            <div>

              <label className="mb-1.5 block text-[12px] font-medium text-slate-600">

                {t.auth.email}

              </label>

              <input

                type="email"

                value={email}

                onChange={(e) => setEmail(e.target.value)}

                required

                autoComplete="email"

                className="input-field"

              />

            </div>

            <div>

              <label className="mb-1.5 block text-[12px] font-medium text-slate-600">

                {t.auth.password}

              </label>

              <div className="relative">

                <input

                  type={showPassword ? "text" : "password"}

                  value={password}

                  onChange={(e) => setPassword(e.target.value)}

                  required

                  minLength={8}

                  autoComplete={mode === "login" ? "current-password" : "new-password"}

                  className="input-field pr-11"

                />

                <button

                  type="button"

                  onClick={() => setShowPassword((v) => !v)}

                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"

                  aria-label={showPassword ? "隐藏密码" : "显示密码"}

                >

                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}

                </button>

              </div>

            </div>

            {mode === "register" && (
              <TurnstileWidget
                resetKey="auth-modal"
                onToken={setTurnstileToken}
                onLoadingChange={setTurnstileLoading}
                onActiveChange={setTurnstileActive}
              />
            )}

            {mode === "register" && emailVerification && (

              <div>

                <label className="mb-1.5 block text-[12px] font-medium text-slate-600">

                  {t.auth.verificationCode}

                </label>

                <div className="flex gap-2">

                  <input

                    type="text"

                    inputMode="numeric"

                    autoComplete="one-time-code"

                    value={verificationCode}

                    onChange={(e) => setVerificationCode(e.target.value.replace(/\s/g, ""))}

                    required

                    maxLength={8}

                    placeholder="6 位验证码"

                    className="input-field min-w-0 flex-1"

                  />

                  <button

                    type="button"

                    disabled={codeSending || codeCooldown > 0 || turnstileBlocking}

                    onClick={() => void sendVerificationCode()}

                    className="btn-secondary shrink-0 min-h-[44px] border-hermes/20 bg-[var(--hermes-muted)] px-3 text-[12px] font-semibold text-hermes"

                  >

                    {codeSending

                      ? "..."

                      : codeCooldown > 0

                        ? tf(t.auth.resendIn, { seconds: String(codeCooldown) })

                        : t.auth.sendCode}

                  </button>

                </div>

                {codeSent && (

                  <p className="mt-1.5 text-[11px] text-emerald-600">{t.auth.codeSent}</p>

                )}

              </div>

            )}

            {mode === "register" && (

              <input

                type="text"

                name="website"

                value={website}

                onChange={(e) => setWebsite(e.target.value)}

                tabIndex={-1}

                autoComplete="off"

                aria-hidden="true"

                className="absolute left-[-9999px] h-0 w-0 opacity-0"

              />

            )}

            {error && (

              <p className="rounded-xl bg-red-50 px-3 py-2 text-[12px] text-red-600">{error}</p>

            )}

            <button

              type="submit"

              disabled={loading || turnstileBlocking}

              className="btn-primary w-full"

            >

              {loading && <Loader2 className="h-4 w-4 animate-spin" />}

              {turnstileBlocking && !loading

                ? turnstileLoading && !turnstileVerified

                  ? "人机验证加载中…"

                  : "请先完成人机验证"

                : mode === "login"

                  ? t.auth.submitLogin

                  : t.auth.submitRegister}

            </button>

          </form>

        </div>

      </div>

    </div>

  );

}


