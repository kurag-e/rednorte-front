import { useState, useEffect } from "react";
import { portalPacienteService } from "../../api/portalPacienteService";
import { Bell, CheckCircle, Calendar, AlertCircle, Clock, RefreshCw, X } from "lucide-react";

const TIPO_CONFIG = {
  REASIGNACION: { icon: Calendar, color: "#10B981", bg: "#D1FAE5", label: "Reasignación de hora" },
  CANCELACION:  { icon: X,        color: "#DC2626", bg: "#FEE2E2", label: "Cancelación de cita" },
  RECORDATORIO: { icon: Clock,    color: "#3B82F6", bg: "#DBEAFE", label: "Recordatorio" },
  RESULTADO:    { icon: CheckCircle, color: "#8B5CF6", bg: "#EDE9FE", label: "Resultado disponible" },
  GENERAL:      { icon: Bell,     color: "#6B7280", bg: "#F3F4F6", label: "General" },
};

export default function Notificaciones() {
  const [notificaciones, setNotificaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const cargar = async () => {
    setLoading(true);
    try {
      const data = await portalPacienteService.listarNotificaciones();
      setNotificaciones(data);
    } catch {
      setError("No se pudieron cargar las notificaciones.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { cargar(); }, []);

  const marcarLeida = async (id) => {
    try {
      await portalPacienteService.marcarLeida(id);
      setNotificaciones(prev => prev.map(n => n.id === id ? { ...n, leida: true } : n));
    } catch { }
  };

  const marcarTodas = async () => {
    try {
      await portalPacienteService.marcarTodasLeidas();
      setNotificaciones(prev => prev.map(n => ({ ...n, leida: true })));
    } catch { }
  };

  const noLeidas = notificaciones.filter(n => !n.leida).length;

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-6 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#1F2937", margin: 0 }}>Notificaciones</h1>
          <p style={{ color: "#6B7280", fontSize: "0.875rem", marginTop: "4px" }}>
            {noLeidas > 0 ? `${noLeidas} sin leer` : "Todas leídas"} · {notificaciones.length} total
          </p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button onClick={cargar}
            style={{ display: "flex", alignItems: "center", gap: "6px", padding: "0.5rem 1rem", borderRadius: "10px", background: "#F3F4F6", color: "#374151", fontWeight: 600, fontSize: "0.8rem", border: "none", cursor: "pointer" }}>
            <RefreshCw size={14} /> Actualizar
          </button>
          {noLeidas > 0 && (
            <button onClick={marcarTodas}
              style={{ display: "flex", alignItems: "center", gap: "6px", padding: "0.5rem 1rem", borderRadius: "10px", background: "#DC2626", color: "#FFFFFF", fontWeight: 600, fontSize: "0.8rem", border: "none", cursor: "pointer" }}>
              <CheckCircle size={14} /> Marcar todas como leídas
            </button>
          )}
        </div>
      </div>

      {error && (
        <div style={{ padding: "0.85rem 1rem", borderRadius: "10px", background: "#FEE2E2", color: "#991B1B", border: "1px solid #FCA5A5", fontSize: "0.875rem", marginBottom: "1rem" }}>
          {error}
        </div>
      )}

      {loading ? (
        <div className="animate-pulse space-y-3">
          {[1,2,3].map(i => <div key={i} style={{ height: "80px", borderRadius: "12px", background: "#F3F4F6" }} />)}
        </div>
      ) : notificaciones.length === 0 ? (
        <div style={{ textAlign: "center", padding: "4rem 0" }}>
          <div style={{ width: "60px", height: "60px", borderRadius: "16px", background: "#F3F4F6", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
            <Bell size={28} color="#9CA3AF" />
          </div>
          <div style={{ fontWeight: 600, color: "#374151", fontSize: "1rem" }}>Sin notificaciones</div>
          <div style={{ fontSize: "0.85rem", color: "#9CA3AF", marginTop: "4px" }}>
            Te notificaremos cuando haya novedades sobre tus solicitudes
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {notificaciones.map(n => {
            const cfg = TIPO_CONFIG[n.tipo] || TIPO_CONFIG.GENERAL;
            const Icon = cfg.icon;
            return (
              <div key={n.id}
                style={{
                  background: n.leida ? "#FFFFFF" : "#FAFFFE",
                  borderRadius: "12px",
                  padding: "1rem 1.25rem",
                  border: n.leida ? "1px solid rgba(0,0,0,0.06)" : "1px solid #6EE7B780",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
                  display: "flex", gap: "1rem", alignItems: "flex-start",
                  opacity: n.leida ? 0.85 : 1,
                }}>
                <div style={{ width: "40px", height: "40px", borderRadius: "10px", background: cfg.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Icon size={18} color={cfg.color} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px", flexWrap: "wrap" }}>
                    <span style={{ fontWeight: 700, fontSize: "0.875rem", color: "#1F2937" }}>{n.titulo}</span>
                    <span style={{ background: cfg.bg, color: cfg.color, fontSize: "0.7rem", fontWeight: 600, padding: "1px 7px", borderRadius: "999px" }}>
                      {cfg.label}
                    </span>
                    {!n.leida && (
                      <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#10B981", display: "inline-block" }} />
                    )}
                  </div>
                  <p style={{ fontSize: "0.85rem", color: "#374151", margin: "0 0 6px", lineHeight: 1.5 }}>{n.mensaje}</p>
                  {(n.especialidad || n.hospital) && (
                    <div style={{ fontSize: "0.78rem", color: "#6B7280", marginBottom: "6px" }}>
                      {n.especialidad && <span>Especialidad: <strong>{n.especialidad}</strong></span>}
                      {n.especialidad && n.hospital && <span> · </span>}
                      {n.hospital && <span>Centro: <strong>{n.hospital}</strong></span>}
                    </div>
                  )}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
                    <span style={{ fontSize: "0.75rem", color: "#9CA3AF" }}>
                      {n.fecha_creacion ? new Date(n.fecha_creacion).toLocaleString("es-CL", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—"}
                    </span>
                    {!n.leida && (
                      <button onClick={() => marcarLeida(n.id)}
                        style={{ fontSize: "0.75rem", fontWeight: 600, color: "#10B981", background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px" }}>
                        <CheckCircle size={13} /> Marcar como leída
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
