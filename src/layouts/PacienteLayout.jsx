import { useState, useEffect } from "react";
import { Link, Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { portalPacienteService } from "../api/portalPacienteService";
import {
  Home, FileText, Clock, Bell, User, LogOut, Menu, X,
  ChevronRight, KeyRound
} from "lucide-react";

export default function PacienteLayout() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [noLeidas, setNoLeidas] = useState(0);

  useEffect(() => {
    const cargar = async () => {
      try {
        const data = await portalPacienteService.listarNotificaciones();
        setNoLeidas(data.filter(n => !n.leida).length);
      } catch { }
    };
    cargar();
    const interval = setInterval(cargar, 30000);
    return () => clearInterval(interval);
  }, []);

  const NAV_ITEMS = [
    { path: "/paciente", label: "Mi Panel", icon: Home, exact: true },
    { path: "/paciente/historia-clinica", label: "Historia Clínica", icon: FileText },
    { path: "/paciente/estado-atencion", label: "Lista de Espera", icon: Clock },
    { path: "/paciente/solicitar-hora", label: "Solicitar Hora", icon: Bell },
    { path: "/paciente/notificaciones", label: "Notificaciones", icon: Bell, badge: noLeidas },
    { path: "/paciente/perfil", label: "Mi Perfil", icon: User },
    { path: "/paciente/cambiar-password", label: "Cambiar Contraseña", icon: KeyRound },
  ];

  const handleLogout = () => { logout(); navigate("/login"); };

  const isActive = (item) => item.exact
    ? location.pathname === item.path
    : location.pathname.startsWith(item.path);

  const nombre = user?.profile?.nombres || user?.rut_login || "Paciente";
  const apellido = user?.profile?.apellidos || "";
  const iniciales = (nombre[0] || "P") + (apellido[0] || "");
  const currentLabel = NAV_ITEMS.find(i => isActive(i))?.label ?? "Panel";

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "#F9FAFB" }}>
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden"
          style={{ background: "rgba(0,0,0,0.4)" }}
          onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`fixed lg:static inset-y-0 left-0 z-50 lg:z-auto flex flex-col transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
        style={{ width: "256px", background: "#FFFFFF", borderRight: "1px solid rgba(0,0,0,0.07)", flexShrink: 0 }}>

        <div className="flex items-center justify-between p-5"
          style={{ borderBottom: "1px solid rgba(0,0,0,0.06)" }}>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white"
              style={{ background: "#DC2626", fontWeight: 700, fontSize: "0.8rem" }}>RN</div>
            <span style={{ fontWeight: 700, fontSize: "1rem", color: "#1F2937" }}>RedNorte</span>
          </div>
          <button className="lg:hidden" onClick={() => setSidebarOpen(false)}>
            <X size={20} color="#6B7280" />
          </button>
        </div>

        <div className="px-4 py-3">
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg"
            style={{ background: "#D1FAE510" }}>
            <div className="w-2 h-2 rounded-full" style={{ background: "#10B981" }} />
            <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "#10B981", letterSpacing: "0.06em" }}>
              PACIENTE
            </span>
          </div>
        </div>

        <nav className="flex-1 px-3 pb-4 overflow-y-auto">
          <div style={{ fontSize: "0.65rem", fontWeight: 700, color: "#9CA3AF", letterSpacing: "0.1em", padding: "8px 12px 6px" }}>
            NAVEGACIÓN
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item);
            return (
              <Link key={item.path} to={item.path}
                onClick={() => setSidebarOpen(false)}
                style={{
                  background: active ? "#10B98112" : "transparent",
                  color: active ? "#10B981" : "#4B5563",
                  fontWeight: active ? 600 : 400,
                  fontSize: "0.875rem",
                  textDecoration: "none",
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  marginBottom: "2px",
                }}>
                <Icon size={17} />
                <span style={{ flex: 1 }}>{item.label}</span>
                {item.badge > 0 && (
                  <span style={{ minWidth: "20px", height: "20px", borderRadius: "999px", background: "#DC2626", color: "#FFFFFF", fontSize: "0.65rem", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 4px" }}>
                    {item.badge}
                  </span>
                )}
                {active && <ChevronRight size={14} />}
              </Link>
            );
          })}
        </nav>

        <div className="p-4" style={{ borderTop: "1px solid rgba(0,0,0,0.06)" }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-white flex-shrink-0"
              style={{ background: "#10B981", fontSize: "0.75rem", fontWeight: 700 }}>
              {iniciales.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "#1F2937", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {nombre} {apellido}
              </div>
              <div style={{ fontSize: "0.7rem", color: "#9CA3AF", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {user?.email || user?.rut_login}
              </div>
            </div>
            <button onClick={handleLogout} style={{ color: "#9CA3AF", background: "none", border: "none", cursor: "pointer" }}>
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="flex items-center gap-4 px-5 py-3 flex-shrink-0"
          style={{ background: "#FFFFFF", borderBottom: "1px solid rgba(0,0,0,0.07)", height: "60px" }}>
          <button className="lg:hidden" onClick={() => setSidebarOpen(true)}>
            <Menu size={22} color="#6B7280" />
          </button>
          <div className="flex items-center gap-1.5 flex-1">
            <span style={{ fontSize: "0.8rem", color: "#9CA3AF" }}>RedNorte</span>
            <ChevronRight size={14} color="#D1D5DB" />
            <span style={{ fontSize: "0.875rem", fontWeight: 600, color: "#1F2937" }}>{currentLabel}</span>
          </div>
          <div style={{ position: "relative" }}>
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-white"
              style={{ background: "#10B981", fontSize: "0.75rem", fontWeight: 700 }}>
              {iniciales.toUpperCase()}
            </div>
            {noLeidas > 0 && (
              <div style={{ position: "absolute", top: "-2px", right: "-2px", width: "14px", height: "14px", borderRadius: "50%", background: "#DC2626", border: "2px solid #FFFFFF", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{ fontSize: "0.55rem", fontWeight: 700, color: "#FFFFFF" }}>{noLeidas}</span>
              </div>
            )}
          </div>
        </header>
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
