import { Link } from "react-router";
import DashboardLayout from "../components/DashboardLayout";
import { AlertTriangle, Info, MessageCircle, Zap, TrendingDown, Clock, DollarSign } from "lucide-react";
import { formatCurrency, formatNumber, readUploadedCsvAnalysis } from "../utils/uploadedAnalysis";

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

export default function Insights() {
  const uploadedAnalysis = readUploadedCsvAnalysis();
  const hasDeficit = Boolean(uploadedAnalysis?.expectedDeficit);
  const statusText = uploadedAnalysis
    ? hasDeficit
      ? `عجز نقدي محسوب بقيمة ${formatCurrency(uploadedAnalysis.expectedDeficit ?? 0)}`
      : uploadedAnalysis.riskLevel === "متوسط"
      ? "لا توجد فجوة نقدية فورية مع مؤشرات تستدعي المتابعة"
      : "لا توجد فجوة نقدية فورية وصافي التدفق النقدي إيجابي"
    : "";
  const displayedInsights = uploadedAnalysis
    ? [
        {
          badge: uploadedAnalysis.riskLevel === "مرتفع" ? "حرج" : uploadedAnalysis.riskLevel === "متوسط" ? "تنبيه" : "ملاحظة",
          badgeColor: uploadedAnalysis.riskLevel === "مرتفع" ? "#ef4444" : uploadedAnalysis.riskLevel === "متوسط" ? "#f59e0b" : "#3b82f6",
          badgeBg: uploadedAnalysis.riskLevel === "مرتفع" ? "rgba(239,68,68,0.12)" : uploadedAnalysis.riskLevel === "متوسط" ? "rgba(245,158,11,0.12)" : "rgba(59,130,246,0.12)",
          confidence: uploadedAnalysis.riskPercent,
          icon: hasDeficit ? AlertTriangle : DollarSign,
          title: hasDeficit ? "فجوة نقدية محسوبة من الملف المرفوع" : "لا توجد فجوة نقدية فورية",
          desc: hasDeficit
            ? `تُظهر البيانات المرفوعة عجزاً نقدياً بقيمة ${formatCurrency(uploadedAnalysis.expectedDeficit ?? 0)} بعد مقارنة الإيرادات والمصروفات والالتزامات.`
            : `يظهر صافي التدفق النقدي بقيمة ${formatCurrency(uploadedAnalysis.netCashFlow)}، مع ضرورة متابعة الالتزامات القادمة بقيمة ${formatCurrency(uploadedAnalysis.totalObligations)}.`,
        },
        {
          badge: uploadedAnalysis.riskLevel === "منخفض" ? "ملاحظة" : "تنبيه",
          badgeColor: uploadedAnalysis.riskLevel === "منخفض" ? "#3b82f6" : "#f59e0b",
          badgeBg: uploadedAnalysis.riskLevel === "منخفض" ? "rgba(59,130,246,0.12)" : "rgba(245,158,11,0.12)",
          confidence: uploadedAnalysis.riskPercent,
          icon: TrendingDown,
          title: "مقارنة المصروفات بالتدفقات الداخلة",
          desc: `إجمالي المصروفات ${formatCurrency(uploadedAnalysis.totalOutflows)} مقابل إجمالي الإيرادات ${formatCurrency(uploadedAnalysis.totalInflows)} حسب الملف المرفوع.`,
        },
        {
          badge: uploadedAnalysis.totalObligations > 0 ? "تنبيه" : "ملاحظة",
          badgeColor: uploadedAnalysis.totalObligations > 0 ? "#f59e0b" : "#3b82f6",
          badgeBg: uploadedAnalysis.totalObligations > 0 ? "rgba(245,158,11,0.12)" : "rgba(59,130,246,0.12)",
          confidence: uploadedAnalysis.riskPercent,
          icon: Clock,
          title: "متابعة الالتزامات المسجلة",
          desc: `إجمالي الالتزامات في البيانات المرفوعة يبلغ ${formatCurrency(uploadedAnalysis.totalObligations)} ويجب متابعته ضمن خطة السيولة.`,
        },
        {
          badge: "ملاحظة",
          badgeColor: "#3b82f6",
          badgeBg: "rgba(59,130,246,0.12)",
          confidence: uploadedAnalysis.riskPercent,
          icon: DollarSign,
          title: `مستوى المخاطر: ${uploadedAnalysis.riskLevel}`,
          desc: `تم احتساب مستوى المخاطر بناءً على صافي التدفق النقدي ${formatCurrency(uploadedAnalysis.netCashFlow)} من البيانات المرفوعة.`,
        },
      ]
    : insights;

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="text-right mb-8">
        <h1 className="text-2xl font-black text-white mb-1">رؤى الذكاء الاصطناعي</h1>
        <p className="text-sm" style={{ color: "#7a92b8" }}>تحليل مدعوم بالذكاء الاصطناعي لبياناتك المالية</p>
      </div>

      {/* Summary banner */}
      <div className="rounded-2xl p-6 mb-6" style={{ background: "linear-gradient(135deg,rgba(239,68,68,0.08),rgba(245,158,11,0.06))", border: "1px solid rgba(239,68,68,0.2)" }}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-right">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-bold text-white">ملخّص مرسى</h3>
              <span className="text-xs px-2 py-0.5 rounded-full font-bold" style={{ background: "rgba(239,68,68,0.15)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.3)" }}>
                {uploadedAnalysis ? `${uploadedAnalysis.riskLevel} · ثقة ${formatNumber(uploadedAnalysis.riskPercent)}%` : "حرج · ثقة 92%"}
              </span>
            </div>
            {uploadedAnalysis ? (
              <p className="text-sm" style={{ color: "#7a92b8" }}>
                الوضع المالي: <span className="text-amber-300 font-medium">{uploadedAnalysis.riskLevel}</span> — {statusText} — {formatNumber(uploadedAnalysis.recommendationCount)} توصيات جاهزة
              </p>
            ) : (
              <p className="text-sm" style={{ color: "#7a92b8" }}>
                الوضع المالي: <span className="text-amber-300 font-medium">متوسط مع علامات تحذير</span> — فجوة <span className="font-bold text-white">38,200 ر.س</span> — 3 توصيات جاهزة
              </p>
            )}
          </div>
          <div className="flex gap-3 shrink-0">
            <Link to="/decision" className="px-4 py-2 rounded-lg text-sm font-bold transition-all" style={{ border: "1px solid rgba(0,201,167,0.35)", color: "#00c9a7" }}>تفسير القرار</Link>
            <Link to="/recommendations" className="px-4 py-2 rounded-lg text-sm font-bold transition-all" style={{ background: "linear-gradient(135deg,#00c9a7,#0d9488)", color: "#040d1a" }}>عرض التوصيات</Link>
          </div>
        </div>
      </div>

      {/* Insight cards */}
      <div className="space-y-4">
        {displayedInsights.map((ins) => {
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
                      <div className="text-xs" style={{ color: "#7a92b8" }}>ثقة {ins.confidence}%</div>
                    </div>
                    <h3 className="font-bold text-white mb-1">{ins.title}</h3>
                    <p className="text-sm" style={{ color: "#7a92b8" }}>{ins.desc}</p>
                  </div>
                </div>
                {/* Buttons — يسار */}
                <div className="flex gap-2 shrink-0 sm:self-center">
                  <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold transition-all" style={{ border: "1px solid rgba(0,201,167,0.3)", color: "#00c9a7" }}>
                    <Zap size={12} /> ماذا أفعل؟
                  </button>
                  <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-all" style={{ border: "1px solid rgba(255,255,255,0.1)", color: "#7a92b8" }}>
                    <Info size={12} /> لماذا؟
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </DashboardLayout>
  );
}
