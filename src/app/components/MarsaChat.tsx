import { useState, useRef, useEffect } from "react";
import { X, Send, Bot, Sparkles, TrendingUp, AlertTriangle, CreditCard, BarChart3 } from "lucide-react";

interface Message {
  id: number;
  role: "ai" | "user";
  text: string;
  time: string;
  bullets?: string[];
}

const SUGGESTIONS = [
  { label: "ما أبرز مخاطر السيولة؟", icon: AlertTriangle },
  { label: "كيف أحسّن التحصيل؟", icon: TrendingUp },
  { label: "الشهر الأخطر مالياً؟", icon: BarChart3 },
  { label: "هل أنا مؤهل للتمويل؟", icon: CreditCard },
];

const AI_RESPONSES: Record<string, { text: string; bullets?: string[] }> = {
  "ما أبرز مخاطر السيولة؟": {
    text: "بناءً على تحليل البيانات المالية للأشهر الـ 12 الماضية، أرصد المخاطر التالية:",
    bullets: [
      "فجوة نقدية متوقعة في مايو بقيمة −280K ر.س",
      "تركّز إيرادات على 3 عملاء (68% من الإجمالي)",
      "تأخر تحصيل ذمم مدينة بمتوسط 47 يوماً",
      "ارتفاع مصاريف التشغيل بنسبة 12% ربع السنوي",
    ],
  },
  "كيف أحسّن التحصيل؟": {
    text: "لتحسين معدل تحصيل الذمم المدينة أنصح بالخطوات التالية:",
    bullets: [
      "تفعيل منبّهات تلقائية عند استحقاق الفواتير",
      "تقديم خصم 2% للدفع المبكر خلال 10 أيام",
      "مراجعة العملاء ذوي التأخير > 60 يوماً فورياً",
      "تحديد سقف ائتماني للعملاء عالي المخاطر",
    ],
  },
  "الشهر الأخطر مالياً؟": {
    text: "وفق نمط التدفق النقدي التاريخي، مايو هو الشهر الأعلى مخاطرة:",
    bullets: [
      "تدفق نقدي سالب −280K ر.س في مايو الماضي",
      "تزامن استحقاق 3 التزامات مالية كبرى",
      "انخفاض موسمي في الإيرادات بنسبة 34%",
      "يُنصح ببناء احتياطي نقدي 350K ر.س قبل أبريل",
    ],
  },
  "هل أنا مؤهل للتمويل؟": {
    text: "بناءً على المؤشرات الحالية، هذا تقييمي لأهليتك التمويلية:",
    bullets: [
      "نسبة الدين إلى الأصول: 41% ✓ ضمن النطاق المقبول",
      "التدفق النقدي التشغيلي: إيجابي لـ 9 أشهر متتالية ✓",
      "مؤشر السيولة 72/100 — يحتاج تحسين قبل التقدم",
      "توصية: تحسين مؤشر التحصيل أولاً لرفع فرص القبول",
    ],
  },
};

const FALLBACK: { text: string; bullets?: string[] } = {
  text: "شكراً على سؤالك. بناءً على تحليل بياناتك المالية، إليك ملخص التحليل الحالي:",
  bullets: [
    "درجة السيولة: 72/100 (مخاطر متوسطة)",
    "إجمالي الإيرادات السنوية: SAR 24.4M",
    "صافي التدفق النقدي: +SAR 4.93M",
    "أبرز فجوة نقدية: مايو (−280K)",
    "فرصة تحسين التحصيل +SAR 145K سنوياً",
  ],
};

function now() {
  return new Date().toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" });
}

const INITIAL_MESSAGES: Message[] = [
  {
    id: 1,
    role: "ai",
    time: "10:32 ص",
    text: "مرحباً! أنا مساعد مرسى الذكي. لقد حللت البيانات المالية للأشهر الـ 12 الماضية. إليك الملخص التنفيذي:",
    bullets: [
      "درجة السيولة: 72/100 (مخاطر متوسطة)",
      "إجمالي الإيرادات السنوية: SAR 24.4M",
      "صافي التدفق النقدي: +SAR 4.93M",
      "أبرز فجوة نقدية: مايو (−280K)",
      "فرصة تحسين التحصيل +SAR 145K سنوياً",
    ],
  },
];

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function MarsaChat({ open, onClose }: Props) {
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const sendMessage = (text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = { id: Date.now(), role: "user", text: text.trim(), time: now() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      const resp = AI_RESPONSES[text.trim()] ?? FALLBACK;
      const aiMsg: Message = { id: Date.now() + 1, role: "ai", time: now(), ...resp };
      setMessages((prev) => [...prev, aiMsg]);
      setTyping(false);
    }, 1200);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      style={{ background: "rgba(4,13,26,0.75)", backdropFilter: "blur(8px)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        dir="rtl"
        className="w-full sm:w-[480px] flex flex-col rounded-none sm:rounded-3xl overflow-hidden shadow-2xl"
        style={{
          background: "#070f23",
          border: "1px solid rgba(0,201,167,0.2)",
          height: "min(680px, 95dvh)",
          fontFamily: "'Tajawal','Inter',sans-serif",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-4 shrink-0"
          style={{ background: "rgba(0,201,167,0.06)", borderBottom: "1px solid rgba(0,201,167,0.15)" }}>
          <button onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg transition-all hover:scale-110 mr-auto"
            style={{ color: "#7a92b8" }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "#ef4444")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "#7a92b8")}>
            <X size={17} />
          </button>
          <div className="flex-1 text-right">
            <p className="font-bold text-white text-sm leading-tight">رؤى الذكاء الاصطناعي</p>
            <p className="text-xs mt-0.5" style={{ color: "#7a92b8" }}>مساعد مرسى المالي</p>
          </div>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: "linear-gradient(135deg,#00c9a7,#0d9488)" }}>
            <Bot size={20} className="text-white" />
          </div>
        </div>

        {/* Suggestion chips */}
        <div className="flex gap-2 px-4 py-3 overflow-x-auto shrink-0 scrollbar-hide"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
          {SUGGESTIONS.map(({ label, icon: Icon }) => (
            <button key={label} onClick={() => sendMessage(label)}
              className="flex items-center gap-1.5 whitespace-nowrap text-xs px-3 py-1.5 rounded-full transition-all hover:scale-105 shrink-0"
              style={{ background: "rgba(0,201,167,0.08)", border: "1px solid rgba(0,201,167,0.2)", color: "#00c9a7" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(0,201,167,0.16)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(0,201,167,0.08)"; }}>
              <Icon size={12} />
              {label}
            </button>
          ))}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex items-end gap-2 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
              {msg.role === "ai" && (
                <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 mb-1"
                  style={{ background: "linear-gradient(135deg,#00c9a7,#0d9488)" }}>
                  <Sparkles size={13} className="text-white" />
                </div>
              )}
              <div className={`max-w-[80%] ${msg.role === "user" ? "items-end" : "items-start"} flex flex-col gap-1`}>
                <div className="rounded-2xl px-4 py-3 text-sm text-right"
                  style={msg.role === "ai"
                    ? { background: "rgba(10,20,45,0.9)", border: "1px solid rgba(0,201,167,0.18)", color: "#c8d8f0" }
                    : { background: "linear-gradient(135deg,#f59e0b,#d97706)", color: "#1a0a00" }}>
                  <p className="leading-relaxed">{msg.text}</p>
                  {msg.bullets && (
                    <ul className="mt-2 space-y-1">
                      {msg.bullets.map((b, i) => (
                        <li key={i} className="flex items-start gap-1.5 text-xs">
                          <span className="mt-0.5 shrink-0" style={{ color: msg.role === "ai" ? "#00c9a7" : "#1a0a00" }}>•</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <span className="text-[10px] px-1" style={{ color: "#4a5e7a" }}>{msg.time}</span>
              </div>
            </div>
          ))}

          {typing && (
            <div className="flex items-end gap-2">
              <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                style={{ background: "linear-gradient(135deg,#00c9a7,#0d9488)" }}>
                <Sparkles size={13} className="text-white" />
              </div>
              <div className="rounded-2xl px-4 py-3" style={{ background: "rgba(10,20,45,0.9)", border: "1px solid rgba(0,201,167,0.18)" }}>
                <div className="flex items-center gap-1">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="w-1.5 h-1.5 rounded-full animate-bounce"
                      style={{ background: "#00c9a7", animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="px-4 py-4 shrink-0" style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}>
          <form onSubmit={(e) => { e.preventDefault(); sendMessage(input); }}
            className="flex items-center gap-2 rounded-2xl px-4 py-2.5"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(0,201,167,0.2)" }}>
            <button type="submit"
              className="w-8 h-8 flex items-center justify-center rounded-xl transition-all hover:scale-110 shrink-0"
              style={{ background: input.trim() ? "linear-gradient(135deg,#00c9a7,#0d9488)" : "rgba(255,255,255,0.06)", color: input.trim() ? "#040d1a" : "#4a5e7a" }}>
              <Send size={15} />
            </button>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="اسأل مرسى أي سؤال مالي..."
              className="flex-1 bg-transparent text-sm text-right outline-none placeholder:text-right"
              style={{ color: "#e0eeff", caretColor: "#00c9a7" }}
            />
          </form>
        </div>
      </div>
    </div>
  );
}
