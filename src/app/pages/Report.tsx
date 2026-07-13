import { useRef } from "react";
import DashboardLayout from "../components/DashboardLayout";
import { Download, CheckCircle, AlertCircle, Info, Activity, TrendingUp, DollarSign, Zap } from "lucide-react";
import { analysisSessionService } from "../services/analysis-session.service";

const keyInsights = [
  "عجز نقدي متوقع خلال 21 يوماً",
  "الرواتب تستهلك 52% من التدفق الشهري (معدل القطاع: 34%)",
  "ارتفاع المصروفات التشغيلية 18% خلال 3 أشهر",
];

const strengths = [
  "نمو إيرادات ثابت بمعدل 8.5% سنوياً",
  "تدفق نقدي إيجابي في 11 من أصل 12 شهراً",
  "تنوع في قنوات البيع يقلل مخاطر التركّز",
];

const improvements = [
  "تخفيض نسبة الرواتب من 52% إلى ما دون 40% من التدفق",
  "إعادة هيكلة المصروفات التشغيلية وخفضها 12%",
  "بناء احتياطي نقدي يعادل 30 يوم تشغيل على الأقل",
];

const actionPlan = [
  { priority: "عالية", priorityColor: "#ef4444", action: "تخفيض المصروفات التشغيلية 12%", impact: "+38,400 ر.س/شهر" },
  { priority: "عالية", priorityColor: "#ef4444", action: "تسريع تحصيل الفواتير المتأخرة", impact: "+62,000 ر.س خلال 30 يوم" },
  { priority: "متوسطة", priorityColor: "#f59e0b", action: "إعادة جدولة مدفوعات الموردين", impact: "تحسين فوري للسيولة" },
  { priority: "منخفضة", priorityColor: "#3b82f6", action: "لا حاجة لتمويل خارجي حالياً", impact: "تجنب تكاليف الفائدة" },
];

const sectionBar = (color: string) => (
  <span className="w-1 h-5 rounded-full inline-block shrink-0" style={{ background: color }} />
);

const UPLOADED_STORE_NAME = "متجر رؤى";

const ARABIC_MONTHS = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
];

function formatArabicDate(value?: string) {
  const date = value ? new Date(value) : new Date();
  return `${date.getDate()} ${ARABIC_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

function formatAnalysisPeriod(value?: string) {
  return (value ?? "").replace(/\s+–\s+/g, " - ");
}

function formatNegativeMonthCount(count = 0) {
  if (count === 0) return "لا توجد أشهر سلبية";
  if (count === 1) return "شهر سلبي واحد";
  if (count === 2) return "شهران سلبيان";
  if (count >= 3 && count <= 10) return `${count} أشهر سلبية`;
  return `${count} شهر سلبي`;
}

export default function Report() {
  const reportRef = useRef<HTMLDivElement>(null);
  const uploadedAnalysis = analysisSessionService.getActiveAnalysisResult();
  const activeKeyInsights = uploadedAnalysis ? uploadedAnalysis.insights.slice(0, 3).map((item) => item.title.replace("نقديا", "نقدياً")) : keyInsights;
  const activeStrengths = uploadedAnalysis?.report.find((section) => section.id === "strengths")?.items ?? strengths;
  const activeImprovements = uploadedAnalysis?.report.find((section) => section.id === "improvements")?.items ?? improvements;
  const activeActionPlan = uploadedAnalysis ? uploadedAnalysis.recommendations.map((rec) => {
    const color = rec.priority === "high" ? "#ef4444" : rec.priority === "medium" ? "#f59e0b" : "#3b82f6";
    return {
      priority: rec.priority === "high" ? "عالية" : rec.priority === "medium" ? "متوسطة" : "منخفضة",
      priorityColor: color,
      action: rec.title,
      impact: rec.impact ?? "تحسين السيولة",
    };
  }) : actionPlan;
  const executiveSummary = uploadedAnalysis?.report.find((section) => section.id === "executive-summary")?.body;
  const generationDate = uploadedAnalysis ? formatArabicDate(uploadedAnalysis.createdAt) : "يوليو 2026";

  const handleExportPDF = () => {
    const el = reportRef.current;
    if (!el) return;

    // Collect all stylesheets from the current document
    const styleLinks = Array.from(document.querySelectorAll('link[rel="stylesheet"]'))
      .map((l) => l.outerHTML)
      .join("\n");
    const inlineStyles = Array.from(document.querySelectorAll("style"))
      .map((s) => `<style>${s.innerHTML}</style>`)
      .join("\n");

    const printWindow = window.open("", "_blank", "width=900,height=800");
    if (!printWindow) return;

    printWindow.document.write(`<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8" />
  <title>تقرير مرسى – ${uploadedAnalysis ? UPLOADED_STORE_NAME : "متجر نسيم"}</title>
  ${styleLinks}
  ${inlineStyles}
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    html, body {
      margin: 0; padding: 16px;
      background: #040d1a;
      font-family: 'IBM Plex Sans Arabic', 'Tajawal', 'Cairo', sans-serif;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    @media print {
      html, body { padding: 0; }
    }
    /* إزالة Bold من كل المحتوى */
    * { font-weight: 400 !important; }
    /* إعادة Bold للعناوين الرئيسية فقط */
    .report-main-title,
    .report-section-title {
      font-weight: 700 !important;
    }
  </style>
</head>
<body>
  ${el.outerHTML}
  <script>
    window.onload = function() {
      setTimeout(function() { window.print(); }, 400);
    };
  <\/script>
</body>
</html>`);
    printWindow.document.close();
  };

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex items-start justify-between mb-8" dir="rtl">
        <div className="text-right">
          <h1 className="text-2xl font-black text-white mb-1">التقرير المالي</h1>
          <p className="text-sm" style={{ color: "#7a92b8" }}>{uploadedAnalysis ? "ملخص مالي مبني على بيانات الملف" : "جاهز للمشاركة مع المستثمرين والبنوك"}</p>
        </div>
        <button
          onClick={handleExportPDF}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold transition-all hover:scale-105 hover:-translate-y-0.5"
          style={{ background: "linear-gradient(135deg,#00c9a7,#0d9488)", color: "#040d1a", boxShadow: "0 0 20px rgba(0,201,167,0.25)" }}>
          <Download size={14} /> تصدير PDF
        </button>
      </div>

      {/* Report document */}
      <div id="marsa-report-doc" ref={reportRef} className="rounded-2xl overflow-hidden" dir="rtl"
        style={{ background: "rgba(10,20,45,0.8)", border: "1px solid rgba(0,201,167,0.15)", backdropFilter: "blur(10px)" }}>

        {/* Report header */}
        <div className="p-8 border-b" style={{ borderColor: "rgba(0,201,167,0.12)", background: "linear-gradient(135deg,rgba(0,201,167,0.06),rgba(59,130,246,0.04))" }}>
          <div className="flex items-start justify-between">
            {/* In RTL flex: first child → RIGHT, second child → LEFT */}
            <div className="text-right">
              <span className="report-main-title font-bold text-white text-lg">مرسى</span>
              <h2 className="report-main-title text-xl font-black text-white mb-1 mt-1">تقرير تحليل السيولة والمخاطر المالية</h2>
              <p className="text-sm" style={{ color: "#7a92b8" }}>{uploadedAnalysis ? `${UPLOADED_STORE_NAME} · متجر إلكتروني · اسم الملف: ${uploadedAnalysis.dashboard.uploadedFileName}` : "متجر نسيم · متجر إلكتروني"}</p>
            </div>
            <div className="text-left">
              <p className="text-xs mb-1" style={{ color: "#7a92b8" }}>تاريخ الإصدار</p>
              <p className="text-sm font-bold text-white">{generationDate}</p>
              <p className="text-xs mt-2" style={{ color: "#7a92b8" }}>رقم المرجع: MRS-2026-1042</p>
            </div>
          </div>
        </div>

        <div className="p-8 space-y-8 text-right">

          {/* Company Info */}
          <section>
            <h3 className="report-section-title text-base font-bold text-white mb-4 flex items-center gap-2">
              {sectionBar("#00c9a7")}
              معلومات المنشأة
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: "اسم المنشأة", value: uploadedAnalysis ? UPLOADED_STORE_NAME : "متجر نسيم" },
                { label: "القطاع", value: "تجارة إلكترونية" },
                { label: "فترة التحليل", value: uploadedAnalysis ? formatAnalysisPeriod(uploadedAnalysis.dashboard.analysisPeriod) : "يناير – ديسمبر 2025" },
                { label: "تاريخ إصدار التقرير", value: uploadedAnalysis ? generationDate : "11 يوليو 2026" },
              ].map((item) => (
                <div key={item.label} className="rounded-xl p-4" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                  <p className="text-xs mb-1" style={{ color: "#7a92b8" }}>{item.label}</p>
                  <p className="text-sm font-bold text-white">{item.value}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Risk level */}
          <section>
            <h3 className="report-section-title text-base font-bold text-white mb-4 flex items-center gap-2">
              {sectionBar("#f59e0b")}
              مستوى المخاطر
            </h3>
            <div className="flex items-center gap-4 p-4 rounded-xl" style={{ background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.25)" }}>
              <div className="text-right flex-1">
                <p className="text-sm" style={{ color: "#c8d8f0" }}>
                  {uploadedAnalysis ? <>مستوى المخاطر الحالي <span className="font-black text-amber-300">{(uploadedAnalysis.dashboard.liquidityScore ?? 0) >= 75 ? "منخفض" : (uploadedAnalysis.dashboard.liquidityScore ?? 0) >= 55 ? "متوسط" : "مرتفع"}</span> بدرجة{" "}
                  <span className="font-black text-white">{uploadedAnalysis.dashboard.liquidityScore}/100</span> وفق البيانات المالية.</> : <>مستوى المخاطر الحالي <span className="font-black text-amber-300">متوسط</span> بدرجة{" "}
                  <span className="font-black text-white">72/100</span>. الوضع يستدعي اتخاذ إجراءات وقائية خلال 30 يوماً
                  لتجنب التدهور إلى المنطقة الحمراء.</>}
                </p>
              </div>
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center shrink-0" style={{ background: "rgba(245,158,11,0.15)", border: "1px solid rgba(245,158,11,0.3)" }}>
                <span className="text-xl font-black" style={{ color: "#f59e0b" }}>{uploadedAnalysis?.dashboard.liquidityScore ?? 72}</span>
              </div>
            </div>
          </section>

          {/* Executive summary */}
          <section>
            <h3 className="report-section-title text-base font-bold text-white mb-3 flex items-center gap-2">
              {sectionBar("#3b82f6")}
              الملخص التنفيذي
            </h3>
            <p className="text-sm leading-relaxed" style={{ color: "#c8d8f0" }}>
              {executiveSummary ?? <>يُشير مؤشر السيولة الحالي إلى <span className="font-bold text-white">72/100</span> في النطاق المتوسط مع علامات تحذيرية.
              يتوقع النظام عجزاً نقدياً بقيمة <span className="font-bold text-amber-300">38,200 ر.س</span> خلال 21 يوماً،
              مع 4 إجراءات تصحيحية مقترحة لا تستلزم أي تمويل خارجي. يُنصح صاحب المنشأة باتخاذ الإجراءات الفورية لتحسين
              مؤشر التحصيل وخفض تكاليف التشغيل.</>}
            </p>
          </section>

          {/* Key metrics */}
          <section>
            <h3 className="report-section-title text-base font-bold text-white mb-3 flex items-center gap-2">
              {sectionBar("#8b5cf6")}
              المؤشرات الرئيسية
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: "مؤشر السيولة",       value: uploadedAnalysis ? `${uploadedAnalysis.dashboard.liquidityScore}/100` : "72/100",    color: "#8b5cf6" },
                { label: "صافي التدفق النقدي", value: uploadedAnalysis ? `${uploadedAnalysis.dashboard.netCashFlow?.toLocaleString("en-US")} ر.س` : "4.93M ر.س", color: "#3b82f6" },
                { label: "الإيرادات السنوية",  value: uploadedAnalysis ? `${uploadedAnalysis.dashboard.totalIncome?.toLocaleString("en-US")} ر.س` : "24.4M ر.س", color: "#00c9a7" },
                { label: "التوصيات النشطة",    value: uploadedAnalysis ? `${uploadedAnalysis.recommendations.length} إجراءات` : "5 إجراءات، منها 2 أولوية عالية", color: "#f59e0b" },
              ].map((m) => (
                <div key={m.label} className="rounded-xl p-4 text-right" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
                  <p className="text-xl font-bold mb-1" style={{ color: m.color }}>{m.value}</p>
                  <p className="text-xs" style={{ color: "#7a92b8" }}>{m.label}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Strengths */}
          <section>
            <h3 className="report-section-title text-base font-bold text-white mb-3 flex items-center gap-2">
              {sectionBar("#00c9a7")}
              نقاط القوة
            </h3>
            <div className="space-y-2">
              {activeStrengths.map((s) => (
                <div key={s} className="flex items-start gap-3">
                  <CheckCircle size={15} className="shrink-0 mt-0.5" style={{ color: "#00c9a7" }} />
                  <span className="text-sm" style={{ color: "#c8d8f0" }}>{s}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Improvements */}
          <section>
            <h3 className="report-section-title text-base font-bold text-white mb-3 flex items-center gap-2">
              {sectionBar("#ef4444")}
              نقاط التحسين
            </h3>
            <div className="space-y-2">
              {activeImprovements.map((imp) => (
                <div key={imp} className="flex items-start gap-3">
                  <AlertCircle size={15} className="shrink-0 mt-0.5" style={{ color: "#f59e0b" }} />
                  <span className="text-sm" style={{ color: "#c8d8f0" }}>{imp}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Key observations */}
          <section>
            <h3 className="report-section-title text-base font-bold text-white mb-3 flex items-center gap-2">
              {sectionBar("#f59e0b")}
              أهم الملاحظات والرؤى
            </h3>
            <ol className="space-y-2">
              {activeKeyInsights.map((ins, i) => (
                <li key={ins} className="flex items-start gap-3">
                  <span className="text-xs w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 font-bold" style={{ background: "rgba(0,201,167,0.15)", color: "#00c9a7" }}>{i + 1}</span>
                  <span className="text-sm" style={{ color: "#c8d8f0" }}>{ins}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* Action plan table */}
          <section>
            <h3 className="report-section-title text-base font-bold text-white mb-3 flex items-center gap-2">
              {sectionBar("#3b82f6")}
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
                  {activeActionPlan.map((row, i) => (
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

          {/* Audience note */}
          <section>
            <div className="flex items-start gap-3 p-4 rounded-xl" style={{ background: "rgba(59,130,246,0.06)", border: "1px solid rgba(59,130,246,0.2)" }}>
              <Info size={16} className="shrink-0 mt-0.5" style={{ color: "#3b82f6" }} />
              <p className="text-xs leading-relaxed" style={{ color: "#7a92b8" }}>
                <span className="font-bold text-white">ملاحظة: </span>
                {uploadedAnalysis ? <>الوضع المالي الحالي مستقر ولا توجد حاجة فورية لتمويل خارجي، إلا أن الالتزامات القادمة تمثل أهم عامل يجب مراقبته. متابعة التحصيلات المتأخرة وتنفيذ التوصيات المقترحة يساعدان على تعزيز السيولة وتقليل المخاطر خلال الفترة المقبلة.</> : <>بناءً على المؤشرات المالية الحالية، لا توجد حاجة فورية لتمويل خارجي. المنشأة قادرة على تغطية التزاماتها
                لمدة 84 يوماً من الاحتياطيات الحالية، مع توقع تحسن ملموس في السيولة خلال 30 يوماً من تطبيق خطة العمل المقترحة.</>}
              </p>
            </div>
          </section>

          {/* Footer */}
          <div className="flex items-center justify-between pt-4 border-t text-xs" style={{ borderColor: "rgba(255,255,255,0.07)", color: "#7a92b8" }}>
            <span>توليد آلي بواسطة مرسى AI · {uploadedAnalysis ? generationDate : new Date().toLocaleDateString("en-US")}</span>
            <span>سرّي · صفحة 1</span>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}





