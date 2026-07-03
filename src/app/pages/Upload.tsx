import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { Upload as UploadIcon, CheckCircle, ArrowLeft, FileText, Star, Shield, Brain, Loader2, Circle } from "lucide-react";

const UPLOADED_CSV_ANALYSIS_KEY = "marsaUploadedCsvAnalysis";

type CsvAnalysis = {
  uploadedFileName: string;
  numberOfRows: number;
  totalInflows: number;
  totalOutflows: number;
  totalObligations: number;
  netCashFlow: number;
  riskLevel: string;
};

const parseCsvLine = (line: string) => {
  const values: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === "\"" && inQuotes && nextChar === "\"") {
      current += "\"";
      i += 1;
    } else if (char === "\"") {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      values.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }

  values.push(current.trim());
  return values;
};

const parseAmount = (value: string) => {
  const normalized = value.replace(/,/g, "").trim();
  const amount = Number(normalized);
  return Number.isFinite(amount) ? amount : 0;
};

const analyzeCsvFile = async (fileToAnalyze: File): Promise<CsvAnalysis | null> => {
  const text = await fileToAnalyze.text();
  const lines = text
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0);

  if (lines.length < 2) return null;

  const headers = parseCsvLine(lines[0]);
  const movementTypeIndex = headers.indexOf("نوع الحركة");
  const amountIndex = headers.indexOf("المبلغ");

  if (movementTypeIndex === -1 || amountIndex === -1) return null;

  let totalInflows = 0;
  let totalOutflows = 0;
  let totalObligations = 0;
  let numberOfRows = 0;

  lines.slice(1).forEach((line) => {
    const columns = parseCsvLine(line);
    const movementType = columns[movementTypeIndex]?.trim();
    const amount = parseAmount(columns[amountIndex] ?? "");

    if (!movementType) return;

    numberOfRows += 1;

    if (movementType === "إيراد") {
      totalInflows += amount;
    } else if (movementType === "مصروف") {
      totalOutflows += amount;
    } else if (movementType === "التزام") {
      totalObligations += amount;
    }
  });

  const netCashFlow = totalInflows - totalOutflows - totalObligations;
  const riskLevel = netCashFlow < 0 ? "مرتفع" : netCashFlow <= 50000 ? "متوسط" : "منخفض";

  return {
    uploadedFileName: fileToAnalyze.name,
    numberOfRows,
    totalInflows,
    totalOutflows,
    totalObligations,
    netCashFlow,
    riskLevel,
  };
};

const STAGES = [
  { label: "استيراد وقراءة البيانات المالية" },
  { label: "تنظيف البيانات وتطبيع القيم" },
  { label: "تطبيق نماذج الذكاء الاصطناعي" },
  { label: "حساب درجة مخاطر السيولة" },
  { label: "توليد التوصيات والرؤى" },
];

function AnalysisStages() {
  const [completed, setCompleted] = useState(0);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const delays = [0, 1200, 2600, 4400, 6500];
    const durations = [1000, 1200, 1600, 1800, 1400];
    STAGES.forEach((_, i) => {
      timers.push(setTimeout(() => setActive(i), delays[i]));
      timers.push(setTimeout(() => setCompleted(i + 1), delays[i] + durations[i]));
    });
    return () => timers.forEach(clearTimeout);
  }, []);

  const progress = Math.min((completed / STAGES.length) * 100, 100);

  return (
    <div className="flex flex-col items-center justify-center min-h-[62vh] w-full max-w-md mx-auto text-center">
      {/* Brain icon */}
      <div
        className="w-20 h-20 rounded-2xl flex items-center justify-center mb-7 relative"
        style={{
          background: "linear-gradient(135deg, rgba(0,201,167,0.2), rgba(59,130,246,0.15))",
          border: "1px solid rgba(0,201,167,0.35)",
          boxShadow: "0 0 40px rgba(0,201,167,0.15)",
        }}
      >
        {/* Pulse ring */}
        <span
          className="absolute inset-0 rounded-2xl animate-ping opacity-20"
          style={{ background: "rgba(0,201,167,0.4)" }}
        />
        <Brain size={36} style={{ color: "#00c9a7" }} />
      </div>

      <h2 className="text-2xl font-black text-white mb-2">جاري التحليل الذكي</h2>
      <p className="text-sm mb-7" style={{ color: "#7a92b8" }}>
        نماذج الذكاء الاصطناعي تحلل بياناتك...
      </p>

      {/* Progress bar */}
      <div
        className="w-full h-2.5 rounded-full mb-8 overflow-hidden"
        style={{ background: "rgba(255,255,255,0.07)" }}
      >
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${progress}%`,
            background: "linear-gradient(90deg, #00c9a7, #3b82f6)",
            boxShadow: "0 0 10px rgba(0,201,167,0.5)",
          }}
        />
      </div>

      {/* Stages list */}
      <div className="w-full space-y-3">
        {STAGES.map((stage, i) => {
          const isDone = completed > i;
          const isActive = active === i && !isDone;

          return (
            <div
              key={i}
              className="flex items-center justify-between px-4 py-3.5 rounded-xl transition-all duration-400"
              style={{
                background: isDone
                  ? "rgba(0,201,167,0.08)"
                  : isActive
                  ? "rgba(59,130,246,0.07)"
                  : "rgba(255,255,255,0.03)",
                border: isDone
                  ? "1px solid rgba(0,201,167,0.2)"
                  : isActive
                  ? "1px solid rgba(59,130,246,0.2)"
                  : "1px solid rgba(255,255,255,0.05)",
                transform: isActive ? "scale(1.01)" : "scale(1)",
              }}
            >
              <span
                className="text-sm font-medium"
                style={{
                  color: isDone ? "#00c9a7" : isActive ? "#93c5fd" : "#4a6080",
                }}
              >
                {stage.label}
              </span>

              <span className="flex-shrink-0 mr-3">
                {isDone ? (
                  <CheckCircle size={18} style={{ color: "#00c9a7" }} />
                ) : isActive ? (
                  <Loader2
                    size={18}
                    className="animate-spin"
                    style={{ color: "#93c5fd" }}
                  />
                ) : (
                  <Circle size={16} style={{ color: "#2a3a50" }} />
                )}
              </span>
            </div>
          );
        })}
      </div>

      {/* Percentage */}
      <p className="mt-6 text-xs font-bold tabular-nums" style={{ color: "#00c9a7" }}>
        {Math.round(progress)}%
      </p>
    </div>
  );
}

export default function Upload() {
  const navigate = useNavigate();
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [step, setStep] = useState(1);

  const startAnalysis = () => {
    setStep(2);
    setTimeout(() => setStep(3), 8200);
    setTimeout(() => { localStorage.setItem("isLoggedIn", "true"); navigate("/dashboard"); }, 9500);
  };

  const handleDemo = () => {
    localStorage.removeItem(UPLOADED_CSV_ANALYSIS_KEY);
    startAnalysis();
  };

  const handleFileUpload = (f: File) => setFile(f);

  const handleAnalyze = async () => {
    if (!file) return;
    const analysis = await analyzeCsvFile(file);
    if (!analysis) return;
    localStorage.setItem(UPLOADED_CSV_ANALYSIS_KEY, JSON.stringify(analysis));
    startAnalysis();
  };

  return (
    <div className="min-h-screen" dir="rtl" style={{ fontFamily: "'Tajawal','Inter',sans-serif", background: "#040d1a" }}>
      {/* Bg radials */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/3 right-1/3 w-96 h-96 rounded-full opacity-10" style={{ background: "radial-gradient(circle,#00c9a7,transparent 70%)", filter: "blur(80px)" }} />
        <div className="absolute bottom-1/3 left-1/3 w-80 h-80 rounded-full opacity-10" style={{ background: "radial-gradient(circle,#3b82f6,transparent 70%)", filter: "blur(60px)" }} />
      </div>

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-10">
          <Link to="/" className="flex items-center gap-2 text-sm transition-colors" style={{ color: "#7a92b8" }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "#00c9a7")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "#7a92b8")}>
            <span>العودة للرئيسية</span>
            <ArrowLeft size={16} className="rotate-180" />
          </Link>
          <div className="flex items-center gap-2">
            {[1, 2, 3].map((n) => (
              <div key={n} className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all"
                  style={{ background: step >= n ? "linear-gradient(135deg,#00c9a7,#0d9488)" : "rgba(255,255,255,0.08)", color: step >= n ? "#040d1a" : "#7a92b8", border: step === n ? "2px solid #00c9a7" : "none" }}>
                  {step > n ? <CheckCircle size={14} /> : n}
                </div>
                {n < 3 && <div className="w-8 h-px" style={{ background: step > n ? "#00c9a7" : "rgba(255,255,255,0.1)" }} />}
              </div>
            ))}
            <span className="mr-3 text-sm" style={{ color: "#7a92b8" }}>الخطوة {step} من 3</span>
          </div>
        </div>

        {/* Step 1 */}
        {step === 1 && (
          <>
            <div className="text-center mb-10">
              <h1 className="text-3xl font-black text-white mb-3">ابدأ بتحميل بياناتك المالية</h1>
              <p className="text-base" style={{ color: "#7a92b8" }}>ارفع ملف CSV أو استخدم بياناتنا التجريبية للبدء فوراً</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Upload card */}
              <div className="rounded-2xl p-6" style={{ background: "rgba(10,20,45,0.7)", border: "1px solid rgba(0,201,167,0.15)", backdropFilter: "blur(12px)" }}>
                <div className="flex items-center gap-2 mb-4">
                  <FileText size={18} style={{ color: "#00c9a7" }} />
                  <h2 className="font-bold text-white">رفع ملف CSV</h2>
                </div>

                <div
                  className="rounded-xl p-8 text-center mb-4 transition-all cursor-pointer"
                  style={{ border: `2px dashed ${dragOver ? "#00c9a7" : "rgba(0,201,167,0.25)"}`, background: dragOver ? "rgba(0,201,167,0.05)" : "transparent" }}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => { e.preventDefault(); setDragOver(false); if (e.dataTransfer.files[0]) handleFileUpload(e.dataTransfer.files[0]); }}
                  onClick={() => document.getElementById("fileInput")?.click()}
                >
                  <UploadIcon size={36} className="mx-auto mb-3" style={{ color: "#00c9a7" }} />
                  <p className="text-sm font-medium text-white mb-1">
                    {file ? file.name : "اسحب وأفلت ملف CSV هنا"}
                  </p>
                  <p className="text-xs" style={{ color: "#7a92b8" }}>
                    {file ? `${(file.size / 1024).toFixed(1)} KB` : "أو اضغط لاختيار الملف"}
                  </p>
                  <input id="fileInput" type="file" accept=".csv" className="hidden" onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])} />
                </div>

                <button
                  onClick={handleAnalyze}
                  disabled={!file}
                  className="w-full py-3 rounded-xl font-bold text-sm transition-all"
                  style={{
                    background: file ? "linear-gradient(135deg,#00c9a7,#0d9488)" : "rgba(255,255,255,0.08)",
                    color: file ? "#040d1a" : "#7a92b8",
                    cursor: file ? "pointer" : "not-allowed",
                  }}
                >
                  تحليل البيانات
                </button>
              </div>

              {/* Demo card */}
              <div className="rounded-2xl p-6 relative overflow-hidden" style={{ background: "rgba(10,20,45,0.7)", border: "1px solid rgba(0,201,167,0.3)", backdropFilter: "blur(12px)" }}>
                <div className="absolute top-3 left-3">
                  <span className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-bold" style={{ background: "rgba(0,201,167,0.15)", color: "#00c9a7", border: "1px solid rgba(0,201,167,0.3)" }}>
                    <Star size={10} fill="#00c9a7" /> موصى به
                  </span>
                </div>

                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle size={18} style={{ color: "#00c9a7" }} />
                  <h2 className="font-bold text-white">استخدام بيانات تجريبية</h2>
                </div>

                <p className="text-sm mb-5 leading-relaxed" style={{ color: "#7a92b8" }}>
                  سيناريو متجر إلكتروني صغير على مدار 12 شهراً — جاهز فوراً بدون رفع أي ملف.
                </p>

                <ul className="space-y-2.5 mb-6">
                  {["550+ معاملة مالية فعلية", "إيرادات ومصروفات متنوعة", "التزامات دورية وفواتير", "جاهز للتحليل فوراً"].map((item) => (
                    <li key={item} className="flex items-center gap-2.5 text-sm" style={{ color: "#c8d8f0" }}>
                      <CheckCircle size={14} style={{ color: "#00c9a7", flexShrink: 0 }} />
                      {item}
                    </li>
                  ))}
                </ul>

                <button onClick={handleDemo} className="w-full py-3 rounded-xl font-bold text-sm transition-all hover:scale-[1.02]"
                  style={{ background: "linear-gradient(135deg,#00c9a7,#0d9488)", color: "#040d1a", boxShadow: "0 0 25px rgba(0,201,167,0.25)" }}>
                  تجربة البيانات التجريبية
                </button>
              </div>
            </div>

            {/* Security notice */}
            <div className="flex items-center justify-center gap-2 mt-8 text-sm" style={{ color: "#7a92b8" }}>
              <Shield size={14} style={{ color: "#00c9a7" }} />
              <span>تشفير من طرف لطرف — بياناتك لا تُشارك مع أي طرف ثالث</span>
            </div>
          </>
        )}

        {/* Step 2 — Animated analysis stages */}
        {step === 2 && <AnalysisStages />}

        {/* Step 3 — Done */}
        {step === 3 && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            <div className="w-24 h-24 rounded-full flex items-center justify-center mb-8"
              style={{ background: "rgba(0,201,167,0.15)", border: "2px solid #00c9a7" }}>
              <CheckCircle size={48} style={{ color: "#00c9a7" }} />
            </div>
            <h2 className="text-2xl font-black text-white mb-3">اكتمل التحليل!</h2>
            <p className="text-base mb-2" style={{ color: "#7a92b8" }}>جارٍ تحويلك للوحة التحكم...</p>
            <div className="w-48 h-1.5 rounded-full overflow-hidden mt-4" style={{ background: "rgba(255,255,255,0.1)" }}>
              <div className="h-full rounded-full animate-[progress_1.5s_ease-in-out_forwards]" style={{ background: "linear-gradient(90deg,#00c9a7,#0d9488)", width: "100%" }} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
