import { useEffect, useState, useRef } from "react";
import { gestionClinicaService } from "../../api/gestionClinicaService";
import { adminRedService } from "../../api/adminRedService";
import { RefreshCw, Users, CheckCircle, AlertCircle } from "lucide-react";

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

function PriorityChip({ nivel }) {
  const map = {
    5: { label: "Crítica",    bg: "#FEE2E2", text: "#B91C1C" },
    4: { label: "Alta",       bg: "#FEF3C7", text: "#92400E" },
    3: { label: "Media",      bg: "#DBEAFE", text: "#1E40AF" },
    2: { label: "Media-Baja", bg: "#F3F4F6", text: "#374151" },
    1: { label: "Baja",       bg: "#F3F4F6", text: "#374151" },
  };
  const cfg = map[nivel] ?? map[1];
  return (
    <span style={{ background: cfg.bg, color: cfg.text, fontSize: "0.72rem", fontWeight: 600, padding: "2px 8px", borderRadius: "999px" }}>
      {cfg.label}
    </span>
  );
}

export default function ListaEsperaDoctor() {
  const [pacientes, setPacientes] = useState([]);
  const [centros, setCentros] = useState([]);
  const [especialidades, setEspecialidades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    rut: "", nombre: "", hospitalReferencia: "", especialidad: "", nivelUrgencia: 3,
  });

  const cargar = async () => {
    try {
      const [p, c, e] = await Promise.all([
        gestionClinicaService.listarPacientesEspera(),
        adminRedService.listarCentros(),
        adminRedService.listarEspecialidades(),
      ]);
      setPacientes(p); setCentros(c); setEspecialidades(e);
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => { cargar(); }, []);

  const hospitalesSug = centros
    .filter(c => normalizar(c.nombre).includes(normalizar(form.hospitalReferencia)) && form.hospitalReferencia)
    .map(c => c.nombre);

  const especialidadesSug = especialidades
    .filter(e => normalizar(e.nombre).includes(normalizar(form.especialidad)) && form.especialidad)
    .map(e => e.nombre);

  const registrar = async (e) => {
    e.preventDefault();
    setMensaje(""); setError("");
    try {
      await gestionClinicaService.registrarPacienteEspera({
        ...form, nivelUrgencia: Number(form.nivelUrgencia),
        puntajePrioridad: Number(form.nivelUrgencia) * 100,
      });
      setMensaje("Paciente registrado en lista de espera.");
      setForm({ rut: "", nombre: "", hospitalReferencia: "", especialidad: "", nivelUrgencia: 3 });
      cargar();
    } catch { setError("No se pudo registrar. Verifica que el RUT no esté duplicado."); }
  };

  const ordenados = [...pacientes].sort((a, b) => b.puntajePrioridad - a.puntajePrioridad);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#1F2937", margin: 0 }}>Lista de Espera</h1>
        <p style={{ color: "#6B7280", fontSize: "0.875rem", marginTop: "4px" }}>
          {pacientes.length} pacientes en espera — ordenados por prioridad
        </p>
      </div>

      {mensaje && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-4"
          style={{ background: "#D1FAE5", border: "1px solid #6EE7B7" }}>
          <CheckCircle size={16} color="#10B981" />
          <span style={{ fontSize: "0.875rem", color: "#065F46", fontWeight: 600 }}>{mensaje}</span>
        </div>
      )}
      {error && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-4"
          style={{ background: "#FEE2E2", border: "1px solid #FCA5A5" }}>
          <AlertCircle size={16} color="#DC2626" />
          <span style={{ fontSize: "0.875rem", color: "#991B1B" }}>{error}</span>
        </div>
      )}

      {/* Formulario */}
      <div className="rounded-xl p-6 mb-6"
        style={{ background: "#FFFFFF", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", border: "1px solid rgba(0,0,0,0.06)" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "#1F2937", marginBottom: "20px" }}>
          Registrar paciente en lista de espera
        </h2>
        <form onSubmit={registrar}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
            <div>
              <label style={labelStyle}>RUT</label>
              <input style={inputStyle} placeholder="12345678K" value={form.rut}
                onChange={e => setForm({ ...form, rut: e.target.value })}
                onFocus={focusIn} onBlur={focusOut} required />
            </div>
            <div>
              <label style={labelStyle}>Nombre completo</label>
              <input style={inputStyle} placeholder="Nombre y apellidos" value={form.nombre}
                onChange={e => setForm({ ...form, nombre: e.target.value })}
                onFocus={focusIn} onBlur={focusOut} required />
            </div>
            <AutocompleteInput label="Hospital de referencia" placeholder="Ej: Hospital del Norte"
              value={form.hospitalReferencia}
              onChange={v => setForm({ ...form, hospitalReferencia: v })}
              sugerencias={hospitalesSug}
              onSelect={v => setForm({ ...form, hospitalReferencia: v })}
              required />
            <AutocompleteInput label="Especialidad" placeholder="Ej: Cardiología"
              value={form.especialidad}
              onChange={v => setForm({ ...form, especialidad: v })}
              sugerencias={especialidadesSug}
              onSelect={v => setForm({ ...form, especialidad: v })}
              required />
            <div>
              <label style={labelStyle}>Nivel de urgencia</label>
              <select style={{ ...inputStyle, cursor: "pointer" }} value={form.nivelUrgencia}
                onChange={e => setForm({ ...form, nivelUrgencia: e.target.value })}
                onFocus={focusIn} onBlur={focusOut}>
                <option value={5}>5 — Crítica</option>
                <option value={4}>4 — Alta</option>
                <option value={3}>3 — Media</option>
                <option value={2}>2 — Media-Baja</option>
                <option value={1}>1 — Baja</option>
              </select>
            </div>
          </div>
          <button type="submit"
            style={{ background: "#3B82F6", color: "#FFFFFF", fontWeight: 700, fontSize: "0.875rem", padding: "0.75rem 1.5rem", borderRadius: "10px", border: "none", cursor: "pointer", boxShadow: "0 4px 12px rgba(59,130,246,0.3)", display: "flex", alignItems: "center", gap: "8px" }}>
            <Users size={16} /> Agregar a lista de espera
          </button>
        </form>
      </div>

      {/* Tabla */}
      <div className="rounded-xl overflow-hidden"
        style={{ background: "#FFFFFF", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", border: "1px solid rgba(0,0,0,0.06)" }}>
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: "1px solid #F3F4F6" }}>
          <span style={{ fontWeight: 700, fontSize: "0.95rem", color: "#1F2937" }}>Pacientes en lista</span>
          <button onClick={() => { setLoading(true); cargar(); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg"
            style={{ background: "#F3F4F6", color: "#374151", fontSize: "0.8rem", fontWeight: 600, border: "none", cursor: "pointer" }}>
            <RefreshCw size={13} /> Actualizar
          </button>
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #F3F4F6", background: "#FAFAFA" }}>
              {["#", "RUT", "Nombre", "Hospital", "Especialidad", "Urgencia", "Puntaje", "Estado", "Registro"].map(h => (
                <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontSize: "0.72rem", fontWeight: 700, color: "#9CA3AF", letterSpacing: "0.06em", whiteSpace: "nowrap" }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={9} style={{ padding: "2rem", textAlign: "center", color: "#9CA3AF" }}>Cargando lista...</td></tr>
            ) : ordenados.length === 0 ? (
              <tr><td colSpan={9} style={{ padding: "2rem", textAlign: "center", color: "#9CA3AF" }}>Lista vacía</td></tr>
            ) : ordenados.map((p, i) => (
              <tr key={p.id}
                style={{ borderBottom: i < ordenados.length - 1 ? "1px solid #F9FAFB" : "none", background: p.estado === "ASIGNADO" ? "#F0FDF4" : "transparent" }}
                onMouseEnter={e => (e.currentTarget.style.background = "#FAFAFA")}
                onMouseLeave={e => (e.currentTarget.style.background = p.estado === "ASIGNADO" ? "#F0FDF4" : "transparent")}>
                <td style={{ padding: "10px 16px", fontWeight: 700, color: "#374151", fontSize: "0.85rem" }}>{i + 1}</td>
                <td style={{ padding: "10px 16px", fontSize: "0.82rem", color: "#6B7280" }}>{p.rut}</td>
                <td style={{ padding: "10px 16px", fontSize: "0.85rem", fontWeight: 600, color: "#1F2937" }}>{p.nombre}</td>
                <td style={{ padding: "10px 16px", fontSize: "0.82rem", color: "#6B7280", maxWidth: "150px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.hospitalReferencia}</td>
                <td style={{ padding: "10px 16px", fontSize: "0.82rem", color: "#374151" }}>{p.especialidad}</td>
                <td style={{ padding: "10px 16px" }}><PriorityChip nivel={p.nivelUrgencia} /></td>
                <td style={{ padding: "10px 16px", fontWeight: 700, fontSize: "0.85rem", color: "#1F2937" }}>{p.puntajePrioridad}</td>
                <td style={{ padding: "10px 16px" }}>
                  <span style={{
                    background: p.estado === "ASIGNADO" ? "#D1FAE5" : "#FEF3C7",
                    color: p.estado === "ASIGNADO" ? "#065F46" : "#92400E",
                    fontSize: "0.72rem", fontWeight: 600, padding: "2px 8px", borderRadius: "999px",
                  }}>
                    {p.estado?.replace("_", " ")}
                  </span>
                </td>
                <td style={{ padding: "10px 16px", fontSize: "0.75rem", color: "#9CA3AF" }}>
                  {p.fechaRegistro ? new Date(p.fechaRegistro).toLocaleDateString("es-CL") : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
