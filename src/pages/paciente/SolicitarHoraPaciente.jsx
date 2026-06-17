import { useEffect, useState, useRef } from "react";
import { gestionClinicaService } from "../../api/gestionClinicaService";
import { adminRedService } from "../../api/adminRedService";
import { useAuth } from "../../auth/AuthContext";
import { Search, CheckCircle, AlertCircle, X, Clock, Calendar } from "lucide-react";

const normalizar = (texto) =>
  (texto || "").toString().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();

const inputStyle = {
  width: "100%", padding: "0.65rem 0.85rem",
  borderRadius: "10px", border: "1.5px solid #E5E7EB",
  fontSize: "0.875rem", color: "#1F2937",
  background: "#F9FAFB", outline: "none",
  boxSizing: "border-box", fontFamily: "inherit",
};
const labelStyle = {
  display: "block", fontSize: "0.8rem",
  fontWeight: 600, color: "#374151", marginBottom: "5px",
};
const focusIn = e => { e.target.style.borderColor = "#DC2626"; e.target.style.boxShadow = "0 0 0 3px rgba(220,38,38,0.08)"; };
const focusOut = e => { e.target.style.borderColor = "#E5E7EB"; e.target.style.boxShadow = "none"; };

function AutocompleteInput({ label, placeholder, value, onChange, sugerencias, onSelect }) {
  const [show, setShow] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const cerrar = (e) => { if (ref.current && !ref.current.contains(e.target)) setShow(false); };
    document.addEventListener("mousedown", cerrar);
    return () => document.removeEventListener("mousedown", cerrar);
  }, []);
  return (
    <div ref={ref} style={{ position: "relative" }}>
      {label && <label style={labelStyle}>{label}</label>}
      <input style={inputStyle} placeholder={placeholder} value={value}
        onChange={e => { onChange(e.target.value); setShow(true); }}
        onFocus={e => { setShow(true); focusIn(e); }}
        onBlur={focusOut} autoComplete="off" />
      {show && sugerencias.length > 0 && (
        <ul style={{
          position: "absolute", zIndex: 1000, top: "100%", width: "100%",
          background: "#FFFFFF", border: "1px solid #E5E7EB", borderRadius: "10px",
          boxShadow: "0 4px 16px rgba(0,0,0,0.1)", listStyle: "none", margin: "4px 0 0", padding: "4px",
        }}>
          {sugerencias.map((s, i) => (
            <li key={i}
              style={{ padding: "8px 12px", borderRadius: "8px", cursor: "pointer", fontSize: "0.875rem", color: "#374151" }}
              onMouseEnter={e => (e.currentTarget.style.background = "#F3F4F6")}
              onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
              onMouseDown={() => { onSelect(s); setShow(false); }}>
              {s}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function SolicitarHoraPaciente() {
  const { user } = useAuth();
  const [cupos, setCupos] = useState([]);
  const [centros, setCentros] = useState([]);
  const [especialidades, setEspecialidades] = useState([]);
  const [busqueda, setBusqueda] = useState({ hospital: "", especialidad: "" });
  const [filtrosAplicados, setFiltrosAplicados] = useState({ hospital: "", especialidad: "" });
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [solicitando, setSolicitando] = useState(null);

  useEffect(() => {
    const cargar = async () => {
      try {
        const [dataCupos, dataCentros, dataEsp] = await Promise.all([
          gestionClinicaService.listarCupos(),
          adminRedService.listarCentros(),
          adminRedService.listarEspecialidades(),
        ]);
        setCupos(dataCupos);
        setCentros(dataCentros);
        setEspecialidades(dataEsp);
      } catch { setError("No se pudieron cargar los datos."); }
      finally { setLoading(false); }
    };
    cargar();
  }, []);

  const hospitalesSugeridos = centros
    .filter(c => normalizar(c.nombre).includes(normalizar(busqueda.hospital)) && busqueda.hospital.length > 0)
    .map(c => c.nombre);

  const especialidadesSugeridas = especialidades
    .filter(e => normalizar(e.nombre).includes(normalizar(busqueda.especialidad)) && busqueda.especialidad.length > 0)
    .map(e => e.nombre);

  const buscarHoras = (e) => {
    e.preventDefault();
    setFiltrosAplicados({ hospital: busqueda.hospital, especialidad: busqueda.especialidad });
  };

  const cuposDisponibles = cupos.filter(cupo => {
    const coincideHospital = normalizar(filtrosAplicados.hospital) === "" ||
      normalizar(cupo.hospital).includes(normalizar(filtrosAplicados.hospital));
    const coincideEspecialidad = normalizar(filtrosAplicados.especialidad) === "" ||
      normalizar(cupo.especialidad).includes(normalizar(filtrosAplicados.especialidad));
    return normalizar(cupo.estado) === "disponible" && coincideHospital && coincideEspecialidad;
  });

  // Mostrar todos los disponibles si no hay filtro aplicado
  const todosDisponibles = cupos.filter(c => normalizar(c.estado) === "disponible");

  const solicitarHora = async (cupo) => {
    setMensaje(""); setError("");
    setSolicitando(cupo.id);
    try {
      await gestionClinicaService.registrarPacienteEspera({
        rut: user?.profile?.rut || user?.rut_login,
        nombre: `${user?.profile?.nombres || ""} ${user?.profile?.apellidos || ""}`.trim(),
        hospitalReferencia: cupo.hospital,
        especialidad: cupo.especialidad,
        nivelUrgencia: 1,
        puntajePrioridad: 100,
      });
      setMensaje(`Solicitud registrada para ${cupo.especialidad} en ${cupo.hospital}. El sistema te asignará el cupo según prioridad.`);
    } catch { setError("No se pudo registrar la solicitud. Es posible que ya tengas una solicitud activa."); }
    finally { setSolicitando(null); }
  };

  const cuposMostrar = filtrosAplicados.hospital || filtrosAplicados.especialidad ? cuposDisponibles : todosDisponibles;

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#1F2937", margin: 0 }}>Solicitar hora médica</h1>
        <p style={{ color: "#6B7280", fontSize: "0.875rem", marginTop: "4px" }}>
          Busca horas disponibles según establecimiento y especialidad
        </p>
      </div>

      {mensaje && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-5"
          style={{ background: "#D1FAE5", border: "1px solid #6EE7B7" }}>
          <CheckCircle size={18} color="#10B981" />
          <span style={{ fontSize: "0.875rem", color: "#065F46", fontWeight: 600, flex: 1 }}>{mensaje}</span>
          <button onClick={() => setMensaje("")} style={{ background: "none", border: "none", cursor: "pointer" }}>
            <X size={14} color="#10B981" />
          </button>
        </div>
      )}
      {error && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-5"
          style={{ background: "#FEE2E2", border: "1px solid #FCA5A5" }}>
          <AlertCircle size={18} color="#DC2626" />
          <span style={{ fontSize: "0.875rem", color: "#991B1B", flex: 1 }}>{error}</span>
          <button onClick={() => setError("")} style={{ background: "none", border: "none", cursor: "pointer" }}>
            <X size={14} color="#DC2626" />
          </button>
        </div>
      )}

      {/* Buscador */}
      <div className="rounded-xl p-5 mb-6"
        style={{ background: "#FFFFFF", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", border: "1px solid rgba(0,0,0,0.06)" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "#1F2937", marginBottom: "16px" }}>
          Buscar horas disponibles
        </h2>
        <form onSubmit={buscarHoras}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: "1rem", alignItems: "flex-end" }}>
            <AutocompleteInput
              label="Establecimiento"
              placeholder="Ej: Hospital del Norte"
              value={busqueda.hospital}
              onChange={v => setBusqueda({ ...busqueda, hospital: v })}
              sugerencias={hospitalesSugeridos}
              onSelect={v => setBusqueda({ ...busqueda, hospital: v })}
            />
            <AutocompleteInput
              label="Especialidad"
              placeholder="Ej: Cardiología"
              value={busqueda.especialidad}
              onChange={v => setBusqueda({ ...busqueda, especialidad: v })}
              sugerencias={especialidadesSugeridas}
              onSelect={v => setBusqueda({ ...busqueda, especialidad: v })}
            />
            <button type="submit"
              style={{ padding: "0.65rem 1.25rem", borderRadius: "10px", background: "#DC2626", color: "#FFFFFF", fontWeight: 700, fontSize: "0.875rem", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px", whiteSpace: "nowrap", boxShadow: "0 4px 12px rgba(220,38,38,0.3)" }}>
              <Search size={15} /> Buscar
            </button>
          </div>
          {(busqueda.hospital || busqueda.especialidad) && (
            <button type="button" onClick={() => { setBusqueda({ hospital: "", especialidad: "" }); setFiltrosAplicados({ hospital: "", especialidad: "" }); }}
              style={{ marginTop: "8px", background: "none", border: "none", cursor: "pointer", fontSize: "0.8rem", color: "#9CA3AF", display: "flex", alignItems: "center", gap: "4px" }}>
              <X size={12} /> Limpiar filtros
            </button>
          )}
        </form>
      </div>

      {/* Resultados */}
      <div className="rounded-xl overflow-hidden"
        style={{ background: "#FFFFFF", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", border: "1px solid rgba(0,0,0,0.06)" }}>
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: "1px solid #F3F4F6" }}>
          <div>
            <span style={{ fontWeight: 700, fontSize: "0.95rem", color: "#1F2937" }}>
              Horas disponibles
            </span>
            <span className="ml-2 px-2 py-0.5 rounded-full"
              style={{ background: "#D1FAE5", color: "#065F46", fontSize: "0.72rem", fontWeight: 600 }}>
              {loading ? "..." : cuposMostrar.length} disponibles
            </span>
          </div>
        </div>

        {loading ? (
          <div className="animate-pulse space-y-3 p-5">
            {[1,2,3].map(i => <div key={i} style={{ height: "64px", borderRadius: "10px", background: "#F3F4F6" }} />)}
          </div>
        ) : cuposMostrar.length === 0 ? (
          <div style={{ padding: "3rem", textAlign: "center" }}>
            <div style={{ width: "56px", height: "56px", borderRadius: "16px", background: "#F3F4F6", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              <Clock size={24} color="#9CA3AF" />
            </div>
            <div style={{ fontWeight: 600, color: "#374151" }}>Sin horas disponibles</div>
            <div style={{ fontSize: "0.8rem", color: "#9CA3AF", marginTop: "4px" }}>
              No hay horas disponibles para esa búsqueda
            </div>
          </div>
        ) : (
          <div className="divide-y" style={{ borderTop: "none" }}>
            {cuposMostrar.map((cupo, i) => (
              <div key={cupo.id}
                style={{ padding: "1rem 1.25rem", borderBottom: i < cuposMostrar.length - 1 ? "1px solid #F9FAFB" : "none", display: "flex", alignItems: "center", gap: "1rem" }}
                onMouseEnter={e => (e.currentTarget.style.background = "#FAFAFA")}
                onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                {/* Icono */}
                <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: "#FEF2F2", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Calendar size={20} color="#DC2626" />
                </div>
                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: "0.9rem", color: "#1F2937" }}>{cupo.especialidad}</div>
                  <div style={{ fontSize: "0.8rem", color: "#6B7280" }}>{cupo.hospital}</div>
                  <div style={{ fontSize: "0.75rem", color: "#9CA3AF", marginTop: "2px" }}>
                    {cupo.fechaHora ? new Date(cupo.fechaHora).toLocaleString("es-CL", {
                      weekday: "long", day: "numeric", month: "long",
                      hour: "2-digit", minute: "2-digit"
                    }) : "Fecha por confirmar"}
                  </div>
                </div>
                {/* Badge estado */}
                <span style={{ background: "#D1FAE5", color: "#065F46", fontSize: "0.72rem", fontWeight: 600, padding: "2px 8px", borderRadius: "999px", flexShrink: 0 }}>
                  Disponible
                </span>
                {/* Botón */}
                <button onClick={() => solicitarHora(cupo)} disabled={solicitando === cupo.id}
                  style={{ padding: "0.5rem 1rem", borderRadius: "10px", background: solicitando === cupo.id ? "#9CA3AF" : "#DC2626", color: "#FFFFFF", fontWeight: 600, fontSize: "0.8rem", border: "none", cursor: solicitando === cupo.id ? "not-allowed" : "pointer", boxShadow: "0 4px 12px rgba(220,38,38,0.2)", flexShrink: 0, whiteSpace: "nowrap" }}>
                  {solicitando === cupo.id ? "Solicitando..." : "Solicitar hora"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
