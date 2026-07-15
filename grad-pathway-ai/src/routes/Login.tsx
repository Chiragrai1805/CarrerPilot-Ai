import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useRef } from "react";
import {
  Bot, Mail, Lock, User, Eye, EyeOff, ArrowRight,
  AlertCircle, CheckCircle2, ArrowLeft, Loader2
} from "lucide-react";

export const Route = createFileRoute("/Login")({
  head: () => ({ meta: [{ title: "Sign in — CareerPilot AI" }] }),
  component: LoginPage,
});

type Mode = "login" | "signup" | "verify-otp" | "forgot-email" | "forgot-otp";

const API = "http://127.0.0.1:8000";

function LoginPage() {
  const navigate = useNavigate();

  const [mode, setMode]       = useState<Mode>("login");
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Fields
  const [name, setName]                     = useState("");
  const [email, setEmail]                   = useState("");
  const [password, setPassword]             = useState("");
  const [confirmPass, setConfirmPass]       = useState("");
  const [newPassword, setNewPassword]       = useState("");
  const [showPass, setShowPass]             = useState(false);

  // OTP
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const otpRefs       = useRef<(HTMLInputElement | null)[]>([]);

  const otpString = otp.join("");

  const reset = () => { setError(null); setSuccess(null); };

  const go = (m: Mode) => { reset(); setMode(m); setOtp(["","","","","",""]); };

  // ── OTP Input ─────────────────────────────────────────────────────
  const onOtpChange = (i: number, v: string) => {
    if (!/^\d*$/.test(v)) return;
    const next = [...otp];
    next[i] = v.slice(-1);
    setOtp(next);
    if (v && i < 5) otpRefs.current[i + 1]?.focus();
  };

  const onOtpKey = (i: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[i] && i > 0)
      otpRefs.current[i - 1]?.focus();
  };

  // ── API call helper ───────────────────────────────────────────────
  const call = async (endpoint: string, body: object) => {
    const res  = await fetch(`${API}${endpoint}`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || "Something went wrong.");
    return data;
  };

  // ── Handlers ─────────────────────────────────────────────────────

  // LOGIN
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault(); reset();
    if (!email || !password) { setError("Please enter email and password."); return; }
    setLoading(true);
    try {
      const data = await call("/auth/login", { email, password });
      localStorage.setItem("authToken", data.token);
      localStorage.setItem("userName",  data.user.name);
      localStorage.setItem("userEmail", data.user.email);
      navigate({ to: "/dashboard" });
    } catch (err: any) { setError(err.message); }
    finally { setLoading(false); }
  };

  // SIGNUP
  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault(); reset();
    if (!name || !email || !password || !confirmPass) {
      setError("Please fill in all fields."); return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters."); return;
    }
    if (password !== confirmPass) {
      setError("Passwords do not match."); return;
    }
    setLoading(true);
    try {
      await call("/auth/signup", { name, email, password });
      setSuccess(`Verification code sent to ${email}`);
      setMode("verify-otp");
    } catch (err: any) { setError(err.message); }
    finally { setLoading(false); }
  };

  // VERIFY OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault(); reset();
    if (otpString.length !== 6) { setError("Enter the complete 6-digit code."); return; }
    setLoading(true);
    try {
      const data = await call("/auth/verify-otp", { email, otp: otpString });
      localStorage.setItem("authToken", data.token);
      localStorage.setItem("userName",  data.user.name);
      localStorage.setItem("userEmail", data.user.email);
      navigate({ to: "/dashboard" });
    } catch (err: any) { setError(err.message); }
    finally { setLoading(false); }
  };

  // RESEND OTP
  const handleResend = async () => {
    reset(); setLoading(true);
    try {
      await call("/auth/resend-otp", { email });
      setSuccess("New code sent to your email.");
      setOtp(["","","","","",""]);
      otpRefs.current[0]?.focus();
    } catch (err: any) { setError(err.message); }
    finally { setLoading(false); }
  };

  // FORGOT — send OTP
  const handleForgotSend = async (e: React.FormEvent) => {
    e.preventDefault(); reset();
    if (!email) { setError("Please enter your email."); return; }
    setLoading(true);
    try {
      await call("/auth/forgot-password", { email });
      setSuccess(`Reset code sent to ${email}`);
      setMode("forgot-otp");
    } catch (err: any) { setError(err.message); }
    finally { setLoading(false); }
  };

  // RESET PASSWORD
  const handleResetPass = async (e: React.FormEvent) => {
    e.preventDefault(); reset();
    if (otpString.length !== 6) { setError("Enter the complete 6-digit code."); return; }
    if (newPassword.length < 8) { setError("Password must be at least 8 characters."); return; }
    setLoading(true);
    try {
      await call("/auth/reset-password", {
        email, otp: otpString, new_password: newPassword
      });
      setSuccess("Password reset! Please sign in.");
      go("login");
      setNewPassword("");
    } catch (err: any) { setError(err.message); }
    finally { setLoading(false); }
  };

  // ══════════════════════════════════════════════════════════════════
  // RENDER
  // ══════════════════════════════════════════════════════════════════
  return (
    <div
      className="min-h-screen w-full flex items-center justify-center px-4 py-12"
      style={{ background: "#080C12" }}
    >
      {/* Ambient glows */}
      <div style={{
        position: "fixed", top: "-120px", left: "50%", transform: "translateX(-50%)",
        width: "700px", height: "500px", borderRadius: "50%", pointerEvents: "none",
        background: "radial-gradient(circle, rgba(79,143,255,0.18) 0%, transparent 70%)",
      }} />
      <div style={{
        position: "fixed", bottom: "-80px", right: "-80px",
        width: "400px", height: "400px", borderRadius: "50%", pointerEvents: "none",
        background: "radial-gradient(circle, rgba(124,92,255,0.12) 0%, transparent 70%)",
      }} />

      <div className="relative w-full max-w-[420px]">

        {/* ── Brand ─────────────────────────────────────────────────── */}
        <div className="flex flex-col items-center mb-8">
          <div
            className="h-14 w-14 rounded-2xl grid place-items-center mb-5 shadow-lg"
            style={{ background: "linear-gradient(135deg,#4F8FFF,#7C5CFF)" }}
          >
            <Bot className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            CareerPilot <span style={{ color: "#4F8FFF" }}>AI</span>
          </h1>
          <p className="text-sm mt-1" style={{ color: "#6B7280" }}>Your AI placement mentor</p>
        </div>

        {/* ── Card ──────────────────────────────────────────────────── */}
        <div style={{
          background: "rgba(15,22,35,0.85)",
          border: "1px solid #1C2333",
          borderRadius: "20px",
          backdropFilter: "blur(20px)",
          padding: "32px",
          boxShadow: "0 25px 50px rgba(0,0,0,0.5)",
        }}>

          {/* Alerts */}
          {error && (
            <div className="flex items-start gap-2.5 mb-5 p-3.5 rounded-xl text-sm"
              style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", color: "#F87171" }}>
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
              {error}
            </div>
          )}
          {success && (
            <div className="flex items-start gap-2.5 mb-5 p-3.5 rounded-xl text-sm"
              style={{ background: "rgba(52,211,153,0.08)", border: "1px solid rgba(52,211,153,0.2)", color: "#34D399" }}>
              <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
              {success}
            </div>
          )}

          {/* ── LOGIN ───────────────────────────────────────────────── */}
          {mode === "login" && (
            <>
              <h2 className="text-[18px] font-semibold text-white mb-1">Welcome back</h2>
              <p className="text-sm mb-6" style={{ color: "#6B7280" }}>Sign in to continue your placement journey</p>

              <form onSubmit={handleLogin} className="space-y-4">
                <Field icon={Mail} type="email" label="Email address"
                  placeholder="you@college.edu" value={email} onChange={setEmail} />
                <PassField label="Password" value={password} onChange={setPassword}
                  show={showPass} toggle={() => setShowPass(p => !p)} />

                <div className="flex justify-end -mt-1">
                  <button type="button" onClick={() => go("forgot-email")}
                    className="text-xs transition hover:opacity-80" style={{ color: "#4F8FFF" }}>
                    Forgot password?
                  </button>
                </div>

                <SubmitBtn loading={loading} label="Sign in" />
              </form>

              <Divider />
              <p className="text-center text-sm" style={{ color: "#6B7280" }}>
                Don't have an account?{" "}
                <button onClick={() => go("signup")}
                  className="font-semibold transition hover:opacity-80" style={{ color: "#4F8FFF" }}>
                  Create one
                </button>
              </p>
            </>
          )}

          {/* ── SIGNUP ──────────────────────────────────────────────── */}
          {mode === "signup" && (
            <>
              <h2 className="text-[18px] font-semibold text-white mb-1">Create account</h2>
              <p className="text-sm mb-6" style={{ color: "#6B7280" }}>
                Start building your placement plan today
              </p>

              <form onSubmit={handleSignup} className="space-y-4">
                <Field icon={User} type="text" label="Full name"
                  placeholder="Aarav Sharma" value={name} onChange={setName} />
                <Field icon={Mail} type="email" label="Email address"
                  placeholder="you@college.edu" value={email} onChange={setEmail} />
                <PassField label="Password" value={password} onChange={setPassword}
                  show={showPass} toggle={() => setShowPass(p => !p)} hint="At least 8 characters" />
                <PassField label="Confirm password" value={confirmPass} onChange={setConfirmPass}
                  show={showPass} toggle={() => setShowPass(p => !p)} />

                <SubmitBtn loading={loading} label="Create account" />
              </form>

              <Divider />
              <p className="text-center text-sm" style={{ color: "#6B7280" }}>
                Already have an account?{" "}
                <button onClick={() => go("login")}
                  className="font-semibold transition hover:opacity-80" style={{ color: "#4F8FFF" }}>
                  Sign in
                </button>
              </p>
            </>
          )}

          {/* ── VERIFY OTP (signup) ──────────────────────────────────── */}
          {mode === "verify-otp" && (
            <>
              <BackBtn onClick={() => go("signup")} />
              <h2 className="text-[18px] font-semibold text-white mb-1 mt-1">Check your email</h2>
              <p className="text-sm mb-6" style={{ color: "#6B7280" }}>
                We sent a 6-digit code to{" "}
                <span style={{ color: "#E5E7EB" }}>{email}</span>
              </p>

              <form onSubmit={handleVerifyOtp} className="space-y-5">
                <OtpRow otp={otp} refs={otpRefs} onChange={onOtpChange} onKeyDown={onOtpKey} />
                <SubmitBtn loading={loading} label="Verify email" />
              </form>

              <Divider />
              <p className="text-center text-sm" style={{ color: "#6B7280" }}>
                Didn't receive a code?{" "}
                <button onClick={handleResend} disabled={loading}
                  className="font-semibold transition hover:opacity-80" style={{ color: "#4F8FFF" }}>
                  Resend
                </button>
              </p>
            </>
          )}

          {/* ── FORGOT — enter email ─────────────────────────────────── */}
          {mode === "forgot-email" && (
            <>
              <BackBtn onClick={() => go("login")} label="Back to sign in" />
              <h2 className="text-[18px] font-semibold text-white mb-1 mt-1">Forgot password?</h2>
              <p className="text-sm mb-6" style={{ color: "#6B7280" }}>
                Enter your email and we'll send you a reset code
              </p>

              <form onSubmit={handleForgotSend} className="space-y-4">
                <Field icon={Mail} type="email" label="Email address"
                  placeholder="you@college.edu" value={email} onChange={setEmail} />
                <SubmitBtn loading={loading} label="Send reset code" />
              </form>
            </>
          )}

          {/* ── FORGOT — OTP + new password ─────────────────────────── */}
          {mode === "forgot-otp" && (
            <>
              <BackBtn onClick={() => go("forgot-email")} />
              <h2 className="text-[18px] font-semibold text-white mb-1 mt-1">Set new password</h2>
              <p className="text-sm mb-6" style={{ color: "#6B7280" }}>
                Enter the code sent to{" "}
                <span style={{ color: "#E5E7EB" }}>{email}</span> and choose a new password
              </p>

              <form onSubmit={handleResetPass} className="space-y-5">
                <OtpRow otp={otp} refs={otpRefs} onChange={onOtpChange} onKeyDown={onOtpKey} />
                <PassField label="New password" value={newPassword} onChange={setNewPassword}
                  show={showPass} toggle={() => setShowPass(p => !p)} hint="At least 8 characters" />
                <SubmitBtn loading={loading} label="Reset password" />
              </form>
            </>
          )}

        </div>

        <p className="text-center text-xs mt-6" style={{ color: "#374151" }}>
          By continuing, you agree to CareerPilot AI's Terms &amp; Privacy Policy.
        </p>
      </div>
    </div>
  );
}

// ── Sub-components ─────────────────────────────────────────────────────

function Field({ icon: Icon, type, label, placeholder, value, onChange }: {
  icon: any; type: string; label: string;
  placeholder: string; value: string; onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-medium mb-1.5" style={{ color: "#9CA3AF" }}>{label}</label>
      <div className="relative">
        <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: "#4B5563" }} />
        <input
          type={type}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          style={{
            width: "100%", background: "#080C12",
            border: "1px solid #1C2333", borderRadius: "12px",
            padding: "10px 14px 10px 40px", fontSize: "14px",
            color: "#fff", outline: "none", transition: "border-color .15s",
          }}
          onFocus={e => (e.target.style.borderColor = "#4F8FFF88")}
          onBlur={e  => (e.target.style.borderColor = "#1C2333")}
        />
      </div>
    </div>
  );
}

function PassField({ label, value, onChange, show, toggle, hint }: {
  label: string; value: string; onChange: (v: string) => void;
  show: boolean; toggle: () => void; hint?: string;
}) {
  return (
    <div>
      <label className="block text-xs font-medium mb-1.5" style={{ color: "#9CA3AF" }}>{label}</label>
      <div className="relative">
        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: "#4B5563" }} />
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder="••••••••"
          style={{
            width: "100%", background: "#080C12",
            border: "1px solid #1C2333", borderRadius: "12px",
            padding: "10px 40px 10px 40px", fontSize: "14px",
            color: "#fff", outline: "none", transition: "border-color .15s",
          }}
          onFocus={e => (e.target.style.borderColor = "#4F8FFF88")}
          onBlur={e  => (e.target.style.borderColor = "#1C2333")}
        />
        <button type="button" onClick={toggle}
          className="absolute right-3.5 top-1/2 -translate-y-1/2 transition hover:opacity-80"
          style={{ color: "#4B5563" }}>
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {hint && <p className="text-[11px] mt-1.5" style={{ color: "#4B5563" }}>{hint}</p>}
    </div>
  );
}

function OtpRow({ otp, refs, onChange, onKeyDown }: {
  otp: string[];
  refs: React.MutableRefObject<(HTMLInputElement | null)[]>;
  onChange: (i: number, v: string) => void;
  onKeyDown: (i: number, e: React.KeyboardEvent) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-medium mb-2" style={{ color: "#9CA3AF" }}>
        Verification code
      </label>
      <div className="flex gap-2">
        {otp.map((digit, i) => (
          <input
            key={i}
            ref={el => { refs.current[i] = el; }}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={e => onChange(i, e.target.value)}
            onKeyDown={e => onKeyDown(i, e)}
            style={{
              flex: 1, height: "52px", textAlign: "center",
              fontSize: "20px", fontWeight: 600,
              background: "#080C12", border: "1px solid #1C2333",
              borderRadius: "12px", color: "#fff", outline: "none",
              transition: "border-color .15s",
            }}
            onFocus={e => (e.target.style.borderColor = "#4F8FFF")}
            onBlur={e  => (e.target.style.borderColor = digit ? "#4F8FFF66" : "#1C2333")}
          />
        ))}
      </div>
    </div>
  );
}

function SubmitBtn({ loading, label }: { loading: boolean; label: string }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="w-full flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
      style={{ background: "linear-gradient(135deg,#4F8FFF,#7C5CFF)" }}
    >
      {loading
        ? <Loader2 className="h-4 w-4 animate-spin" />
        : <>{label} <ArrowRight className="h-4 w-4" /></>
      }
    </button>
  );
}

function BackBtn({ onClick, label = "Back" }: { onClick: () => void; label?: string }) {
  return (
    <button onClick={onClick}
      className="flex items-center gap-1.5 text-xs mb-4 transition hover:opacity-80"
      style={{ color: "#6B7280" }}>
      <ArrowLeft className="h-3.5 w-3.5" /> {label}
    </button>
  );
}

function Divider() {
  return <div className="my-5 h-px w-full" style={{ background: "#1C2333" }} />;
}