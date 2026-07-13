import { useState, useRef } from "react";
import { Link } from "react-router";
import DashboardLayout from "../components/DashboardLayout";
import MarsaChat from "../components/MarsaChat";
import { analysisSessionService } from "../services/analysis-session.service";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, AreaChart, Area, Legend,
} from "recharts";
import { TrendingUp, DollarSign, Activity, Zap, MessageCircle, AlertTriangle, Brain, FileText, Lightbulb, UploadCloud, Hash } from "lucide-react";

// Consistent 12-month data for متجر نسيم
const monthlyData = [
  { month: "يناير",  revenue: 1842, expenses: 1523, net: 319  },
  { month: "فبراير", revenue: 1620, expenses: 1480, net: 140  },
  { month: "مارس",   revenue: 2100, expenses: 1590, net: 510  },
  { month: "أبريل",  revenue: 1780, expenses: 1820, net: -40  },
  { month: "مايو",   revenue: 1430, expenses: 1710, net: -280 },
  { month: "يونيو",  revenue: 2250, expenses: 1680, net: 570  },
  { month: "يوليو",  revenue: 2480, expenses: 1720, net: 760  },
  { month: "أغسطس", revenue: 1990, expenses: 1650, net: 340  },
  { month: "سبتمبر",revenue: 2680, expenses: 1800, net: 880  },
  { month: "أكتوبر",revenue: 2350, expenses: 1780, net: 570  },
  { month: "نوفمبر",revenue: 1750, expenses: 1320, net: 430  },
  { month: "ديسمبر",revenue: 2128, expenses: 1397, net: 731  },
];

const cashFlowData = monthlyData.map((d) => ({ month: d.month, value: d.net }));

const revenueVsExpenses = monthlyData.map((d) => ({
  month: d.month,
  إيرادات: d.revenue,
  مصروفات: d.expenses,
}));

const expenseData = [
  { name: "الرواتب",     value: 52, color: "#ef4444" },
  { name: "المشتريات",   value: 23, color: "#f59e0b" },
  { name: "الإيجارات",   value: 12, color: "#3b82f6" },
  { name: "التشغيل",     value: 9,  color: "#8b5cf6" },
  { name: "أخرى",        value: 4,  color: "#00c9a7" },
];

const EXPENSE_COLORS = ["#ef4444", "#f59e0b", "#3b82f6", "#8b5cf6", "#00c9a7"];
const clampScore = (value: number) => Math.round(Math.max(0, Math.min(100, value)));

function getLiquidityIndicatorColor(value: number) {
  if (value >= 75) return "#00c9a7";
  if (value >= 50) return "#f59e0b";
  return "#ef4444";
}

const metricCards = [
  { icon: Zap,        label: "التوصيات النشطة",    value: "5 إجراءات",    sub: "2 أولوية عالية",          color: "#f59e0b", bg: "rgba(245,158,11,0.12)" },
  { icon: DollarSign, label: "الإيرادات السنوية",   value: "24.4M ر.س",   sub: "+8.5% نمو",                color: "#00c9a7", bg: "rgba(0,201,167,0.12)" },
  { icon: TrendingUp, label: "صافي التدفق النقدي", value: "4.93M ر.س",   sub: "+23% مقارنة بالعام الماضي", color: "#3b82f6", bg: "rgba(59,130,246,0.12)" },
  { icon: Activity,   label: "مؤشر السيولة",        value: "72/100",       sub: "مخاطر متوسطة",             color: "#8b5cf6", bg: "rgba(139,92,246,0.12)" },
];

const quickLinks = [
  { label: "رؤى الذكاء الاصطناعي", path: "/insights",    icon: Brain,         color: "#00c9a7" },
  { label: "تفسير القرار",     path: "/decision",         icon: Lightbulb,     color: "#f59e0b" },
  { label: "التوصيات",         path: "/recommendations",  icon: Zap,           color: "#3b82f6" },
  { label: "معاينة التقرير",   path: "/report",           icon: FileText,      color: "#8b5cf6" },
];

const totalRevenue  = monthlyData.reduce((s, d) => s + d.revenue,  0); // 24,400
const totalExpenses = monthlyData.reduce((s, d) => s + d.expenses, 0); // 19,470
const totalNet      = monthlyData.reduce((s, d) => s + d.net,      0); // 4,930
const negativeMonths = monthlyData.filter((d) => d.net < 0);
const averageMonthlyExpenses = totalExpenses / monthlyData.length;
const topDemoExpenseShare = expenseData[0]?.value ?? 0;
const demoCoverageRatio = totalRevenue / totalExpenses;
const liquidityIndicators = [
  { label: "الفائض بعد المصروفات", value: clampScore((totalNet / totalRevenue / 0.28) * 100) },
  { label: "انتظام التدفق الشهري", value: clampScore((1 - negativeMonths.length / monthlyData.length) * 100 - negativeMonths.length * 6) },
  { label: "قدرة الإيرادات على تغطية المصروفات", value: clampScore(((demoCoverageRatio - 1) / 0.33) * 100) },
  { label: "توازن توزيع المصروفات", value: clampScore(100 - topDemoExpenseShare) },
  { label: "مرونة السيولة في أضعف شهر", value: clampScore(100 - (Math.abs(Math.min(...monthlyData.map((month) => month.net))) / averageMonthlyExpenses) * 100) },
].map((indicator) => ({
  ...indicator,
  color: getLiquidityIndicatorColor(indicator.value),
}));

const cardStyle = { background: "rgba(10,20,45,0.7)", border: "1px solid rgba(0,201,167,0.12)", backdropFilter: "blur(10px)" };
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

function LiquidityGauge({ score, updatedAt }: { score: number; updatedAt?: string }) {
  const r = 58, cx = 80, cy = 80;
  const circumference = 2 * Math.PI * r;
  const arc = (270 / 360) * circumference;
  const progress = (score / 100) * arc;
  const color = score >= 80 ? "#00c9a7" : score >= 60 ? "#f59e0b" : "#ef4444";
  const riskLabel = score >= 80 ? "مخاطر منخفضة" : score >= 60 ? "مخاطر متوسطة" : "مخاطر عالية";
  return (
    <div className="flex flex-col items-center">
      <svg width="160" height="160" viewBox="0 0 160 160">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="13"
          strokeDasharray={`${arc} ${circumference - arc}`} strokeLinecap="round"
          transform={`rotate(135 ${cx} ${cy})`} />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="13"
          strokeDasharray={`${progress} ${circumference}`} strokeLinecap="round"
          transform={`rotate(135 ${cx} ${cy})`} />
        <text x={cx} y={cy - 8} textAnchor="middle" fill="white" fontSize="30" fontWeight="bold" fontFamily="system-ui">{score}</text>
        <text x={cx} y={cy + 14} textAnchor="middle" fill="#7a92b8" fontSize="11" fontFamily="system-ui">من 100</text>
      </svg>
      <p className="text-sm font-bold -mt-2" style={{ color }}>{riskLabel}</p>
      <p className="text-xs mt-0.5" style={{ color: "#7a92b8" }}>{updatedAt ?? "آخر تحديث: ديسمبر 2025"}</p>
    </div>
  );
}

function IndicatorBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs">
        <span className="font-bold" style={{ color }}>{value}/100</span>
        <span style={{ color: "#c8d8f0" }}>{label}</span>
      </div>
      <div className="h-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.07)" }}>
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${value}%`, background: color }} />
      </div>
    </div>
  );
}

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

const AREA_COLORS: Record<string, string> = { "إيرادات": "#00c9a7", "مصروفات": "#f59e0b" };
const AreaTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl p-3 text-right" style={{ background: "rgba(4,13,26,0.95)", border: "1px solid rgba(0,201,167,0.2)", backdropFilter: "blur(10px)" }}>
        <p className="text-xs mb-1.5" style={{ color: "#7a92b8" }}>{label}</p>
        {payload.map((p: any) => (
          <p key={p.name} className="font-bold text-sm" style={{ color: AREA_COLORS[p.name] ?? p.color }}>{p.name}: {p.value}K ر.س</p>
        ))}
      </div>
    );
  }
  return null;
};

const AreaLegend = () => (
  <div className="flex justify-center gap-5 pt-2" style={{ fontSize: "11px", direction: "rtl" }}>
    {(["إيرادات", "مصروفات"] as const).map((key) => (
      <span key={key} className="flex items-center gap-1.5">
        <span style={{ display: "inline-block", width: 10, height: 10, borderRadius: 2, background: AREA_COLORS[key] }} />
        <span style={{ color: "#7a92b8" }}>{key}</span>
      </span>
    ))}
  </div>
);

const PieTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl p-3 text-right" style={{ background: "rgba(4,13,26,0.95)", border: "1px solid rgba(0,201,167,0.2)", backdropFilter: "blur(10px)" }}>
        <p className="font-bold text-sm" style={{ color: payload[0].payload.color }}>{payload[0].name}: {payload[0].value}%</p>
      </div>
    );
  }
  return null;
};

function fmt(k: number) {
  if (Math.abs(k) >= 1000) return `${(k / 1000).toFixed(2)}M`;
  return `${k}K`;
}

function formatSar(amount: number) {
  if (Math.abs(amount) >= 1_000_000) return `${(amount / 1_000_000).toFixed(2)}M ر.س`;
  if (Math.abs(amount) >= 1_000) return `${Math.round(amount / 1_000).toLocaleString("en-US")}K ر.س`;
  return `${Math.round(amount).toLocaleString("en-US")} ر.س`;
}

function formatMonthCount(count: number) {
  if (count === 1) return "شهر واحد";
  if (count === 2) return "شهران";
  if (count >= 3 && count <= 10) return `${count} أشهر`;
  return `${count} شهر`;
}

function formatNegativeMonthCount(count: number) {
  if (count === 0) return "لا توجد أشهر سلبية";
  if (count === 1) return "شهر سلبي واحد";
  if (count === 2) return "شهران سلبيان";
  if (count >= 3 && count <= 10) return `${count} أشهر سلبية`;
  return `${count} شهر سلبي`;
}

function formatTransactionCount(count: number, label: string) {
  if (count === 1) return `معاملة ${label} واحدة`;
  if (count === 2) return `معاملتا ${label}`;
  if (count >= 3 && count <= 10) return `${count} معاملات ${label}`;
  return `${count} معاملة ${label}`;
}

function formatDashboardUpdate(value?: string) {
  const date = value ? new Date(value) : new Date();
  return `اليوم، ${date
    .toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })
    .replace("AM", "ص")
    .replace("PM", "م")}`;
}

function formatDashboardUpdateMonth(value?: string) {
  const date = value ? new Date(value) : new Date();
  return `${ARABIC_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export default function Dashboard() {
  const [chatOpen, setChatOpen] = useState(false);
  const detailsRef = useRef<HTMLDivElement>(null);
  const uploadedAnalysis = analysisSessionService.getActiveAnalysisResult();
  const dashboard = uploadedAnalysis?.dashboard;
  const uploadedMonthlyData = uploadedAnalysis?.monthlySummary.map((month) => ({
    month: month.monthLabel,
    revenue: Math.round(month.income / 1000),
    expenses: Math.round(month.expenses / 1000),
    net: Math.round(month.net / 1000),
  }));
  const dashboardMonthlyData = uploadedMonthlyData?.length ? uploadedMonthlyData : monthlyData;
  const dashboardTotalRevenue = dashboard?.totalIncome ?? totalRevenue * 1000;
  const dashboardTotalExpenses = dashboard?.totalExpenses ?? totalExpenses * 1000;
  const dashboardTotalNet = dashboard?.netCashFlow ?? totalNet * 1000;
  const dashboardNegativeMonths = dashboardMonthlyData.filter((d) => d.net < 0);
  const liquidityScore = dashboard?.liquidityScore ?? 72;
  const uploadedUpdateLabel = uploadedAnalysis ? `${UPLOADED_STORE_NAME} · آخر تحديث: ${formatDashboardUpdate(uploadedAnalysis.createdAt)}` : null;
  const activeCashFlowData = uploadedAnalysis ? uploadedAnalysis.charts?.cashFlow ?? [] : cashFlowData;
  const activeRevenueVsExpenses = uploadedAnalysis ? uploadedAnalysis.charts?.revenueVsExpenses ?? [] : revenueVsExpenses;
  const activeExpenseData = (uploadedAnalysis ? uploadedAnalysis.charts?.expenseDistribution ?? [] : expenseData).map((item, index) => ({
    ...item,
    color: "color" in item ? item.color : EXPENSE_COLORS[index % EXPENSE_COLORS.length],
  }));
  const activeLiquidityIndicators = uploadedAnalysis
    ? (uploadedAnalysis.charts?.liquidityIndicators ?? []).map((item) => ({
      ...item,
      color: getLiquidityIndicatorColor(item.value),
    }))
    : liquidityIndicators;
  const activeMetricCards = uploadedAnalysis ? [
    { icon: Zap, label: "التوصيات النشطة", value: `${uploadedAnalysis.recommendations.length} إجراءات`, sub: `${uploadedAnalysis.recommendations.filter((rec) => rec.priority === "high").length} أولوية عالية`, color: "#f59e0b", bg: "rgba(245,158,11,0.12)" },
    { icon: DollarSign, label: "الإيرادات السنوية", value: formatSar(dashboardTotalRevenue), sub: formatTransactionCount(dashboard?.incomeTransactionCount ?? 0, "إيراد"), color: "#00c9a7", bg: "rgba(0,201,167,0.12)" },
    { icon: TrendingUp, label: "صافي التدفق النقدي", value: formatSar(dashboardTotalNet), sub: dashboardTotalNet >= 0 ? "فائض بين الإيرادات والمصروفات" : "عجز بين الإيرادات والمصروفات", color: "#3b82f6", bg: "rgba(59,130,246,0.12)" },
    { icon: Activity, label: "مؤشر السيولة", value: `${liquidityScore}/100`, sub: liquidityScore >= 75 ? "مخاطر منخفضة" : liquidityScore >= 55 ? "مخاطر متوسطة" : "مخاطر عالية", color: "#8b5cf6", bg: "rgba(139,92,246,0.12)" },
  ] : metricCards;

  const scrollToDetails = () => {
    detailsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex items-start justify-between mb-8" dir="rtl">
        <div className="text-right">
          <h1 className="text-2xl font-black text-white mb-1">لوحة التحكم</h1>
          <p className="text-sm" style={{ color: "#7a92b8" }}>{uploadedUpdateLabel ?? "متجر نسيم · آخر تحديث: اليوم، 10:32 ص"}</p>
          {uploadedAnalysis && (
            <p className="text-xs mt-1" style={{ color: "#7a92b8" }}>اسم الملف: {dashboard?.uploadedFileName}</p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <Link to="/upload"
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all hover:scale-[1.04] hover:-translate-y-0.5"
            style={{ background: "linear-gradient(135deg,#00c9a7,#0d9488)", color: "#040d1a", boxShadow: "0 0 18px rgba(0,201,167,0.22)" }}>
            <UploadCloud size={15} />
            رفع ملف جديد
          </Link>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-emerald-400">مباشر</span>
          </div>
        </div>
      </div>

      {/* Metric cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {activeMetricCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 cursor-default"
              style={cardStyle}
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

      {/* Row 1: AI Summary + Cash flow */}
      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        {/* AI Summary */}
        <div className="lg:col-span-1 rounded-2xl p-6" style={{ ...cardStyle, border: "1px solid rgba(0,201,167,0.15)" }}>
          <div className="flex items-center justify-end mb-4">
            <h3 className="font-bold text-white text-right">ملخص مساعد مرسى الذكي</h3>
          </div>
          <p className="text-sm leading-relaxed mb-4 text-right" style={{ color: "#c8d8f0" }}>
            {dashboard?.summaryText ?? <>بناءً على تحليل 12 شهراً، يتوقع مرسى فجوة نقدية في مايو بقيمة{" "}
            <span className="font-bold text-amber-300">-280K ر.س</span> نتيجة تركز الإيرادات وضعف التنويع.</>}
          </p>
          <p className="text-sm mb-5 text-right" style={{ color: "#7a92b8" }}>
            {dashboard?.recommendationText ?? "3 توصيات جاهزة للتطبيق يمكنها تحسين مؤشر السيولة من 72 إلى 81 خلال 30 يوماً."}
          </p>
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
        <div className="lg:col-span-2 rounded-2xl p-6" style={cardStyle}>
          <div className="flex items-center justify-between mb-6" dir="rtl">
            <div className="flex items-center gap-4 text-xs" style={{ color: "#7a92b8" }}>
              <button
                onClick={scrollToDetails}
                className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all hover:scale-[1.04]"
                style={{ color: "#00c9a7", border: "1px solid rgba(0,201,167,0.3)", background: "rgba(0,201,167,0.06)" }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(0,201,167,0.14)"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(0,201,167,0.06)"; }}>
                عرض التفاصيل ↓
              </button>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: "#00c9a7" }} /> إيجابي</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: "#ef4444" }} /> سالب</span>
            </div>
            <h3 className="font-bold text-white text-right">صافي التدفق النقدي الشهري</h3>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={activeCashFlowData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#7a92b8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#7a92b8" }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {activeCashFlowData.map((entry, index) => (
                  <Cell key={index} fill={entry.value >= 0 ? "#00c9a7" : "#ef4444"} fillOpacity={0.8} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 2: Liquidity Gauge + Detailed Indicators */}
      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-1 rounded-2xl p-6 flex flex-col items-center justify-center" style={{ ...cardStyle, border: "1px solid rgba(139,92,246,0.15)" }}>
          <h3 className="font-bold text-white mb-4 text-center">مؤشر السيولة الكلي</h3>
          <LiquidityGauge score={liquidityScore} updatedAt={uploadedAnalysis ? `آخر تحديث: ${formatDashboardUpdateMonth(uploadedAnalysis.createdAt)}` : undefined} />
        </div>
        <div className="lg:col-span-2 rounded-2xl p-6" style={cardStyle}>
          <h3 className="font-bold text-white mb-5 text-right">تفصيل المؤشرات المكوّنة للدرجة</h3>
          <div className="space-y-4">
            {activeLiquidityIndicators.map((ind) => (
              <IndicatorBar key={ind.label} label={ind.label} value={ind.value} color={ind.color} />
            ))}
          </div>
        </div>
      </div>

      {/* Row 3: Revenue vs Expenses + Expense Distribution */}
      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="rounded-2xl p-6" style={cardStyle}>
          <h3 className="font-bold text-white mb-5 text-right">مقارنة الإيرادات والمصروفات</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={activeRevenueVsExpenses} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ffffff" stopOpacity={0.1} />
                  <stop offset="95%" stopColor="#ffffff" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ffffff" stopOpacity={0.1} />
                  <stop offset="95%" stopColor="#ffffff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#7a92b8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#7a92b8" }} axisLine={false} tickLine={false} />
              <Tooltip content={<AreaTooltip />} />
              <Legend content={<AreaLegend />} />
              <Area type="monotone" dataKey="إيرادات" stroke={AREA_COLORS["إيرادات"]} strokeWidth={2} fill="url(#colorRevenue)" />
              <Area type="monotone" dataKey="مصروفات" stroke={AREA_COLORS["مصروفات"]} strokeWidth={2} fill="url(#colorExpenses)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-2xl p-6" style={cardStyle}>
          <h3 className="font-bold text-white mb-4 text-right">توزيع المصروفات</h3>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="50%" height={180}>
              <PieChart>
                <Pie data={activeExpenseData} cx="50%" cy="50%" innerRadius={45} outerRadius={72} dataKey="value" paddingAngle={3}>
                  {activeExpenseData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} fillOpacity={0.85} />
                  ))}
                </Pie>
                <Tooltip content={<PieTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2.5">
              {activeExpenseData.map((item) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <span className="font-bold" style={{ color: item.color }}>{item.value}%</span>
                  <div className="flex items-center gap-1.5">
                    <span style={{ color: "#c8d8f0" }}>{item.name}</span>
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ background: item.color }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Details Section ── */}
      <div ref={detailsRef} className="mb-6">
        {/* Section heading */}
        <div className="flex items-center gap-3 mb-5" dir="rtl">
          <span className="w-1 h-5 rounded-full shrink-0" style={{ background: "#00c9a7" }} />
          <h2 className="font-bold text-white text-lg">تفاصيل التدفق النقدي</h2>
        </div>

        {/* 3 summary cards */}
        <div className="grid sm:grid-cols-3 gap-4 mb-5">
          {/* إجمالي المصروفات */}
          <div className="rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 cursor-default"
            style={{ background: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.2)", backdropFilter: "blur(10px)" }}>
            <div className="flex items-start justify-between mb-3" dir="rtl">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "rgba(239,68,68,0.15)" }}>
                <span className="text-lg font-black" style={{ color: "#ef4444" }}>↓</span>
              </div>
              <p className="text-xs" style={{ color: "#7a92b8" }}>إجمالي المصروفات</p>
            </div>
            <p className="text-2xl font-black text-right" style={{ color: "#ef4444" }}>
              {formatSar(dashboardTotalExpenses)}
            </p>
            <p className="text-xs mt-1 text-right" style={{ color: "#7a92b8" }}>
              {dashboard?.topExpenseCategory ? `${dashboard.topExpenseCategoryShare}% ${dashboard.topExpenseCategory}` : "52% رواتب · 23% مشتريات · 25% أخرى"}
            </p>
          </div>

          {/* عدد المعاملات */}
          <div className="rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 cursor-default"
            style={{ background: "rgba(59,130,246,0.07)", border: "1px solid rgba(59,130,246,0.2)", backdropFilter: "blur(10px)" }}>
            <div className="flex items-start justify-between mb-3" dir="rtl">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "rgba(59,130,246,0.15)" }}>
                <Hash size={16} style={{ color: "#3b82f6" }} />
              </div>
              <p className="text-xs" style={{ color: "#7a92b8" }}>عدد المعاملات</p>
            </div>
            <p className="text-2xl font-black text-right" style={{ color: "#3b82f6" }}>{dashboard?.transactionCount ?? 847}</p>
            <p className="text-xs mt-1 text-right" style={{ color: "#7a92b8" }}>معاملة مالية</p>
          </div>

          {/* أشهر السيولة السلبية */}
          <div className="rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 cursor-default"
            style={{ background: "rgba(245,158,11,0.07)", border: "1px solid rgba(245,158,11,0.2)", backdropFilter: "blur(10px)" }}>
            <div className="flex items-start justify-between mb-3" dir="rtl">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "rgba(245,158,11,0.15)" }}>
                <AlertTriangle size={16} style={{ color: "#f59e0b" }} />
              </div>
              <p className="text-xs" style={{ color: "#7a92b8" }}>أشهر السيولة السلبية</p>
            </div>
            <p className="text-2xl font-black text-right" style={{ color: "#f59e0b" }}>
              {formatNegativeMonthCount(dashboardNegativeMonths.length)}
            </p>
            <p className="text-xs mt-1 text-right" style={{ color: "#7a92b8" }}>
              {dashboardNegativeMonths.map((m) => m.month).join(" و")}
            </p>
          </div>
        </div>

        {/* Monthly detail table */}
        <div className="rounded-2xl overflow-hidden" style={cardStyle} dir="rtl">
          <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
            <h3 className="font-bold text-white">ملخص شهري مفصّل</h3>
            <p className="text-xs" style={{ color: "#7a92b8" }}>المبالغ بالألف ريال سعودي</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm" style={{ minWidth: "560px" }}>
              <thead>
                <tr style={{ background: "rgba(255,255,255,0.04)" }}>
                  {["الشهر", "الإيرادات", "المصروفات", "صافي التدفق", "الحالة"].map((h) => (
                    <th key={h} className="px-5 py-3 text-right font-black text-xs text-white">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {dashboardMonthlyData.map((row, i) => {
                  const surplus = row.net >= 0;
                  const netColor = surplus ? "#00c9a7" : "#ef4444";
                  // Warning months: expenses close to or exceed revenue
                  const expenseRatio = row.revenue > 0 ? row.expenses / row.revenue : 0;
                  const expenseColor = expenseRatio > 1 ? "#ef4444" : expenseRatio >= 0.9 ? "#f59e0b" : "#c8d8f0";
                  return (
                    <tr key={row.month}
                      style={{ borderTop: "1px solid rgba(255,255,255,0.05)", background: i % 2 === 0 ? "transparent" : "rgba(255,255,255,0.015)" }}>
                      <td className="px-5 py-3 font-black text-right text-white">{row.month}</td>
                      <td className="px-5 py-3 text-right font-black" style={{ color: "#00c9a7" }}>
                        SAR {row.revenue.toLocaleString("en-US")}K
                      </td>
                      <td className="px-5 py-3 text-right font-black" style={{ color: expenseColor }}>
                        SAR {row.expenses.toLocaleString("en-US")}K
                      </td>
                      <td className="px-5 py-3 text-right font-black" style={{ color: netColor }}>
                        {surplus ? "+" : "-"}SAR {Math.abs(row.net).toLocaleString("en-US")}K
                      </td>
                      <td className="px-5 py-3 text-right">
                        <span className="text-xs px-2.5 py-1 rounded-full font-black"
                          style={{
                            color: surplus ? "#00c9a7" : "#ef4444",
                            background: surplus ? "rgba(0,201,167,0.12)" : "rgba(239,68,68,0.12)",
                            border: `1px solid ${surplus ? "rgba(0,201,167,0.25)" : "rgba(239,68,68,0.25)"}`,
                          }}>
                          {surplus ? "فائض" : "عجز"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {/* Totals row */}
                <tr style={{ borderTop: "2px solid rgba(0,201,167,0.2)", background: "rgba(0,201,167,0.04)" }}>
                  <td className="px-5 py-3 font-black text-right text-white">الإجمالي</td>
                  <td className="px-5 py-3 text-right font-black" style={{ color: "#00c9a7" }}>
                    SAR {Math.round(dashboardTotalRevenue / 1000).toLocaleString("en-US")}K
                  </td>
                  <td className="px-5 py-3 text-right font-black" style={{ color: "#c8d8f0" }}>
                    SAR {Math.round(dashboardTotalExpenses / 1000).toLocaleString("en-US")}K
                  </td>
                  <td className="px-5 py-3 text-right font-black" style={{ color: "#00c9a7" }}>
                    {dashboardTotalNet >= 0 ? "+" : "-"}SAR {Math.round(Math.abs(dashboardTotalNet) / 1000).toLocaleString("en-US")}K
                  </td>
                  <td className="px-5 py-3" />
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Quick links */}
      <div className="rounded-2xl p-6" style={cardStyle}>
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






