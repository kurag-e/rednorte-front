import { useState, useEffect } from "react";
import { Link, Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { gestionClinicaService } from "../api/gestionClinicaService";
import {
  Home, Calendar, Users, AlertCircle, Stethoscope,
  LogOut, Menu, X, ChevronRight
} from "lucide-react";

export default function DoctorLayout() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [enEspera, setEnEspera] = useState(0);

  useEffect(() => {
    const cargar = async () => {
      try {
        const pacientes = await gestionClinicaService.listarPacientesEspera();
        setEnEspera(pacientes.filter(p => p.estado === "EN_ESPERA").length);
      } catch { }
    };
    cargar();
  }, []);

  const NAV_ITEMS = [
    { path: "/doctor", label: "Panel Clínico", icon: Home, exact: true },
    { path: "/doctor/agenda", label: "Agenda Diaria", icon: Calendar },
    { path: "/doctor/lista-espera", label: "Lista de Espera", icon: Users },
    { path: "/doctor/derivaciones", label: "Derivaciones", icon: AlertCircle, badge: enEspera },
    { path: "/doctor/ficha-medica", label: "Ficha Médica", icon: Stethoscope },
  ];

  const handleLogout = () => { logout(); navigate("/login"); };

  const isActive = (item) => item.exact
    ? location.pathname === item.path
    : location.pathname.startsWith(item.path);

  const nombre = user?.profile?.nombres || user?.rut_login || "Doctor";
  const apellido = user?.profile?.apellidos || "";
  const iniciales = (nombre[0] || "D") + (apellido[0] || "");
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
            style={{ background: "#DBEAFE20" }}>
            <div className="w-2 h-2 rounded-full" style={{ background: "#3B82F6" }} />
            <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "#3B82F6", letterSpacing: "0.06em" }}>
              MÉDICO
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
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mb-0.5 transition-all"
                style={{
                  background: active ? "#3B82F612" : "transparent",
                  color: active ? "#3B82F6" : "#4B5563",
                  fontWeight: active ? 600 : 400,
                  fontSize: "0.875rem",
                  textDecoration: "none",
                  display: "flex",
                }}>
                <Icon size={17} />
                <span className="flex-1">{item.label}</span>
                {item.badge > 0 && (
                  <span className="w-5 h-5 rounded-full text-white flex items-center justify-center"
                    style={{ background: "#DC2626", fontSize: "0.65rem", fontWeight: 700 }}>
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
              style={{ background: "#3B82F6", fontSize: "0.75rem", fontWeight: 700 }}>
              {iniciales.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "#1F2937", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {nombre} {apellido}
              </div>
              <div style={{ fontSize: "0.7rem", color: "#9CA3AF" }}>Médico</div>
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
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-white"
            style={{ background: "#3B82F6", fontSize: "0.75rem", fontWeight: 700, flexShrink: 0 }}>
            {iniciales.toUpperCase()}
          </div>
        </header>
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}