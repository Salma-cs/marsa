import { useState } from "react";
import { Link } from "react-router";
import DashboardLayout from "../components/DashboardLayout";
import { FileText, CheckCircle, Clock, TrendingUp, DollarSign, Calendar, Shield } from "lucide-react";
import { formatCurrency, formatNumber, readUploadedCsvAnalysis } from "../utils/uploadedAnalysis";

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

export default function Recommendations() {
  const [applied, setApplied] = useState<string[]>([]);
  const [deferred, setDeferred] = useState<string[]>([]);
  const uploadedAnalysis = readUploadedCsvAnalysis();
  const hasDeficit = Boolean(uploadedAnalysis?.expectedDeficit);
  const estimatedImpact = uploadedAnalysis
    ? Math.round((uploadedAnalysis.totalOutflows + uploadedAnalysis.totalObligations) * 0.1)
    : 0;
  const displayedStats = uploadedAnalysis
    ? [
        { label: "إجمالي الأثر المتوقع", value: formatCurrency(estimatedImpact), color: "#00c9a7" },
        { label: "عدد التوصيات", value: formatNumber(uploadedAnalysis.recommendationCount), color: "#3b82f6" },
        { label: "الحاجة للتمويل", value: uploadedAnalysis.fundingNeed, color: "#f59e0b" },
      ]
    : [
        { label: "إجمالي الأثر الشهري", value: "+100,400 ر.س", color: "#00c9a7" },
        { label: "عدد التوصيات", value: "4", color: "#3b82f6" },
        { label: "الحاجة للتمويل", value: "غير مطلوب", color: "#f59e0b" },
      ];
  const displayedRecs = uploadedAnalysis
    ? uploadedAnalysis.riskLevel === "منخفض" && uploadedAnalysis.netCashFlow >= 0
      ? [
          {
            priority: "متوسطة",
            priorityColor: "#f59e0b",
            priorityBg: "rgba(245,158,11,0.12)",
            impact: `حماية صافي تدفق ${formatCurrency(uploadedAnalysis.netCashFlow)}`,
            impactColor: "#00c9a7",
            icon: Shield,
            title: "متابعة الالتزامات القادمة",
            desc: `لا توجد فجوة نقدية فورية، لكن يوصى بمتابعة الالتزامات المسجلة بقيمة ${formatCurrency(uploadedAnalysis.totalObligations)} للحفاظ على مستوى السيولة.`,
          },
          {
            priority: "متوسطة",
            priorityColor: "#f59e0b",
            priorityBg: "rgba(245,158,11,0.12)",
            impact: "تحسين دورة النقد",
            impactColor: "#00c9a7",
            icon: DollarSign,
            title: "تحسين التحصيلات",
            desc: `الحفاظ على التدفقات الداخلة بقيمة ${formatCurrency(uploadedAnalysis.totalInflows)} عبر متابعة التحصيلات والفواتير المستحقة بشكل دوري.`,
          },
          {
            priority: "منخفضة",
            priorityColor: "#3b82f6",
            priorityBg: "rgba(59,130,246,0.12)",
            impact: "الحفاظ على السيولة",
            impactColor: "#3b82f6",
            icon: TrendingUp,
            title: "مراجعة المصروفات التشغيلية",
            desc: `إجمالي المصروفات ${formatCurrency(uploadedAnalysis.totalOutflows)}، ويوصى بمراجعتها دورياً دون الحاجة إلى تمويل خارجي حالياً.`,
          },
        ]
      : [
          {
            priority: uploadedAnalysis.riskLevel === "مرتفع" || hasDeficit ? "عالية" : "متوسطة",
            priorityColor: uploadedAnalysis.riskLevel === "مرتفع" || hasDeficit ? "#ef4444" : "#f59e0b",
            priorityBg: uploadedAnalysis.riskLevel === "مرتفع" || hasDeficit ? "rgba(239,68,68,0.12)" : "rgba(245,158,11,0.12)",
            impact: `تقليل ضغط ${formatCurrency(uploadedAnalysis.totalOutflows)}`,
            impactColor: "#00c9a7",
            icon: TrendingUp,
            title: "خفض المصروفات التشغيلية",
            desc: `مراجعة المصروفات البالغة ${formatCurrency(uploadedAnalysis.totalOutflows)} لتخفيف الضغط على صافي التدفق النقدي.`,
          },
          {
            priority: "عالية",
            priorityColor: "#ef4444",
            priorityBg: "rgba(239,68,68,0.12)",
            impact: `دعم التدفقات الداخلة ${formatCurrency(uploadedAnalysis.totalInflows)}`,
            impactColor: "#00c9a7",
            icon: DollarSign,
            title: "تسريع التحصيلات",
            desc: "متابعة العملاء والفواتير المستحقة لتحسين التدفقات الداخلة وتقليل الحاجة إلى تمويل خارجي.",
          },
          {
            priority: "متوسطة",
            priorityColor: "#f59e0b",
            priorityBg: "rgba(245,158,11,0.12)",
            impact: "تحسين فوري للسيولة",
            impactColor: "#f59e0b",
            icon: Calendar,
            title: "إعادة جدولة الالتزامات",
            desc: `إجمالي الالتزامات ${formatCurrency(uploadedAnalysis.totalObligations)}، ويوصى بإعادة ترتيب مواعيد السداد عند الحاجة.`,
          },
          {
            priority: hasDeficit ? "متوسطة" : "منخفضة",
            priorityColor: hasDeficit ? "#f59e0b" : "#3b82f6",
            priorityBg: hasDeficit ? "rgba(245,158,11,0.12)" : "rgba(59,130,246,0.12)",
            impact: `الحاجة للتمويل: ${uploadedAnalysis.fundingNeed}`,
            impactColor: hasDeficit ? "#f59e0b" : "#3b82f6",
            icon: Shield,
            title: hasDeficit ? "تقييم خيار التمويل عند الحاجة" : "لا حاجة لتمويل خارجي حالياً",
            desc: hasDeficit
              ? `يمكن دراسة تمويل قصير الأجل فقط لتغطية فجوة محسوبة بقيمة ${formatCurrency(uploadedAnalysis.expectedDeficit ?? 0)}.`
              : "لا توجد فجوة نقدية فورية، لذلك يبقى التركيز على التحصيل والمصروفات والالتزامات.",
          },
        ]
    : recs;
  const footerText = uploadedAnalysis
    ? hasDeficit
      ? `تطبيق التوصيات يركز على تغطية فجوة نقدية محسوبة بقيمة ${formatCurrency(uploadedAnalysis.expectedDeficit ?? 0)} وتحسين مستوى المخاطر ${uploadedAnalysis.riskLevel}.`
      : `لا توجد فجوة نقدية فورية؛ التوصيات تركز على الحفاظ على صافي التدفق النقدي ${formatCurrency(uploadedAnalysis.netCashFlow)} ومتابعة الالتزامات القادمة دون الحاجة لتمويل خارجي.`
    : null;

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
        {displayedStats.map((s) => (
          <div key={s.label} className="rounded-2xl p-4 text-center" style={{ background: "rgba(10,20,45,0.7)", border: "1px solid rgba(0,201,167,0.12)", backdropFilter: "blur(10px)" }}>
            <p className="text-lg font-black mb-1" style={{ color: s.color }}>{s.value}</p>
            <p className="text-xs" style={{ color: "#7a92b8" }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Recommendation cards */}
      <div className="space-y-4 mb-6">
        {displayedRecs.map((rec) => {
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
        {footerText ? (
          <p className="text-sm text-right" style={{ color: "#c8d8f0" }}>
            {footerText}
          </p>
        ) : (
          <p className="text-sm text-right" style={{ color: "#c8d8f0" }}>
            تطبيق التوصيات يحرّك مؤشر السيولة من <span className="font-bold text-white">62</span> إلى{" "}
            <span className="font-bold" style={{ color: "#00c9a7" }}>81</span> — الوصول للنطاق الآمن خلال 30 يوماً دون الحاجة لتمويل خارجي.
          </p>
        )}
      </div>
    </DashboardLayout>
  );
}
