import { useState, useEffect } from "react";
import axiosClient from "../../api/axiosClient";
import { Search, Plus, Trash2, CheckCircle, AlertCircle, X, Heart, FileText, FlaskConical, ShieldAlert } from "lucide-react";

const inputStyle = {
  width: "100%", padding: "0.6rem 0.85rem",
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

function Tabs({ items, active, onChange }) {
  return (
    <div style={{ display: "flex", gap: "4px", padding: "4px", background: "#F3F4F6", borderRadius: "10px", marginBottom: "20px" }}>
      {items.map(item => (
        <button key={item.id} onClick={() => onChange(item.id)}
          style={{ padding: "6px 16px", borderRadius: "8px", fontSize: "0.8rem", fontWeight: active === item.id ? 600 : 400, color: active === item.id ? "#1F2937" : "#6B7280", background: active === item.id ? "#FFFFFF" : "transparent", border: "none", cursor: "pointer", boxShadow: active === item.id ? "0 1px 3px rgba(0,0,0,0.08)" : "none" }}>
          {item.label}
        </button>
      ))}
    </div>
  );
}

function Badge({ label, color }) {
  const configs = {
    green:  { bg: "#D1FAE5", text: "#065F46" },
    red:    { bg: "#FEE2E2", text: "#991B1B" },
    yellow: { bg: "#FEF3C7", text: "#92400E" },
    blue:   { bg: "#DBEAFE", text: "#1E40AF" },
    gray:   { bg: "#F3F4F6", text: "#374151" },
    orange: { bg: "#FED7AA", text: "#92400E" },
  };
  const cfg = configs[color] ?? configs.gray;
  return <span style={{ background: cfg.bg, color: cfg.text, fontSize: "0.72rem", fontWeight: 600, padding: "2px 8px", borderRadius: "999px" }}>{label}</span>;
}

const severidadColor = (s) => {
  if (!s) return "gray";
  if (s === "GRAVE") return "red";
  if (s === "MODERADA") return "orange";
  return "yellow";
};

const estadoDiagColor = (e) => {
  if (!e) return "gray";
  if (e === "ACTIVO") return "red";
  if (e === "CRONICO") return "yellow";
  if (e === "CONTROLADO") return "green";
  return "gray";
};

export default function FichaMedicaDoctor() {
  const [rut, setRut] = useState("");
  const [rutBuscado, setRutBuscado] = useState("");
  const [activeTab, setActiveTab] = useState("alergias");
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  const [alergias, setAlergias] = useState([]);
  const [diagnosticos, setDiagnosticos] = useState([]);
  const [medicamentos, setMedicamentos] = useState([]);
  const [examenes, setExamenes] = useState([]);

  // Forms
  const [formAlergia, setFormAlergia] = useState({ nombre: "", severidad: "LEVE", observaciones: "" });
  const [formDiag, setFormDiag] = useState({ nombre: "", codigoCie10: "", estado: "ACTIVO", fechaDiagnostico: "", medico: "" });
  const [formMed, setFormMed] = useState({ nombre: "", dosis: "", frecuencia: "", activo: true });
  const [formExamen, setFormExamen] = useState({ nombre: "", fecha: "", centro: "", estado: "PENDIENTE" });

  const cargar = async (rutPaciente) => {
    setLoading(true);
    try {
      const { data } = await axiosClient.get(`/api/clinica/historia/${rutPaciente}/resumen`);
      setAlergias(data.alergias || []);
      setDiagnosticos(data.diagnosticos || []);
      setMedicamentos(data.medicamentos || []);
      setExamenes(data.examenes || []);
    } catch {
      setError("No se pudo cargar la ficha médica.");
    } finally { setLoading(false); }
  };

  const buscar = (e) => {
    e.preventDefault();
    if (!rut.trim()) return;
    setMensaje(""); setError("");
    setRutBuscado(rut.trim());
    cargar(rut.trim());
  };

  const mostrarExito = (msg) => {
    setMensaje(msg);
    setTimeout(() => setMensaje(""), 3000);
  };

  // ── Alergias ──────────────────────────────────────────────────────────────
  const agregarAlergia = async (e) => {
    e.preventDefault();
    try {
      await axiosClient.post(`/api/clinica/historia/${rutBuscado}/alergias`, formAlergia);
      mostrarExito("Alergia registrada correctamente.");
      setFormAlergia({ nombre: "", severidad: "LEVE", observaciones: "" });
      cargar(rutBuscado);
    } catch { setError("No se pudo registrar la alergia."); }
  };

  const eliminarAlergia = async (id) => {
    try {
      await axiosClient.delete(`/api/clinica/historia/${rutBuscado}/alergias/${id}`);
      mostrarExito("Alergia eliminada.");
      cargar(rutBuscado);
    } catch { setError("No se pudo eliminar la alergia."); }
  };

  // ── Diagnósticos ──────────────────────────────────────────────────────────
  const agregarDiag = async (e) => {
    e.preventDefault();
    try {
      await axiosClient.post(`/api/clinica/historia/${rutBuscado}/diagnosticos`, formDiag);
      mostrarExito("Diagnóstico registrado correctamente.");
      setFormDiag({ nombre: "", codigoCie10: "", estado: "ACTIVO", fechaDiagnostico: "", medico: "" });
      cargar(rutBuscado);
    } catch { setError("No se pudo registrar el diagnóstico."); }
  };

  const eliminarDiag = async (id) => {
    try {
      await axiosClient.delete(`/api/clinica/historia/${rutBuscado}/diagnosticos/${id}`);
      mostrarExito("Diagnóstico eliminado.");
      cargar(rutBuscado);
    } catch { setError("No se pudo eliminar el diagnóstico."); }
  };

  // ── Medicamentos ──────────────────────────────────────────────────────────
  const agregarMed = async (e) => {
    e.preventDefault();
    try {
      await axiosClient.post(`/api/clinica/historia/${rutBuscado}/medicamentos`, formMed);
      mostrarExito("Medicamento registrado correctamente.");
      setFormMed({ nombre: "", dosis: "", frecuencia: "", activo: true });
      cargar(rutBuscado);
    } catch { setError("No se pudo registrar el medicamento."); }
  };

  const eliminarMed = async (id) => {
    try {
      await axiosClient.delete(`/api/clinica/historia/${rutBuscado}/medicamentos/${id}`);
      mostrarExito("Medicamento eliminado.");
      cargar(rutBuscado);
    } catch { setError("No se pudo eliminar el medicamento."); }
  };

  // ── Exámenes ──────────────────────────────────────────────────────────────
  const agregarExamen = async (e) => {
    e.preventDefault();
    try {
      await axiosClient.post(`/api/clinica/historia/${rutBuscado}/examenes`, formExamen);
      mostrarExito("Examen registrado correctamente.");
      setFormExamen({ nombre: "", fecha: "", centro: "", estado: "PENDIENTE" });
      cargar(rutBuscado);
    } catch { setError("No se pudo registrar el examen."); }
  };

  const eliminarExamen = async (id) => {
    try {
      await axiosClient.delete(`/api/clinica/historia/${rutBuscado}/examenes/${id}`);
      mostrarExito("Examen eliminado.");
      cargar(rutBuscado);
    } catch { setError("No se pudo eliminar el examen."); }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#1F2937", margin: 0 }}>Ficha Médica</h1>
        <p style={{ color: "#6B7280", fontSize: "0.875rem", marginTop: "4px" }}>
          Gestiona diagnósticos, medicamentos, exámenes y alergias por paciente
        </p>
      </div>

      {/* Buscador */}
      <form onSubmit={buscar} style={{ display: "flex", gap: "12px", marginBottom: "24px" }}>
        <div style={{ flex: 1 }}>
          <input style={inputStyle} placeholder="Ingresa el RUT del paciente (ej: 767676798)"
            value={rut} onChange={e => setRut(e.target.value)}
            onFocus={focusIn} onBlur={focusOut} />
        </div>
        <button type="submit"
          style={{ padding: "0.6rem 1.25rem", borderRadius: "10px", background: "#3B82F6", color: "#FFFFFF", fontWeight: 700, fontSize: "0.875rem", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px", boxShadow: "0 4px 12px rgba(59,130,246,0.3)", whiteSpace: "nowrap" }}>
          <Search size={15} /> Buscar paciente
        </button>
      </form>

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
          <span style={{ fontSize: "0.875rem", color: "#991B1B", flex: 1 }}>{error}</span>
          <button onClick={() => setError("")} style={{ background: "none", border: "none", cursor: "pointer" }}><X size={14} color="#DC2626" /></button>
        </div>
      )}

      {!rutBuscado ? (
        <div style={{ padding: "3rem", textAlign: "center", background: "#FFFFFF", borderRadius: "12px", border: "1px solid rgba(0,0,0,0.06)" }}>
          <div style={{ width: "56px", height: "56px", borderRadius: "16px", background: "#F3F4F6", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
            <Search size={24} color="#9CA3AF" />
          </div>
          <div style={{ fontWeight: 600, color: "#374151" }}>Busca un paciente por RUT</div>
          <div style={{ fontSize: "0.8rem", color: "#9CA3AF", marginTop: "4px" }}>
            Ingresa el RUT sin puntos ni guión para acceder a su ficha médica
          </div>
        </div>
      ) : loading ? (
        <div className="animate-pulse space-y-3">
          {[1,2,3].map(i => <div key={i} style={{ height: "64px", borderRadius: "10px", background: "#F3F4F6" }} />)}
        </div>
      ) : (
        <div style={{ background: "#FFFFFF", borderRadius: "12px", padding: "1.5rem", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", border: "1px solid rgba(0,0,0,0.06)" }}>
          <div style={{ marginBottom: "20px", paddingBottom: "16px", borderBottom: "1px solid #F3F4F6" }}>
            <div style={{ fontWeight: 700, fontSize: "1rem", color: "#1F2937" }}>RUT: {rutBuscado}</div>
            <div style={{ fontSize: "0.8rem", color: "#6B7280" }}>
              {alergias.length} alergias · {diagnosticos.length} diagnósticos · {medicamentos.length} medicamentos · {examenes.length} exámenes
            </div>
          </div>

          <Tabs
            items={[
              { id: "alergias", label: `⚠ Alergias (${alergias.length})` },
              { id: "diagnosticos", label: `Diagnósticos (${diagnosticos.length})` },
              { id: "medicamentos", label: `Medicamentos (${medicamentos.length})` },
              { id: "examenes", label: `Exámenes (${examenes.length})` },
            ]}
            active={activeTab}
            onChange={setActiveTab}
          />

          {/* ── ALERGIAS ── */}
          {activeTab === "alergias" && (
            <div>
              <form onSubmit={agregarAlergia} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", gap: "12px", marginBottom: "16px", alignItems: "flex-end" }}>
                <div>
                  <label style={labelStyle}>Nombre alergia</label>
                  <input style={inputStyle} placeholder="Ej: Penicilina" value={formAlergia.nombre}
                    onChange={e => setFormAlergia({ ...formAlergia, nombre: e.target.value })}
                    onFocus={focusIn} onBlur={focusOut} required />
                </div>
                <div>
                  <label style={labelStyle}>Severidad</label>
                  <select style={{ ...inputStyle, cursor: "pointer" }} value={formAlergia.severidad}
                    onChange={e => setFormAlergia({ ...formAlergia, severidad: e.target.value })}>
                    <option value="LEVE">Leve</option>
                    <option value="MODERADA">Moderada</option>
                    <option value="GRAVE">Grave</option>
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Observaciones</label>
                  <input style={inputStyle} placeholder="Opcional" value={formAlergia.observaciones}
                    onChange={e => setFormAlergia({ ...formAlergia, observaciones: e.target.value })}
                    onFocus={focusIn} onBlur={focusOut} />
                </div>
                <button type="submit" style={{ padding: "0.6rem 1rem", borderRadius: "10px", background: "#DC2626", color: "#FFFFFF", fontWeight: 700, fontSize: "0.875rem", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px", whiteSpace: "nowrap" }}>
                  <Plus size={14} /> Agregar
                </button>
              </form>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {alergias.length === 0 ? (
                  <p style={{ color: "#9CA3AF", fontSize: "0.875rem" }}>Sin alergias registradas</p>
                ) : alergias.map(a => (
                  <div key={a.id} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "10px 14px", borderRadius: "10px", background: "#FEF2F2", border: "1px solid #FEE2E2" }}>
                    <ShieldAlert size={16} color="#DC2626" />
                    <div style={{ flex: 1 }}>
                      <span style={{ fontWeight: 600, fontSize: "0.875rem", color: "#1F2937" }}>{a.nombre}</span>
                      {a.observaciones && <span style={{ fontSize: "0.75rem", color: "#6B7280", marginLeft: "8px" }}>{a.observaciones}</span>}
                    </div>
                    <Badge label={a.severidad} color={severidadColor(a.severidad)} />
                    <button onClick={() => eliminarAlergia(a.id)}
                      style={{ padding: "4px 8px", borderRadius: "8px", background: "#FEE2E2", color: "#991B1B", border: "none", cursor: "pointer" }}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── DIAGNÓSTICOS ── */}
          {activeTab === "diagnosticos" && (
            <div>
              <form onSubmit={agregarDiag} style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: "12px", marginBottom: "16px" }}>
                <div>
                  <label style={labelStyle}>Nombre diagnóstico</label>
                  <input style={inputStyle} placeholder="Ej: Hipertensión arterial" value={formDiag.nombre}
                    onChange={e => setFormDiag({ ...formDiag, nombre: e.target.value })}
                    onFocus={focusIn} onBlur={focusOut} required />
                </div>
                <div>
                  <label style={labelStyle}>CIE-10</label>
                  <input style={inputStyle} placeholder="Ej: I10" value={formDiag.codigoCie10}
                    onChange={e => setFormDiag({ ...formDiag, codigoCie10: e.target.value })}
                    onFocus={focusIn} onBlur={focusOut} />
                </div>
                <div>
                  <label style={labelStyle}>Estado</label>
                  <select style={{ ...inputStyle, cursor: "pointer" }} value={formDiag.estado}
                    onChange={e => setFormDiag({ ...formDiag, estado: e.target.value })}>
                    <option value="ACTIVO">Activo</option>
                    <option value="CRONICO">Crónico</option>
                    <option value="CONTROLADO">Controlado</option>
                    <option value="RESUELTO">Resuelto</option>
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Fecha</label>
                  <input style={inputStyle} type="date" value={formDiag.fechaDiagnostico}
                    onChange={e => setFormDiag({ ...formDiag, fechaDiagnostico: e.target.value })}
                    onFocus={focusIn} onBlur={focusOut} />
                </div>
                <div style={{ gridColumn: "1 / -1", display: "flex", gap: "12px", alignItems: "flex-end" }}>
                  <div style={{ flex: 1 }}>
                    <label style={labelStyle}>Médico</label>
                    <input style={inputStyle} placeholder="Nombre del médico" value={formDiag.medico}
                      onChange={e => setFormDiag({ ...formDiag, medico: e.target.value })}
                      onFocus={focusIn} onBlur={focusOut} />
                  </div>
                  <button type="submit" style={{ padding: "0.6rem 1.25rem", borderRadius: "10px", background: "#3B82F6", color: "#FFFFFF", fontWeight: 700, fontSize: "0.875rem", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px", whiteSpace: "nowrap" }}>
                    <Plus size={14} /> Agregar diagnóstico
                  </button>
                </div>
              </form>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {diagnosticos.length === 0 ? (
                  <p style={{ color: "#9CA3AF", fontSize: "0.875rem" }}>Sin diagnósticos registrados</p>
                ) : diagnosticos.map(d => (
                  <div key={d.id} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "10px 14px", borderRadius: "10px", background: "#F9FAFB", border: "1px solid #F3F4F6" }}>
                    <FileText size={16} color="#6B7280" />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: "0.875rem", color: "#1F2937" }}>{d.nombre}</div>
                      <div style={{ fontSize: "0.75rem", color: "#6B7280" }}>CIE-10: {d.codigoCie10} · {d.medico} · {d.fechaDiagnostico}</div>
                    </div>
                    <Badge label={d.estado} color={estadoDiagColor(d.estado)} />
                    <button onClick={() => eliminarDiag(d.id)}
                      style={{ padding: "4px 8px", borderRadius: "8px", background: "#FEE2E2", color: "#991B1B", border: "none", cursor: "pointer" }}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── MEDICAMENTOS ── */}
          {activeTab === "medicamentos" && (
            <div>
              <form onSubmit={agregarMed} style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr auto", gap: "12px", marginBottom: "16px", alignItems: "flex-end" }}>
                <div>
                  <label style={labelStyle}>Medicamento</label>
                  <input style={inputStyle} placeholder="Ej: Enalapril" value={formMed.nombre}
                    onChange={e => setFormMed({ ...formMed, nombre: e.target.value })}
                    onFocus={focusIn} onBlur={focusOut} required />
                </div>
                <div>
                  <label style={labelStyle}>Dosis</label>
                  <input style={inputStyle} placeholder="Ej: 10mg" value={formMed.dosis}
                    onChange={e => setFormMed({ ...formMed, dosis: e.target.value })}
                    onFocus={focusIn} onBlur={focusOut} />
                </div>
                <div>
                  <label style={labelStyle}>Frecuencia</label>
                  <input style={inputStyle} placeholder="Ej: 1 vez al día" value={formMed.frecuencia}
                    onChange={e => setFormMed({ ...formMed, frecuencia: e.target.value })}
                    onFocus={focusIn} onBlur={focusOut} />
                </div>
                <button type="submit" style={{ padding: "0.6rem 1rem", borderRadius: "10px", background: "#3B82F6", color: "#FFFFFF", fontWeight: 700, fontSize: "0.875rem", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px", whiteSpace: "nowrap" }}>
                  <Plus size={14} /> Agregar
                </button>
              </form>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {medicamentos.length === 0 ? (
                  <p style={{ color: "#9CA3AF", fontSize: "0.875rem" }}>Sin medicamentos registrados</p>
                ) : medicamentos.map(m => (
                  <div key={m.id} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "10px 14px", borderRadius: "10px", background: "#F9FAFB", border: "1px solid #F3F4F6" }}>
                    <Heart size={16} color="#3B82F6" />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: "0.875rem", color: "#1F2937" }}>{m.nombre}</div>
                      <div style={{ fontSize: "0.75rem", color: "#6B7280" }}>{m.dosis} · {m.frecuencia}</div>
                    </div>
                    <Badge label={m.activo ? "Activo" : "Suspendido"} color={m.activo ? "green" : "gray"} />
                    <button onClick={() => eliminarMed(m.id)}
                      style={{ padding: "4px 8px", borderRadius: "8px", background: "#FEE2E2", color: "#991B1B", border: "none", cursor: "pointer" }}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── EXÁMENES ── */}
          {activeTab === "examenes" && (
            <div>
              <form onSubmit={agregarExamen} style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr auto", gap: "12px", marginBottom: "16px", alignItems: "flex-end" }}>
                <div>
                  <label style={labelStyle}>Examen</label>
                  <input style={inputStyle} placeholder="Ej: Hemograma completo" value={formExamen.nombre}
                    onChange={e => setFormExamen({ ...formExamen, nombre: e.target.value })}
                    onFocus={focusIn} onBlur={focusOut} required />
                </div>
                <div>
                  <label style={labelStyle}>Fecha</label>
                  <input style={inputStyle} type="date" value={formExamen.fecha}
                    onChange={e => setFormExamen({ ...formExamen, fecha: e.target.value })}
                    onFocus={focusIn} onBlur={focusOut} />
                </div>
                <div>
                  <label style={labelStyle}>Centro</label>
                  <input style={inputStyle} placeholder="Ej: CESFAM Norte" value={formExamen.centro}
                    onChange={e => setFormExamen({ ...formExamen, centro: e.target.value })}
                    onFocus={focusIn} onBlur={focusOut} />
                </div>
                <div>
                  <label style={labelStyle}>Estado</label>
                  <select style={{ ...inputStyle, cursor: "pointer" }} value={formExamen.estado}
                    onChange={e => setFormExamen({ ...formExamen, estado: e.target.value })}>
                    <option value="PENDIENTE">Pendiente</option>
                    <option value="EN_PROCESO">En proceso</option>
                    <option value="DISPONIBLE">Disponible</option>
                  </select>
                </div>
                <button type="submit" style={{ padding: "0.6rem 1rem", borderRadius: "10px", background: "#3B82F6", color: "#FFFFFF", fontWeight: 700, fontSize: "0.875rem", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px", whiteSpace: "nowrap" }}>
                  <Plus size={14} /> Agregar
                </button>
              </form>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {examenes.length === 0 ? (
                  <p style={{ color: "#9CA3AF", fontSize: "0.875rem" }}>Sin exámenes registrados</p>
                ) : examenes.map(e => (
                  <div key={e.id} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "10px 14px", borderRadius: "10px", background: "#F9FAFB", border: "1px solid #F3F4F6" }}>
                    <FlaskConical size={16} color="#6B7280" />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: "0.875rem", color: "#1F2937" }}>{e.nombre}</div>
                      <div style={{ fontSize: "0.75rem", color: "#6B7280" }}>{e.fecha} · {e.centro}</div>
                    </div>
                    <Badge label={e.estado} color={e.estado === "DISPONIBLE" ? "green" : e.estado === "EN_PROCESO" ? "blue" : "yellow"} />
                    <button onClick={() => eliminarExamen(e.id)}
                      style={{ padding: "4px 8px", borderRadius: "8px", background: "#FEE2E2", color: "#991B1B", border: "none", cursor: "pointer" }}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
