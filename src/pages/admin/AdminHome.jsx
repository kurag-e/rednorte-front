import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import { adminRedService } from "../../api/adminRedService";
import { gestionClinicaService } from "../../api/gestionClinicaService";
import { authService } from "../../api/authService";
import {
  Users, UserCheck, Hospital, Activity, Clock,
  AlertCircle, RefreshCw, BarChart2, Layers
} from "lucide-react";

function KpiCard({ label, value, sub, icon: Icon, accentColor = "#DC2626" }) {
  return (
    <div className="rounded-xl p-5 flex flex-col gap-3"
      style={{ background: "#FFFFFF", boxShadow: "0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)", border: "1px solid rgba(0,0,0,0.06)" }}>
      <div className="flex items-start justify-between">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: `${accentColor}12` }}>
          <Icon size={20} color={accentColor} />
        </div>
      </div>
      <div>
        <div style={{ fontSize: "1.875rem", fontWeight: 700, color: "#1F2937", lineHeight: 1.1 }}>{value}</div>
        <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "#6B7280", marginTop: "2px" }}>{label}</div>
        <div style={{ fontSize: "0.72rem", color: "#9CA3AF", marginTop: "2px" }}>{sub}</div>
      </div>
    </div>
  );
}

export default function AdminHome() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    centros: 0, especialidades: 0, pacientesEspera: 0, cuposDisponibles: 0, usuarios: 0,
  });
  const [loading, setLoading] = useState(true);
  const nombre = user?.profile?.nombres || user?.rut_login || "Administrador";
  const hoy = new Date().toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric" });

  const cargar = async () => {
    setLoading(true);
    try {
      const [centros, especialidades, pacientes, cupos, usuarios] = await Promise.all([
        adminRedService.listarCentros(),
        adminRedService.listarEspecialidades(),
        gestionClinicaService.listarPacientesEspera(),
        gestionClinicaService.listarCupos(),
        authService.listUsers(),
      ]);
      setStats({
        centros: centros.length,
        especialidades: especialidades.length,
        pacientesEspera: pacientes.filter(p => p.estado === "EN_ESPERA").length,
        cuposDisponibles: cupos.filter(c => c.estado === "DISPONIBLE").length,
        usuarios: usuarios.length,
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { cargar(); }, []);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#1F2937", margin: 0 }}>Panel Regional</h1>
          <p style={{ color: "#6B7280", fontSize: "0.875rem", marginTop: "4px" }}>
            {nombre} · Red de Salud del Norte · {hoy}
          </p>
        </div>
        <button onClick={cargar}
          className="flex items-center gap-2 px-4 py-2 rounded-xl"
          style={{ background: "#DC2626", color: "#FFFFFF", fontWeight: 600, fontSize: "0.8rem", border: "none", cursor: "pointer" }}>
          <RefreshCw size={14} /> Actualizar
        </button>
      </div>

      {/* Alertas dinámicas */}
      {stats.pacientesEspera > 0 && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-4"
          style={{ background: "#FEF3C7", border: "1px solid #FCD34D" }}>
          <AlertCircle size={16} color="#D97706" />
          <span style={{ fontSize: "0.875rem", color: "#92400E" }}>
            <strong>{stats.pacientesEspera}</strong> pacientes en lista de espera sin asignación
          </span>
        </div>
      )}

      {stats.cuposDisponibles > 0 && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-6"
          style={{ background: "#D1FAE5", border: "1px solid #6EE7B7" }}>
          <AlertCircle size={16} color="#10B981" />
          <span style={{ fontSize: "0.875rem", color: "#065F46" }}>
            <strong>{stats.cuposDisponibles}</strong> cupos disponibles para asignación
          </span>
        </div>
      )}

      {/* KPIs reales */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <KpiCard label="Usuarios registrados" value={loading ? "..." : stats.usuarios} sub="En el sistema" icon={Users} accentColor="#DC2626" />
        <KpiCard label="Centros de salud" value={loading ? "..." : stats.centros} sub="En la red" icon={Hospital} accentColor="#10B981" />
        <KpiCard label="Especialidades" value={loading ? "..." : stats.especialidades} sub="Disponibles" icon={Layers} accentColor="#3B82F6" />
        <KpiCard label="En lista de espera" value={loading ? "..." : stats.pacientesEspera} sub="Pendientes" icon={Clock} accentColor="#F59E0B" />
        <KpiCard label="Cupos disponibles" value={loading ? "..." : stats.cuposDisponibles} sub="Sin asignar" icon={Activity} accentColor="#10B981" />
      </div>

      {/* Acceso rápido */}
      <div>
        <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#1F2937", margin: "0 0 16px" }}>Acceso rápido</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Gestión usuarios", icon: Users, path: "/admin/gestion-usuarios", count: loading ? "..." : stats.usuarios, color: "#DC2626" },
            { label: "Centros de salud", icon: Hospital, path: "/admin/centros", count: loading ? "..." : stats.centros, color: "#10B981" },
            { label: "Especialidades", icon: BarChart2, path: "/admin/especialidades", count: loading ? "..." : stats.especialidades, color: "#3B82F6" },
            { label: "Gestión clínica", icon: Activity, path: "/admin/clinica", count: loading ? "..." : `${stats.pacientesEspera} en espera`, color: "#F59E0B" },
          ].map(({ label, icon: Icon, path, count, color }) => (
            <button key={label} onClick={() => navigate(path)}
              className="rounded-xl p-5 text-left transition-all"
              style={{ background: "#FFFFFF", border: "1px solid rgba(0,0,0,0.06)", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", cursor: "pointer" }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.1)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.06)"; }}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                style={{ background: `${color}15` }}>
                <Icon size={20} color={color} />
              </div>
              <div style={{ fontWeight: 700, fontSize: "1.25rem", color: "#1F2937" }}>{count}</div>
              <div style={{ fontSize: "0.8rem", color: "#6B7280", marginTop: "2px" }}>{label}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
