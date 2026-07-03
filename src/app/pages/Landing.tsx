import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { Shield, Zap, TrendingUp, BarChart3, Lock, Globe, CheckCircle, ArrowLeft, Bot, AlertTriangle, Settings, LogOut } from "lucide-react"; // Globe kept for security section

const features = [
  { icon: Bot, title: "فهم ذكي بالعربية", desc: "تحليل ذكي ومساعد مالي يتحدث اللغة العربية ويفهم السياق المالي السعودي بعمق." },
  { icon: AlertTriangle, title: "إنذار مبكر للأزمات", desc: "يتنبأ بأزمات السيولة قبل وقوعها بـ 14-30 يوماً لتتصرف في الوقت المناسب." },
  { icon: TrendingUp, title: "توصيات قابلة للتنفيذ", desc: "خطوات عملية ومحددة لتحسين التدفق النقدي بدلاً من تقارير معقدة." },
  { icon: BarChart3, title: "لوحة تحكم فورية", desc: "تتبع مؤشرات السيولة لحظة بلحظة مع رسوم بيانية واضحة وسهلة القراءة." },
  { icon: Lock, title: "أمان لا يُخترق", desc: "تشفير وعزل تام لبياناتك." },
];

const steps = [
  { num: "١", title: "رفع البيانات", desc: "ارفع بياناتك المالية مباشرة بنقرة واحدة." },
  { num: "٢", title: "التحليل بالذكاء الاصطناعي", desc: "يحلل مرسى بياناتك ويكتشف الأنماط والمخاطر الخفية تلقائياً." },
  { num: "٣", title: "قرارات واثقة", desc: "استلم توصيات واضحة ومنبهات استباقية تمكنك من قيادة عملك بثقة." },
];

const benefits = [
  "تحسين متوسط هامش الربح بنسبة 14%",
  "تقليل خطر الأزمات النقدية المفاجئة",
  "اتخاذ قرارات مالية بناءً على بيانات دقيقة",
  "توفير ساعات من التحليل اليدوي أسبوعياً",
  "رؤية شاملة لكل تدفقاتك المالية",
  "دعم عربي كامل وفهم للسياق المحلي",
];

const securityFeatures = [
  { icon: Lock, title: "تشفير البيانات", desc: "حماية البيانات أثناء النقل والتخزين." },
  { icon: Shield, title: "خصوصية البيانات", desc: "لا تتم مشاركة البيانات دون موافقة المستخدم." },
  { icon: Globe, title: "عزل البيانات", desc: "بيانات كل منشأة تُعالج بشكل مستقل." },
  { icon: CheckCircle, title: "ذكاء اصطناعي آمن", desc: "يعمل وفق ممارسات تراعي أمن البيانات والخصوصية." },
];

const sectors = ["التجارة الإلكترونية", "المطاعم", "العيادات", "الشركات الناشئة", "التجزئة", "الخدمات"];

function AIChatCard() {
  const [visible, setVisible] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVisible(true), 500); return () => clearTimeout(t); }, []);
  return (
    <div className="rounded-2xl overflow-hidden shadow-2xl w-full max-w-sm"
      style={{ background: "rgba(10,20,45,0.85)", border: "1px solid rgba(0,201,167,0.25)", backdropFilter: "blur(20px)", transition: "opacity 0.8s,transform 0.8s", opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(20px)" }}>
      <div className="flex items-center gap-3 px-4 py-3" style={{ borderBottom: "1px solid rgba(0,201,167,0.15)" }}>
        <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: "linear-gradient(135deg,#00c9a7,#0d9488)" }}>
          <Bot size={16} className="text-white" />
        </div>
        <div className="flex-1 text-right">
          <p className="text-sm font-bold text-white">مساعد مرسى</p>
          <p className="text-xs" style={{ color: "#7a92b8" }}>مساعد الذكاء الاصطناعي</p>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs text-emerald-400">مباشر</span>
        </div>
      </div>
      <div className="p-4 space-y-3">
        <div className="flex justify-start">
          <div className="rounded-xl rounded-tl-none px-3 py-2 text-sm text-right max-w-[85%]" style={{ background: "rgba(255,255,255,0.08)", color: "#c8d8f0" }}>
            كيف حال سيولتنا للشهر القادم؟
          </div>
        </div>
        <div className="flex justify-end">
          <div className="rounded-xl rounded-tr-none px-3 py-2 text-sm text-right max-w-[90%]" style={{ background: "linear-gradient(135deg,rgba(0,201,167,0.15),rgba(13,148,136,0.1))", border: "1px solid rgba(0,201,167,0.2)", color: "#e0f4f0" }}>
            <p className="mb-2">تحليلي يُشير إلى أن الشركة ستواجه ضغطاً على السيولة خلال <span className="font-bold text-emerald-300">21 يوماً</span>. العجز المتوقع <span className="font-bold text-amber-300">62,000 ريال</span>.</p>
            <p style={{ color: "#7a92b8" }} className="text-xs">أنصح بمراجعة الذمم المدينة المتأخرة فوراً.</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 pt-1">
          {[{ label: "درجة السيولة", value: "62/100", color: "#f59e0b" }, { label: "النقد المتاح", value: "284K", color: "#00c9a7" }, { label: "الأمان (يوم)", value: "86", color: "#3b82f6" }].map((m) => (
            <div key={m.label} className="rounded-lg p-2 text-center" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
              <p className="text-xs font-bold" style={{ color: m.color }}>{m.value}</p>
              <p className="text-[10px] mt-0.5" style={{ color: "#7a92b8" }}>{m.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem("isLoggedIn") === "true");
  const navigate = useNavigate();

  useEffect(() => { const fn = () => setScrolled(window.scrollY > 20); window.addEventListener("scroll", fn); return () => window.removeEventListener("scroll", fn); }, []);

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    setIsLoggedIn(false);
    navigate("/login");
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{ background: scrolled ? "rgba(4,13,26,0.97)" : "transparent", backdropFilter: scrolled ? "blur(20px)" : "none", borderBottom: scrolled ? "1px solid rgba(0,201,167,0.1)" : "none" }}
      dir="rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <a href="#" className="flex items-center gap-2">
            <span className="font-bold text-white text-lg">مرسى</span>
          </a>
          <div className="hidden md:flex items-center gap-6">
            {[{ label: "المزايا", href: "#features" }, { label: "كيف يعمل", href: "#how" }, { label: "الفوائد", href: "#benefits" }, { label: "الأمان", href: "#security" }].map((l) => (
              <a key={l.label} href={l.href} className="text-sm transition-colors" style={{ color: "#7a92b8" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#00c9a7")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#7a92b8")}>{l.label}</a>
            ))}
          </div>
          <div className="flex items-center gap-2">
            {isLoggedIn && (
              <Link to="/settings" title="الإعدادات"
                className="w-9 h-9 flex items-center justify-center rounded-lg transition-all hover:scale-110"
                style={{ color: "#7a92b8" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#00c9a7")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#7a92b8")}>
                <Settings size={18} />
              </Link>
            )}
            {isLoggedIn ? (
              <button onClick={handleLogout}
                className="flex items-center gap-1.5 text-sm px-4 py-2 rounded-lg transition-all hover:scale-105"
                style={{ border: "1px solid rgba(239,68,68,0.4)", color: "#ef4444" }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(239,68,68,0.08)"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}>
                <LogOut size={14} />
                <span>تسجيل الخروج</span>
              </button>
            ) : (
              <>
                <Link to="/login" className="text-sm px-4 py-2 rounded-lg transition-all hover:scale-105" style={{ border: "1px solid rgba(0,201,167,0.4)", color: "#00c9a7" }}>تسجيل الدخول</Link>
                <Link to="/login" className="text-sm px-4 py-2 rounded-lg font-bold transition-all hover:scale-105" style={{ background: "linear-gradient(135deg,#00c9a7,#0d9488)", color: "#040d1a" }}>ابدأ مجاناً</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen bg-background" style={{ fontFamily: "'Tajawal','Inter',sans-serif" }}>
      <Navbar />
      {/* Hero */}
      <section className="min-h-screen flex items-center pt-16 relative overflow-hidden" dir="rtl">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 right-1/4 w-96 h-96 rounded-full opacity-20" style={{ background: "radial-gradient(circle,#00c9a7,transparent 70%)", filter: "blur(60px)" }} />
          <div className="absolute bottom-1/4 left-1/4 w-80 h-80 rounded-full opacity-15" style={{ background: "radial-gradient(circle,#3b82f6,transparent 70%)", filter: "blur(60px)" }} />
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "linear-gradient(rgba(0,201,167,.5) 1px,transparent 1px),linear-gradient(90deg,rgba(0,201,167,.5) 1px,transparent 1px)", backgroundSize: "60px 60px" }} />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="text-right">
              <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-6 text-sm" style={{ background: "rgba(0,201,167,0.1)", border: "1px solid rgba(0,201,167,0.25)", color: "#00c9a7" }}>
                <Zap size={14} /><span>مدعوم بالذكاء الاصطناعي</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-tight mb-6 text-white">
                تنبّأ بأزمات السيولة<br />
                <span style={{ background: "linear-gradient(135deg,#00c9a7,#3b82f6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>قبل أن تحدث</span>
              </h1>
              <p className="text-lg mb-8 leading-relaxed" style={{ color: "#7a92b8" }}>
                مرسى منصة ذكاء اصطناعي متخصصة في إدارة السيولة للشركات الصغيرة والمتوسطة. راقب تدفقاتك النقدية، واحصل على تنبيهات مبكرة، واتخذ قراراتك بثقة تامة.
              </p>
              <div className="flex flex-wrap items-center gap-4 mb-8">
                <Link to="/upload" className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-base transition-all hover:scale-105" style={{ background: "linear-gradient(135deg,#00c9a7,#0d9488)", color: "#040d1a", boxShadow: "0 0 30px rgba(0,201,167,0.3)" }}>
                  <span>جرّب مرسى الآن</span><ArrowLeft size={18} />
                </Link>
                <Link to="/upload" className="px-6 py-3 rounded-xl font-bold text-base transition-all hover:scale-105" style={{ border: "1px solid rgba(0,201,167,0.4)", color: "#00c9a7" }}>استخدم بيانات تجريبية</Link>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {sectors.map((s) => <span key={s} className="text-xs px-3 py-1 rounded-full" style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#7a92b8" }}>{s}</span>)}
              </div>
            </div>
            <div className="flex justify-center lg:justify-start"><AIChatCard /></div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24" dir="rtl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <p className="text-sm font-medium mb-3" style={{ color: "#00c9a7" }}>المزايا</p>
            <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">كل ما تحتاجه لإدارة سيولتك</h2>
            <p className="text-lg max-w-2xl mx-auto" style={{ color: "#7a92b8" }}>أدوات ذكية مصممة خصيصاً لاحتياجات الشركات السعودية</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1"
                  style={{ background: "rgba(10,20,45,0.6)", border: "1px solid rgba(0,201,167,0.12)", backdropFilter: "blur(10px)" }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(0,201,167,0.35)"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(0,201,167,0.12)"; }}>
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4" style={{ background: "rgba(0,201,167,0.12)" }}>
                    <Icon size={22} style={{ color: "#00c9a7" }} />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{f.title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: "#7a92b8" }}>{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-24 relative" dir="rtl">
        <div className="absolute inset-0 opacity-30" style={{ background: "radial-gradient(ellipse at center,rgba(0,201,167,0.05),transparent 70%)" }} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative">
          <div className="text-center mb-16">
            <p className="text-sm font-medium mb-3" style={{ color: "#00c9a7" }}>كيف يعمل</p>
            <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">ثلاث خطوات للتحكم الكامل</h2>
            <p className="text-lg max-w-xl mx-auto" style={{ color: "#7a92b8" }}>ابدأ في دقائق معدودة وشاهد الفرق فوراً</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((s) => (
              <div key={s.title} className="text-center rounded-2xl p-8 transition-all duration-300 hover:-translate-y-2 cursor-default"
                style={{ background: "rgba(10,20,45,0.4)", border: "1px solid rgba(0,201,167,0.1)" }}
                onMouseEnter={(e) => {
                  const el = e.currentTarget as HTMLDivElement;
                  el.style.borderColor = "rgba(0,201,167,0.35)";
                  el.style.background = "rgba(10,20,45,0.7)";
                  const badge = el.querySelector(".step-badge") as HTMLElement;
                  if (badge) { badge.style.background = "linear-gradient(135deg,rgba(0,201,167,0.35),rgba(13,148,136,0.2))"; badge.style.boxShadow = "0 0 20px rgba(0,201,167,0.3)"; }
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget as HTMLDivElement;
                  el.style.borderColor = "rgba(0,201,167,0.1)";
                  el.style.background = "rgba(10,20,45,0.4)";
                  const badge = el.querySelector(".step-badge") as HTMLElement;
                  if (badge) { badge.style.background = "linear-gradient(135deg,rgba(0,201,167,0.2),rgba(13,148,136,0.1))"; badge.style.boxShadow = "none"; }
                }}>
                <div className="step-badge w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-black mx-auto mb-6 transition-all duration-300"
                  style={{ background: "linear-gradient(135deg,rgba(0,201,167,0.2),rgba(13,148,136,0.1))", border: "1px solid rgba(0,201,167,0.3)", color: "#00c9a7" }}>
                  {s.num}
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{s.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "#7a92b8" }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section id="benefits" className="py-24" dir="rtl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="flex justify-center order-2 lg:order-1">
              <div className="rounded-2xl p-8 w-full max-w-sm" style={{ background: "rgba(10,20,45,0.7)", border: "1px solid rgba(0,201,167,0.2)", backdropFilter: "blur(12px)" }}>
                <p className="text-xs mb-4 font-medium" style={{ color: "#00c9a7" }}>تحسين الأداء</p>
                {[{ label: "هامش الربح", val: 78, color: "#00c9a7" }, { label: "التدفق النقدي", val: 85, color: "#3b82f6" }, { label: "رضا العملاء", val: 91, color: "#8b5cf6" }].map((bar) => (
                  <div key={bar.label} className="mb-5">
                    <div className="flex justify-between text-sm mb-1.5">
                      <span style={{ color: "#7a92b8" }}>{bar.label}</span>
                      <span className="font-bold" style={{ color: bar.color }}>{bar.val}%</span>
                    </div>
                    <div className="h-2 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.07)" }}>
                      <div className="h-full rounded-full" style={{ width: `${bar.val}%`, background: `linear-gradient(90deg,${bar.color},${bar.color}88)` }} />
                    </div>
                  </div>
                ))}
                <div className="mt-6 rounded-xl p-4 text-center" style={{ background: "rgba(0,201,167,0.08)", border: "1px solid rgba(0,201,167,0.15)" }}>
                  <p className="text-3xl font-black" style={{ color: "#00c9a7" }}>+14%</p>
                  <p className="text-sm mt-1" style={{ color: "#7a92b8" }}>متوسط تحسن هامش الربح</p>
                </div>
              </div>
            </div>
            <div className="order-1 lg:order-2 text-right">
              <p className="text-sm font-medium mb-3" style={{ color: "#00c9a7" }}>الفوائد</p>
              <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
                من القلق إلى<br />
                <span style={{ background: "linear-gradient(135deg,#00c9a7,#3b82f6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>القرارات الواثقة</span>
              </h2>
              <p className="text-lg mb-8" style={{ color: "#7a92b8" }}>مرسى يحوّل البيانات المالية المعقدة إلى رؤى قابلة للتنفيذ تساعدك على النمو.</p>
              <ul className="space-y-3">
                {benefits.map((b) => (
                  <li key={b} className="flex items-center gap-3 transition-all duration-200 hover:translate-x-[-4px] cursor-default"
                    onMouseEnter={(e) => { (e.currentTarget.querySelector("span") as HTMLElement).style.color = "#e0f4f0"; }}
                    onMouseLeave={(e) => { (e.currentTarget.querySelector("span") as HTMLElement).style.color = "#c8d8f0"; }}>
                    <CheckCircle size={18} style={{ color: "#00c9a7", flexShrink: 0 }} />
                    <span className="text-sm transition-colors" style={{ color: "#c8d8f0" }}>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Security */}
      <section id="security" className="py-24 relative" dir="rtl">
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at bottom,rgba(13,148,136,0.07),transparent 70%)" }} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative">
          <div className="text-center mb-16">
            <p className="text-sm font-medium mb-3" style={{ color: "#00c9a7" }}>الأمان</p>
            <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">بياناتك في أمان تام</h2>
            <p className="text-lg max-w-xl mx-auto" style={{ color: "#7a92b8" }}>نعتمد أعلى معايير الأمان لحماية معلوماتك المالية الحساسة</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {securityFeatures.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="rounded-2xl p-6 text-center transition-all duration-300 hover:-translate-y-1"
                  style={{ background: "rgba(10,20,45,0.6)", border: "1px solid rgba(0,201,167,0.12)", backdropFilter: "blur(10px)" }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(0,201,167,0.35)"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(0,201,167,0.12)"; }}>
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: "rgba(0,201,167,0.12)" }}>
                    <Icon size={24} style={{ color: "#00c9a7" }} />
                  </div>
                  <h3 className="font-bold text-white mb-2">{f.title}</h3>
                  <p className="text-sm" style={{ color: "#7a92b8" }}>{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24" dir="rtl">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <div className="rounded-3xl p-12 relative overflow-hidden" style={{ background: "linear-gradient(135deg,rgba(0,201,167,0.12),rgba(59,130,246,0.08))", border: "1px solid rgba(0,201,167,0.2)" }}>
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-40 opacity-30" style={{ background: "radial-gradient(ellipse,#00c9a7,transparent 70%)", filter: "blur(40px)" }} />
            <div className="relative">
              <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">ابدأ رحلتك نحو سيولة آمنة</h2>
              <p className="text-lg mb-8" style={{ color: "#7a92b8" }}>انضم لمئات الشركات التي تثق في مرسى لإدارة سيولتها</p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link to="/login" className="flex items-center gap-2 px-8 py-3.5 rounded-xl font-bold text-base hover:scale-105 transition-transform" style={{ background: "linear-gradient(135deg,#00c9a7,#0d9488)", color: "#040d1a", boxShadow: "0 0 40px rgba(0,201,167,0.3)" }}>
                  <span>ابدأ مجاناً الآن</span><ArrowLeft size={18} />
                </Link>
                <Link to="/upload" className="px-8 py-3.5 rounded-xl font-bold text-base hover:scale-105 transition-transform" style={{ border: "1px solid rgba(0,201,167,0.4)", color: "#00c9a7" }}>استخدم بيانات تجريبية</Link>
              </div>
              <p className="text-sm mt-6" style={{ color: "#7a92b8" }}>✓ بدون بطاقة ائتمان &nbsp;·&nbsp; ✓ تشفير من طرف لطرف &nbsp;·&nbsp; ✓ دعم عربي كامل</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t" style={{ borderColor: "rgba(0,201,167,0.1)" }} dir="rtl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm" style={{ color: "#7a92b8" }}>مرسى © 2026 — جميع الحقوق محفوظة</p>
          <div className="flex gap-6 text-sm" style={{ color: "#7a92b8" }}>
            {["الشروط", "الخصوصية", "تواصل معنا"].map((l) => (
              <a key={l} href="#" className="transition-colors"
                onMouseEnter={(e) => (e.currentTarget.style.color = "#00c9a7")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#7a92b8")}>{l}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
