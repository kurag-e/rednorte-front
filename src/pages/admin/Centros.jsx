import { useEffect, useState } from "react";
import { adminRedService } from "../../api/adminRedService";
import REGIONES_COMUNAS from "../../data/regionesComunas.json";
import { Plus, Edit2, CheckCircle, AlertCircle, X, Building2 } from "lucide-react";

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

const TIPO_OPTIONS = ["HOSPITAL", "CLINICA", "CAPS"];
const NIVEL_OPTIONS = ["ALTA", "MEDIA", "BAJA"];

const tipoBadge = (tipo) => {
  const key = (tipo || "").toUpperCase();
  const map = {
    HOSPITAL: { bg: "#FEE2E2", text: "#991B1B" },
    CLINICA:  { bg: "#DBEAFE", text: "#1E40AF" },
    CAPS:     { bg: "#D1FAE5", text: "#065F46" },
  };
  const cfg = map[key] || { bg: "#F3F4F6", text: "#374151" };
  return <span style={{ background: cfg.bg, color: cfg.text, fontSize: "0.72rem", fontWeight: 600, padding: "2px 8px", borderRadius: "999px" }}>{tipo}</span>;
};

export default function Centros() {
  const [centros, setCentros] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState({
    nombre: "", tipo: "HOSPITAL", region: "", comuna: "",
    direccion: "", nivelComplejidad: "ALTA", activo: true,
  });

  const regionesKeys = Object.keys(REGIONES_COMUNAS);
  const comunasDisponibles = form.region ? REGIONES_COMUNAS[form.region] || [] : [];

  const cargar = async () => {
    try {
      const data = await adminRedService.listarCentros();
      setCentros(data);
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => { cargar(); }, []);

  const resetForm = () => {
    setForm({ nombre: "", tipo: "HOSPITAL", region: "", comuna: "", direccion: "", nivelComplejidad: "ALTA", activo: true });
    setEditando(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje(""); setError("");
    try {
      if (editando) {
        await adminRedService.actualizarCentro(editando, form);
        setMensaje("Centro actualizado correctamente.");
      } else {
        await adminRedService.crearCentro(form);
        setMensaje("Centro creado correctamente.");
      }
      resetForm();
      cargar();
    } catch { setError("No se pudo guardar el centro."); }
  };

  const handleEditar = (c) => {
    setForm({
      nombre: c.nombre, tipo: c.tipo, region: c.region,
      comuna: c.comuna, direccion: c.direccion,
      nivelComplejidad: c.nivelComplejidad, activo: c.activo,
    });
    setEditando(c.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleActivo = async (c) => {
    try {
      await adminRedService.cambiarEstadoCentro(c.id, !c.activo);
      cargar();
    } catch { setError("No se pudo cambiar el estado."); }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#1F2937", margin: 0 }}>Centros de Salud</h1>
          <p style={{ color: "#6B7280", fontSize: "0.875rem", marginTop: "4px" }}>
            {centros.length} establecimientos en la red regional
          </p>
        </div>
        <button onClick={() => { resetForm(); setShowForm(!showForm); }}
          style={{ display: "flex", alignItems: "center", gap: "8px", padding: "0.65rem 1.25rem", borderRadius: "10px", background: "#DC2626", color: "#FFFFFF", fontWeight: 700, fontSize: "0.875rem", border: "none", cursor: "pointer", boxShadow: "0 4px 12px rgba(220,38,38,0.3)" }}>
          <Plus size={16} /> {showForm ? "Cancelar" : "Agregar centro"}
        </button>
      </div>

      {mensaje && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-4"
          style={{ background: "#D1FAE5", border: "1px solid #6EE7B7" }}>
          <CheckCircle size={16} color="#10B981" />
          <span style={{ fontSize: "0.875rem", color: "#065F46", fontWeight: 600 }}>{mensaje}</span>
          <button onClick={() => setMensaje("")} style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer" }}><X size={14} color="#10B981" /></button>
        </div>
      )}
      {error && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-4"
          style={{ background: "#FEE2E2", border: "1px solid #FCA5A5" }}>
          <AlertCircle size={16} color="#DC2626" />
          <span style={{ fontSize: "0.875rem", color: "#991B1B" }}>{error}</span>
          <button onClick={() => setError("")} style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer" }}><X size={14} color="#DC2626" /></button>
        </div>
      )}

      {/* Formulario */}
      {showForm && (
        <div className="rounded-xl p-6 mb-6"
          style={{ background: "#FFFFFF", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", border: "1px solid rgba(0,0,0,0.06)" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "#1F2937", marginBottom: "20px" }}>
            {editando ? "Editar centro" : "Nuevo centro de salud"}
          </h2>
          <form onSubmit={handleSubmit}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
              <div>
                <label style={labelStyle}>Nombre</label>
                <input style={inputStyle} placeholder="Nombre del establecimiento" value={form.nombre}
                  onChange={e => setForm({ ...form, nombre: e.target.value })}
                  onFocus={focusIn} onBlur={focusOut} required />
              </div>
              <div>
                <label style={labelStyle}>Tipo</label>
                <select style={{ ...inputStyle, cursor: "pointer" }} value={form.tipo}
                  onChange={e => setForm({ ...form, tipo: e.target.value })}
                  onFocus={focusIn} onBlur={focusOut}>
                  {TIPO_OPTIONS.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Región</label>
                <select style={{ ...inputStyle, cursor: "pointer" }} value={form.region}
                  onChange={e => setForm({ ...form, region: e.target.value, comuna: "" })}
                  onFocus={focusIn} onBlur={focusOut} required>
                  <option value="">Seleccionar región</option>
                  {regionesKeys.map(r => <option key={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Comuna</label>
                <select style={{ ...inputStyle, cursor: "pointer" }} value={form.comuna}
                  onChange={e => setForm({ ...form, comuna: e.target.value })}
                  onFocus={focusIn} onBlur={focusOut} required>
                  <option value="">Seleccionar comuna</option>
                  {comunasDisponibles.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Dirección</label>
                <input style={inputStyle} placeholder="Av. Principal 123" value={form.direccion}
                  onChange={e => setForm({ ...form, direccion: e.target.value })}
                  onFocus={focusIn} onBlur={focusOut} required />
              </div>
              <div>
                <label style={labelStyle}>Nivel de complejidad</label>
                <select style={{ ...inputStyle, cursor: "pointer" }} value={form.nivelComplejidad}
                  onChange={e => setForm({ ...form, nivelComplejidad: e.target.value })}
                  onFocus={focusIn} onBlur={focusOut}>
                  {NIVEL_OPTIONS.map(n => <option key={n}>{n}</option>)}
                </select>
              </div>
            </div>
            <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
              <button type="submit"
                style={{ padding: "0.65rem 1.5rem", borderRadius: "10px", background: "#DC2626", color: "#FFFFFF", fontWeight: 700, fontSize: "0.875rem", border: "none", cursor: "pointer", boxShadow: "0 4px 12px rgba(220,38,38,0.3)" }}>
                {editando ? "Guardar cambios" : "Crear centro"}
              </button>
              <button type="button" onClick={resetForm}
                style={{ padding: "0.65rem 1.25rem", borderRadius: "10px", background: "#F3F4F6", color: "#374151", fontWeight: 600, fontSize: "0.875rem", border: "none", cursor: "pointer" }}>
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tabla */}
      <div className="rounded-xl overflow-hidden"
        style={{ background: "#FFFFFF", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", border: "1px solid rgba(0,0,0,0.06)" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #F3F4F6", background: "#FAFAFA" }}>
              {["ID", "Nombre", "Tipo", "Región", "Comuna", "Nivel", "Activo", "Acciones"].map(h => (
                <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontSize: "0.72rem", fontWeight: 700, color: "#9CA3AF", letterSpacing: "0.06em", whiteSpace: "nowrap" }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} style={{ padding: "2rem", textAlign: "center", color: "#9CA3AF" }}>Cargando...</td></tr>
            ) : centros.length === 0 ? (
              <tr><td colSpan={8} style={{ padding: "2rem", textAlign: "center", color: "#9CA3AF" }}>Sin centros registrados</td></tr>
            ) : centros.map((c, i) => (
              <tr key={c.id}
                style={{ borderBottom: i < centros.length - 1 ? "1px solid #F9FAFB" : "none" }}
                onMouseEnter={e => (e.currentTarget.style.background = "#FAFAFA")}
                onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                <td style={{ padding: "10px 16px", fontSize: "0.82rem", fontWeight: 700, color: "#9CA3AF" }}>#{c.id}</td>
                <td style={{ padding: "10px 16px", fontSize: "0.875rem", fontWeight: 600, color: "#1F2937" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <div style={{ width: "32px", height: "32px", borderRadius: "8px", background: "#FEE2E2", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <Building2 size={15} color="#DC2626" />
                    </div>
                    {c.nombre}
                  </div>
                </td>
                <td style={{ padding: "10px 16px" }}>{tipoBadge(c.tipo)}</td>
                <td style={{ padding: "10px 16px", fontSize: "0.82rem", color: "#6B7280" }}>{c.region}</td>
                <td style={{ padding: "10px 16px", fontSize: "0.82rem", color: "#6B7280" }}>{c.comuna}</td>
                <td style={{ padding: "10px 16px", fontSize: "0.82rem", color: "#374151" }}>{c.nivelComplejidad}</td>
                <td style={{ padding: "10px 16px" }}>
                  <button onClick={() => toggleActivo(c)}
                    style={{ background: c.activo ? "#D1FAE5" : "#F3F4F6", color: c.activo ? "#065F46" : "#6B7280", fontSize: "0.72rem", fontWeight: 600, padding: "2px 8px", borderRadius: "999px", border: "none", cursor: "pointer" }}>
                    {c.activo ? "Activo" : "Inactivo"}
                  </button>
                </td>
                <td style={{ padding: "10px 16px" }}>
                  <button onClick={() => handleEditar(c)}
                    style={{ display: "flex", alignItems: "center", gap: "4px", padding: "4px 10px", borderRadius: "8px", background: "#DBEAFE", color: "#1E40AF", fontSize: "0.75rem", fontWeight: 600, border: "none", cursor: "pointer" }}>
                    <Edit2 size={12} /> Editar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
