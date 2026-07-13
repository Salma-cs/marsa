import { useState, useEffect } from "react";
import DashboardLayout from "../components/DashboardLayout";
import { Trash2, Save, Building2, AlertTriangle } from "lucide-react";
import { analysisSessionService } from "../services/analysis-session.service";

function Toggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button
      onClick={onChange}
      className="relative w-11 h-6 rounded-full transition-all duration-300 shrink-0"
      style={{ background: checked ? "linear-gradient(135deg,#00c9a7,#0d9488)" : "var(--btn-secondary-border-color)" }}
    >
      <div className="absolute top-1 w-4 h-4 rounded-full transition-all duration-300"
        style={{ background: "white", left: checked ? "calc(100% - 20px)" : "4px" }} />
    </button>
  );
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl p-6" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border-color)", backdropFilter: "blur(10px)" }}>
      <h3 className="font-bold mb-5 text-right pb-3 border-b" style={{ color: "var(--text-primary-color)", borderColor: "var(--row-border-color)" }}>{title}</h3>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function SettingRow({ label, desc, children }: { label: string; desc?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="text-right">
        <p className="text-sm font-medium" style={{ color: "var(--text-primary-color)" }}>{label}</p>
        {desc && <p className="text-xs mt-0.5" style={{ color: "var(--text-muted-color)" }}>{desc}</p>}
      </div>
      {children}
    </div>
  );
}

function InputField({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="space-y-1.5 text-right">
      <label className="text-xs font-medium" style={{ color: "var(--text-muted-color)" }}>{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2 rounded-xl text-sm outline-none transition-all"
        style={{
          background: "var(--select-bg)",
          border: "1px solid var(--select-border-color)",
          color: "var(--select-color)",
          direction: "rtl",
        }}
        onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(0,201,167,0.5)"; }}
        onBlur={(e) => { e.currentTarget.style.borderColor = "var(--select-border-color)"; }}
      />
    </div>
  );
}

function DeleteConfirmDialog({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" dir="rtl">
      {/* Backdrop */}
      <div className="absolute inset-0" style={{ background: "rgba(4,13,26,0.85)", backdropFilter: "blur(8px)" }}
        onClick={onCancel} />
      {/* Dialog */}
      <div className="relative rounded-2xl p-8 w-full max-w-md text-right"
        style={{ background: "rgba(10,20,45,0.98)", border: "1px solid rgba(239,68,68,0.3)", boxShadow: "0 0 40px rgba(239,68,68,0.15)" }}>
        <div className="flex flex-col items-center mb-6">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4" style={{ background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.25)" }}>
            <AlertTriangle size={24} style={{ color: "#ef4444" }} />
          </div>
          <h3 className="text-lg font-black text-white text-center">هل أنت متأكد من حذف الحساب؟</h3>
          <p className="text-sm mt-2 text-center leading-relaxed" style={{ color: "#7a92b8" }}>
            سيتم حذف جميع معلوماتك المحفوظة بشكل نهائي. لا يمكن التراجع عن هذا الإجراء.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-3 rounded-xl text-sm font-bold transition-all hover:scale-[1.02]"
            style={{ border: "1px solid rgba(255,255,255,0.12)", color: "var(--text-muted-color)" }}>
            إلغاء
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-3 rounded-xl text-sm font-black transition-all hover:scale-[1.02]"
            style={{ background: "linear-gradient(135deg,#dc2626,#b91c1c)", color: "white" }}>
            نعم، احذف الحساب
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Settings() {
  const uploadedAnalysis = analysisSessionService.getActiveAnalysisResult();
  const [lang, setLang] = useState("ar");
  const [currency, setCurrency] = useState("sar");
  const [darkMode, setDarkMode] = useState(true);
  const [notifApp, setNotifApp] = useState(true);
  const [notifEmail, setNotifEmail] = useState(false);
  const [notifSms, setNotifSms] = useState(true);
  const [twoFactor, setTwoFactor] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  // Business info state
  const [bizName, setBizName] = useState(uploadedAnalysis ? "متجر رؤى" : "متجر نسيم");
  const [bizSector, setBizSector] = useState("تجارة إلكترونية");
  const [bizEmail, setBizEmail] = useState(uploadedAnalysis ? "admin@rua.sa" : "admin@naseem.sa");
  const [bizPhone, setBizPhone] = useState("+966 5X XXX XXXX");
  const [bizSaved, setBizSaved] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.remove("light-mode");
    } else {
      document.documentElement.classList.add("light-mode");
    }
    return () => { document.documentElement.classList.remove("light-mode"); };
  }, [darkMode]);

  const handleSaveBizInfo = () => {
    setBizSaved(true);
    setTimeout(() => setBizSaved(false), 2500);
  };

  const handleDeleteAccount = () => {
    setDeleteDialogOpen(false);
    // In a real app: call delete API
  };

  const selectStyle = {
    background: "var(--select-bg)",
    border: "1px solid var(--select-border-color)",
    color: "var(--select-color)",
    borderRadius: "0.75rem",
    padding: "0.5rem 0.75rem",
    fontSize: "0.875rem",
    outline: "none",
  };

  return (
    <DashboardLayout>
      <div className="text-right mb-8">
        <h1 className="text-2xl font-black mb-1" style={{ color: "var(--text-primary-color)" }}>الإعدادات</h1>
        <p className="text-sm" style={{ color: "var(--text-muted-color)" }}>خصّص تجربتك في مرسى</p>
      </div>

      <div className="space-y-6 max-w-2xl">
        {/* Business Info — first */}
        <div className="rounded-2xl p-6" style={{ background: "var(--card-bg)", border: "1px solid rgba(0,201,167,0.2)", backdropFilter: "blur(10px)" }}>
          <div className="flex items-center justify-start gap-2 mb-5 pb-3 border-b" style={{ borderColor: "var(--row-border-color)" }}>
            <Building2 size={16} style={{ color: "#00c9a7" }} />
            <h3 className="font-bold" style={{ color: "var(--text-primary-color)" }}>معلومات المنشأة</h3>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-5">
            <InputField label="اسم المنشأة" value={bizName} onChange={setBizName} placeholder="اسم المنشأة" />
            <InputField label="القطاع التجاري" value={bizSector} onChange={setBizSector} placeholder="القطاع" />
            <InputField label="البريد الإلكتروني" value={bizEmail} onChange={setBizEmail} placeholder="email@example.com" />
            <InputField label="رقم الجوال" value={bizPhone} onChange={setBizPhone} placeholder="+966 5X XXX XXXX" />
          </div>

          <div className="flex justify-start">
            <button
              onClick={handleSaveBizInfo}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all hover:scale-[1.03] hover:-translate-y-0.5"
              style={{ background: bizSaved ? "rgba(0,201,167,0.15)" : "linear-gradient(135deg,#00c9a7,#0d9488)", color: bizSaved ? "#00c9a7" : "#040d1a", border: bizSaved ? "1px solid rgba(0,201,167,0.4)" : "none" }}>
              <Save size={14} />
              {bizSaved ? "✓ تم الحفظ" : "حفظ التغييرات"}
            </button>
          </div>
        </div>

        {/* Language & Region */}
        <SectionCard title="اللغة والمنطقة">
          <SettingRow label="لغة الواجهة" desc="اختر اللغة المفضلة للعرض">
            <select value={lang} onChange={(e) => setLang(e.target.value)} style={selectStyle}>
              <option value="ar">العربية</option>
              <option value="en">English</option>
            </select>
          </SettingRow>
          <SettingRow label="العملة" desc="العملة المستخدمة في عرض الأرقام">
            <select value={currency} onChange={(e) => setCurrency(e.target.value)} style={selectStyle}>
              <option value="sar">ريال سعودي (ر.س)</option>
              <option value="aed">درهم إماراتي (د.إ)</option>
              <option value="usd">دولار أمريكي ($)</option>
            </select>
          </SettingRow>
        </SectionCard>

        {/* Appearance */}
        <SectionCard title="المظهر">
          <SettingRow label="الوضع الليلي" desc="تقليل الإجهاد البصري في الإضاءة الخافتة">
            <Toggle checked={darkMode} onChange={() => setDarkMode(!darkMode)} />
          </SettingRow>
        </SectionCard>

        {/* Notifications */}
        <SectionCard title="الإشعارات">
          <SettingRow label="تنبيهات داخل التطبيق" desc="إشعار فوري عند اكتشاف مخاطر">
            <Toggle checked={notifApp} onChange={() => setNotifApp(!notifApp)} />
          </SettingRow>
          <SettingRow label="تقارير أسبوعية بالبريد" desc="ملخص أسبوعي يُرسل تلقائياً">
            <Toggle checked={notifEmail} onChange={() => setNotifEmail(!notifEmail)} />
          </SettingRow>
          <SettingRow label="تنبيهات SMS" desc="للأحداث الحرجة فقط">
            <Toggle checked={notifSms} onChange={() => setNotifSms(!notifSms)} />
          </SettingRow>
        </SectionCard>

        {/* Security */}
        <SectionCard title="الأمان">
          <SettingRow label="المصادقة الثنائية" desc="طبقة حماية إضافية لحسابك">
            <button
              onClick={() => setTwoFactor(!twoFactor)}
              className="px-4 py-2 rounded-lg text-sm font-bold transition-all hover:scale-[1.03]"
              style={{ background: twoFactor ? "rgba(0,201,167,0.12)" : "var(--select-bg)", color: twoFactor ? "#00c9a7" : "var(--btn-secondary-color)", border: `1px solid ${twoFactor ? "rgba(0,201,167,0.3)" : "var(--btn-secondary-border-color)"}` }}>
              {twoFactor ? "✓ مفعّلة" : "تفعيل"}
            </button>
          </SettingRow>
          <SettingRow label="الجلسات النشطة" desc="عرض ومراقبة أجهزة تسجيل الدخول">
            <button className="px-4 py-2 rounded-lg text-sm transition-all hover:scale-[1.03]" style={{ border: "1px solid var(--btn-secondary-border-color)", color: "var(--btn-secondary-color)" }}>
              عرض
            </button>
          </SettingRow>
          <SettingRow label="تغيير كلمة المرور" desc="يُنصح بالتغيير كل 90 يوماً">
            <button className="px-4 py-2 rounded-lg text-sm transition-all hover:scale-[1.03]" style={{ border: "1px solid var(--btn-secondary-border-color)", color: "var(--btn-secondary-color)" }}>
              تحديث
            </button>
          </SettingRow>
        </SectionCard>

        {/* Delete account — standalone at bottom */}
        <div className="rounded-2xl p-5 flex items-center justify-between" dir="rtl"
          style={{ background: "rgba(239,68,68,0.04)", border: "1px solid rgba(239,68,68,0.15)" }}>
          <button
            onClick={() => setDeleteDialogOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all hover:scale-[1.03] hover:-translate-y-0.5"
            style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.3)" }}>
            <Trash2 size={14} /> حذف الحساب
          </button>
          <div className="text-right">
            <p className="text-sm font-medium" style={{ color: "#ef4444" }}>حذف الحساب</p>
            <p className="text-xs mt-0.5" style={{ color: "#7a92b8" }}>إجراء دائم لا يمكن التراجع عنه</p>
          </div>
        </div>
      </div>

      {/* Delete confirmation dialog */}
      {deleteDialogOpen && (
        <DeleteConfirmDialog
          onConfirm={handleDeleteAccount}
          onCancel={() => setDeleteDialogOpen(false)}
        />
      )}
    </DashboardLayout>
  );
}
