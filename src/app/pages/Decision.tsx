import { Link } from "react-router";
import DashboardLayout from "../components/DashboardLayout";
import { AlertCircle } from "lucide-react";
import { analysisSessionService } from "../services/analysis-session.service";
import { buildAnalysisReliabilityScore } from "../services/analysis.service";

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

const UPLOADED_STORE_NAME = "متجر رؤى";
const DECISION_FACTOR_COLORS = ["#ef4444", "#f59e0b", "#3b82f6", "#8b5cf6"];
const demoAnalysisReliabilityScore = buildAnalysisReliabilityScore({
  transactionCount: 847,
  analyzedMonthCount: 12,
  expenseCategoryCount: 5,
  hasIncome: true,
  hasExpenses: true,
  hasNetCashFlow: true,
  hasLiquidityScore: true,
});

function withArabicArticle(category?: string) {
  if (!category) return "المصروفات الأعلى";
  return category.startsWith("ال") ? category : `ال${category}`;
}

function formatNegativeMonthCount(count = 0) {
  if (count === 0) return "لا توجد أشهر بتدفق سلبي";
  if (count === 1) return "شهر واحد بتدفق سلبي";
  if (count === 2) return "شهران بتدفق سلبي";
  if (count >= 3 && count <= 10) return `${count} أشهر بتدفق سلبي`;
  return `${count} شهر بتدفق سلبي`;
}

export default function Decision() {
  const uploadedAnalysis = analysisSessionService.getActiveAnalysisResult();
  const topCategoryLabel = withArabicArticle(uploadedAnalysis?.dashboard.topExpenseCategory);
  const paidObligations = uploadedAnalysis?.dashboard.totalPaidObligations ?? 0;
  const decisionMetrics = uploadedAnalysis ? [
    { label: "موثوقية التحليل", value: uploadedAnalysis.decisions.find((item) => item.id === "analysis-reliability")?.value ?? `${uploadedAnalysis.dashboard.analysisReliabilityScore ?? 0}%`, color: "#ef4444" },
    { label: "الفترة المتوقعة", value: uploadedAnalysis.decisions.find((item) => item.id === "period")?.value ?? `${uploadedAnalysis.monthlySummary.length} شهر`, color: "#f59e0b" },
    { label: "حجم الفجوة", value: uploadedAnalysis.decisions.find((item) => item.id === "gap")?.value ?? "0 ر.س", color: "#3b82f6" },
  ] : [
    { label: "موثوقية التحليل", value: `${demoAnalysisReliabilityScore}%`, color: "#ef4444" },
    { label: "الفترة المتوقعة", value: "21 يوم", color: "#f59e0b" },
    { label: "حجم الفجوة", value: "38,200 ر.س", color: "#3b82f6" },
  ];
  const decisionFactors = uploadedAnalysis
    ? (uploadedAnalysis.charts?.decisionFactors ?? uploadedAnalysis.decisions.filter((item) => item.weight).map((item) => ({
      label: item.label,
      weight: item.weight ?? 0,
      detail: item.detail ?? item.value,
    }))).map((factor, index) => ({
      ...factor,
      color: DECISION_FACTOR_COLORS[index % DECISION_FACTOR_COLORS.length],
    }))
    : factors;
  const activeImpacts = uploadedAnalysis ? [
    `مؤشر السيولة الحالي ${uploadedAnalysis.dashboard.liquidityScore}/100 وفق نتائج التحليل`,
    `صافي التدفق النقدي ${uploadedAnalysis.dashboard.netCashFlow?.toLocaleString("en-US")} ر.س`,
    formatNegativeMonthCount(uploadedAnalysis.dashboard.negativeMonthCount),
  ] : impacts;

  return (
    <DashboardLayout>
      <div className="text-right mb-8">
        <h1 className="text-2xl font-black text-white mb-1">تفسير القرار</h1>
        <p className="text-sm" style={{ color: "#7a92b8" }}>كيف توصّل مرسى إلى تشخيصه وما هي العوامل المؤثرة</p>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {decisionMetrics.map((m) => (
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
          <p className="text-sm leading-relaxed text-right" style={{ color: "#c8d8f0" }}>
            {uploadedAnalysis ? <>اعتمد مرسى على نتائج {UPLOADED_STORE_NAME} خلال {uploadedAnalysis.dashboard.analysisPeriod}، بعد تحليل {uploadedAnalysis.dashboard.transactionCount} معاملة. بلغت الإيرادات <span className="font-bold text-white">{uploadedAnalysis.dashboard.totalIncome?.toLocaleString("en-US")} ر.س</span> مقابل مصروفات <span className="font-bold text-white">{uploadedAnalysis.dashboard.totalExpenses?.toLocaleString("en-US")} ر.س</span>{paidObligations > 0 ? <> والتزامات مدفوعة <span className="font-bold text-white">{paidObligations.toLocaleString("en-US")} ر.س</span></> : null}، لذلك بلغ صافي التدفق بعد هذه البنود <span className="font-bold text-white">{uploadedAnalysis.dashboard.netCashFlow?.toLocaleString("en-US")} ر.س</span>. تأثرت الدرجة بعدد الأشهر السلبية وتركيز المصروفات في بند <span className="font-bold text-white">{topCategoryLabel}</span> بنسبة {uploadedAnalysis.dashboard.topExpenseCategoryShare}%.</> : <>تنبّأ مرسى بعجز نقدي خلال 21 يوماً من خلال مقارنة الالتزامات المؤكدة القادمة مع التدفقات النقدية المتوقعة،
            مع الأخذ بعين الاعتبار الموسمية في الإيرادات ومعدل الإنفاق اليومي الحالي البالغ{" "}
            <span className="font-bold text-white">4,750 ر.س/يوم</span>.</>}
          </p>
        </div>

        {/* Business impact */}
        <div className="rounded-2xl p-6" style={{ background: "rgba(10,20,45,0.7)", border: "1px solid rgba(239,68,68,0.2)", backdropFilter: "blur(10px)" }}>
          <div className="flex items-center gap-2 mb-4 justify-start" dir="rtl">
            <AlertCircle size={18} style={{ color: "#ef4444" }} />
            <h3 className="font-bold text-white">الأثر على الأعمال</h3>
          </div>
          <ul className="space-y-3" dir="rtl">
            {activeImpacts.map((imp) => (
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
          {decisionFactors.map((f) => (
            <div key={f.label}>
              <div className="flex items-center justify-between mb-2">
                <div className="text-right">
                  <span className="text-sm font-medium text-white">{f.label}</span>
                  <span className="text-xs mr-2" style={{ color: "#7a92b8" }}>— {f.detail}</span>
                </div>
                <span className="text-sm font-bold" style={{ color: f.color }}>{f.weight}%</span>
              </div>
              <div className="h-2.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.07)" }}>
                <div className="h-full rounded-full transition-all" style={{ width: `${uploadedAnalysis ? Math.min(f.weight, 100) : f.weight * 2.5}%`, background: `linear-gradient(90deg,${f.color},${f.color}88)` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Disclaimer */}
      <div className="rounded-xl p-4 mb-6" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
        <p className="text-xs text-right" style={{ color: "#7a92b8" }}>
          {uploadedAnalysis ? "⚠️ يعتمد هذا التحليل على البيانات الموجودة داخل الملف فقط، ولا يشمل أي بيانات مالية أو ائتمانية خارجية." : "⚠️ يعتمد هذا التحليل على البيانات التاريخية ولا يشمل الأحداث غير المتوقعة. يُنصح بمراجعة أسبوعية للنتائج للحصول على دقة أعلى."}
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



