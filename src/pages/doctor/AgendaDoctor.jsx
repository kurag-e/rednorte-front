import { useEffect, useState, useRef } from "react";
import { gestionClinicaService } from "../../api/gestionClinicaService";
import { adminRedService } from "../../api/adminRedService";
import { Plus, RefreshCw, CheckCircle, AlertCircle, X } from "lucide-react";

const normalizar = (t) =>
  (t || "").toString().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();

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

const focusIn = e => { e.target.style.borderColor = "#3B82F6"; e.target.style.boxShadow = "0 0 0 3px rgba(59,130,246,0.08)"; };
const focusOut = e => { e.target.style.borderColor = "#E5E7EB"; e.target.style.boxShadow = "none"; };

function AutocompleteInput({ label, placeholder, value, onChange, sugerencias, onSelect, required }) {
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
      <input style={inputStyle} placeholder={placeholder} value={value} required={required}
        onChange={e => { onChange(e.target.value); setShow(true); }}
        onFocus={e => { setShow(true); focusIn(e); }}
        onBlur={focusOut}
        autoComplete="off" />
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

function ConfirmModal({ open, title, desc, confirmLabel, danger, onConfirm, onCancel }) {
  if (!open) return null;
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem", background: "rgba(0,0,0,0.45)" }}>
      <div style={{ width: "100%", maxWidth: "380px", borderRadius: "16px", padding: "1.5rem", background: "#FFFFFF", boxShadow: "0 24px 64px rgba(0,0,0,0.18)" }}>
        <h3 style={{ fontWeight: 700, fontSize: "1rem", color: "#1F2937", marginBottom: "8px" }}>{title}</h3>
        <p style={{ fontSize: "0.875rem", color: "#6B7280", lineHeight: 1.6, marginBottom: "20px" }}>{desc}</p>
        <div style={{ display: "flex", gap: "12px" }}>
          <button onClick={onCancel} style={{ flex: 1, padding: "0.65rem", borderRadius: "10px", background: "#F3F4F6", color: "#374151", fontWeight: 600, border: "none", cursor: "pointer", fontSize: "0.875rem" }}>
            Cancelar
          </button>
          <button onClick={onConfirm} style={{ flex: 1, padding: "0.65rem", borderRadius: "10px", background: danger ? "#DC2626" : "#10B981", color: "#FFFFFF", fontWeight: 600, border: "none", cursor: "pointer", fontSize: "0.875rem" }}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

const estadoBadge = (estado) => {
  const map = {
    DISPONIBLE: { bg: "#D1FAE5", text: "#065F46" },
    RESERVADO:  { bg: "#DBEAFE", text: "#1E40AF" },
    CANCELADO:  { bg: "#FEE2E2", text: "#991B1B" },
  };
  const cfg = map[estado] || { bg: "#F3F4F6", text: "#374151" };
  return (
    <span style={{ background: cfg.bg, color: cfg.text, fontSize: "0.72rem", fontWeight: 600, padding: "2px 8px", borderRadius: "999px" }}>
      {estado}
    </span>
  );
};

export default function AgendaDoctor() {
  const [cupos, setCupos] = useState([]);
  const [centros, setCentros] = useState([]);
  const [especialidades, setEspecialidades] = useState([]);
  const [form, setForm] = useState({ hospital: "", especialidad: "", fechaHora: "" });
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null);
  const [cupoSeleccionado, setCupoSeleccionado] = useState(null);
  const [loading, setLoading] = useState(true);

  const cargar = async () => {
    try {
      const [c, ce, e] = await Promise.all([
        gestionClinicaService.listarCupos(),
        adminRedService.listarCentros(),
        adminRedService.listarEspecialidades(),
      ]);
      setCupos(c); setCentros(ce); setEspecialidades(e);
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => { cargar(); }, []);

  const hospitalesSug = centros
    .filter(c => normalizar(c.nombre).includes(normalizar(form.hospital)) && form.hospital)
    .map(c => c.nombre);

  const especialidadesSug = especialidades
    .filter(e => normalizar(e.nombre).includes(normalizar(form.especialidad)) && form.especialidad)
    .map(e => e.nombre);

  const crear = async (e) => {
    e.preventDefault();
    setMensaje(""); setError("");
    try {
      await gestionClinicaService.crearCupo(form);
      setMensaje("Cupo creado correctamente.");
      setForm({ hospital: "", especialidad: "", fechaHora: "" });
      cargar();
    } catch { setError("No se pudo crear el cupo."); }
  };

  const handleAccion = async () => {
    setMensaje(""); setError("");
    try {
      if (modal === "reasignar") {
        const data = await gestionClinicaService.reasignarCupo(cupoSeleccionado);
        setMensaje(data.mensaje || "Cupo reasignado correctamente.");
      } else {
        const data = await gestionClinicaService.registrarCancelacion(cupoSeleccionado);
        setMensaje(data.mensaje || "Cancelación registrada. Reasignación asíncrona en proceso vía RabbitMQ.");
      }
      cargar();
    } catch { setError("No se pudo completar la acción."); }
    setModal(null); setCupoSeleccionado(null);
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#1F2937", margin: 0 }}>Agenda Médica</h1>
        <p style={{ color: "#6B7280", fontSize: "0.875rem", marginTop: "4px" }}>Gestión de cupos y citas</p>
      </div>

      {mensaje && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-4"
          style={{ background: "#D1FAE5", border: "1px solid #6EE7B7" }}>
          <CheckCircle size={16} color="#10B981" />
          <span style={{ fontSize: "0.875rem", color: "#065F46", fontWeight: 600 }}>{mensaje}</span>
          <button onClick={() => setMensaje("")} style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", color: "#10B981" }}><X size={14} /></button>
        </div>
      )}
      {error && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-4"
          style={{ background: "#FEE2E2", border: "1px solid #FCA5A5" }}>
          <AlertCircle size={16} color="#DC2626" />
          <span style={{ fontSize: "0.875rem", color: "#991B1B" }}>{error}</span>
          <button onClick={() => setError("")} style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", color: "#DC2626" }}><X size={14} /></button>
        </div>
      )}

      {/* Formulario crear cupo */}
      <div className="rounded-xl p-6 mb-6"
        style={{ background: "#FFFFFF", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", border: "1px solid rgba(0,0,0,0.06)" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "#1F2937", marginBottom: "20px" }}>Crear nuevo cupo</h2>
        <form onSubmit={crear}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", gap: "1rem", alignItems: "end" }}>
            <AutocompleteInput label="Hospital" placeholder="Ej: Hospital del Norte"
              value={form.hospital}
              onChange={v => setForm({ ...form, hospital: v })}
              sugerencias={hospitalesSug}
              onSelect={v => setForm({ ...form, hospital: v })}
              required />
            <AutocompleteInput label="Especialidad" placeholder="Ej: Cardiología"
              value={form.especialidad}
              onChange={v => setForm({ ...form, especialidad: v })}
              sugerencias={especialidadesSug}
              onSelect={v => setForm({ ...form, especialidad: v })}
              required />
            <div>
              <label style={labelStyle}>Fecha y hora</label>
              <input type="datetime-local" style={inputStyle} value={form.fechaHora}
                onChange={e => setForm({ ...form, fechaHora: e.target.value })}
                onFocus={focusIn} onBlur={focusOut} required />
            </div>
            <button type="submit"
              style={{ padding: "0.65rem 1.25rem", borderRadius: "10px", background: "#10B981", color: "#FFFFFF", fontWeight: 700, fontSize: "0.875rem", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px", whiteSpace: "nowrap", boxShadow: "0 4px 12px rgba(16,185,129,0.3)" }}>
              <Plus size={16} /> Crear
            </button>
          </div>
        </form>
      </div>

      {/* Tabla cupos */}
      <div className="rounded-xl overflow-hidden"
        style={{ background: "#FFFFFF", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", border: "1px solid rgba(0,0,0,0.06)" }}>
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: "1px solid #F3F4F6" }}>
          <span style={{ fontWeight: 700, fontSize: "0.95rem", color: "#1F2937" }}>
            Cupos registrados — {cupos.length} total
          </span>
          <button onClick={() => { setLoading(true); cargar(); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg"
            style={{ background: "#F3F4F6", color: "#374151", fontSize: "0.8rem", fontWeight: 600, border: "none", cursor: "pointer" }}>
            <RefreshCw size={13} /> Actualizar
          </button>
        </div>

        {loading ? (
          <div style={{ padding: "2rem", textAlign: "center", color: "#9CA3AF" }}>Cargando cupos...</div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #F3F4F6", background: "#FAFAFA" }}>
                {["ID", "Hospital", "Especialidad", "Fecha y hora", "Estado", "Paciente", "Notificación", "Acciones"].map(h => (
                  <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontSize: "0.72rem", fontWeight: 700, color: "#9CA3AF", letterSpacing: "0.06em", whiteSpace: "nowrap" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cupos.length === 0 ? (
                <tr><td colSpan={8} style={{ padding: "2rem", textAlign: "center", color: "#9CA3AF" }}>No hay cupos registrados</td></tr>
              ) : cupos.map((c, i) => (
                <tr key={c.id}
                  style={{ borderBottom: i < cupos.length - 1 ? "1px solid #F9FAFB" : "none" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "#FAFAFA")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                  <td style={{ padding: "10px 16px", fontSize: "0.82rem", fontWeight: 700, color: "#6B7280" }}>#{c.id}</td>
                  <td style={{ padding: "10px 16px", fontSize: "0.85rem", color: "#1F2937", maxWidth: "140px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.hospital}</td>
                  <td style={{ padding: "10px 16px", fontSize: "0.85rem", color: "#374151" }}>{c.especialidad}</td>
                  <td style={{ padding: "10px 16px", fontSize: "0.82rem", color: "#6B7280", whiteSpace: "nowrap" }}>
                    {c.fechaHora ? new Date(c.fechaHora).toLocaleString("es-CL", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—"}
                  </td>
                  <td style={{ padding: "10px 16px" }}>{estadoBadge(c.estado)}</td>
                  <td style={{ padding: "10px 16px", fontSize: "0.82rem", color: "#6B7280" }}>
                    {c.pacienteId ? `#${c.pacienteId}` : <span style={{ color: "#D1D5DB" }}>Sin asignar</span>}
                  </td>
                  <td style={{ padding: "10px 16px", fontSize: "0.82rem", color: "#6B7280" }}>{c.estadoNotificacion || "—"}</td>
                  <td style={{ padding: "10px 16px" }}>
                    <div style={{ display: "flex", gap: "6px" }}>
                      <button
                        onClick={() => { setCupoSeleccionado(c.id); setModal("reasignar"); }}
                        style={{ padding: "4px 10px", borderRadius: "8px", background: "#DBEAFE", color: "#1E40AF", fontSize: "0.75rem", fontWeight: 600, border: "none", cursor: "pointer" }}>
                        Reasignar
                      </button>
                      {c.estado === "RESERVADO" && (
                        <button
                          onClick={() => { setCupoSeleccionado(c.id); setModal("cancelar"); }}
                          style={{ padding: "4px 10px", borderRadius: "8px", background: "#FEF3C7", color: "#92400E", fontSize: "0.75rem", fontWeight: 600, border: "none", cursor: "pointer" }}>
                          Cancelar
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <ConfirmModal
        open={modal === "reasignar"}
        title="Reasignar cupo"
        desc={`¿Confirmas la reasignación del cupo #${cupoSeleccionado}? Se asignará al paciente de mayor prioridad en lista de espera.`}
        confirmLabel="Reasignar"
        danger={false}
        onConfirm={handleAccion}
        onCancel={() => { setModal(null); setCupoSeleccionado(null); }}
      />
      <ConfirmModal
        open={modal === "cancelar"}
        title="Cancelar cita"
        desc={`¿Confirmas la cancelación del cupo #${cupoSeleccionado}? La reasignación ocurrirá automáticamente vía RabbitMQ.`}
        confirmLabel="Cancelar cita"
        danger={true}
        onConfirm={handleAccion}
        onCancel={() => { setModal(null); setCupoSeleccionado(null); }}
      />
    </div>
  );
}
