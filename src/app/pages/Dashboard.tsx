import { useState } from "react";
import { Link } from "react-router";
import DashboardLayout from "../components/DashboardLayout";
import MarsaChat from "../components/MarsaChat";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { TrendingUp, DollarSign, Activity, Zap, RefreshCw, MessageCircle, AlertTriangle, Brain, FileText, Lightbulb } from "lucide-react";
import { formatCurrency, formatNumber, readUploadedCsvAnalysis, type UploadedAnalysisView } from "../utils/uploadedAnalysis";

const cashFlowData = [
  { month: "يناير", value: 420 },
  { month: "فبراير", value: 680 },
  { month: "مارس", value: 390 },
  { month: "أبريل", value: 750 },
  { month: "مايو", value: -280 },
  { month: "يونيو", value: 510 },
  { month: "يوليو", value: 890 },
  { month: "أغسطس", value: 1050 },
  { month: "سبتمبر", value: 620 },
  { month: "أكتوبر", value: 440 },
  { month: "نوفمبر", value: 730 },
  { month: "ديسمبر", value: 960 },
];

const metricCards = [
  { icon: Zap, label: "التوصيات النشطة", value: "5 إجراءات", sub: "2 أولوية عالية", color: "#f59e0b", bg: "rgba(245,158,11,0.12)" },
  { icon: DollarSign, label: "الإيرادات السنوية", value: "24.4M ر.س", sub: "+8.5% نمو", color: "#00c9a7", bg: "rgba(0,201,167,0.12)" },
  { icon: TrendingUp, label: "صافي التدفق النقدي", value: "4.93M ر.س", sub: "+23% مقارنة بالعام الماضي", color: "#3b82f6", bg: "rgba(59,130,246,0.12)" },
  { icon: Activity, label: "مؤشر السيولة", value: "72/100", sub: "مخاطر متوسطة", color: "#8b5cf6", bg: "rgba(139,92,246,0.12)" },
];

const quickLinks = [
  { label: "مخاطر السيولة", path: "/insights", icon: AlertTriangle, color: "#ef4444" },
  { label: "رؤى الذكاء الاصطناعي", path: "/insights", icon: Brain, color: "#00c9a7" },
  { label: "تفسير القرار", path: "/decision", icon: Lightbulb, color: "#f59e0b" },
  { label: "التوصيات", path: "/recommendations", icon: Zap, color: "#3b82f6" },
  { label: "معاينة التقرير", path: "/report", icon: FileText, color: "#8b5cf6" },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const val = payload[0].value;
    return (
      <div className="rounded-xl p-3 text-right" style={{ background: "rgba(4,13,26,0.95)", border: "1px solid rgba(0,201,167,0.2)", backdropFilter: "blur(10px)" }}>
        <p className="text-xs mb-1" style={{ color: "#7a92b8" }}>{label}</p>
        <p className="font-bold text-sm" style={{ color: val >= 0 ? "#00c9a7" : "#ef4444" }}>{val >= 0 ? "+" : ""}{val}K ر.س</p>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const [chatOpen, setChatOpen] = useState(false);
  const [uploadedAnalysis] = useState<UploadedAnalysisView | null>(() => readUploadedCsvAnalysis());

  const displayedMetricCards = uploadedAnalysis
    ? [
        { ...metricCards[0], value: `${formatNumber(uploadedAnalysis.recommendationCount)} إجراءات`, sub: metricCards[0].sub },
        { ...metricCards[1], value: formatCurrency(uploadedAnalysis.totalInflows), sub: metricCards[1].sub },
        { ...metricCards[2], value: formatCurrency(uploadedAnalysis.netCashFlow), sub: uploadedAnalysis.netCashFlow < 0 ? "تدفق نقدي سلبي" : "تدفق نقدي إيجابي" },
        { ...metricCards[3], value: `${formatNumber(uploadedAnalysis.liquidityScore)}/100`, sub: `مخاطر ${uploadedAnalysis.riskLevel}` },
      ]
    : metricCards;

  const assistantSummary = uploadedAnalysis
    ? uploadedAnalysis.netCashFlow < 0
      ? {
          main: "بناءً على تحليل الملف المرفوع، يظهر عجز نقدي محسوب من البيانات بقيمة",
          value: formatCurrency(uploadedAnalysis.expectedDeficit ?? 0),
          tail: `مع مستوى مخاطر ${uploadedAnalysis.riskLevel} وإجمالي التزامات ${formatCurrency(uploadedAnalysis.totalObligations)}.`,
          sub: `${formatNumber(uploadedAnalysis.recommendationCount)} توصيات جاهزة تركز على تحسين التحصيل وخفض المصروفات وجدولة الالتزامات.`,
        }
      : {
          main: "لا توجد فجوة نقدية فورية بناءً على البيانات المرفوعة، ويظهر صافي التدفق النقدي بوضع إيجابي بقيمة",
          value: formatCurrency(uploadedAnalysis.netCashFlow),
          tail: `مع مستوى مخاطر ${uploadedAnalysis.riskLevel} والحاجة إلى متابعة الالتزامات القادمة.`,
          sub:
            uploadedAnalysis.riskLevel === "متوسط"
              ? "لا توجد فجوة نقدية فورية، لكن توجد مؤشرات تستدعي المتابعة بسبب حجم المصروفات أو الالتزامات مقارنة بالتدفقات الداخلة."
              : `${formatNumber(uploadedAnalysis.recommendationCount)} توصيات جاهزة للحفاظ على السيولة ومتابعة الالتزامات القادمة.`,
        }
    : null;

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex items-start justify-between mb-8" dir="rtl">
        <div className="text-right">
          <h1 className="text-2xl font-black text-white mb-1">لوحة التحكم</h1>
          {uploadedAnalysis ? (
            <div className="text-sm" style={{ color: "#7a92b8" }}>
              <p>متجر نسيم · آخر تحديث: اليوم، 10:32 ص</p>
              <p>اسم الملف: {uploadedAnalysis.uploadedFileName}</p>
              <p>عدد البيانات: {formatNumber(uploadedAnalysis.numberOfRows)} صفًا</p>
            </div>
          ) : (
            <p className="text-sm" style={{ color: "#7a92b8" }}>متجر نسيم · آخر تحديث: اليوم، 10:32 ص</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs text-emerald-400">مباشر</span>
        </div>
      </div>

      {/* Metric cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {displayedMetricCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 cursor-default"
              style={{ background: "rgba(10,20,45,0.7)", border: "1px solid rgba(0,201,167,0.12)", backdropFilter: "blur(10px)" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = `${card.color}40`; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(0,201,167,0.12)"; }}>
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: card.bg }}>
                  <Icon size={18} style={{ color: card.color }} />
                </div>
                <p className="text-xs text-right" style={{ color: "#7a92b8" }}>{card.label}</p>
              </div>
              <p className="text-xl font-black text-white text-right">{card.value}</p>
              <p className="text-xs mt-1 text-right" style={{ color: card.color }}>{card.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        {/* AI Summary */}
        <div className="lg:col-span-1 rounded-2xl p-6" style={{ background: "rgba(10,20,45,0.7)", border: "1px solid rgba(0,201,167,0.15)", backdropFilter: "blur(10px)" }}>
          <div className="flex items-center justify-between mb-4">
            <button className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-all hover:scale-105"
              style={{ color: "#7a92b8", border: "1px solid rgba(255,255,255,0.08)" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "#00c9a7"; (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(0,201,167,0.3)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "#7a92b8"; (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(255,255,255,0.08)"; }}>
              <RefreshCw size={12} /> حُدّث الآن
            </button>
            <h3 className="font-bold text-white text-right">ملخص مساعد مرسى الذكي</h3>
          </div>
          {assistantSummary ? (
            <>
              <p className="text-sm leading-relaxed mb-4 text-right" style={{ color: "#c8d8f0" }}>
                {assistantSummary.main}{" "}
                <span className="font-bold text-amber-300">{assistantSummary.value}</span> {assistantSummary.tail}
              </p>
              <p className="text-sm mb-5 text-right" style={{ color: "#7a92b8" }}>
                {assistantSummary.sub}
              </p>
            </>
          ) : (
            <>
              <p className="text-sm leading-relaxed mb-4 text-right" style={{ color: "#c8d8f0" }}>
                بناءً على تحليل 12 شهراً، يتوقع مرسى فجوة نقدية في مايو بقيمة{" "}
                <span className="font-bold text-amber-300">-280K ر.س</span> نتيجة تركز الإيرادات وضعف التنويع.
              </p>
              <p className="text-sm mb-5 text-right" style={{ color: "#7a92b8" }}>
                3 توصيات جاهزة للتطبيق يمكنها تحسين مؤشر السيولة من 62 إلى 81 خلال 30 يوماً.
              </p>
            </>
          )}
          <div className="flex gap-2">
            <Link to="/recommendations" className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-bold transition-all hover:scale-[1.03]"
              style={{ background: "linear-gradient(135deg,#00c9a7,#0d9488)", color: "#040d1a", boxShadow: "0 0 20px rgba(0,201,167,0.2)" }}>
              <span>عرض التوصيات</span>
            </Link>
            <button onClick={() => setChatOpen(true)}
              className="flex items-center justify-center w-10 h-10 rounded-xl transition-all hover:scale-110"
              style={{ border: "1px solid rgba(0,201,167,0.3)", color: "#00c9a7" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(0,201,167,0.1)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}>
              <MessageCircle size={16} />
            </button>
          </div>
        </div>

        {/* Cash flow chart */}
        <div className="lg:col-span-2 rounded-2xl p-6" style={{ background: "rgba(10,20,45,0.7)", border: "1px solid rgba(0,201,167,0.12)", backdropFilter: "blur(10px)" }}>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4 text-xs" style={{ color: "#7a92b8" }}>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: "#00c9a7" }} /> إيجابي</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: "#ef4444" }} /> سالب (-350)</span>
            </div>
            <h3 className="font-bold text-white text-right">صافي التدفق النقدي الشهري</h3>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={cashFlowData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#7a92b8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#7a92b8" }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {cashFlowData.map((entry, index) => (
                  <Cell key={index} fill={entry.value >= 0 ? "#00c9a7" : "#ef4444"} fillOpacity={0.8} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Quick links */}
      <div className="rounded-2xl p-6" style={{ background: "rgba(10,20,45,0.7)", border: "1px solid rgba(0,201,167,0.12)", backdropFilter: "blur(10px)" }}>
        <h3 className="font-bold text-white mb-4 text-right">روابط سريعة</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {quickLinks.map((ql) => {
            const Icon = ql.icon;
            return (
              <Link key={ql.label} to={ql.path}
                className="flex flex-col items-center gap-2 p-4 rounded-xl text-center transition-all hover:-translate-y-0.5"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.borderColor = `${ql.color}40`; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.borderColor = "rgba(255,255,255,0.06)"; }}>
                <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: `${ql.color}18` }}>
                  <Icon size={16} style={{ color: ql.color }} />
                </div>
                <span className="text-xs" style={{ color: "#c8d8f0" }}>{ql.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      <MarsaChat open={chatOpen} onClose={() => setChatOpen(false)} />
    </DashboardLayout>
  );
}
