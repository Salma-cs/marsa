import type { FinancialAnalysisResult } from "../types/analysis";

const MODE_KEY = "marsa:dataMode";
const UPLOADED_RESULT_KEY = "marsa:uploadedAnalysisResult";

export type DataMode = "demo" | "uploaded";

export const analysisSessionService = {
  setDemoMode() {
    localStorage.setItem(MODE_KEY, "demo");
  },

  setUploadedResult(result: FinancialAnalysisResult) {
    localStorage.setItem(UPLOADED_RESULT_KEY, JSON.stringify(result));
    localStorage.setItem(MODE_KEY, "uploaded");
  },

  getMode(): DataMode {
    return localStorage.getItem(MODE_KEY) === "uploaded" ? "uploaded" : "demo";
  },

  getUploadedResult(): FinancialAnalysisResult | null {
    const raw = localStorage.getItem(UPLOADED_RESULT_KEY);
    if (!raw) return null;

    try {
      return JSON.parse(raw) as FinancialAnalysisResult;
    } catch {
      return null;
    }
  },

  getActiveAnalysisResult(): FinancialAnalysisResult | null {
    if (this.getMode() !== "uploaded") return null;
    return this.getUploadedResult();
  },
};
