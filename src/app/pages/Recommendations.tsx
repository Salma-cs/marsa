import { useState } from "react";
import { Link } from "react-router";
import DashboardLayout from "../components/DashboardLayout";
import { FileText, CheckCircle, Clock, TrendingUp, DollarSign, Calendar, Shield } from "lucide-react";
import { analysisSessionService } from "../services/analysis-session.service";

const recs = [
  {
    priority: "عالية",
    priorityColor: "#ef4444",
    priorityBg: "rgba(239,68,68,0.12)",
    impact: "+38,400 ر.س شهرياً",
    impactColor: "#00c9a7",
    icon: TrendingUp,
    title: "تخفيض المصروفات التشغيلية بنسبة 12%",
    desc: "مراجعة عقود الموردين الثانويين وإلغاء تفعيل الاشتراكات غير المستخدمة لتحقيق وفورات فورية.",
  },
  {
    priority: "عالية",
    priorityColor: "#ef4444",
    priorityBg: "rgba(239,68,68,0.12)",
    impact: "+62,000 ر.س خلال 30 يوم",
    impactColor: "#00c9a7",
    icon: DollarSign,
    title: "تسريع تحصيل الفواتير المتأخرة",
    desc: "إرسال تذكيرات آلية للعملاء المتأخرين مع عرض خصم 2% مقابل السداد المبكر.",
  },
  {
    priority: "متوسطة",
    priorityColor: "#f59e0b",
    priorityBg: "rgba(245,158,11,0.12)",
    impact: "تحسين فوري للسيولة",
    impactColor: "#f59e0b",
    icon: Calendar,
    title: "إعادة جدولة مدفوعات الموردين",
    desc: "التفاوض مع الموردين لتمديد شروط الدفع من 30 إلى 45 يوماً للحصول على مرونة نقدية أكبر.",
  },
  {
    priority: "منخفضة",
    priorityColor: "#3b82f6",
    priorityBg: "rgba(59,130,246,0.12)",
    impact: "تجنب تكاليف الفائدة",
    impactColor: "#3b82f6",
    icon: Shield,
    title: "لا حاجة لتمويل خارجي حالياً",
    desc: "تطبيق الإجراءات السابقة كافٍ لسد الفجوة دون الاستعانة بقروض أو تمويل بنكي.",
  },
];

const UPLOADED_STORE_NAME = "متجر رؤى";

function withArabicArticle(category?: string) {
  if (!category) return "أكبر بنود المصروفات";
  return category.startsWith("ال") ? category : `ال${category}`;
}
function formatRecommendationImpactTotal(value: number) {
  if (Math.abs(value) >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M ر.س`;
  if (Math.abs(value) >= 1_000) return `${Math.round(value / 1_000).toLocaleString("en-US")}K ر.س`;
  return `${Math.round(value).toLocaleString("en-US")} ر.س`;
}

export default function Recommendations() {
  const [applied, setApplied] = useState<string[]>([]);
  const [deferred, setDeferred] = useState<string[]>([]);
  const uploadedAnalysis = analysisSessionService.getActiveAnalysisResult();
  const activeRecs = uploadedAnalysis ? uploadedAnalysis.recommendations.map((rec, index) => {
    const isHigh = rec.priority === "high";
    const isMedium = rec.priority === "medium";
    return {
      priority: isHigh ? "عالية" : isMedium ? "متوسطة" : "منخفضة",
      priorityColor: isHigh ? "#ef4444" : isMedium ? "#f59e0b" : "#3b82f6",
      priorityBg: isHigh ? "rgba(239,68,68,0.12)" : isMedium ? "rgba(245,158,11,0.12)" : "rgba(59,130,246,0.12)",
      impact: rec.impact ?? "تحسين السيولة",
      impactColor: isHigh || isMedium ? "#00c9a7" : "#3b82f6",
      icon: index === 0 ? TrendingUp : index === 1 ? DollarSign : index === 2 ? Calendar : Shield,
      title: rec.title,
      desc: rec.description,
      impactAmount: rec.impactAmount ?? 0,
    };
  }) : recs;
  const totalRecommendationImpact = uploadedAnalysis
    ? uploadedAnalysis.recommendations.reduce((sum, rec) => sum + (rec.impactAmount ?? 0), 0)
    : 100400;
  const highPriorityCount = uploadedAnalysis?.recommendations.filter((rec) => rec.priority === "high").length ?? 0;
  const topCategoryLabel = withArabicArticle(uploadedAnalysis?.dashboard.topExpenseCategory);

  const toggleApply = (title: string) => {
    setApplied((prev) => prev.includes(title) ? prev.filter((t) => t !== title) : [...prev, title]);
    setDeferred((prev) => prev.filter((t) => t !== title));
  };

  const toggleDefer = (title: string) => {
    setDeferred((prev) => prev.includes(title) ? prev.filter((t) => t !== title) : [...prev, title]);
    setApplied((prev) => prev.filter((t) => t !== title));
  };

  return (
    <DashboardLayout>
      <div className="flex items-start justify-between mb-8" dir="rtl">
        <div className="text-right">
          <h1 className="text-2xl font-black text-white mb-1">التوصيات</h1>
          <p className="text-sm" style={{ color: "#7a92b8" }}>خطوات قابلة للتنفيذ مرتبة حسب الأثر</p>
        </div>
        <Link to="/report" className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all"
          style={{ background: "rgba(59,130,246,0.12)", color: "#3b82f6", border: "1px solid rgba(59,130,246,0.25)" }}>
          <FileText size={14} /> إنشاء تقرير
        </Link>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "إجمالي الأثر المتوقع", value: uploadedAnalysis ? formatRecommendationImpactTotal(totalRecommendationImpact) : "+100,400 ر.س", color: "#00c9a7" },
          { label: "عدد التوصيات", value: uploadedAnalysis ? `${uploadedAnalysis.recommendations.length}` : "4", color: "#3b82f6" },
          { label: "الحاجة لتمويل", value: uploadedAnalysis ? ((uploadedAnalysis.dashboard.netCashFlow ?? 0) < 0 ? "مطلوب" : "غير مطلوب") : "غير مطلوب", color: "#f59e0b" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl p-4 text-center" style={{ background: "rgba(10,20,45,0.7)", border: "1px solid rgba(0,201,167,0.12)", backdropFilter: "blur(10px)" }}>
            <p className="text-lg font-black mb-1" style={{ color: s.color }}>{s.value}</p>
            <p className="text-xs" style={{ color: "#7a92b8" }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Recommendation cards */}
      <div className="space-y-4 mb-6">
        {activeRecs.map((rec) => {
          const Icon = rec.icon;
          const isApplied = applied.includes(rec.title);
          const isDeferred = deferred.includes(rec.title);
          return (
            <div key={rec.title} className="rounded-2xl p-5 transition-all"
              style={{ background: "rgba(10,20,45,0.7)", border: `1px solid ${isApplied ? "rgba(0,201,167,0.3)" : isDeferred ? "rgba(255,255,255,0.08)" : "rgba(0,201,167,0.12)"}`, backdropFilter: "blur(10px)", opacity: isDeferred ? 0.6 : 1 }}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                {/* Content — يمين */}
                <div className="flex items-start gap-3 flex-1">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: rec.priorityBg }}>
                    <Icon size={18} style={{ color: rec.priorityColor }} />
                  </div>
                  <div className="flex-1 text-right">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs px-2.5 py-0.5 rounded-full font-bold" style={{ background: rec.priorityBg, color: rec.priorityColor, border: `1px solid ${rec.priorityColor}40` }}>أولوية {rec.priority}</span>
                      <span className="text-sm font-bold" style={{ color: rec.impactColor }}>{rec.impact}</span>
                    </div>
                    <h3 className="font-bold text-white mb-1">{rec.title}</h3>
                    <p className="text-sm" style={{ color: "#7a92b8" }}>{rec.desc}</p>
                  </div>
                </div>
                {/* Buttons — يسار */}
                <div className="flex gap-2 shrink-0 sm:self-center">
                  <button onClick={() => toggleApply(rec.title)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-bold transition-all"
                    style={{ background: isApplied ? "rgba(0,201,167,0.15)" : "rgba(0,201,167,0.08)", color: "#00c9a7", border: `1px solid ${isApplied ? "#00c9a7" : "rgba(0,201,167,0.3)"}` }}>
                    {isApplied ? <CheckCircle size={14} /> : null} تطبيق
                  </button>
                  <button onClick={() => toggleDefer(rec.title)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm transition-all"
                    style={{ border: "1px solid rgba(255,255,255,0.1)", color: "#7a92b8" }}>
                    <Clock size={14} /> تأجيل
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer summary */}
      <div className="rounded-2xl p-5" style={{ background: "linear-gradient(135deg,rgba(0,201,167,0.08),rgba(59,130,246,0.05))", border: "1px solid rgba(0,201,167,0.2)" }}>
        <p className="text-sm text-right" style={{ color: "#c8d8f0" }}>
          {uploadedAnalysis ? <>توصيات {UPLOADED_STORE_NAME} تركز على {topCategoryLabel} لأنه أعلى بند مصروفات، مع <span className="font-bold text-white">{highPriorityCount}</span> توصيات عالية الأولوية ومؤشر سيولة حالي <span className="font-bold text-white">{uploadedAnalysis.dashboard.liquidityScore}</span>/100.</> : <>تطبيق التوصيات يحرّك مؤشر السيولة من <span className="font-bold text-white">72</span> إلى{" "}
          <span className="font-bold" style={{ color: "#00c9a7" }}>81</span> — الوصول للنطاق الآمن خلال 30 يوماً دون الحاجة لتمويل خارجي.</>}
        </p>
      </div>
    </DashboardLayout>
  );
}







