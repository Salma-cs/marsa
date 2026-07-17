import type { FinancialAnalysisResult } from "../types/analysis";

const AI_SUMMARY_TIMEOUT_MS = 22_000;

interface SanitizedFinancialSummary {
  liquidityScore: number;
  riskLevel: string;
  collectedIncome: number;
  totalExpenses: number;
  paidObligations: number;
  dueObligations: number;
  overdueObligations: number;
  overdueCollections: number;
  upcomingCashPressure: number;
  netCashFlow: number;
  negativeMonthCount: number;
  highestExpenseCategory: string;
  analysisPeriod: string;
}

function toFiniteNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function getRiskLevel(liquidityScore: number) {
  if (liquidityScore < 55) return "مرتفع";
  if (liquidityScore < 75) return "متوسط";
  return "منخفض";
}

function buildSanitizedFinancialSummary(result: FinancialAnalysisResult): SanitizedFinancialSummary {
  const dashboard = result.dashboard;
  const liquidityScore = toFiniteNumber(dashboard.liquidityScore);

  return {
    liquidityScore,
    riskLevel: getRiskLevel(liquidityScore),
    collectedIncome: toFiniteNumber(dashboard.totalIncome),
    totalExpenses: toFiniteNumber(dashboard.totalExpenses),
    paidObligations: toFiniteNumber(dashboard.totalPaidObligations),
    dueObligations: toFiniteNumber(dashboard.dueObligations),
    overdueObligations: toFiniteNumber(dashboard.overdueObligations),
    overdueCollections: toFiniteNumber(dashboard.overdueCollections),
    upcomingCashPressure: toFiniteNumber(dashboard.upcomingCashPressure),
    netCashFlow: toFiniteNumber(dashboard.netCashFlow),
    negativeMonthCount: toFiniteNumber(dashboard.negativeMonthCount),
    highestExpenseCategory: dashboard.topExpenseCategory || result.expenseCategories[0]?.category || "غير متاح",
    analysisPeriod: dashboard.analysisPeriod || "غير متاح",
  };
}

function isValidAiSummary(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const summary = value.trim();
  if (summary.length < 80 || summary.length > 900) return false;
  if (!/[\u0600-\u06FF]/.test(summary)) return false;
  if (/(مؤهل|أهلية|مضمون|نضمن|ضمان|سيحصل|موافقة ائتمانية|تمويل مؤكد)/i.test(summary)) return false;
  return true;
}

export const aiService = {
  async generateMarsaSummary(result: FinancialAnalysisResult): Promise<string | null> {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), AI_SUMMARY_TIMEOUT_MS);

    try {
      const response = await fetch("/api/ai-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ financialSummary: buildSanitizedFinancialSummary(result) }),
        signal: controller.signal,
      });

      if (!response.ok) return null;

      const payload = await response.json();
      const summary = payload?.summary;
      return isValidAiSummary(summary) ? summary.trim() : null;
    } catch {
      return null;
    } finally {
      window.clearTimeout(timeout);
    }
  },
};
