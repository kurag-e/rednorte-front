import { useEffect, useState } from "react";
import { adminRedService } from "../../api/adminRedService";
import { Plus, CheckCircle, AlertCircle, X, Layers } from "lucide-react";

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

const COLORS = ["#DC2626", "#3B82F6", "#10B981", "#F59E0B", "#8B5CF6", "#EC4899", "#14B8A6", "#F97316"];

export default function Especialidades() {
  const [especialidades, setEspecialidades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [nombre, setNombre] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  const cargar = async () => {
    try {
      const data = await adminRedService.listarEspecialidades();
      setEspecialidades(data);
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => { cargar(); }, []);

  const crear = async (e) => {
    e.preventDefault();
    setMensaje(""); setError("");
    try {
      await adminRedService.crearEspecialidad({ nombre });
      setMensaje(`Especialidad "${nombre}" creada correctamente.`);
      setNombre("");
      cargar();
    } catch { setError("No se pudo crear la especialidad."); }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#1F2937", margin: 0 }}>Especialidades Médicas</h1>
        <p style={{ color: "#6B7280", fontSize: "0.875rem", marginTop: "4px" }}>
          {especialidades.length} especialidades activas en la red
        </p>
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
      <div className="rounded-xl p-6 mb-6"
        style={{ background: "#FFFFFF", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", border: "1px solid rgba(0,0,0,0.06)" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "#1F2937", marginBottom: "16px" }}>
          Nueva especialidad
        </h2>
        <form onSubmit={crear} style={{ display: "flex", gap: "12px", alignItems: "flex-end" }}>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Nombre de la especialidad</label>
            <input style={inputStyle} placeholder="Ej: Cardiología, Traumatología..."
              value={nombre} onChange={e => setNombre(e.target.value)}
              onFocus={focusIn} onBlur={focusOut} required />
          </div>
          <button type="submit"
            style={{ padding: "0.65rem 1.25rem", borderRadius: "10px", background: "#DC2626", color: "#FFFFFF", fontWeight: 700, fontSize: "0.875rem", border: "none", cursor: "pointer", boxShadow: "0 4px 12px rgba(220,38,38,0.3)", display: "flex", alignItems: "center", gap: "6px", whiteSpace: "nowrap" }}>
            <Plus size={16} /> Crear especialidad
          </button>
        </form>
      </div>

      {/* Grid de especialidades */}
      {loading ? (
        <div style={{ padding: "2rem", textAlign: "center", color: "#9CA3AF" }}>Cargando especialidades...</div>
      ) : especialidades.length === 0 ? (
        <div style={{ padding: "3rem", textAlign: "center" }}>
          <div style={{ width: "56px", height: "56px", borderRadius: "16px", background: "#F3F4F6", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
            <Layers size={24} color="#9CA3AF" />
          </div>
          <div style={{ fontWeight: 600, color: "#374151" }}>Sin especialidades registradas</div>
          <div style={{ fontSize: "0.8rem", color: "#9CA3AF", marginTop: "4px" }}>Crea la primera especialidad usando el formulario</div>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "1rem" }}>
          {especialidades.map((e, i) => {
            const color = COLORS[i % COLORS.length];
            return (
              <div key={e.id}
                style={{ background: "#FFFFFF", borderRadius: "12px", padding: "1.25rem", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", border: "1px solid rgba(0,0,0,0.06)", transition: "all 0.2s" }}
                onMouseEnter={ev => { ev.currentTarget.style.transform = "translateY(-2px)"; ev.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.1)"; }}
                onMouseLeave={ev => { ev.currentTarget.style.transform = "none"; ev.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.06)"; }}>
                <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: `${color}15`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "12px" }}>
                  <Layers size={20} color={color} />
                </div>
                <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "#1F2937", marginBottom: "4px" }}>{e.nombre}</div>
                <div style={{ fontSize: "0.72rem", color: "#9CA3AF" }}>ID #{e.id}</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
