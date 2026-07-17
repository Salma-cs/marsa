import http from "node:http";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const PORT = Number(process.env.PORT ?? 8787);
const REQUEST_TIMEOUT_MS = 20_000;
const MAX_BODY_BYTES = 12_000;
const DEFAULT_MODEL = "gemini-3.1-flash-lite";
const GEMINI_API_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models";

function loadDotEnv() {
  const envPath = resolve(process.cwd(), ".env");
  if (!existsSync(envPath)) return;

  const content = readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const separator = trimmed.indexOf("=");
    if (separator === -1) continue;
    const key = trimmed.slice(0, separator).trim();
    const value = trimmed.slice(separator + 1).trim().replace(/^["']|["']$/g, "");
    if (key && process.env[key] === undefined) process.env[key] = value;
  }
}

loadDotEnv();

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(JSON.stringify(payload));
}

function isNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function validateInput(summary) {
  if (!summary || typeof summary !== "object") return false;
  const requiredNumbers = [
    "liquidityScore",
    "collectedIncome",
    "totalExpenses",
    "paidObligations",
    "dueObligations",
    "overdueObligations",
    "overdueCollections",
    "upcomingCashPressure",
    "netCashFlow",
    "negativeMonthCount",
  ];

  return requiredNumbers.every((key) => isNumber(summary[key]))
    && typeof summary.riskLevel === "string"
    && typeof summary.highestExpenseCategory === "string"
    && typeof summary.analysisPeriod === "string";
}

function isValidArabicSummary(summary) {
  if (typeof summary !== "string") return false;
  const compact = summary.trim();
  if (compact.length < 80 || compact.length > 900) return false;
  if (!/[\u0600-\u06FF]/.test(compact)) return false;
  if (/(مؤهل|أهلية|مضمون|نضمن|ضمان|سيحصل|موافقة ائتمانية|تمويل مؤكد)/i.test(compact)) return false;
  return true;
}

function buildPrompt(summary) {
  return `أنت محلل مالي عربي محترف في مرسى. اشرح نتائج مالية محسوبة مسبقاً فقط. لا تحسب أرقاماً جديدة، لا تخترع أرقاماً، لا تذكر أهلية ائتمانية، ولا تضمن أي نتيجة مالية.

اكتب ملخصاً عربياً مهنياً موجزاً من 60 إلى 100 كلمة باستخدام القيم المزودة فقط. يجب أن يلخص وضع السيولة الحالي، ويفرق بين التدفق النقدي الفعلي وضغط السيولة القادم، ويحدد أهم خطر وأهم إجراء تال.

القيم:
- مؤشر السيولة: ${summary.liquidityScore}/100
- مستوى المخاطر: ${summary.riskLevel}
- الإيرادات المحصلة: ${summary.collectedIncome} ر.س
- إجمالي المصروفات: ${summary.totalExpenses} ر.س
- الالتزامات المدفوعة: ${summary.paidObligations} ر.س
- الالتزامات المستحقة: ${summary.dueObligations} ر.س
- الالتزامات المتأخرة: ${summary.overdueObligations} ر.س
- التحصيلات المتأخرة: ${summary.overdueCollections} ر.س
- ضغط السيولة القادم: ${summary.upcomingCashPressure} ر.س
- صافي التدفق النقدي: ${summary.netCashFlow} ر.س
- عدد الأشهر السلبية: ${summary.negativeMonthCount}
- أعلى بند مصروفات: ${summary.highestExpenseCategory}
- فترة التحليل: ${summary.analysisPeriod}`;
}

function logFallback(reason) {
  console.log(`[ai-summary] fallback triggered: ${reason}`);
}

function extractGeminiText(payload) {
  if (typeof payload?.output_text === "string") return payload.output_text.trim();
  if (typeof payload?.text === "string") return payload.text.trim();

  const outputContent = Array.isArray(payload?.output)
    ? payload.output.flatMap((item) => Array.isArray(item?.content) ? item.content : [])
    : [];
  const outputText = outputContent
    .map((part) => typeof part?.text === "string" ? part.text : "")
    .join("")
    .trim();
  if (outputText) return outputText;

  const stepContent = Array.isArray(payload?.steps)
    ? payload.steps.flatMap((step) => Array.isArray(step?.content) ? step.content : [])
    : [];
  const stepText = stepContent
    .map((part) => typeof part?.text === "string" ? part.text : "")
    .join("")
    .trim();
  if (stepText) return stepText;

  const candidateParts = Array.isArray(payload?.candidates)
    ? payload.candidates.flatMap((candidate) => Array.isArray(candidate?.content?.parts) ? candidate.content.parts : [])
    : [];
  return candidateParts
    .map((part) => typeof part?.text === "string" ? part.text : "")
    .join("")
    .trim();
}

async function requestGeminiSummary(financialSummary, signal) {
  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const response = await fetch(`${GEMINI_API_BASE_URL}/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": process.env.GEMINI_API_KEY,
    },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [{ text: buildPrompt(financialSummary) }],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 220,
      },
    }),
    signal,
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new Error(`Gemini HTTP ${response.status}${errorText ? `: ${errorText.slice(0, 300)}` : ""}`);
  }

  const payload = await response.json();
  return extractGeminiText(payload);
}

async function readBody(req) {
  return await new Promise((resolveBody, rejectBody) => {
    let size = 0;
    let body = "";
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        rejectBody(new Error("body-too-large"));
        req.destroy();
        return;
      }
      body += chunk;
    });
    req.on("end", () => resolveBody(body));
    req.on("error", rejectBody);
  });
}

async function handleAiSummary(req, res) {
  console.log("[ai-summary] request received");

  if (!process.env.GEMINI_API_KEY) {
    console.error("[ai-summary] Gemini error: missing GEMINI_API_KEY");
    logFallback("missing GEMINI_API_KEY");
    sendJson(res, 503, { summary: null });
    return;
  }

  try {
    const rawBody = await readBody(req);
    const payload = JSON.parse(rawBody);
    const financialSummary = payload?.financialSummary;

    if (!validateInput(financialSummary)) {
      console.error("[ai-summary] Gemini error: invalid sanitized summary payload");
      logFallback("invalid sanitized summary payload");
      sendJson(res, 400, { summary: null });
      return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    const summary = await requestGeminiSummary(financialSummary, controller.signal)
      .finally(() => clearTimeout(timeout));

    if (!isValidArabicSummary(summary)) {
      console.error("[ai-summary] Gemini error: invalid or empty summary");
      logFallback("invalid or empty Gemini summary");
      sendJson(res, 502, { summary: null });
      return;
    }

    console.log("[ai-summary] Gemini success");
    sendJson(res, 200, { summary });
  } catch (error) {
    console.error(`[ai-summary] Gemini error: ${error instanceof Error ? error.message : "unknown error"}`);
    logFallback("Gemini request failed");
    sendJson(res, 502, { summary: null });
  }
}

const server = http.createServer((req, res) => {
  if (req.method === "OPTIONS") {
    sendJson(res, 204, {});
    return;
  }

  if (req.method === "POST" && req.url === "/api/ai-summary") {
    void handleAiSummary(req, res);
    return;
  }

  sendJson(res, 404, { summary: null });
});

server.requestTimeout = REQUEST_TIMEOUT_MS + 2000;
server.listen(PORT, () => {
  console.log(`Marsa Gemini summary backend listening on http://localhost:${PORT}`);
});
