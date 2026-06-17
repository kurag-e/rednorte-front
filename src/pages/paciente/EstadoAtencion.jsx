import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import { gestionClinicaService } from "../../api/gestionClinicaService";
import { Bell, ChevronRight, Search, Clock } from "lucide-react";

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

function PriorityChip({ nivel }) {
  const map = {
    5: { label: "Crítica",  bg: "#FEE2E2", text: "#B91C1C", dot: "#DC2626" },
    4: { label: "Alta",     bg: "#FEF3C7", text: "#92400E", dot: "#F59E0B" },
    3: { label: "Media",    bg: "#DBEAFE", text: "#1E40AF", dot: "#3B82F6" },
    2: { label: "Media-Baja", bg: "#F3F4F6", text: "#374151", dot: "#9CA3AF" },
    1: { label: "Baja",     bg: "#F3F4F6", text: "#374151", dot: "#9CA3AF" },
  };
  const cfg = map[nivel] ?? map[1];
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full"
      style={{ background: cfg.bg, color: cfg.text, fontSize: "0.72rem", fontWeight: 600 }}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: cfg.dot }} />
      {cfg.label}
    </span>
  );
}

const estadoColor = (estado) => {
  if (!estado) return "gray";
  const e = estado.toUpperCase();
  if (e === "ASIGNADO") return "green";
  if (e === "EN_ESPERA") return "yellow";
  return "gray";
};

export default function EstadoAtencion() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);

  const rut = user?.profile?.rut || user?.rut_login;

  useEffect(() => {
    const cargar = async () => {
      try {
        const data = await gestionClinicaService.listarPacientesEspera();
        const mias = data.filter(p =>
          p.rut?.replace(/\./g, "").replace(/-/g, "").toUpperCase() ===
          rut?.replace(/\./g, "").replace(/-/g, "").toUpperCase()
        );
        setSolicitudes(mias);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    cargar();
  }, [rut]);

  const filtered = solicitudes.filter(s =>
    s.especialidad?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#1F2937", margin: 0 }}>Lista de Espera</h1>
          <p style={{ color: "#6B7280", fontSize: "0.875rem", marginTop: "4px" }}>
            Estado de tus solicitudes activas — {solicitudes.length} en total
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl"
          style={{ background: "#FFFFFF", border: "1px solid #E5E7EB" }}>
          <Search size={15} color="#9CA3AF" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Buscar especialidad..."
            className="bg-transparent outline-none"
            style={{ fontSize: "0.85rem", color: "#374151", border: "none", width: "160px" }} />
        </div>
      </div>

      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[1,2,3].map(i => <div key={i} className="h-40 rounded-xl" style={{ background: "#F3F4F6" }} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4" style={{ background: "#F3F4F6" }}>
            <Clock size={24} color="#9CA3AF" />
          </div>
          <div style={{ fontWeight: 600, color: "#374151" }}>Sin solicitudes en lista de espera</div>
          <div style={{ fontSize: "0.8rem", color: "#9CA3AF", marginTop: "4px" }}>
            Solicita una hora médica para aparecer aquí
          </div>
          <button onClick={() => navigate("/paciente/solicitar-hora")}
            className="mt-4 px-4 py-2 rounded-xl"
            style={{ background: "#DC2626", color: "#FFFFFF", fontWeight: 600, fontSize: "0.8rem", border: "none", cursor: "pointer" }}>
            Solicitar hora
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((sol, idx) => (
            <div key={sol.id} className="rounded-xl p-5"
              style={{ background: "#FFFFFF", boxShadow: "0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)", border: "1px solid rgba(0,0,0,0.06)" }}>
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 text-white"
                    style={{ background: "#DC2626", fontWeight: 700, fontSize: "1rem" }}>
                    #{idx + 1}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "1rem", color: "#1F2937" }}>{sol.especialidad}</div>
                    <div style={{ fontSize: "0.8rem", color: "#6B7280", marginTop: "2px" }}>{sol.hospitalReferencia}</div>
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      <PriorityChip nivel={sol.nivelUrgencia} />
                      <Badge label={sol.estado?.replace("_", " ")} color={estadoColor(sol.estado)} />
                      <span style={{ fontSize: "0.72rem", color: "#9CA3AF" }}>
                        Puntaje: {sol.puntajePrioridad}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div style={{ fontSize: "1.5rem", fontWeight: 700, color: "#1F2937" }}>
                    {sol.fechaRegistro ? Math.floor((new Date() - new Date(sol.fechaRegistro)) / 86400000) : "—"}
                  </div>
                  <div style={{ fontSize: "0.72rem", color: "#9CA3AF" }}>días de espera</div>
                  {sol.fechaAsignacion && (
                    <div style={{ fontSize: "0.72rem", color: "#10B981", marginTop: "4px" }}>
                      Asignado: {new Date(sol.fechaAsignacion).toLocaleDateString("es-CL")}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 flex gap-2 flex-wrap">
                <button onClick={() => navigate("/paciente/solicitar-hora")}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg"
                  style={{ background: "#DC2626", color: "#FFFFFF", fontSize: "0.8rem", fontWeight: 600, border: "none", cursor: "pointer" }}>
                  Ver horas disponibles <ChevronRight size={14} />
                </button>
                <button className="flex items-center gap-1.5 px-4 py-2 rounded-lg"
                  style={{ background: "#F3F4F6", color: "#374151", fontSize: "0.8rem", fontWeight: 600, border: "none", cursor: "pointer" }}>
                  <Bell size={14} /> Activar alertas
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}