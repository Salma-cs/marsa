import type {
  AnalysisDataset,
  CategorySummary,
  FinancialAnalysisResult,
  FinancialRecord,
  MonthlyFinancialSummary,
} from "../types/analysis";

export interface AnalysisService {
  analyze(dataset: AnalysisDataset): Promise<FinancialAnalysisResult>;
}

const MONTH_LABELS = [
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

const formatSar = (amount: number) => {
  if (Math.abs(amount) >= 1_000_000) return `${(amount / 1_000_000).toFixed(2)}M ر.س`;
  if (Math.abs(amount) >= 1_000) return `${Math.round(amount / 1_000).toLocaleString("en-US")}K ر.س`;
  return `${Math.round(amount).toLocaleString("en-US")} ر.س`;
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const formatDate = (value?: string) => {
  if (!value) return "غير متاح";
  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatMonthCount = (count: number) => {
  if (count === 1) return "شهر واحد";
  if (count === 2) return "شهران";
  if (count >= 3 && count <= 10) return `${count} أشهر`;
  return `${count} شهر`;
};

const withArabicArticle = (category?: string) => {
  if (!category) return "المصروفات الأعلى";
  return category.startsWith("ال") ? category : `ال${category}`;
};

const toChartThousands = (amount: number) => Math.round(amount / 1000);
const isPaid = (record: FinancialRecord) => record.status === "paid" || record.status === "unknown" || !record.status;

const getMonthlyLiquidityStatus = (month: MonthlyFinancialSummary) => {
  const outflow = (month.expenses ?? 0) + (month.paidObligations ?? 0);
  const pressure = (month.dueObligations ?? 0) + (month.overdueObligations ?? 0) + (month.overdueCollections ?? 0);
  const margin = month.income > 0 ? month.net / month.income : 0;

  if (month.net < 0) return "critical";
  if (pressure > month.net || margin < 0.15 || (outflow > 0 && month.net < outflow * 0.2)) return "watch";
  return "healthy";
};

const buildMonthlySummary = (dataset: AnalysisDataset): MonthlyFinancialSummary[] => {
  const monthly = new Map<string, MonthlyFinancialSummary>();

  dataset.records.forEach((record) => {
    if (!record.date || !record.amount || !record.movementType) return;
    const date = new Date(record.date);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const current = monthly.get(monthKey) ?? {
      monthKey,
      monthLabel: `${MONTH_LABELS[date.getMonth()]} ${date.getFullYear()}`,
      income: 0,
      expenses: 0,
      paidObligations: 0,
      dueObligations: 0,
      overdueObligations: 0,
      overdueCollections: 0,
      net: 0,
      transactionCount: 0,
    };

    if (record.movementType === "income" && isPaid(record)) current.income += record.amount;
    if (record.movementType === "expense") current.expenses += record.amount;
    if (record.movementType === "obligation" && isPaid(record)) current.paidObligations = (current.paidObligations ?? 0) + record.amount;
    if (record.movementType === "obligation" && record.status === "due") current.dueObligations = (current.dueObligations ?? 0) + record.amount;
    if (record.movementType === "obligation" && record.status === "overdue") current.overdueObligations = (current.overdueObligations ?? 0) + record.amount;
    if (record.movementType === "income" && record.status === "overdue") current.overdueCollections = (current.overdueCollections ?? 0) + record.amount;
    current.net = current.income - current.expenses - (current.paidObligations ?? 0);
    current.transactionCount += 1;
    monthly.set(monthKey, current);
  });

  return Array.from(monthly.values())
    .map((month) => ({ ...month, liquidityStatus: getMonthlyLiquidityStatus(month) }))
    .sort((a, b) => a.monthKey.localeCompare(b.monthKey));
};

const buildExpenseCategories = (dataset: AnalysisDataset, totalExpenses: number): CategorySummary[] => {
  const totals = new Map<string, number>();

  dataset.records.forEach((record) => {
    if (!record.amount) return;
    if (record.movementType !== "expense") return;
    const category = record.category || "أخرى";
    totals.set(category, (totals.get(category) ?? 0) + record.amount);
  });

  return Array.from(totals.entries())
    .map(([category, amount]) => ({
      category,
      amount,
      share: totalExpenses > 0 ? Math.round((amount / totalExpenses) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
};

type LiquidityIndicatorMonthlyInput = Pick<MonthlyFinancialSummary, "income" | "expenses" | "paidObligations" | "net">;
type LiquidityIndicatorCategoryInput = Pick<CategorySummary, "share">;

export const buildLiquidityIndicatorScores = (
  monthlySummary: LiquidityIndicatorMonthlyInput[],
  expenseCategories: LiquidityIndicatorCategoryInput[],
) => {
  const totalIncome = monthlySummary.reduce((sum, month) => sum + (month.income ?? 0), 0);
  const totalExpenses = monthlySummary.reduce((sum, month) => sum + (month.expenses ?? 0) + (month.paidObligations ?? 0), 0);
  const netCashFlow = totalIncome - totalExpenses;
  const netMargin = totalIncome > 0 ? netCashFlow / totalIncome : 0;
  const positiveMonthShare = monthlySummary.length > 0
    ? monthlySummary.filter((month) => month.net >= 0).length / monthlySummary.length
    : 0;
  const coverageRatio = totalExpenses > 0 ? totalIncome / totalExpenses : totalIncome > 0 ? 1 : 0;
  const topExpenseShare = expenseCategories[0]?.share ?? 0;
  const worstMonthNet = monthlySummary.reduce(
    (worst, month) => Math.min(worst, month.net ?? 0),
    0,
  );
  const averageMonthlyExpenses = monthlySummary.length > 0 ? totalExpenses / monthlySummary.length : 0;
  const cashFlowMarginScore = totalIncome > 0 ? (netMargin / 0.25) * 100 : 0;
  const coverageScore = ((coverageRatio - 1) / 0.25) * 100;
  const weakestMonthImpact = worstMonthNet >= 0 || averageMonthlyExpenses <= 0
    ? 100
    : 100 - (Math.abs(worstMonthNet) / averageMonthlyExpenses) * 100;

  return [
    { label: "الفائض بعد المصروفات", value: Math.round(clamp(cashFlowMarginScore, 0, 100)) },
    { label: "انتظام التدفق الشهري", value: Math.round(clamp(positiveMonthShare * 100, 0, 100)) },
    { label: "قدرة الإيرادات على تغطية المصروفات", value: Math.round(clamp(coverageScore, 0, 100)) },
    { label: "توازن توزيع المصروفات", value: Math.round(clamp(100 - topExpenseShare, 0, 100)) },
    { label: "مرونة السيولة في أضعف شهر", value: Math.round(clamp(weakestMonthImpact, 0, 100)) },
  ];
};

interface AnalysisReliabilityInput {
  transactionCount: number;
  analyzedMonthCount: number;
  expenseCategoryCount: number;
  hasIncome: boolean;
  hasExpenses: boolean;
  hasNetCashFlow: boolean;
  hasLiquidityScore: boolean;
}

export const buildAnalysisReliabilityScore = ({
  transactionCount,
  analyzedMonthCount,
  expenseCategoryCount,
  hasIncome,
  hasExpenses,
  hasNetCashFlow,
  hasLiquidityScore,
}: AnalysisReliabilityInput) => {
  // Measures data completeness and coverage for this file, not AI model confidence.
  const completenessChecks = [hasIncome, hasExpenses, hasNetCashFlow, hasLiquidityScore, transactionCount > 0, analyzedMonthCount > 0, expenseCategoryCount > 0];
  const completenessScore = completenessChecks.filter(Boolean).length / completenessChecks.length;
  const transactionDepthScore = clamp(transactionCount / 40, 0, 1);
  const periodCoverageScore = clamp(analyzedMonthCount / 12, 0, 1);
  const categoryCoverageScore = clamp(expenseCategoryCount / 5, 0, 1);

  return Math.round(
    completenessScore * 40 +
    transactionDepthScore * 25 +
    periodCoverageScore * 20 +
    categoryCoverageScore * 15,
  );
};

const sumRecords = (records: FinancialRecord[], predicate: (record: FinancialRecord) => boolean) =>
  records.reduce((sum, record) => sum + (predicate(record) ? record.amount ?? 0 : 0), 0);

const getAverageIncome = (months: MonthlyFinancialSummary[]) => {
  if (months.length === 0) return 0;
  return months.reduce((sum, month) => sum + month.income, 0) / months.length;
};

const buildDecisionPeriod = (dataset: AnalysisDataset, lastTransactionDate?: string) => {
  const openDueDates = dataset.records
    .filter((record) => (record.status === "due" || record.status === "overdue") && record.dueDate)
    .map((record) => new Date(String(record.dueDate)).getTime())
    .filter(Number.isFinite);

  if (openDueDates.length > 0 && lastTransactionDate) {
    const latestOpenDueDate = Math.max(...openDueDates);
    const days = Math.max(1, Math.round((latestOpenDueDate - new Date(lastTransactionDate).getTime()) / 86_400_000));
    return days === 1 ? "يوم واحد" : `${days.toLocaleString("en-US")} يوم`;
  }

  return "30 يوم";
};

export const analysisService: AnalysisService = {
  async analyze(dataset) {
    const monthlySummary = buildMonthlySummary(dataset);
    const hasObligations = dataset.records.some((record) => record.movementType === "obligation");
    const totalIncome = sumRecords(dataset.records, (record) => record.movementType === "income" && isPaid(record));
    const baseExpenses = sumRecords(dataset.records, (record) => record.movementType === "expense");
    const totalPaidObligations = sumRecords(dataset.records, (record) => record.movementType === "obligation" && isPaid(record));
    const dueObligations = sumRecords(dataset.records, (record) => record.movementType === "obligation" && record.status === "due");
    const overdueObligations = sumRecords(dataset.records, (record) => record.movementType === "obligation" && record.status === "overdue");
    const overdueCollections = sumRecords(dataset.records, (record) => record.movementType === "income" && record.status === "overdue");
    const upcomingCashPressure = dueObligations + overdueObligations;
    const totalExpenses = baseExpenses;
    const incomeTransactionCount = dataset.records.filter((record) => record.movementType === "income").length;
    const netCashFlow = totalIncome - totalExpenses - totalPaidObligations;
    const negativeMonths = monthlySummary.filter((month) => month.net < 0);
    const worstMonth = monthlySummary.reduce<MonthlyFinancialSummary | undefined>(
      (worst, month) => (!worst || month.net < worst.net ? month : worst),
      undefined,
    );
    const expenseCategories = buildExpenseCategories(dataset, totalExpenses);
    const topCategory = expenseCategories[0];
    const sortedRecords = dataset.records
      .filter((record) => record.date)
      .sort((a, b) => String(a.date).localeCompare(String(b.date)));
    const firstTransactionDate = sortedRecords[0]?.date;
    const lastTransactionDate = sortedRecords[sortedRecords.length - 1]?.date;
    const analysisPeriod = `${monthlySummary[0]?.monthLabel ?? "غير متاح"} – ${monthlySummary[monthlySummary.length - 1]?.monthLabel ?? "غير متاح"}`;
    const netMargin = totalIncome > 0 ? netCashFlow / totalIncome : 0;
    const periodDays = firstTransactionDate && lastTransactionDate
      ? Math.max(1, Math.round((new Date(lastTransactionDate).getTime() - new Date(firstTransactionDate).getTime()) / 86_400_000) + 1)
      : Math.max(monthlySummary.length * 30, 1);
    const dailyExpenseRate = (totalExpenses + totalPaidObligations) / periodDays;
    const lastThreeMonths = monthlySummary.slice(-3);
    const previousMonths = monthlySummary.slice(0, Math.max(monthlySummary.length - 3, 0));
    const lastThreeAverageIncome = getAverageIncome(lastThreeMonths);
    const previousAverageIncome = getAverageIncome(previousMonths);
    const revenueSeasonalityChange = previousAverageIncome > 0 ? ((lastThreeAverageIncome - previousAverageIncome) / previousAverageIncome) * 100 : 0;
    const expectedCashInflows = lastThreeAverageIncome + overdueCollections;
    const decisionPeriod = buildDecisionPeriod(dataset, lastTransactionDate);
    const paidObligationsText = totalPaidObligations > 0 ? ` والتزامات مدفوعة ${formatSar(totalPaidObligations)}` : "";
    const liquidityIndicatorScores = buildLiquidityIndicatorScores(monthlySummary, expenseCategories);
    const rawLiquidityScore = Math.round(
      liquidityIndicatorScores[0].value * 0.25 +
      liquidityIndicatorScores[1].value * 0.2 +
      liquidityIndicatorScores[2].value * 0.2 +
      liquidityIndicatorScores[3].value * 0.15 +
      liquidityIndicatorScores[4].value * 0.2,
    );
    const compactPenalty = hasObligations
      ? Math.round(clamp(totalIncome > 0 ? (upcomingCashPressure / totalIncome) * 100 : 0, 0, 25) + clamp(totalIncome > 0 ? (overdueCollections / totalIncome) * 100 : 0, 0, 10))
      : 0;
    const legacyLiquidityScore = Math.round(clamp(62 + netMargin * 55 - negativeMonths.length * 4, 20, 95));
    const liquidityScore = hasObligations ? Math.round(clamp(rawLiquidityScore - compactPenalty, 20, 95)) : legacyLiquidityScore;
    const riskSeverity = liquidityScore < 55 ? "critical" : liquidityScore < 75 ? "warning" : "info";
    const highPriorityCount = riskSeverity === "critical" ? 3 : riskSeverity === "warning" ? 2 : 1;
    const recommendationCount = 4;
    const topCategoryLabel = withArabicArticle(topCategory?.category);
    const analysisReliabilityScore = buildAnalysisReliabilityScore({
      transactionCount: dataset.records.length,
      analyzedMonthCount: monthlySummary.length,
      expenseCategoryCount: expenseCategories.length,
      hasIncome: totalIncome > 0,
      hasExpenses: totalExpenses > 0,
      hasNetCashFlow: Number.isFinite(netCashFlow),
      hasLiquidityScore: Number.isFinite(liquidityScore),
    });
    const expenseReductionImpact = (topCategory?.amount ?? 0) * 0.1;
    const collectionImpact = overdueCollections > 0 ? overdueCollections : Math.abs(Math.min(worstMonth?.net ?? 0, 0));
    const compactPressureText = hasObligations && upcomingCashPressure > 0
      ? ` مع ضغط نقدي قادم من الالتزامات المستحقة والمتأخرة بقيمة ${formatSar(upcomingCashPressure)}.`
      : "";

    return {
      id: crypto.randomUUID(),
      status: "complete",
      createdAt: new Date().toISOString(),
      dataset,
      monthlySummary,
      expenseCategories,
      dashboard: {
        totalIncome,
        totalExpenses,
        totalPaidObligations,
        dueObligations,
        overdueObligations,
        overdueCollections,
        upcomingCashPressure,
        dailyExpenseRate,
        expectedCashInflows,
        revenueSeasonalityChange,
        netCashFlow,
        cashBalance: netCashFlow,
        transactionCount: dataset.records.length,
        incomeTransactionCount,
        analysisReliabilityScore,
        liquidityScore,
        negativeMonthCount: negativeMonths.length,
        topExpenseCategory: topCategory?.category,
        topExpenseCategoryShare: topCategory?.share,
        analysisPeriod,
        firstTransactionDate,
        lastTransactionDate,
        uploadedFileName: dataset.source.file.name,
        summaryText: `استناداً إلى نتائج التحليل لفترة ${analysisPeriod}، بلغ صافي التدفق النقدي ${formatSar(netCashFlow)} من إجمالي إيرادات ${formatSar(totalIncome)} مقابل مصروفات ${formatSar(totalExpenses)}${paidObligationsText} عبر ${dataset.records.length} معاملة.${compactPressureText}`,
        recommendationText: hasObligations
          ? `${recommendationCount} توصيات جاهزة للتطبيق، منها ${highPriorityCount} ذات أولوية عالية، مع متابعة ${formatSar(upcomingCashPressure)} من الالتزامات المستحقة والمتأخرة.`
          : `${recommendationCount} توصيات جاهزة للتطبيق، منها ${highPriorityCount} ذات أولوية عالية، مع تركيز واضح على بند ${topCategoryLabel}.`,
      },
      insights: [
        {
          id: "liquidity-position",
          badge: riskSeverity === "critical" ? "حرج" : riskSeverity === "warning" ? "تنبيه" : "ملاحظة",
          confidence: 91,
          severity: riskSeverity,
          title: hasObligations && upcomingCashPressure > 0 ? "ضغط سيولة قادم ضمن نافذة القرار" : "وضع السيولة حسب التدفق الفعلي",
          description: hasObligations && upcomingCashPressure > 0
            ? `لا يظهر عجز نقدي فعلي في التدفق الحالي، لكن توجد التزامات مستحقة ومتأخرة بقيمة ${formatSar(upcomingCashPressure)} يجب متابعتها ضمن نافذة القرار.`
            : `تعكس البيانات المالية صافي تدفق ${formatSar(netCashFlow)} مع ${formatMonthCount(negativeMonths.length)} بتدفق سلبي.`,
        },
        {
          id: "top-expense-category",
          badge: "تنبيه",
          confidence: 88,
          severity: topCategory && topCategory.share >= 40 ? "warning" : "info",
          title: `${topCategoryLabel} هو أعلى بند مصروفات`,
          description: `أعلى بند مصروفات هو ${topCategoryLabel} ويمثل ${topCategory?.share ?? 0}% من إجمالي المصروفات بقيمة ${formatSar(topCategory?.amount ?? 0)}.`,
        },
        {
          id: "expense-trend",
          badge: revenueSeasonalityChange < -10 ? "تنبيه" : "ملاحظة",
          confidence: 84,
          severity: revenueSeasonalityChange < -10 ? "warning" : "info",
          title: "اتجاه الإيرادات في آخر 3 أشهر",
          description: `معدل الإنفاق اليومي حسب الملف ${formatSar(dailyExpenseRate)}/يوم، مع تغير إيرادات آخر 3 أشهر بنسبة ${Math.round(revenueSeasonalityChange)}% مقارنة بالفترة السابقة.`,
        },
        {
          id: "overdue-collections",
          badge: overdueCollections > 0 ? "تنبيه" : "ملاحظة",
          confidence: 79,
          severity: overdueCollections > 0 ? "warning" : "info",
          title: overdueCollections > 0 ? "تحصيلات متأخرة مسجلة في الملف" : "لا تظهر تحصيلات متأخرة في الملف",
          description: overdueCollections > 0
            ? `توجد تحصيلات متأخرة بقيمة ${formatSar(overdueCollections)} حسب حالات السداد في الملف.`
            : `لا يحتوي هذا الملف على بيانات تحصيلات متأخرة، لذلك يعتمد التحليل هنا على التدفق النقدي والمصروفات.`,
        },
      ],
      decisions: [
        { id: "analysis-reliability", label: "موثوقية التحليل", value: `${analysisReliabilityScore}%` },
        { id: "period", label: "الفترة المتوقعة", value: decisionPeriod, confidence: 89 },
        { id: "gap", label: "حجم الفجوة", value: hasObligations ? formatSar(Math.max(0, upcomingCashPressure - expectedCashInflows)) : formatSar(Math.abs(Math.min(worstMonth?.net ?? 0, 0))), confidence: 86 },
      ],
      recommendations: [
        {
          id: "reduce-operating-expenses",
          priority: topCategory && topCategory.share >= 40 ? "high" : "medium",
          impact: `${formatSar(expenseReductionImpact)} شهرياً`,
          impactAmount: expenseReductionImpact,
          title: "تخفيض المصروفات التشغيلية بنسبة 12%",
          description: `ابدأ بمراجعة بند ${topCategoryLabel} لأنه يمثل ${topCategory?.share ?? 0}% من إجمالي المصروفات. خفض هذا البند بنسبة 10% قد يحسن صافي التدفق بنحو ${formatSar(expenseReductionImpact)} كتقدير.`,
        },
        {
          id: "speed-overdue-collections",
          priority: overdueCollections > 0 ? "high" : "medium",
          impact: overdueCollections > 0 ? `تحصيل متأخر ${formatSar(overdueCollections)}` : collectionImpact > 0 ? `سد فجوة ${formatSar(collectionImpact)}` : "تحسين دورة النقد",
          impactAmount: collectionImpact,
          title: "تسريع تحصيل الفواتير المتأخرة",
          description: overdueCollections > 0
            ? `تابع التحصيلات المتأخرة المسجلة بقيمة ${formatSar(overdueCollections)} لتحسين التدفقات الداخلة وتقليل الضغط النقدي.`
            : "لا يحتوي الملف على تحصيلات متأخرة؛ ركز على متابعة الإيرادات المتكررة وحماية التدفق النقدي.",
        },
        {
          id: "reschedule-supplier-payments",
          priority: upcomingCashPressure > 0 ? "medium" : "low",
          impact: upcomingCashPressure > 0 ? `إدارة ${formatSar(upcomingCashPressure)}` : "تحسين فوري للسيولة",
          impactAmount: 0,
          title: "إعادة جدولة مدفوعات الموردين",
          description: upcomingCashPressure > 0
            ? `أعد ترتيب الالتزامات المستحقة والمتأخرة بقيمة ${formatSar(upcomingCashPressure)} حسب الأولوية وتاريخ الاستحقاق.`
            : "لا تظهر التزامات مستحقة في الملف، لذلك يكفي الحفاظ على جدول المصروفات الحالي.",
        },
        {
          id: "funding-check",
          priority: liquidityScore < 55 ? "high" : "low",
          impact: liquidityScore < 55 ? "تقييم الحاجة للتمويل" : "تقليل مخاطر التمويل",
          impactAmount: 0,
          title: "لا حاجة لتمويل خارجي حالياً",
          description: liquidityScore < 55
            ? "راجع فجوة السيولة والالتزامات القادمة قبل اتخاذ قرار التمويل."
            : `صافي التدفق الفعلي ${formatSar(netCashFlow)} يدعم التركيز على ضبط المصروفات ومتابعة الالتزامات قبل التفكير في تمويل خارجي.`,
        },
      ],
      report: [
        {
          id: "executive-summary",
          title: "الملخص التنفيذي",
          body: `تم تحليل ${dataset.records.length} معاملة خلال فترة ${analysisPeriod}. بلغ إجمالي الإيرادات ${formatSar(totalIncome)}، وإجمالي المصروفات ${formatSar(totalExpenses)}${paidObligationsText}، وصافي التدفق النقدي ${formatSar(netCashFlow)}، مع مؤشر سيولة ${liquidityScore}/100.${compactPressureText}`,
        },
        {
          id: "strengths",
          title: "نقاط القوة",
          body: "",
          items: [
            netCashFlow >= 0 ? `صافي تدفق نقدي إيجابي بقيمة ${formatSar(netCashFlow)}.` : `وضوح الفجوة النقدية بقيمة ${formatSar(Math.abs(netCashFlow))} لمعالجتها مبكرا.`,
            `تتوفر بيانات مصنفة عبر ${expenseCategories.length} بنود مصروفات.`,
            `تغطي البيانات ${formatMonthCount(monthlySummary.length)} من النشاط المالي.`,
          ],
        },
        {
          id: "improvements",
          title: "نقاط التحسين",
          body: "",
          items: [
            `مراجعة بند ${topCategoryLabel} لأنه الأعلى تأثيرا.`,
            upcomingCashPressure > 0 ? `ترتيب الالتزامات المستحقة والمتأخرة بقيمة ${formatSar(upcomingCashPressure)}.` : negativeMonths.length > 0 ? `معالجة ${formatMonthCount(negativeMonths.length)} بتدفق سلبي.` : "الحفاظ على عدم وجود أشهر بتدفق سلبي.",
            overdueCollections > 0 ? `متابعة التحصيلات المتأخرة بقيمة ${formatSar(overdueCollections)}.` : "بناء احتياطي نقدي يغطي المصروفات التشغيلية الأساسية.",
          ],
        },
      ],
      chatContext: [
        {
          role: "system",
          content: `Uploaded CSV analysis: income ${formatSar(totalIncome)}, expenses ${formatSar(totalExpenses)}, net ${formatSar(netCashFlow)}, liquidity ${liquidityScore}/100, upcoming obligations ${formatSar(upcomingCashPressure)}, overdue collections ${formatSar(overdueCollections)}.`,
        },
      ],
      charts: {
        cashFlow: monthlySummary.map((month) => ({
          month: month.monthLabel,
          value: toChartThousands(month.net),
          liquidityStatus: month.liquidityStatus,
        })),
        revenueVsExpenses: monthlySummary.map((month) => ({
          month: month.monthLabel,
          إيرادات: toChartThousands(month.income),
          مصروفات: toChartThousands(month.expenses),
        })),
        expenseDistribution: expenseCategories.map((category) => ({
          name: category.category,
          value: category.share,
        })),
        liquidityIndicators: liquidityIndicatorScores,
        decisionFactors: [
          {
            label: "الالتزامات القادمة",
            weight: Math.round(clamp(upcomingCashPressure > 0 && totalIncome > 0 ? (upcomingCashPressure / totalIncome) * 100 : 34, 0, 100)),
            detail: upcomingCashPressure > 0 ? `${formatSar(upcomingCashPressure)} خلال 30 يوماً` : "لا توجد التزامات مستحقة في الملف",
          },
          {
            label: "التدفقات النقدية المتوقعة",
            weight: Math.round(clamp(totalIncome > 0 ? (expectedCashInflows / totalIncome) * 100 : 28, 0, 100)),
            detail: `${formatSar(expectedCashInflows)} تقديري خلال 30 يوماً`,
          },
          {
            label: "معدل الإنفاق اليومي",
            weight: Math.round(clamp(dailyExpenseRate > 0 && totalIncome > 0 ? (dailyExpenseRate * 30 / totalIncome) * 100 : 22, 0, 100)),
            detail: `${formatSar(dailyExpenseRate)}/يوم`,
          },
          {
            label: "الموسمية في الإيرادات",
            weight: Math.round(clamp(Math.abs(revenueSeasonalityChange), 0, 100)),
            detail: `${Math.round(revenueSeasonalityChange)}% في آخر 3 أشهر`,
          },
        ],
      },
    };
  },
};














