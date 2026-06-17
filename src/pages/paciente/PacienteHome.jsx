import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import { gestionClinicaService } from "../../api/gestionClinicaService";
import {
  FileText, Clock, Bell, AlertCircle, Heart,
  ChevronRight, ArrowRight, Calendar, Activity,
  TrendingUp, Phone
} from "lucide-react";

function Badge({ label, color }) {
  const configs = {
    green:  { bg: "#D1FAE5", text: "#065F46" },
    red:    { bg: "#FEE2E2", text: "#991B1B" },
    yellow: { bg: "#FEF3C7", text: "#92400E" },
    blue:   { bg: "#DBEAFE", text: "#1E40AF" },
    gray:   { bg: "#F3F4F6", text: "#374151" },
  };
  const cfg = configs[color] ?? configs.gray;
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full"
      style={{ background: cfg.bg, color: cfg.text, fontSize: "0.72rem", fontWeight: 600 }}>
      {label}
    </span>
  );
}

function KpiCard({ label, value, sub, trend, icon: Icon, accentColor = "#DC2626" }) {
  const positive = trend && !trend.startsWith("-");
  return (
    <div className="rounded-xl p-5 flex flex-col gap-3"
      style={{ background: "#FFFFFF", boxShadow: "0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)", border: "1px solid rgba(0,0,0,0.06)" }}>
      <div className="flex items-start justify-between">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: `${accentColor}12` }}>
          <Icon size={20} color={accentColor} />
        </div>
        {trend && (
          <span className="px-2 py-0.5 rounded-full"
            style={{ fontSize: "0.72rem", fontWeight: 600, background: positive ? "#D1FAE5" : "#FEE2E2", color: positive ? "#065F46" : "#991B1B" }}>
            {positive ? "↑" : "↓"} {trend}
          </span>
        )}
      </div>
      <div>
        <div style={{ fontSize: "1.875rem", fontWeight: 700, color: "#1F2937", lineHeight: 1.1 }}>{value}</div>
        <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "#6B7280", marginTop: "2px" }}>{label}</div>
        <div style={{ fontSize: "0.72rem", color: "#9CA3AF", marginTop: "2px" }}>{sub}</div>
      </div>
    </div>
  );
}

const estadoColor = (estado) => {
  if (!estado) return "gray";
  const e = estado.toUpperCase();
  if (e === "ASIGNADO") return "green";
  if (e === "EN_ESPERA") return "yellow";
  return "gray";
};

export default function PacienteHome() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showAlert, setShowAlert] = useState(true);
  const [solicitudes, setSolicitudes] = useState([]);
  const [cupos, setCupos] = useState([]);
  const [loading, setLoading] = useState(true);

  const rut = user?.profile?.rut || user?.rut_login;
  const nombre = user?.profile?.nombres || "Paciente";
  const hoy = new Date().toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  useEffect(() => {
    const cargar = async () => {
      try {
        const [pacientes, cupосData] = await Promise.all([
          gestionClinicaService.listarPacientesEspera(),
          gestionClinicaService.listarCupos(),
        ]);
        // Filtrar por RUT del paciente actual
        const misSolicitudes = pacientes.filter(p =>
          p.rut?.replace(/\./g, "").replace(/-/g, "").toUpperCase() ===
          rut?.replace(/\./g, "").replace(/-/g, "").toUpperCase()
        );
        setSolicitudes(misSolicitudes);
        setCupos(cupосData.filter(c => c.estado === "DISPONIBLE"));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    cargar();
  }, [rut]);

  const hayCitaDisponible = cupos.length > 0;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {showAlert && hayCitaDisponible && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-6"
          style={{ background: "#FEF3C7", border: "1px solid #FCD34D" }}>
          <AlertCircle size={18} color="#D97706" />
          <span style={{ fontSize: "0.875rem", color: "#92400E", fontWeight: 500, flex: 1 }}>
            Hay {cupos.length} hora(s) disponible(s) en el sistema —{" "}
            <button onClick={() => navigate("/paciente/solicitar-hora")}
              style={{ color: "#B45309", fontWeight: 700, textDecoration: "underline", border: "none", background: "none", cursor: "pointer" }}>
              Revisar ahora
            </button>
          </span>
          <button onClick={() => setShowAlert(false)}
            style={{ color: "#9CA3AF", background: "none", border: "none", cursor: "pointer", fontSize: "1rem" }}>×</button>
        </div>
      )}

      <div className="mb-6">
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#1F2937", margin: 0 }}>
          Bienvenido/a, {nombre}
        </h1>
        <p style={{ color: "#6B7280", fontSize: "0.875rem", marginTop: "4px", textTransform: "capitalize" }}>
          {hoy}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <KpiCard label="Solicitudes activas" value={loading ? "..." : solicitudes.length} sub="En seguimiento" icon={FileText} accentColor="#DC2626" />
        <KpiCard label="Horas disponibles" value={loading ? "..." : cupos.length} sub="En la red" icon={TrendingUp} accentColor="#F59E0B" />
        <KpiCard label="Estado" value={solicitudes.length > 0 ? "En espera" : "Sin solicitudes"} sub="Lista de espera" icon={Calendar} accentColor="#3B82F6" />
        <KpiCard label="Cupos libres" value={loading ? "..." : cupos.length} sub="Disponibles ahora" icon={Activity} accentColor="#10B981" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl p-5"
          style={{ background: "#FFFFFF", boxShadow: "0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)", border: "1px solid rgba(0,0,0,0.06)" }}>
          <div className="flex items-start justify-between mb-5">
            <div>
              <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#1F2937", margin: 0 }}>Mis solicitudes en lista de espera</h2>
              <p style={{ fontSize: "0.8rem", color: "#9CA3AF", margin: "2px 0 0" }}>Estado actual de tus derivaciones</p>
            </div>
            <button onClick={() => navigate("/paciente/estado-atencion")}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg"
              style={{ fontSize: "0.8rem", color: "#DC2626", fontWeight: 600, border: "1px solid #DC2626", background: "none", cursor: "pointer" }}>
              Ver todas <ChevronRight size={14} />
            </button>
          </div>

          {loading ? (
            <div className="space-y-3 animate-pulse">
              {[1,2,3].map(i => <div key={i} className="h-16 rounded-xl" style={{ background: "#F3F4F6" }} />)}
            </div>
          ) : solicitudes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4" style={{ background: "#F3F4F6" }}>
                <Clock size={24} color="#9CA3AF" />
              </div>
              <div style={{ fontWeight: 600, color: "#374151" }}>Sin solicitudes activas</div>
              <div style={{ fontSize: "0.8rem", color: "#9CA3AF", marginTop: "4px" }}>
                Solicita una hora médica para aparecer en lista de espera
              </div>
              <button onClick={() => navigate("/paciente/solicitar-hora")}
                className="mt-4 px-4 py-2 rounded-xl"
                style={{ background: "#DC2626", color: "#FFFFFF", fontWeight: 600, fontSize: "0.8rem", border: "none", cursor: "pointer" }}>
                Solicitar hora
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {solicitudes.map((sol, idx) => (
                <div key={sol.id}
                  className="flex items-center gap-4 p-3 rounded-xl cursor-pointer transition-all"
                  style={{ border: "1px solid #F3F4F6" }}
                  onClick={() => navigate("/paciente/estado-atencion")}
                  onMouseEnter={e => (e.currentTarget.style.background = "#FAFAFA")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: "#FEF2F2" }}>
                    <Heart size={18} color="#DC2626" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div style={{ fontWeight: 600, fontSize: "0.875rem", color: "#1F2937" }}>{sol.especialidad}</div>
                    <div style={{ fontSize: "0.75rem", color: "#6B7280" }}>
                      {sol.hospitalReferencia} · Prioridad {sol.nivelUrgencia}/5
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <Badge label={sol.estado?.replace("_", " ")} color={estadoColor(sol.estado)} />
                    <div style={{ fontSize: "0.7rem", color: "#9CA3AF", marginTop: "4px" }}>
                      Puntaje: {sol.puntajePrioridad}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-xl p-5"
            style={{ background: "#FFFFFF", boxShadow: "0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)", border: "1px solid rgba(0,0,0,0.06)" }}>
            <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#1F2937", margin: "0 0 16px" }}>Acciones rápidas</h2>
            <div className="space-y-2">
              {[
                { label: "Ver historia clínica", icon: FileText, path: "/paciente/historia-clinica", highlight: false },
                { label: hayCitaDisponible ? `Ver ${cupos.length} hora(s) disponible(s)` : "Solicitar hora médica", icon: Bell, path: "/paciente/solicitar-hora", highlight: hayCitaDisponible },
                { label: "Lista de espera", icon: Clock, path: "/paciente/estado-atencion", highlight: false },
              ].map(({ label, icon: Icon, path, highlight }) => (
                <button key={path} onClick={() => navigate(path)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all"
                  style={{
                    border: highlight ? "1px solid #FCD34D" : "1px solid #F3F4F6",
                    background: highlight ? "#FFFBEB" : "transparent",
                    cursor: "pointer", color: "#374151",
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = "#FAFAFA")}
                  onMouseLeave={e => (e.currentTarget.style.background = highlight ? "#FFFBEB" : "transparent")}>
                  <Icon size={16} color={highlight ? "#D97706" : "#6B7280"} />
                  <span style={{ fontSize: "0.8rem", fontWeight: highlight ? 600 : 400, flex: 1 }}>{label}</span>
                  <ArrowRight size={14} color="#9CA3AF" />
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl p-5"
            style={{ background: "linear-gradient(135deg, #DC2626 0%, #B91C1C 100%)" }}>
            <div style={{ fontWeight: 700, color: "#FFFFFF", fontSize: "0.9rem", marginBottom: "4px" }}>
              ¿Necesitas ayuda?
            </div>
            <p style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.75)", lineHeight: 1.5, marginBottom: "12px" }}>
              Contacta a tu centro de salud o llama a la línea de atención.
            </p>
            <a href="tel:6003607777"
              style={{ fontSize: "0.8rem", fontWeight: 700, color: "#FFFFFF", display: "flex", alignItems: "center", gap: "6px", textDecoration: "none" }}>
              <Phone size={14} /> 600 360 7777
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}