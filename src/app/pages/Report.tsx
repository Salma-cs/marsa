import DashboardLayout from "../components/DashboardLayout";
import { Share2, Printer, Download } from "lucide-react";
import { Link } from "react-router";
import { formatCurrency, formatNumber, readUploadedCsvAnalysis } from "../utils/uploadedAnalysis";

const keyInsights = [
  "عجز نقدي متوقع خلال 21 يوماً",
  "الرواتب تستهلك 52% من التدفق الشهري (معدل القطاع: 34%)",
  "ارتفاع المصروفات التشغيلية 18% خلال 3 أشهر",
  "تأخر تحصيل الفواتير — 47 يوماً مقارنة بـ 28 يوماً في الربع الماضي",
];

const actionPlan = [
  { priority: "عالية", priorityColor: "#ef4444", action: "تخفيض المصروفات التشغيلية 12%", impact: "+38,400 ر.س/شهر" },
  { priority: "عالية", priorityColor: "#ef4444", action: "تسريع تحصيل الفواتير المتأخرة", impact: "+62,000 ر.س خلال 30 يوم" },
  { priority: "متوسطة", priorityColor: "#f59e0b", action: "إعادة جدولة مدفوعات الموردين", impact: "تحسين فوري للسيولة" },
  { priority: "منخفضة", priorityColor: "#3b82f6", action: "لا حاجة لتمويل خارجي حالياً", impact: "تجنب تكاليف الفائدة" },
];

export default function Report() {
  const uploadedAnalysis = readUploadedCsvAnalysis();
  const hasDeficit = Boolean(uploadedAnalysis?.expectedDeficit);
  const displayedMetrics = uploadedAnalysis
    ? [
        { label: "مؤشر السيولة", value: `${formatNumber(uploadedAnalysis.liquidityScore)}/100`, color: uploadedAnalysis.riskLevel === "منخفض" ? "#00c9a7" : uploadedAnalysis.riskLevel === "متوسط" ? "#f59e0b" : "#ef4444" },
        { label: "إجمالي الإيرادات", value: formatCurrency(uploadedAnalysis.totalInflows), color: "#00c9a7" },
        { label: "صافي التدفق النقدي", value: formatCurrency(uploadedAnalysis.netCashFlow), color: "#3b82f6" },
        { label: "إجمالي الالتزامات", value: formatCurrency(uploadedAnalysis.totalObligations), color: "#8b5cf6" },
      ]
    : [
        { label: "مؤشر السيولة", value: "62/100", color: "#f59e0b" },
        { label: "الرصيد النقدي", value: "399,600 ر.س", color: "#00c9a7" },
        { label: "الإيرادات الشهرية", value: "275,500 ر.س", color: "#3b82f6" },
        { label: "فترة الأمان", value: "86 يوماً", color: "#8b5cf6" },
      ];
  const displayedKeyInsights = uploadedAnalysis
    ? hasDeficit
      ? [
          `عجز نقدي محسوب بقيمة ${formatCurrency(uploadedAnalysis.expectedDeficit ?? 0)} بناءً على الملف المرفوع`,
          `مستوى المخاطر الحالي: ${uploadedAnalysis.riskLevel} ومؤشر السيولة ${formatNumber(uploadedAnalysis.liquidityScore)}/100`,
          `إجمالي المصروفات ${formatCurrency(uploadedAnalysis.totalOutflows)} مقابل إيرادات ${formatCurrency(uploadedAnalysis.totalInflows)}`,
          `إجمالي الالتزامات المسجلة ${formatCurrency(uploadedAnalysis.totalObligations)} ويجب ترتيب أولويات السداد`,
        ]
      : [
          "لا توجد فجوة نقدية فورية بناءً على البيانات المرفوعة",
          `صافي التدفق النقدي إيجابي بقيمة ${formatCurrency(uploadedAnalysis.netCashFlow)} ومستوى المخاطر ${uploadedAnalysis.riskLevel}`,
          `إجمالي الإيرادات ${formatCurrency(uploadedAnalysis.totalInflows)} مقابل مصروفات ${formatCurrency(uploadedAnalysis.totalOutflows)}`,
          `إجمالي الالتزامات المسجلة ${formatCurrency(uploadedAnalysis.totalObligations)} ويجب متابعتها للحفاظ على السيولة`,
        ]
    : keyInsights;
  const displayedActionPlan = uploadedAnalysis
    ? hasDeficit
      ? [
          { priority: "عالية", priorityColor: "#ef4444", action: "تسريع التحصيلات ومراجعة الذمم المستحقة", impact: `تغطية فجوة ${formatCurrency(uploadedAnalysis.expectedDeficit ?? 0)}` },
          { priority: "عالية", priorityColor: "#ef4444", action: "خفض المصروفات التشغيلية القابلة للتأجيل", impact: `تقليل ضغط ${formatCurrency(uploadedAnalysis.totalOutflows)}` },
          { priority: "متوسطة", priorityColor: "#f59e0b", action: "إعادة جدولة الالتزامات القادمة", impact: `إدارة التزامات ${formatCurrency(uploadedAnalysis.totalObligations)}` },
          { priority: "متوسطة", priorityColor: "#f59e0b", action: "تقييم تمويل قصير الأجل عند الحاجة", impact: `الحاجة للتمويل: ${uploadedAnalysis.fundingNeed}` },
        ]
      : [
          { priority: "متوسطة", priorityColor: "#f59e0b", action: "متابعة الالتزامات القادمة", impact: `إدارة التزامات ${formatCurrency(uploadedAnalysis.totalObligations)}` },
          { priority: "متوسطة", priorityColor: "#f59e0b", action: "تحسين التحصيلات الدورية", impact: `حماية إيرادات ${formatCurrency(uploadedAnalysis.totalInflows)}` },
          { priority: "منخفضة", priorityColor: "#3b82f6", action: "مراجعة المصروفات التشغيلية", impact: `متابعة مصروفات ${formatCurrency(uploadedAnalysis.totalOutflows)}` },
          { priority: "منخفضة", priorityColor: "#3b82f6", action: "عدم طلب تمويل خارجي حالياً", impact: `الحاجة للتمويل: ${uploadedAnalysis.fundingNeed}` },
        ]
    : actionPlan;

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex items-start justify-between mb-8" dir="rtl">
        <div className="text-right">
          <h1 className="text-2xl font-black text-white mb-1">التقرير المالي</h1>
          <p className="text-sm" style={{ color: "#7a92b8" }}>جاهز للمشاركة مع المستثمرين والبنوك</p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm transition-all" style={{ border: "1px solid rgba(255,255,255,0.1)", color: "#7a92b8" }}>
            <Share2 size={14} /> مشاركة
          </button>
          <button className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm transition-all" style={{ border: "1px solid rgba(255,255,255,0.1)", color: "#7a92b8" }}>
            <Printer size={14} /> طباعة
          </button>
          <button className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition-all" style={{ background: "linear-gradient(135deg,#00c9a7,#0d9488)", color: "#040d1a" }}>
            <Download size={14} /> تصدير PDF
          </button>
        </div>
      </div>

      {/* Report document */}
      <div className="rounded-2xl overflow-hidden" dir="rtl" style={{ background: "rgba(10,20,45,0.8)", border: "1px solid rgba(0,201,167,0.15)", backdropFilter: "blur(10px)" }}>
        {/* Report header */}
        <div className="p-8 border-b" style={{ borderColor: "rgba(0,201,167,0.12)", background: "linear-gradient(135deg,rgba(0,201,167,0.06),rgba(59,130,246,0.04))" }}>
          <div className="flex items-start justify-between">
            <div className="text-right">
              <span className="font-bold text-white text-base">مرسى</span>
              <h2 className="text-xl font-black text-white mb-1 mt-2">تقرير ذكاء السيولة</h2>
              <p className="text-sm" style={{ color: "#7a92b8" }}>متجر نسيم · متجر إلكتروني · ديسمبر 2026</p>
              <p className="text-xs mt-1" style={{ color: "#7a92b8" }}>رقم المرجع: MRS-2026-1042</p>
            </div>
            <div className="text-xs px-3 py-1 rounded-full self-start" style={{ background: "rgba(255,255,255,0.05)", color: "#7a92b8", border: "1px solid rgba(255,255,255,0.08)" }}>
              سرّي
            </div>
          </div>
        </div>

        <div className="p-8 space-y-8 text-right">
          {/* Executive summary */}
          <section>
            <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
              <span className="w-1 h-5 rounded-full inline-block shrink-0" style={{ background: "#00c9a7" }} />
              الملخص التنفيذي
            </h3>
            {uploadedAnalysis ? (
              <p className="text-sm leading-relaxed" style={{ color: "#c8d8f0" }}>
                يُشير مؤشر السيولة الحالي إلى <span className="font-bold text-white">{formatNumber(uploadedAnalysis.liquidityScore)}/100</span> مع مستوى مخاطر <span className="font-bold text-white">{uploadedAnalysis.riskLevel}</span>.
                {hasDeficit ? (
                  <>
                    {" "}يتوقع النظام عجزاً نقدياً محسوباً من البيانات المرفوعة بقيمة <span className="font-bold text-amber-300">{formatCurrency(uploadedAnalysis.expectedDeficit ?? 0)}</span>،
                    مع {formatNumber(uploadedAnalysis.recommendationCount)} إجراءات مقترحة لمعالجة الفجوة.
                  </>
                ) : (
                  <>
                    {" "}لا توجد فجوة نقدية فورية بناءً على البيانات المرفوعة، وصافي التدفق النقدي يبلغ <span className="font-bold text-amber-300">{formatCurrency(uploadedAnalysis.netCashFlow)}</span>،
                    مع {formatNumber(uploadedAnalysis.recommendationCount)} إجراءات مقترحة للحفاظ على السيولة.
                  </>
                )}
              </p>
            ) : (
              <p className="text-sm leading-relaxed" style={{ color: "#c8d8f0" }}>
                يُشير مؤشر السيولة الحالي إلى <span className="font-bold text-white">62/100</span> في النطاق المتوسط مع علامات تحذيرية.
                يتوقع النظام عجزاً نقدياً بقيمة <span className="font-bold text-amber-300">38,200 ر.س</span> خلال 21 يوماً،
                مع 4 إجراءات تصحيحية مقترحة لا تستلزم أي تمويل خارجي.
              </p>
            )}
          </section>

          {/* Key metrics */}
          <section>
            <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
              <span className="w-1 h-5 rounded-full inline-block shrink-0" style={{ background: "#3b82f6" }} />
              المؤشرات الرئيسية
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {displayedMetrics.map((m) => (
                <div key={m.label} className="rounded-xl p-4 text-center" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                  <p className="text-lg font-black mb-1" style={{ color: m.color }}>{m.value}</p>
                  <p className="text-xs" style={{ color: "#7a92b8" }}>{m.label}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Key insights */}
          <section>
            <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
              <span className="w-1 h-5 rounded-full inline-block shrink-0" style={{ background: "#f59e0b" }} />
              الرؤى الرئيسية
            </h3>
            <ol className="space-y-2">
              {displayedKeyInsights.map((ins, i) => (
                <li key={ins} className="flex items-start gap-3">
                  <span className="text-xs w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 font-bold" style={{ background: "rgba(0,201,167,0.15)", color: "#00c9a7" }}>{i + 1}</span>
                  <span className="text-sm" style={{ color: "#c8d8f0" }}>{ins}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* Action plan table */}
          <section>
            <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
              <span className="w-1 h-5 rounded-full inline-block shrink-0" style={{ background: "#8b5cf6" }} />
              خطة العمل
            </h3>
            <div className="rounded-xl overflow-hidden" style={{ border: "1px solid rgba(255,255,255,0.07)" }}>
              <table className="w-full text-sm text-right">
                <thead>
                  <tr style={{ background: "rgba(255,255,255,0.05)" }}>
                    <th className="px-4 py-3 font-bold text-white text-right">الأولوية</th>
                    <th className="px-4 py-3 font-bold text-white text-right">الإجراء</th>
                    <th className="px-4 py-3 font-bold text-white text-right">الأثر المتوقع</th>
                  </tr>
                </thead>
                <tbody>
                  {displayedActionPlan.map((row, i) => (
                    <tr key={i} style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                      <td className="px-4 py-3">
                        <span className="text-xs px-2 py-0.5 rounded-full font-bold" style={{ color: row.priorityColor, background: `${row.priorityColor}18`, border: `1px solid ${row.priorityColor}40` }}>{row.priority}</span>
                      </td>
                      <td className="px-4 py-3" style={{ color: "#c8d8f0" }}>{row.action}</td>
                      <td className="px-4 py-3" style={{ color: "#00c9a7" }}>{row.impact}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Footer */}
          <div className="flex items-center justify-between pt-4 border-t text-xs" style={{ borderColor: "rgba(255,255,255,0.07)", color: "#7a92b8" }}>
            <span>توليد آلي بواسطة مرسى AI</span>
            <span>سرّي · صفحة 1</span>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
