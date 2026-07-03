export const UPLOADED_CSV_ANALYSIS_KEY = "marsaUploadedCsvAnalysis";

export type CsvAnalysis = {
  uploadedFileName: string;
  numberOfRows: number;
  totalInflows: number;
  totalOutflows: number;
  totalObligations: number;
  netCashFlow: number;
  riskLevel: string;
};

export type UploadedAnalysisView = CsvAnalysis & {
  liquidityScore: number;
  riskPercent: number;
  fundingNeed: string;
  expectedDeficit: number | null;
  recommendationCount: number;
};

const getLiquidityScore = (riskLevel: string) => {
  if (riskLevel === "مرتفع") return 38;
  if (riskLevel === "متوسط") return 62;
  return 82;
};

const getRiskPercent = (riskLevel: string) => {
  if (riskLevel === "مرتفع") return 92;
  if (riskLevel === "متوسط") return 68;
  return 35;
};

export const formatNumber = (value: number) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value);

export const formatCurrency = (value: number) =>
  `${formatNumber(value)} ر.س`;

export const formatSignedCurrency = (value: number) =>
  `${value > 0 ? "+" : ""}${formatCurrency(value)}`;

export const buildUploadedAnalysisView = (analysis: CsvAnalysis): UploadedAnalysisView => {
  const liquidityScore = getLiquidityScore(analysis.riskLevel);
  const riskPercent = getRiskPercent(analysis.riskLevel);
  const expectedDeficit = analysis.netCashFlow < 0 ? Math.abs(analysis.netCashFlow) : null;

  return {
    ...analysis,
    liquidityScore,
    riskPercent,
    fundingNeed: analysis.netCashFlow < 0 ? "مطلوب" : "غير مطلوب",
    expectedDeficit,
    recommendationCount: analysis.riskLevel === "منخفض" && analysis.netCashFlow >= 0 ? 3 : 4,
  };
};

export const readUploadedCsvAnalysis = (): UploadedAnalysisView | null => {
  try {
    const rawAnalysis = localStorage.getItem(UPLOADED_CSV_ANALYSIS_KEY);
    if (!rawAnalysis) return null;

    const analysis = JSON.parse(rawAnalysis) as CsvAnalysis;
    const requiredNumbers = [
      analysis.numberOfRows,
      analysis.totalInflows,
      analysis.totalOutflows,
      analysis.totalObligations,
      analysis.netCashFlow,
    ];

    if (!requiredNumbers.every(Number.isFinite)) return null;
    if (!analysis.uploadedFileName || !analysis.riskLevel) return null;

    return buildUploadedAnalysisView(analysis);
  } catch {
    return null;
  }
};
