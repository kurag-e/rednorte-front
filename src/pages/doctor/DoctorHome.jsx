import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "../../auth/AuthContext";
import { gestionClinicaService } from "../../api/gestionClinicaService";
import {
  Calendar, Users, Clock, AlertCircle, ArrowRight, UserCheck
} from "lucide-react";

function KpiCard({ label, value, sub, trend, icon: Icon, accentColor = "#3B82F6" }) {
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

function PriorityChip({ priority }) {
  const map = {
    Urgente: { bg: "#FEE2E2", text: "#B91C1C", dot: "#DC2626" },
    Alta:    { bg: "#FEF3C7", text: "#92400E", dot: "#F59E0B" },
    Media:   { bg: "#DBEAFE", text: "#1E40AF", dot: "#3B82F6" },
    Baja:    { bg: "#F3F4F6", text: "#374151", dot: "#9CA3AF" },
  };
  const cfg = map[priority] ?? map.Baja;
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full"
      style={{ background: cfg.bg, color: cfg.text, fontSize: "0.72rem", fontWeight: 600 }}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: cfg.dot }} />
      {priority}
    </span>
  );
}

export default function DoctorHome() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cupos, setCupos] = useState([]);
  const [pacientes, setPacientes] = useState([]);
  const [loading, setLoading] = useState(true);

  const nombre = user?.profile?.nombres || "Doctor";
  const apellido = user?.profile?.apellidos || "";
  const hoy = new Date().toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  useEffect(() => {
    const cargar = async () => {
      try {
        const [c, p] = await Promise.all([
          gestionClinicaService.listarCupos(),
          gestionClinicaService.listarPacientesEspera(),
        ]);
        setCupos(c);
        setPacientes(p);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    cargar();
  }, []);

  const cuposHoy = cupos.filter(c => {
    if (!c.fechaHora) return false;
    const fecha = new Date(c.fechaHora).toDateString();
    return fecha === new Date().toDateString();
  });

  const enEspera = pacientes.filter(p => p.estado === "EN_ESPERA");
  const asignados = pacientes.filter(p => p.estado === "ASIGNADO");
  const cuposDisponibles = cupos.filter(c => c.estado === "DISPONIBLE");

  const estadoBadge = (estado) => {
    const map = {
      "DISPONIBLE": { bg: "#D1FAE5", text: "#065F46", label: "Disponible" },
      "RESERVADO":  { bg: "#DBEAFE", text: "#1E40AF", label: "Reservado" },
      "CANCELADO":  { bg: "#FEE2E2", text: "#991B1B", label: "Cancelado" },
    };
    const cfg = map[estado] || { bg: "#F3F4F6", text: "#374151", label: estado };
    return (
      <span className="px-2 py-0.5 rounded-full"
        style={{ background: cfg.bg, color: cfg.text, fontSize: "0.7rem", fontWeight: 600 }}>
        {cfg.label}
      </span>
    );
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#1F2937", margin: 0 }}>Panel Clínico</h1>
        <p style={{ color: "#6B7280", fontSize: "0.875rem", marginTop: "4px", textTransform: "capitalize" }}>
          {nombre} {apellido} · {hoy}
        </p>
      </div>

      {cuposDisponibles.length > 0 && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-6"
          style={{ background: "#D1FAE5", border: "1px solid #6EE7B7" }}>
          <AlertCircle size={18} color="#10B981" />
          <span style={{ fontSize: "0.875rem", color: "#065F46", fontWeight: 500 }}>
            {cuposDisponibles.length} cupo(s) disponibles para reasignación.{" "}
            <button onClick={() => navigate("/doctor/agenda")}
              style={{ color: "#065F46", fontWeight: 700, textDecoration: "underline", border: "none", background: "none", cursor: "pointer" }}>
              Ver agenda
            </button>
          </span>
        </div>
      )}

      {/* KPIs reales */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <KpiCard label="Cupos hoy" value={loading ? "..." : cuposHoy.length} sub="Programados" icon={Calendar} accentColor="#3B82F6" />
        <KpiCard label="En lista de espera" value={loading ? "..." : enEspera.length} sub="Pendientes" icon={Users} accentColor="#DC2626" />
        <KpiCard label="Asignados" value={loading ? "..." : asignados.length} sub="Con hora" icon={Clock} accentColor="#F59E0B" />
        <KpiCard label="Cupos disponibles" value={loading ? "..." : cuposDisponibles.length} sub="Sin asignar" icon={UserCheck} accentColor="#10B981" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cupos del día */}
        <div className="lg:col-span-2 rounded-xl p-5"
          style={{ background: "#FFFFFF", boxShadow: "0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)", border: "1px solid rgba(0,0,0,0.06)" }}>
          <div className="flex items-start justify-between mb-5">
            <div>
              <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#1F2937", margin: 0 }}>Cupos de hoy</h2>
              <p style={{ fontSize: "0.8rem", color: "#9CA3AF", margin: "2px 0 0" }}>Agenda del día actual</p>
            </div>
            <button onClick={() => navigate("/doctor/agenda")}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg"
              style={{ fontSize: "0.8rem", color: "#3B82F6", fontWeight: 600, border: "1px solid #3B82F6", background: "none", cursor: "pointer" }}>
              Ver agenda completa
            </button>
          </div>

          {loading ? (
            <div className="animate-pulse space-y-3">
              {[1,2,3].map(i => <div key={i} className="h-16 rounded-xl" style={{ background: "#F3F4F6" }} />)}
            </div>
          ) : cuposHoy.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4" style={{ background: "#F3F4F6" }}>
                <Calendar size={24} color="#9CA3AF" />
              </div>
              <div style={{ fontWeight: 600, color: "#374151" }}>Sin cupos para hoy</div>
              <div style={{ fontSize: "0.8rem", color: "#9CA3AF", marginTop: "4px" }}>
                Crea cupos desde la agenda
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {cuposHoy.map(c => (
                <div key={c.id}
                  className="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all"
                  style={{ border: "1px solid #F3F4F6" }}
                  onClick={() => navigate("/doctor/agenda")}
                  onMouseEnter={e => (e.currentTarget.style.background = "#FAFAFA")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                  <div className="text-center flex-shrink-0 w-14">
                    <div style={{ fontSize: "0.875rem", fontWeight: 700, color: "#1F2937" }}>
                      {new Date(c.fechaHora).toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
                  <div className="w-px h-8 flex-shrink-0" style={{ background: "#E5E7EB" }} />
                  <div className="flex-1 min-w-0">
                    <div style={{ fontWeight: 600, fontSize: "0.875rem", color: "#1F2937" }}>{c.especialidad}</div>
                    <div style={{ fontSize: "0.75rem", color: "#6B7280" }}>{c.hospital}</div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {estadoBadge(c.estado)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Acciones rápidas + resumen */}
        <div className="space-y-4">
          <div className="rounded-xl p-5"
            style={{ background: "#FFFFFF", boxShadow: "0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)", border: "1px solid rgba(0,0,0,0.06)" }}>
            <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#1F2937", margin: "0 0 16px" }}>Acciones rápidas</h2>
            {[
              { label: "Ver agenda completa", icon: Calendar, path: "/doctor/agenda", color: "#3B82F6", highlight: false },
              { label: "Lista de pacientes", icon: Users, path: "/doctor/lista-espera", color: "#DC2626", highlight: false },
              { label: `Reasignaciones (${cuposDisponibles.length})`, icon: AlertCircle, path: "/doctor/derivaciones", color: "#F59E0B", highlight: cuposDisponibles.length > 0 },
            ].map(({ label, icon: Icon, path, color, highlight }) => (
              <button key={path} onClick={() => navigate(path)}
                className="w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all mb-1"
                style={{
                  border: highlight ? `1px solid ${color}40` : "1px solid #F3F4F6",
                  background: highlight ? `${color}08` : "transparent",
                  cursor: "pointer",
                }}
                onMouseEnter={e => (e.currentTarget.style.background = "#FAFAFA")}
                onMouseLeave={e => (e.currentTarget.style.background = highlight ? `${color}08` : "transparent")}>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: `${color}15` }}>
                  <Icon size={15} color={color} />
                </div>
                <span style={{ fontSize: "0.8rem", fontWeight: highlight ? 700 : 500, color: "#374151", flex: 1 }}>{label}</span>
                <ArrowRight size={14} color="#9CA3AF" />
              </button>
            ))}
          </div>

          <div className="rounded-xl p-5" style={{ background: "#1E3A5F", border: "1px solid rgba(255,255,255,0.1)" }}>
            <div style={{ fontWeight: 700, color: "#FFFFFF", fontSize: "0.9rem", marginBottom: "4px" }}>Resumen de la red</div>
            <div className="grid grid-cols-2 gap-3 mt-3">
              {[
                { label: "Total pacientes", value: loading ? "..." : pacientes.length },
                { label: "En espera", value: loading ? "..." : enEspera.length },
                { label: "Asignados", value: loading ? "..." : asignados.length },
                { label: "Cupos disponibles", value: loading ? "..." : cuposDisponibles.length },
              ].map(({ label, value }) => (
                <div key={label}>
                  <div style={{ fontSize: "1.25rem", fontWeight: 700, color: "#60A5FA" }}>{value}</div>
                  <div style={{ fontSize: "0.7rem", color: "#93C5FD" }}>{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}