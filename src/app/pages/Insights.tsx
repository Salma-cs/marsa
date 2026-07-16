import { useEffect, useState } from "react";
import { Link } from "react-router";
import DashboardLayout from "../components/DashboardLayout";
import MarsaChat from "../components/MarsaChat";
import { AlertTriangle, TrendingDown, Clock, DollarSign, Brain, Sparkles, MessageCircle } from "lucide-react";
import { aiService } from "../services/ai.service";
import { analysisSessionService } from "../services/analysis-session.service";

const insights = [
  {
    badge: "حرج",
    badgeColor: "#ef4444",
    badgeBg: "rgba(239,68,68,0.12)",
    confidence: 92,
    icon: AlertTriangle,
    title: "عجز نقدي متوقع خلال 21 يوماً",
    desc: "بناءً على معدل الإنفاق الحالي والتدفقات المتوقعة، يُرجَّح مواجهة عجز نقدي بقيمة 38,200 ر.س.",
  },
  {
    badge: "تنبيه",
    badgeColor: "#f59e0b",
    badgeBg: "rgba(245,158,11,0.12)",
    confidence: 88,
    icon: TrendingDown,
    title: "الرواتب تستنزف 52% من التدفق الشهري",
    desc: "معدل القطاع 34% — نسبة الرواتب مرتفعة بشكل ملحوظ مقارنة بمنافسين مماثلين.",
  },
  {
    badge: "تنبيه",
    badgeColor: "#f59e0b",
    badgeBg: "rgba(245,158,11,0.12)",
    confidence: 81,
    icon: DollarSign,
    title: "المصروفات التشغيلية ارتفعت 18%",
    desc: "خلال 3 أشهر ارتفعت المصروفات التشغيلية بنسبة 18% دون زيادة مقابلة في الإيرادات.",
  },
  {
    badge: "ملاحظة",
    badgeColor: "#3b82f6",
    badgeBg: "rgba(59,130,246,0.12)",
    confidence: 76,
    icon: Clock,
    title: "تأخر تحصيل الفواتير — 47 يوماً",
    desc: "متوسط تحصيل الفواتير ارتفع من 28 يوماً إلى 47 يوماً مقارنة بالربع الماضي.",
  },
];

const UPLOADED_STORE_NAME = "متجر رؤى";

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

export default function Insights() {
  const [chatOpen, setChatOpen] = useState(false);
  const [aiMarsaSummary, setAiMarsaSummary] = useState<string | null>(null);
  const uploadedAnalysis = analysisSessionService.getActiveAnalysisResult();
  const activeInsights = uploadedAnalysis ? uploadedAnalysis.insights.map((ins, index) => {
    const isCritical = ins.severity === "critical";
    const isWarning = ins.severity === "warning";
    const isTransactionVolume = ins.id === "transaction-volume";
    const isWorstMonth = ins.id === "worst-month";
    return {
      badge: ins.badge ?? (isCritical ? "حرج" : isWarning ? "تنبيه" : "ملاحظة"),
      badgeColor: isCritical ? "#ef4444" : isWarning ? "#f59e0b" : "#3b82f6",
      badgeBg: isCritical ? "rgba(239,68,68,0.12)" : isWarning ? "rgba(245,158,11,0.12)" : "rgba(59,130,246,0.12)",
      confidence: ins.confidence ?? 82,
      icon: index === 0 ? AlertTriangle : index === 1 ? TrendingDown : index === 2 ? DollarSign : Clock,
      title: isWorstMonth ? ins.title.replace("نقديا", "نقدياً") : ins.title,
      desc: isTransactionVolume
        ? `تغطي البيانات فترة ${uploadedAnalysis.dashboard.analysisPeriod} وتتضمن ${uploadedAnalysis.expenseCategories.length} تصنيفات مصروفات.`
        : ins.description,
    };
  }) : insights;
  const topInsight = uploadedAnalysis?.insights[0];
  const topCategory = uploadedAnalysis?.expenseCategories[0];
  const topCategoryLabel = withArabicArticle(topCategory?.category);
  const worstMonth = uploadedAnalysis?.monthlySummary.reduce((worst, month) => (month.net < worst.net ? month : worst), uploadedAnalysis.monthlySummary[0]);

  useEffect(() => {
    let isActive = true;
    setAiMarsaSummary(null);

    if (!uploadedAnalysis) {
      return () => {
        isActive = false;
      };
    }

    void aiService.generateMarsaSummary(uploadedAnalysis).then((summary) => {
      if (isActive && summary) setAiMarsaSummary(summary);
    });

    return () => {
      isActive = false;
    };
  }, [uploadedAnalysis?.id]);

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex items-start justify-between mb-8" dir="rtl">
        <div className="text-right">
          <h1 className="text-2xl font-black text-white mb-1">رؤى الذكاء الاصطناعي</h1>
          <p className="text-sm" style={{ color: "#7a92b8" }}>تحليل مدعوم بالذكاء الاصطناعي لبياناتك المالية</p>
        </div>
        <button
          onClick={() => setChatOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all hover:scale-[1.04] hover:-translate-y-0.5 shrink-0"
          style={{ background: "linear-gradient(135deg,#00c9a7,#0d9488)", color: "#040d1a", boxShadow: "0 0 18px rgba(0,201,167,0.22)" }}>
          <MessageCircle size={15} />
          اسأل المساعد
        </button>
      </div>

      {/* Summary banner */}
      <div className="rounded-2xl p-6 mb-6" style={{ background: "linear-gradient(135deg,rgba(239,68,68,0.08),rgba(245,158,11,0.06))", border: "1px solid rgba(239,68,68,0.2)" }}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-right">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-bold text-white">ملخّص مرسى</h3>
            </div>
            {uploadedAnalysis && aiMarsaSummary && (
              <p className="text-xs mb-1" style={{ color: "#7a92b8" }}>تم توليد هذا الملخص بواسطة Gemini</p>
            )}
            <p className="text-sm" style={{ color: "#7a92b8" }}>
              {uploadedAnalysis ? aiMarsaSummary ?? <>الوضع المالي: <span className="text-amber-300 font-medium">مؤشر {uploadedAnalysis.dashboard.liquidityScore}/100</span> — صافي <span className="font-bold text-white">{uploadedAnalysis.dashboard.netCashFlow?.toLocaleString("en-US")} ر.س</span> — {uploadedAnalysis.recommendations.length} توصيات جاهزة</> : <>الوضع المالي: <span className="text-amber-300 font-medium">متوسط مع علامات تحذير</span> — فجوة <span className="font-bold text-white">38,200 ر.س</span> — 3 توصيات جاهزة</>}
            </p>
          </div>
          <div className="flex gap-3 shrink-0">
            <Link to="/decision" className="px-4 py-2 rounded-lg text-sm font-bold transition-all" style={{ border: "1px solid rgba(0,201,167,0.35)", color: "#00c9a7" }}>تفسير القرار</Link>
            <Link to="/recommendations" className="px-4 py-2 rounded-lg text-sm font-bold transition-all" style={{ background: "linear-gradient(135deg,#00c9a7,#0d9488)", color: "#040d1a" }}>عرض التوصيات</Link>
          </div>
        </div>
      </div>

      {/* Insight cards */}
      <div className="space-y-4 mb-8">
        {activeInsights.map((ins) => {
          const Icon = ins.icon;
          return (
            <div key={ins.title} className="rounded-2xl p-5" style={{ background: "rgba(10,20,45,0.7)", border: "1px solid rgba(0,201,167,0.12)", backdropFilter: "blur(10px)" }}>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                {/* Content: icon + text — يمين */}
                <div className="flex items-start gap-3 flex-1">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: ins.badgeBg }}>
                    <Icon size={18} style={{ color: ins.badgeColor }} />
                  </div>
                  <div className="flex-1 text-right">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs px-2.5 py-0.5 rounded-full font-bold" style={{ background: ins.badgeBg, color: ins.badgeColor, border: `1px solid ${ins.badgeColor}40` }}>{ins.badge}</span>
                    </div>
                    <h3 className="font-bold text-white mb-1">{ins.title}</h3>
                    <p className="text-sm" style={{ color: "#7a92b8" }}>{ins.desc}</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* تعليق ذكاء مرسى */}
      <div className="rounded-2xl overflow-hidden" dir="rtl"
        style={{ background: "linear-gradient(135deg,rgba(0,201,167,0.06),rgba(59,130,246,0.04))", border: "1px solid rgba(0,201,167,0.2)", backdropFilter: "blur(10px)" }}>
        {/* Header bar */}
        <div className="flex items-center gap-3 px-6 py-4 border-b" style={{ borderColor: "rgba(0,201,167,0.12)", background: "rgba(0,201,167,0.05)" }}>
          <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "rgba(0,201,167,0.15)" }}>
            <Brain size={16} style={{ color: "#00c9a7" }} />
          </div>
          <h3 className="font-bold text-white">تعليق ذكاء مرسى</h3>
        </div>

        <div className="p-6 space-y-4">
          {/* Main comment */}
          <p className="text-sm leading-loose" style={{ color: "#c8d8f0" }}>
            {uploadedAnalysis ? <>تعرض بيانات {UPLOADED_STORE_NAME} فترة {uploadedAnalysis.dashboard.analysisPeriod} بإجمالي إيرادات <span className="font-bold text-white">{uploadedAnalysis.dashboard.totalIncome?.toLocaleString("en-US")} ر.س</span> ومصروفات <span className="font-bold text-white">{uploadedAnalysis.dashboard.totalExpenses?.toLocaleString("en-US")} ر.س</span>. صافي التدفق النقدي يبلغ <span className="font-bold" style={{ color: (uploadedAnalysis.dashboard.netCashFlow ?? 0) >= 0 ? "#00c9a7" : "#f59e0b" }}>{uploadedAnalysis.dashboard.netCashFlow?.toLocaleString("en-US")} ر.س</span>، مع {formatNegativeMonthCount(uploadedAnalysis.dashboard.negativeMonthCount)} وأعلى بند مصروفات هو <span className="font-bold text-white">{topCategoryLabel}</span> بنسبة <span className="font-bold text-white">{uploadedAnalysis.dashboard.topExpenseCategoryShare}%</span>.</> : <>يُظهر متجر نسيم أداءً إيجابياً بشكل عام خلال 12 شهراً بإجمالي تدفق صافٍ يبلغ{" "}
            <span className="font-bold text-white">4.93M ر.س</span> وهامش تدفق يصل إلى{" "}
            <span className="font-bold" style={{ color: "#00c9a7" }}>20.2%</span>.
            غير أن النمط الموسمي يكشف عن ضعف هيكلي في الربع الثاني: شهرا أبريل ومايو سجّلا عجزاً متراكماً
            يبلغ <span className="font-bold text-amber-300">320K ر.س</span> بسبب انخفاض حاد في الإيرادات
            مع ثبات نسبي في بند الرواتب الذي يستحوذ على <span className="font-bold text-white">52%</span> من إجمالي المصروفات.</>}
          </p>

          {/* Key signal */}
          <div className="flex items-start gap-3 p-4 rounded-xl" style={{ background: "rgba(245,158,11,0.07)", border: "1px solid rgba(245,158,11,0.2)" }}>
            <Sparkles size={15} className="shrink-0 mt-0.5" style={{ color: "#f59e0b" }} />
            <p className="text-sm leading-relaxed" style={{ color: "#c8d8f0" }}>
              <span className="font-bold text-white">{uploadedAnalysis ? "أهم إشارة: " : "الإشارة الحرجة: "}</span>
              {uploadedAnalysis ? <>الشهر الأضعف نقدياً هو {worstMonth?.monthLabel ?? "غير متاح"} بصافي <span className="font-bold text-amber-300">{worstMonth?.net.toLocaleString("en-US")} ر.س</span>. كما أن بند {topCategoryLabel} يستحوذ على <span className="font-bold text-white">{topCategory?.share ?? 0}%</span> من المصروفات، لذلك تبدأ أولوية التحسين من ضبط هذا البند وبناء احتياطي يغطي الأشهر السلبية.</> : <>الارتفاع المتسارع في مصروفات سبتمبر–ديسمبر (متوسط 1,548K ر.س/شهر) مقابل أداء إيرادات قوي
              في الفترة نفسها يعكس فرصة لضغط الهامش. إعادة هيكلة عقود الموردين بنسبة خفض 8–12%
              قادرة على إضافة ما يزيد على <span className="font-bold" style={{ color: "#00c9a7" }}>186K ر.س</span> سنوياً
              دون التأثير على الإيرادات.</>}
            </p>
          </div>

          {/* Footer note */}
          <p className="text-xs" style={{ color: "#7a92b8" }}>
            {uploadedAnalysis ? `بُني هذا التعليق على تحليل ${uploadedAnalysis.dashboard.analysisPeriod} · الملف: ${uploadedAnalysis.dashboard.uploadedFileName}` : "بُني هذا التعليق على تحليل بيانات يناير–ديسمبر 2025 · آخر تحديث: 11 يوليو 2026"}
          </p>
        </div>
      </div>
      <MarsaChat open={chatOpen} onClose={() => setChatOpen(false)} />
    </DashboardLayout>
  );
}
