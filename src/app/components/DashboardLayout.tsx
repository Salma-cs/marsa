import { useState } from "react";
import { Link, useLocation } from "react-router";
import { LogOut, Brain, Lightbulb, FileText, Settings, LayoutDashboard, Menu, X } from "lucide-react";

const navItems = [
  { label: "لوحة التحكم", path: "/dashboard", icon: LayoutDashboard },
  { label: "رؤى الذكاء الاصطناعي", path: "/insights", icon: Brain },
  { label: "تفسير القرار", path: "/decision", icon: Lightbulb },
  { label: "التوصيات", path: "/recommendations", icon: FileText },
  { label: "التقرير", path: "/report", icon: FileText },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background" dir="rtl" style={{ fontFamily: "'Tajawal','Inter',sans-serif" }}>
      {/* Top Nav */}
      <nav
        className="sticky top-0 z-50 border-b"
        style={{ background: "var(--nav-bg)", borderColor: "var(--nav-border-color)", backdropFilter: "blur(20px)" }}
      >
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14">

            {/* Logo → back to landing */}
            <Link to="/" className="shrink-0">
              <span className="font-bold text-white text-base hover:text-primary transition-colors" style={{ color: "#00c9a7" }}>مرسى</span>
            </Link>

            {/* Desktop nav links */}
            <div className="hidden md:flex items-center gap-0.5">
              {navItems.map((item) => {
                const active = location.pathname === item.path;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-all whitespace-nowrap"
                    style={{
                      color: active ? "#00c9a7" : "var(--text-muted-color)",
                      background: active ? "rgba(0,201,167,0.1)" : "transparent",
                      fontWeight: active ? 600 : 400,
                    }}
                  >
                    <Icon size={14} />
                    {item.label}
                  </Link>
                );
              })}
            </div>

            {/* Actions: Settings icon + Logout icon */}
            <div className="flex items-center gap-1">
              <Link
                to="/settings"
                title="الإعدادات"
                className="w-9 h-9 flex items-center justify-center rounded-lg transition-all hover:scale-110"
                style={{
                  color: location.pathname === "/settings" ? "#00c9a7" : "var(--text-muted-color)",
                  background: location.pathname === "/settings" ? "rgba(0,201,167,0.1)" : "transparent",
                }}
              >
                <Settings size={17} />
              </Link>
              <Link
                to="/login"
                title="تسجيل الخروج"
                className="w-9 h-9 flex items-center justify-center rounded-lg transition-all hover:scale-110"
                style={{ color: "var(--text-muted-color)" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#ef4444")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted-color)")}
                onClick={() => localStorage.removeItem("isLoggedIn")}
              >
                <LogOut size={17} />
              </Link>
              {/* Mobile hamburger */}
              <button
                className="md:hidden w-9 h-9 flex items-center justify-center rounded-lg"
                style={{ color: "var(--text-muted-color)" }}
                onClick={() => setMenuOpen(!menuOpen)}
              >
                {menuOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile dropdown menu */}
        {menuOpen && (
          <div
            className="md:hidden border-t"
            style={{ borderColor: "var(--nav-border-color)", background: "var(--mobile-nav-bg)" }}
          >
            <div className="max-w-screen-xl mx-auto px-4 py-2 flex flex-col gap-1">
              {navItems.map((item) => {
                const active = location.pathname === item.path;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-all"
                    style={{
                      color: active ? "#00c9a7" : "var(--text-body-color)",
                      background: active ? "rgba(0,201,167,0.1)" : "transparent",
                      fontWeight: active ? 600 : 400,
                    }}
                  >
                    <Icon size={16} style={{ color: active ? "#00c9a7" : "#7a92b8" }} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </nav>

      {/* Page content */}
      <main className="max-w-screen-xl mx-auto px-4 sm:px-6 py-8">
        {children}
      </main>
    </div>
  );
}
