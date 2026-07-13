import { useState, useRef, useEffect } from "react";
import { X, Send, Bot, Sparkles, TrendingUp, AlertTriangle, CreditCard, BarChart3 } from "lucide-react";
import { analysisSessionService } from "../services/analysis-session.service";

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

const UPLOADED_SUGGESTIONS = [
  { label: "ما أبرز مخاطر السيولة؟", icon: AlertTriangle },
  { label: "كيف أحسّن التحصيل؟", icon: TrendingUp },
  { label: "الشهر الأخطر مالياً؟", icon: BarChart3 },
  { label: "هل أنا مؤهل للتمويل؟", icon: CreditCard },
];

const UPLOADED_STORE_NAME = "متجر رؤى";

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
  return new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}

function formatNegativeMonthCount(count = 0) {
  if (count === 0) return "لا توجد أشهر سلبية";
  if (count === 1) return "شهر سلبي واحد";
  if (count === 2) return "شهران سلبيان";
  if (count >= 3 && count <= 10) return `${count} أشهر سلبية`;
  return `${count} شهر سلبي`;
}

function withArabicArticle(category?: string) {
  if (!category) return "المصروفات الأعلى";
  return category.startsWith("ال") ? category : `ال${category}`;
}

function uniqueBullets(items: Array<string | undefined>) {
  return Array.from(new Set(items.filter(Boolean))) as string[];
}

function normalizeArabicText(value: string) {
  return value
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[ًٌٍَُِّْ]/g, "")
    .trim();
}

function asksForMissingUploadedData(question: string) {
  const normalized = normalizeArabicText(question);
  return [
    "تحصيل",
    "ذمم",
    "ذمه",
    "فواتير",
    "فاتوره",
    "عملاء",
    "عميل",
    "سداد",
    "متاخر",
    "متاخره",
    "ائتمان",
    "مدينه",
    "مدينون",
  ].some((keyword) => normalized.includes(keyword));
}

function asksForCashFlowImprovement(question: string) {
  const normalized = normalizeArabicText(question);
  const asksToImprove = ["حسن", "احسن", "تحسين", "ارفع", "زياده"].some((keyword) => normalized.includes(keyword));
  const asksAboutCashFlow = ["تدفق نقدي", "التدفق النقدي", "سيوله", "السيوله", "صافي التدفق"].some((keyword) => normalized.includes(keyword));
  return asksToImprove && asksAboutCashFlow;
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

const buildUploadedMessages = (): Message[] => {
  const analysis = analysisSessionService.getActiveAnalysisResult();
  if (!analysis) return INITIAL_MESSAGES;

  return [
    {
      id: 1,
      role: "ai",
      time: now(),
      text: `مرحباً! حللت بيانات ${UPLOADED_STORE_NAME} عبر ${analysis.dashboard.transactionCount} معاملة. هذا ملخص النتائج الحالية:`,
      bullets: [
        `درجة السيولة: ${analysis.dashboard.liquidityScore}/100`,
        `إجمالي الإيرادات: SAR ${analysis.dashboard.totalIncome?.toLocaleString("en-US")}`,
        `إجمالي المصروفات: SAR ${analysis.dashboard.totalExpenses?.toLocaleString("en-US")}`,
        `صافي التدفق النقدي: SAR ${analysis.dashboard.netCashFlow?.toLocaleString("en-US")}`,
        `أعلى بند مصروفات: ${analysis.dashboard.topExpenseCategory} (${analysis.dashboard.topExpenseCategoryShare}%)`,
      ],
    },
  ];
};

const buildUploadedResponses = () => {
  const analysis = analysisSessionService.getActiveAnalysisResult();
  if (!analysis) return AI_RESPONSES;

  const worstMonth = analysis.monthlySummary.reduce((worst, month) => (month.net < worst.net ? month : worst), analysis.monthlySummary[0]);
  const topCategory = analysis.expenseCategories[0];
  const topCategoryLabel = withArabicArticle(topCategory?.category);
  const netCashFlow = analysis.dashboard.netCashFlow ?? 0;
  const upcomingCashPressure = analysis.dashboard.upcomingCashPressure ?? 0;
  const overdueCollections = analysis.dashboard.overdueCollections ?? 0;
  const collectionResponse = overdueCollections > 0
    ? {
        text: "يحتوي الملف على بيانات تحصيل متأخرة، لذلك يمكن التعامل مع التحصيل كعامل مباشر في تحسين السيولة:",
        bullets: uniqueBullets([
          `التحصيلات المتأخرة المسجلة: ${overdueCollections.toLocaleString("en-US")} ر.س`,
          `صافي التدفق النقدي الحالي ${netCashFlow.toLocaleString("en-US")} ر.س`,
          `تابع الفواتير المتأخرة أولاً ثم راقب أثرها على ضغط الالتزامات القادم`,
          `بالتوازي، راجع ${topCategoryLabel} لأنه يمثل ${topCategory?.share ?? 0}% من المصروفات`,
        ]),
      }
    : {
        text: "الملف الحالي لا يحتوي على بيانات تفصيلية عن التحصيل أو الذمم أو الفواتير أو العملاء، لذلك لا يمكن تقييم هذا الجانب بدقة من الملف وحده. وبناءً على البيانات المتوفرة، أقرب تحليل مفيد هو وضع التدفق النقدي والمصروفات:",
        bullets: uniqueBullets([
          `صافي التدفق النقدي الحالي ${netCashFlow.toLocaleString("en-US")} ر.س`,
          `أعلى بند مصروفات هو ${topCategoryLabel} بنسبة ${topCategory?.share ?? 0}% من المصروفات`,
          `الشهر الأضعف في البيانات هو ${worstMonth?.monthLabel ?? "غير متاح"} بصافي ${worstMonth?.net.toLocaleString("en-US")} ر.س`,
          `يمكن تحسين السيولة عبر مراجعة ${topCategoryLabel} وتقليل المصروفات المتكررة مع الحفاظ على فائض التدفق النقدي`,
        ]),
      };  const cashFlowImprovementResponse = {
    text: "لتحسين التدفق النقدي بناءً على بيانات الملف، ابدأ بالإجراءات المرتبطة مباشرة بالمصروفات والصافي:",
    bullets: uniqueBullets([
      `راجع بند ${topCategoryLabel} لأنه يمثل ${topCategory?.share ?? 0}% من المصروفات`,
      `غطِّ أضعف شهر في البيانات: ${worstMonth?.monthLabel ?? "غير متاح"} بصافي ${worstMonth?.net.toLocaleString("en-US")} ر.س`,
      `حافظ على صافي التدفق الحالي ${netCashFlow.toLocaleString("en-US")} ر.س عبر ضبط المصروفات المتكررة`,
    ]),
  };

  return {
    ...AI_RESPONSES,
    "ما أبرز مخاطر السيولة؟": {
      text: "استناداً إلى نتائج التحليل، أبرز مخاطر السيولة الحالية هي:",
      bullets: [
        `مؤشر السيولة ${analysis.dashboard.liquidityScore}/100`,
        formatNegativeMonthCount(analysis.dashboard.negativeMonthCount),
        `تركز المصروفات في ${topCategoryLabel} بنسبة ${analysis.dashboard.topExpenseCategoryShare}%`,
        `صافي التدفق النقدي SAR ${analysis.dashboard.netCashFlow?.toLocaleString("en-US")}`,
        upcomingCashPressure > 0 ? `الالتزامات القادمة: SAR ${upcomingCashPressure.toLocaleString("en-US")}` : `لا توجد التزامات مستحقة مسجلة`,
      ],
    },
    "كيف أحسّن التحصيل؟": collectionResponse,
    "كيف أحسّن التدفق النقدي؟": cashFlowImprovementResponse,
    "الشهر الأخطر مالياً؟": {
      text: `${worstMonth?.monthLabel ?? "غير متاح"} هو الشهر الأضعف مالياً حسب بيانات التحليل.`,
      bullets: [
        `الإيرادات: SAR ${worstMonth?.income.toLocaleString("en-US")}`,
        `المصروفات: SAR ${worstMonth?.expenses.toLocaleString("en-US")}`,
        `الصافي: SAR ${worstMonth?.net.toLocaleString("en-US")}`,
      ],
    },
    "هل أنا مؤهل للتمويل؟": (() => {
      const liquidityScore = analysis.dashboard.liquidityScore ?? 0;
      const hasUpcomingPressure = upcomingCashPressure > 0;
      const hasOverdueCollections = overdueCollections > 0;
      const hasCurrentNeed = netCashFlow < 0 || liquidityScore < 55;

      if (!hasCurrentNeed && (hasUpcomingPressure || hasOverdueCollections)) {
        return {
          text: "لا تظهر حاجة فورية لتمويل خارجي حالياً. صافي التدفق الفعلي إيجابي، لكن توجد مؤشرات ضغط سيولة قادم يجب التعامل معها قبل التوسع في التمويل.",
          bullets: uniqueBullets([
            `صافي التدفق الفعلي: SAR ${netCashFlow.toLocaleString("en-US")}`,
            `مؤشر السيولة: ${liquidityScore}/100`,
            hasUpcomingPressure ? `التزامات مستحقة ومتأخرة: SAR ${upcomingCashPressure.toLocaleString("en-US")}` : undefined,
            hasOverdueCollections ? `تحصيلات متأخرة قابلة للمتابعة: SAR ${overdueCollections.toLocaleString("en-US")}` : undefined,
            `الأولوية قبل التمويل: متابعة التحصيلات وجدولة الالتزامات ومراجعة ${topCategoryLabel}`,
          ]),
        };
      }

      if (!hasCurrentNeed) {
        return {
          text: "لا تظهر حاجة فورية للتمويل من زاوية السيولة. الملف لا يكفي وحده لتحديد الأهلية الائتمانية، لكنه يوضح أن الوضع النقدي الحالي قابل للإدارة.",
          bullets: uniqueBullets([
            `صافي التدفق النقدي: SAR ${netCashFlow.toLocaleString("en-US")}`,
            `مؤشر السيولة: ${liquidityScore}/100`,
            `الأشهر السلبية: ${formatNegativeMonthCount(analysis.dashboard.negativeMonthCount)}`,
            `قبل التفكير في التمويل، راجع ${topCategoryLabel} وحسّن انتظام التدفق النقدي`,
          ]),
        };
      }

      return {
        text: "تظهر مؤشرات تستحق تقييم خيار التمويل بحذر، لكن قرار الأهلية الائتمانية يحتاج بيانات خارج ملف المعاملات مثل السجل الائتماني والالتزامات البنكية.",
        bullets: uniqueBullets([
          `صافي التدفق النقدي: SAR ${netCashFlow.toLocaleString("en-US")}`,
          `مؤشر السيولة: ${liquidityScore}/100`,
          hasUpcomingPressure ? `ضغط سيولة قادم: SAR ${upcomingCashPressure.toLocaleString("en-US")}` : undefined,
          `الأولوية الآن: تقليل فجوة السيولة ومراجعة ${topCategoryLabel} قبل طلب تمويل`,
        ]),
      };
    })(),
  };
};

const getUploadedResponse = (text: string) => {
  const analysis = analysisSessionService.getActiveAnalysisResult();
  if (!analysis) return AI_RESPONSES[text] ?? FALLBACK;

  const responses = buildUploadedResponses();
  const exactResponse = responses[text];
  if (exactResponse) return exactResponse;
  if (asksForCashFlowImprovement(text)) {
    return responses["كيف أحسّن التدفق النقدي؟"];
  }
  if (asksForMissingUploadedData(text)) {
    return responses["كيف أحسّن التحصيل؟"];
  }
  return buildUploadedFallback();
};

const buildUploadedFallback = () => {
  const analysis = analysisSessionService.getActiveAnalysisResult();
  if (!analysis) return FALLBACK;

  return {
    text: "بناءً على التحليل المالي، هذا ملخص سريع:",
    bullets: [
      `درجة السيولة: ${analysis.dashboard.liquidityScore}/100`,
      `إجمالي الإيرادات: SAR ${analysis.dashboard.totalIncome?.toLocaleString("en-US")}`,
      `صافي التدفق النقدي: SAR ${analysis.dashboard.netCashFlow?.toLocaleString("en-US")}`,
      `عدد التوصيات: ${analysis.recommendations.length}`,
    ],
  };
};

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function MarsaChat({ open, onClose }: Props) {
  const [messages, setMessages] = useState<Message[]>(() => buildUploadedMessages());
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const activeSuggestions = analysisSessionService.getActiveAnalysisResult() ? UPLOADED_SUGGESTIONS : SUGGESTIONS;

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
      const resp = getUploadedResponse(text.trim());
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
          {activeSuggestions.map(({ label, icon: Icon }) => (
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





