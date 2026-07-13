import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Eye, EyeOff, Lock, Mail, Shield } from "lucide-react";

export default function Login() {
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("isLoggedIn", "true");
    navigate("/");
  };

  return (
    <div className="min-h-screen flex" dir="rtl" style={{ fontFamily: "'Tajawal','Inter',sans-serif", background: "#040d1a" }}>
      {/* Right branding panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-12 relative overflow-hidden"
        style={{ background: "linear-gradient(135deg,rgba(0,201,167,0.12),rgba(13,148,136,0.06))", borderLeft: "1px solid rgba(0,201,167,0.15)" }}>
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-20" style={{ background: "radial-gradient(circle,#00c9a7,transparent 70%)", filter: "blur(80px)", transform: "translate(30%,-30%)" }} />
        <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full opacity-10" style={{ background: "radial-gradient(circle,#3b82f6,transparent 70%)", filter: "blur(60px)", transform: "translate(-30%,30%)" }} />
        <div className="relative">
          <Link to="/" className="flex items-center gap-2">
            <span className="font-bold text-white text-xl">مرسى</span>
          </Link>
        </div>
        <div className="relative space-y-6">
          <h2 className="text-3xl font-black text-white leading-tight">
            أهلاً بعودتك.<br />
            <span style={{ background: "linear-gradient(135deg,#00c9a7,#3b82f6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>سيولتك تحت السيطرة.</span>
          </h2>
          <p className="text-base leading-relaxed" style={{ color: "#7a92b8" }}>
            راقب مؤشراتك المالية، اكتشف المخاطر مبكراً، واتخذ قراراتك بثقة تامة بمساعدة الذكاء الاصطناعي.
          </p>
          <div className="flex items-center gap-3 rounded-xl p-4" style={{ background: "rgba(0,201,167,0.08)", border: "1px solid rgba(0,201,167,0.2)" }}>
            <Shield size={20} style={{ color: "#00c9a7", flexShrink: 0 }} />
            <p className="text-sm" style={{ color: "#7a92b8" }}>تشفير وأمان متوافق مع المعايير المالية المؤسسية</p>
          </div>
        </div>
        <div className="relative">
          <p className="text-xs" style={{ color: "#7a92b8" }}>مرسى © 2026</p>
        </div>
      </div>

      {/* Left form panel */}
      <div className="flex-1 flex flex-col justify-center px-6 sm:px-12 lg:px-16 py-12">
        {/* Mobile logo */}
        <div className="lg:hidden mb-8">
          <Link to="/" className="flex items-center gap-2">
            <span className="font-bold text-white text-lg">مرسى</span>
          </Link>
        </div>

        <div className="w-full max-w-md mx-auto">
          <div className="mb-8 text-right">
            <h1 className="text-2xl font-black text-white mb-2">تسجيل الدخول</h1>
            <p className="text-sm" style={{ color: "#7a92b8" }}>
              ليس لديك حساب؟{" "}
              <a href="#" className="transition-colors" style={{ color: "#00c9a7" }}>إنشاء حساب مجاني</a>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div className="text-right">
              <label className="block text-sm font-medium mb-2 text-white">البريد الإلكتروني</label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@company.com"
                  className="w-full rounded-xl px-4 py-3 pr-11 text-sm outline-none transition-all"
                  style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#f0f4ff" }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(0,201,167,0.5)")}
                  onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)")}
                />
                <Mail size={16} className="absolute top-1/2 -translate-y-1/2 right-3.5" style={{ color: "#7a92b8" }} />
              </div>
            </div>

            {/* Password */}
            <div className="text-right">
              <label className="block text-sm font-medium mb-2 text-white">كلمة المرور</label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl px-4 py-3 pr-11 text-sm outline-none transition-all"
                  style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#f0f4ff" }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(0,201,167,0.5)")}
                  onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)")}
                />
                <Lock size={16} className="absolute top-1/2 -translate-y-1/2 right-3.5" style={{ color: "#7a92b8" }} />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute top-1/2 -translate-y-1/2 left-3.5">
                  {showPass ? <EyeOff size={16} style={{ color: "#7a92b8" }} /> : <Eye size={16} style={{ color: "#7a92b8" }} />}
                </button>
              </div>
            </div>

            {/* Remember + Forgot */}
            <div className="flex items-center justify-between">
              <a href="#" className="text-sm transition-colors" style={{ color: "#00c9a7" }}>نسيت كلمة المرور؟</a>
              <label className="flex items-center gap-2 cursor-pointer">
                <span className="text-sm" style={{ color: "#7a92b8" }}>تذكّرني</span>
                <div
                  className="w-4 h-4 rounded flex items-center justify-center cursor-pointer transition-all"
                  style={{ background: remember ? "#00c9a7" : "rgba(255,255,255,0.08)", border: remember ? "1px solid #00c9a7" : "1px solid rgba(255,255,255,0.2)" }}
                  onClick={() => setRemember(!remember)}
                >
                  {remember && <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4L3.5 6.5L9 1" stroke="#040d1a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                </div>
              </label>
            </div>

            {/* Submit */}
            <button type="submit" className="w-full py-3.5 rounded-xl font-bold text-base transition-all hover:scale-[1.02]"
              style={{ background: "linear-gradient(135deg,#00c9a7,#0d9488)", color: "#040d1a", boxShadow: "0 0 30px rgba(0,201,167,0.25)" }}>
              دخول إلى مرسى
            </button>

            {/* Divider */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.1)" }} />
              <span className="text-sm" style={{ color: "#7a92b8" }}>أو</span>
              <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.1)" }} />
            </div>

            {/* Demo */}
            <Link to="/upload" className="block w-full py-3.5 rounded-xl font-bold text-base text-center transition-all hover:scale-[1.02]"
              style={{ border: "1px solid rgba(0,201,167,0.35)", color: "#00c9a7" }}>
              تجربة بيانات تجريبية بدون تسجيل
            </Link>
          </form>
        </div>
      </div>
    </div>
  );
}
