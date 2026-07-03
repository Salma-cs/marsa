import { useState, useEffect } from "react";
import DashboardLayout from "../components/DashboardLayout";
import { Globe, Moon, Bell, BellOff, MessageSquare, Lock, Monitor, Trash2, Download, Shield } from "lucide-react";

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

export default function Settings() {
  const [lang, setLang] = useState("ar");
  const [currency, setCurrency] = useState("sar");
  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.remove("light-mode");
    } else {
      document.documentElement.classList.add("light-mode");
    }
    return () => {
      document.documentElement.classList.remove("light-mode");
    };
  }, [darkMode]);
  const [notifApp, setNotifApp] = useState(true);
  const [notifEmail, setNotifEmail] = useState(false);
  const [notifSms, setNotifSms] = useState(true);
  const [demoData, setDemoData] = useState(true);
  const [twoFactor, setTwoFactor] = useState(false);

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
              className="px-4 py-2 rounded-lg text-sm font-bold transition-all"
              style={{ background: twoFactor ? "rgba(0,201,167,0.12)" : "var(--select-bg)", color: twoFactor ? "#00c9a7" : "var(--btn-secondary-color)", border: `1px solid ${twoFactor ? "rgba(0,201,167,0.3)" : "var(--btn-secondary-border-color)"}` }}>
              {twoFactor ? "✓ مفعّلة" : "تفعيل"}
            </button>
          </SettingRow>
          <SettingRow label="الجلسات النشطة" desc="عرض ومراقبة أجهزة تسجيل الدخول">
            <button className="px-4 py-2 rounded-lg text-sm transition-all" style={{ border: "1px solid var(--btn-secondary-border-color)", color: "var(--btn-secondary-color)" }}>
              عرض
            </button>
          </SettingRow>
          <SettingRow label="تغيير كلمة المرور" desc="يُنصح بالتغيير كل 90 يوماً">
            <button className="px-4 py-2 rounded-lg text-sm transition-all" style={{ border: "1px solid var(--btn-secondary-border-color)", color: "var(--btn-secondary-color)" }}>
              تحديث
            </button>
          </SettingRow>
        </SectionCard>

        {/* Data */}
        <SectionCard title="البيانات">
          <SettingRow label="بيانات تجريبية" desc="تشغيل/إيقاف وضع البيانات التجريبية">
            <Toggle checked={demoData} onChange={() => setDemoData(!demoData)} />
          </SettingRow>
          <SettingRow label="تصدير البيانات" desc="تنزيل بياناتك كاملة بصيغة CSV">
            <button className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-bold transition-all" style={{ background: "rgba(0,201,167,0.1)", color: "#00c9a7", border: "1px solid rgba(0,201,167,0.25)" }}>
              <Download size={14} /> تصدير
            </button>
          </SettingRow>
          <SettingRow label="حذف الحساب" desc="إجراء لا يمكن التراجع عنه">
            <button className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-bold transition-all" style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.25)" }}>
              <Trash2 size={14} /> حذف
            </button>
          </SettingRow>
        </SectionCard>
      </div>
    </DashboardLayout>
  );
}
