import { Link } from "react-router";
import DashboardLayout from "../components/DashboardLayout";
import { AlertCircle } from "lucide-react";
import { formatCurrency, formatNumber, readUploadedCsvAnalysis } from "../utils/uploadedAnalysis";

const factors = [
  { label: "الالتزامات القادمة", weight: 34, detail: "176,200 ر.س خلال 22 يوماً", color: "#ef4444" },
  { label: "التدفقات النقدية المتوقعة", weight: 28, detail: "138,000 ر.س خلال 22 يوماً", color: "#f59e0b" },
  { label: "معدل الإنفاق اليومي", weight: 22, detail: "4,750 ر.س/يوم", color: "#3b82f6" },
  { label: "الموسمية في الإيرادات", weight: 16, detail: "انخفاض متوقع ~8% الشهر القادم", color: "#8b5cf6" },
];

const impacts = [
  "صعوبة في صرف الرواتب الشهر القادم بدون تدخل",
  "احتمال تأخر دفعات الموردين مما يؤثر على سلسلة التوريد",
  "فقدان جزئي لثقة الشركاء في حال استمرار الوضع",
];

export default function Decision() {
  const uploadedAnalysis = readUploadedCsvAnalysis();
  const hasDeficit = Boolean(uploadedAnalysis?.expectedDeficit);
  const displayedMetrics = uploadedAnalysis
    ? [
        { label: "مستوى الثقة", value: `${formatNumber(uploadedAnalysis.riskPercent)}%`, color: uploadedAnalysis.riskLevel === "مرتفع" ? "#ef4444" : uploadedAnalysis.riskLevel === "متوسط" ? "#f59e0b" : "#00c9a7" },
        { label: "مستوى المخاطر", value: uploadedAnalysis.riskLevel, color: "#f59e0b" },
        { label: "حجم الفجوة", value: hasDeficit ? formatCurrency(uploadedAnalysis.expectedDeficit ?? 0) : "لا توجد فجوة نقدية فورية", color: "#3b82f6" },
      ]
    : [
        { label: "مستوى الثقة", value: "92%", color: "#ef4444" },
        { label: "الفترة المتوقعة", value: "21 يوم", color: "#f59e0b" },
        { label: "حجم الفجوة", value: "38,200 ر.س", color: "#3b82f6" },
      ];
  const displayedFactors = uploadedAnalysis
    ? [
        { label: "إجمالي الالتزامات", weight: 34, detail: formatCurrency(uploadedAnalysis.totalObligations), color: "#ef4444" },
        { label: "التدفقات الداخلة", weight: 28, detail: formatCurrency(uploadedAnalysis.totalInflows), color: "#f59e0b" },
        { label: "إجمالي المصروفات", weight: 22, detail: formatCurrency(uploadedAnalysis.totalOutflows), color: "#3b82f6" },
        { label: "صافي التدفق النقدي", weight: 16, detail: formatCurrency(uploadedAnalysis.netCashFlow), color: "#8b5cf6" },
      ]
    : factors;
  const displayedImpacts = uploadedAnalysis
    ? hasDeficit
      ? [
          `وجود فجوة نقدية محسوبة بقيمة ${formatCurrency(uploadedAnalysis.expectedDeficit ?? 0)} بناءً على الملف المرفوع`,
          "الحاجة إلى ترتيب أولويات السداد ومراجعة الالتزامات القادمة",
          `الحاجة إلى تمويل: ${uploadedAnalysis.fundingNeed}`,
        ]
      : [
          "لا توجد فجوة نقدية فورية بناءً على البيانات المرفوعة",
          `صافي التدفق النقدي إيجابي بقيمة ${formatCurrency(uploadedAnalysis.netCashFlow)}`,
          "المطلوب هو متابعة الالتزامات القادمة والحفاظ على مستوى السيولة",
        ]
    : impacts;
  const explanation = uploadedAnalysis
    ? hasDeficit
      ? `يوضح تحليل الملف المرفوع أن الالتزامات والمصروفات تتجاوز التدفقات الداخلة، ما ينتج عنه عجز نقدي محسوب بقيمة ${formatCurrency(uploadedAnalysis.expectedDeficit ?? 0)}. تم تقدير مستوى المخاطر بأنه ${uploadedAnalysis.riskLevel} اعتماداً على صافي التدفق النقدي ${formatCurrency(uploadedAnalysis.netCashFlow)}.`
      : uploadedAnalysis.riskLevel === "متوسط"
      ? `لا توجد فجوة نقدية فورية، لكن توجد مؤشرات تستدعي المتابعة بسبب حجم المصروفات أو الالتزامات مقارنة بالتدفقات الداخلة. صافي التدفق النقدي الحالي ${formatCurrency(uploadedAnalysis.netCashFlow)} ومستوى المخاطر ${uploadedAnalysis.riskLevel}.`
      : `لا توجد فجوة نقدية فورية بناءً على البيانات المرفوعة، ويظهر صافي التدفق النقدي بوضع إيجابي بقيمة ${formatCurrency(uploadedAnalysis.netCashFlow)} مع الحاجة إلى متابعة الالتزامات القادمة.`
    : null;

  return (
    <DashboardLayout>
      <div className="text-right mb-8">
        <h1 className="text-2xl font-black text-white mb-1">تفسير القرار</h1>
        <p className="text-sm" style={{ color: "#7a92b8" }}>كيف توصّل مرسى إلى تشخيصه وما هي العوامل المؤثرة</p>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {displayedMetrics.map((m) => (
          <div key={m.label} className="rounded-2xl p-5 text-center" style={{ background: "rgba(10,20,45,0.7)", border: "1px solid rgba(0,201,167,0.12)", backdropFilter: "blur(10px)" }}>
            <p className="text-2xl font-black mb-1" style={{ color: m.color }}>{m.value}</p>
            <p className="text-xs" style={{ color: "#7a92b8" }}>{m.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        {/* Explanation */}
        <div className="rounded-2xl p-6" style={{ background: "rgba(10,20,45,0.7)", border: "1px solid rgba(0,201,167,0.12)", backdropFilter: "blur(10px)" }}>
          <h3 className="font-bold text-white mb-4 text-right">كيف توصّل مرسى إلى هذا القرار؟</h3>
          {explanation ? (
            <p className="text-sm leading-relaxed text-right" style={{ color: "#c8d8f0" }}>
              {explanation}
            </p>
          ) : (
            <p className="text-sm leading-relaxed text-right" style={{ color: "#c8d8f0" }}>
              تنبّأ مرسى بعجز نقدي خلال 21 يوماً من خلال مقارنة الالتزامات المؤكدة القادمة مع التدفقات النقدية المتوقعة،
              مع الأخذ بعين الاعتبار الموسمية في الإيرادات ومعدل الإنفاق اليومي الحالي البالغ{" "}
              <span className="font-bold text-white">4,750 ر.س/يوم</span>.
            </p>
          )}
        </div>

        {/* Business impact */}
        <div className="rounded-2xl p-6" style={{ background: "rgba(10,20,45,0.7)", border: "1px solid rgba(239,68,68,0.2)", backdropFilter: "blur(10px)" }}>
          <div className="flex items-center gap-2 mb-4 justify-start" dir="rtl">
            <AlertCircle size={18} style={{ color: "#ef4444" }} />
            <h3 className="font-bold text-white">الأثر على الأعمال</h3>
          </div>
          <ul className="space-y-3" dir="rtl">
            {displayedImpacts.map((imp) => (
              <li key={imp} className="flex items-start gap-2.5">
                <div className="w-1.5 h-1.5 rounded-full mt-2 shrink-0" style={{ background: "#ef4444" }} />
                <span className="text-sm text-right" style={{ color: "#c8d8f0" }}>{imp}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Root causes */}
      <div className="rounded-2xl p-6 mb-6" style={{ background: "rgba(10,20,45,0.7)", border: "1px solid rgba(0,201,167,0.12)", backdropFilter: "blur(10px)" }}>
        <h3 className="font-bold text-white mb-6 text-right">عوامل القرار الرئيسية</h3>
        <div className="space-y-5" dir="rtl">
          {displayedFactors.map((f) => (
            <div key={f.label}>
              <div className="flex items-center justify-between mb-2">
                <div className="text-right">
                  <span className="text-sm font-medium text-white">{f.label}</span>
                  <span className="text-xs mr-2" style={{ color: "#7a92b8" }}>— {f.detail}</span>
                </div>
                <span className="text-sm font-bold" style={{ color: f.color }}>{f.weight}%</span>
              </div>
              <div className="h-2.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.07)" }}>
                <div className="h-full rounded-full transition-all" style={{ width: `${f.weight * 2.5}%`, background: `linear-gradient(90deg,${f.color},${f.color}88)` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Disclaimer */}
      <div className="rounded-xl p-4 mb-6" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
        <p className="text-xs text-right" style={{ color: "#7a92b8" }}>
          ⚠️ يعتمد هذا التحليل على البيانات التاريخية ولا يشمل الأحداث غير المتوقعة. يُنصح بمراجعة أسبوعية للنتائج للحصول على دقة أعلى.
        </p>
      </div>

      {/* CTA */}
      <div className="flex justify-center">
        <Link
          to="/recommendations"
          className="flex items-center gap-2 px-8 py-3.5 rounded-xl font-bold text-base transition-all hover:scale-[1.02]"
          style={{ background: "linear-gradient(135deg,#00c9a7,#0d9488)", color: "#040d1a", boxShadow: "0 0 30px rgba(0,201,167,0.25)" }}
        >
          الانتقال للتوصيات
        </Link>
      </div>
    </DashboardLayout>
  );
}
