export type AnalysisStatus = "idle" | "ready" | "processing" | "complete" | "failed";

export interface CsvFileMetadata {
  name: string;
  size: number;
  type: string;
  lastModified: number;
}

export interface CsvDataSource {
  id: string;
  file: CsvFileMetadata;
  uploadedAt: string;
}

export interface FinancialRecord {
  id: string;
  date?: string;
  dueDate?: string;
  description?: string;
  category?: string;
  amount?: number;
  movementType?: "income" | "expense" | "obligation";
  status?: "paid" | "due" | "overdue" | "unknown";
  currency?: string;
  raw: Record<string, string>;
}

export interface AnalysisDataset {
  source: CsvDataSource;
  records: FinancialRecord[];
}

export interface DashboardSummary {
  totalIncome?: number;
  totalExpenses?: number;
  totalPaidObligations?: number;
  dueObligations?: number;
  overdueObligations?: number;
  overdueCollections?: number;
  upcomingCashPressure?: number;
  dailyExpenseRate?: number;
  expectedCashInflows?: number;
  revenueSeasonalityChange?: number;
  netCashFlow?: number;
  cashBalance?: number;
  transactionCount?: number;
  incomeTransactionCount?: number;
  analysisReliabilityScore?: number;
  liquidityScore?: number;
  negativeMonthCount?: number;
  topExpenseCategory?: string;
  topExpenseCategoryShare?: number;
  analysisPeriod?: string;
  firstTransactionDate?: string;
  lastTransactionDate?: string;
  uploadedFileName?: string;
  summaryText?: string;
  recommendationText?: string;
}

export interface MonthlyFinancialSummary {
  monthKey: string;
  monthLabel: string;
  income: number;
  expenses: number;
  paidObligations?: number;
  dueObligations?: number;
  overdueObligations?: number;
  overdueCollections?: number;
  liquidityStatus?: "healthy" | "watch" | "critical";
  net: number;
  transactionCount: number;
}

export interface CategorySummary {
  category: string;
  amount: number;
  share: number;
}

export interface InsightItem {
  id: string;
  title: string;
  description: string;
  severity?: "info" | "warning" | "critical";
  badge?: string;
  confidence?: number;
}

export interface DecisionSignal {
  id: string;
  label: string;
  value: string;
  confidence?: number;
  detail?: string;
  weight?: number;
}

export interface RecommendationItem {
  id: string;
  title: string;
  description: string;
  priority?: "low" | "medium" | "high";
  impact?: string;
  impactAmount?: number;
}

export interface ReportSection {
  id: string;
  title: string;
  body: string;
  items?: string[];
}

export interface ChatContextMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface CashFlowChartPoint {
  month: string;
  value: number;
  liquidityStatus?: "healthy" | "watch" | "critical";
}

export interface RevenueExpenseChartPoint {
  month: string;
  إيرادات: number;
  مصروفات: number;
}

export interface ExpenseDistributionChartPoint {
  name: string;
  value: number;
}

export interface IndicatorChartPoint {
  label: string;
  value: number;
}

export interface DecisionFactorChartPoint {
  label: string;
  weight: number;
  detail: string;
}

export interface AnalysisCharts {
  cashFlow: CashFlowChartPoint[];
  revenueVsExpenses: RevenueExpenseChartPoint[];
  expenseDistribution: ExpenseDistributionChartPoint[];
  liquidityIndicators: IndicatorChartPoint[];
  decisionFactors: DecisionFactorChartPoint[];
}

export interface FinancialAnalysisResult {
  id: string;
  status: AnalysisStatus;
  createdAt: string;
  dataset: AnalysisDataset;
  dashboard: DashboardSummary;
  monthlySummary: MonthlyFinancialSummary[];
  expenseCategories: CategorySummary[];
  insights: InsightItem[];
  decisions: DecisionSignal[];
  recommendations: RecommendationItem[];
  report: ReportSection[];
  chatContext: ChatContextMessage[];
  charts?: AnalysisCharts;
}









