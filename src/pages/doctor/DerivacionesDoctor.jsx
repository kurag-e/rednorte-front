import { useState, useEffect, useRef } from "react";
import { gestionClinicaService } from "../../api/gestionClinicaService";
import { adminRedService } from "../../api/adminRedService";
import { CheckCircle, RefreshCw, AlertCircle, Users } from "lucide-react";

const normalizar = (t) =>
  (t || "").toString().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();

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
      {label && <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#374151", marginBottom: "5px" }}>{label}</label>}
      <input
        placeholder={placeholder} value={value} required={required}
        onChange={(e) => { onChange(e.target.value); setShow(true); }}
        onFocus={() => setShow(true)}
        autoComplete="off"
        className="w-full px-3 py-2.5 rounded-xl outline-none"
        style={{ background: "#F9FAFB", border: "1.5px solid #E5E7EB", fontSize: "0.875rem", color: "#1F2937", boxSizing: "border-box" }}
        onFocusProp={e => (e.target.style.borderColor = "#DC2626")}
        onBlur={e => (e.target.style.borderColor = "#E5E7EB")}
      />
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

function ConfirmModal({ open, title, desc, confirmLabel = "Confirmar", onConfirm, onCancel }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.45)" }}>
      <div className="w-full max-w-sm rounded-2xl p-6"
        style={{ background: "#FFFFFF", boxShadow: "0 24px 64px rgba(0,0,0,0.18)" }}>
        <h3 style={{ fontWeight: 700, fontSize: "1rem", color: "#1F2937", marginBottom: "8px" }}>{title}</h3>
        <p style={{ fontSize: "0.875rem", color: "#6B7280", lineHeight: 1.6, marginBottom: "20px" }}>{desc}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-2.5 rounded-xl"
            style={{ background: "#F3F4F6", color: "#374151", fontWeight: 600, border: "none", cursor: "pointer", fontSize: "0.875rem" }}>
            Cancelar
          </button>
          <button onClick={onConfirm} className="flex-1 py-2.5 rounded-xl"
            style={{ background: "#DC2626", color: "#FFFFFF", fontWeight: 600, border: "none", cursor: "pointer", fontSize: "0.875rem" }}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

const TIPO_OPTIONS = [
  { value: "ESPECIALIDAD", label: "Consulta de especialidad" },
  { value: "CIRUGIA", label: "Cirugía" },
  { value: "PROCEDIMIENTO", label: "Procedimiento" },
];

const URGENCIA_OPTIONS = [
  { value: 5, label: "5 — Crítica" },
  { value: 4, label: "4 — Alta" },
  { value: 3, label: "3 — Media" },
  { value: 2, label: "2 — Media-Baja" },
  { value: 1, label: "1 — Baja" },
];

export default function DerivacionesDoctor() {
  const [centros, setCentros] = useState([]);
  const [especialidades, setEspecialidades] = useState([]);
  const [pacientes, setPacientes] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [modal, setModal] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    rut: "", nombre: "", hospitalReferencia: "",
    especialidad: "", tipoSolicitud: "ESPECIALIDAD", nivelUrgencia: 3,
  });

  useEffect(() => {
    const cargar = async () => {
      try {
        const [c, e, p] = await Promise.all([
          adminRedService.listarCentros(),
          adminRedService.listarEspecialidades(),
          gestionClinicaService.listarPacientesEspera(),
        ]);
        setCentros(c);
        setEspecialidades(e);
        setPacientes(p);
      } catch { } finally { setLoadingData(false); }
    };
    cargar();
  }, []);

  const hospitalesSug = centros
    .filter(c => normalizar(c.nombre).includes(normalizar(form.hospitalReferencia)) && form.hospitalReferencia)
    .map(c => c.nombre);

  const especialidadesSug = especialidades
    .filter(e => normalizar(e.nombre).includes(normalizar(form.especialidad)) && form.especialidad)
    .map(e => e.nombre);

  const handleDerivar = async () => {
    setMensaje(""); setError("");
    try {
      await gestionClinicaService.registrarPacienteEspera({
        rut: form.rut,
        nombre: form.nombre,
        hospitalReferencia: form.hospitalReferencia,
        especialidad: form.especialidad,
        nivelUrgencia: Number(form.nivelUrgencia),
        puntajePrioridad: Number(form.nivelUrgencia) * 100,
      });
      setMensaje(`Paciente ${form.nombre} derivado correctamente a lista de espera de ${form.especialidad}.`);
      setForm({ rut: "", nombre: "", hospitalReferencia: "", especialidad: "", tipoSolicitud: "ESPECIALIDAD", nivelUrgencia: 3 });
      const p = await gestionClinicaService.listarPacientesEspera();
      setPacientes(p);
    } catch {
      setError("No se pudo derivar al paciente. Verifica que el RUT no esté ya en lista de espera.");
    }
    setModal(false);
  };

  const enEspera = pacientes.filter(p => p.estado === "EN_ESPERA");
  const asignados = pacientes.filter(p => p.estado === "ASIGNADO");

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#1F2937", margin: 0 }}>Derivaciones</h1>
        <p style={{ color: "#6B7280", fontSize: "0.875rem", marginTop: "4px" }}>
          Deriva pacientes a lista de espera según especialidad o procedimiento
        </p>
      </div>

      {mensaje && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-5"
          style={{ background: "#D1FAE5", border: "1px solid #6EE7B7" }}>
          <CheckCircle size={18} color="#10B981" />
          <span style={{ fontSize: "0.875rem", color: "#065F46", fontWeight: 600 }}>{mensaje}</span>
        </div>
      )}
      {error && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-5"
          style={{ background: "#FEE2E2", border: "1px solid #FCA5A5" }}>
          <AlertCircle size={18} color="#DC2626" />
          <span style={{ fontSize: "0.875rem", color: "#991B1B" }}>{error}</span>
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "En lista de espera", value: loadingData ? "..." : enEspera.length, color: "#F59E0B" },
          { label: "Asignados con hora", value: loadingData ? "..." : asignados.length, color: "#10B981" },
          { label: "Total derivados", value: loadingData ? "..." : pacientes.length, color: "#3B82F6" },
        ].map(({ label, value, color }) => (
          <div key={label} className="rounded-xl p-4"
            style={{ background: "#FFFFFF", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", border: "1px solid rgba(0,0,0,0.06)" }}>
            <div style={{ fontSize: "1.75rem", fontWeight: 700, color, lineHeight: 1 }}>{value}</div>
            <div style={{ fontSize: "0.8rem", color: "#6B7280", marginTop: "4px" }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Formulario derivación */}
      <div className="rounded-xl p-6 mb-6"
        style={{ background: "#FFFFFF", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", border: "1px solid rgba(0,0,0,0.06)" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "#1F2937", marginBottom: "20px" }}>
          Nueva derivación
        </h2>
        <form onSubmit={e => { e.preventDefault(); setModal(true); }}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#374151", marginBottom: "5px" }}>
                RUT paciente
              </label>
              <input value={form.rut} onChange={e => setForm({ ...form, rut: e.target.value })}
                placeholder="12345678K" required
                className="w-full px-3 py-2.5 rounded-xl outline-none"
                style={{ background: "#F9FAFB", border: "1.5px solid #E5E7EB", fontSize: "0.875rem", color: "#1F2937", boxSizing: "border-box" }}
                onFocus={e => (e.target.style.borderColor = "#DC2626")}
                onBlur={e => (e.target.style.borderColor = "#E5E7EB")} />
            </div>
            <div>
              <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#374151", marginBottom: "5px" }}>
                Nombre paciente
              </label>
              <input value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })}
                placeholder="Nombre completo" required
                className="w-full px-3 py-2.5 rounded-xl outline-none"
                style={{ background: "#F9FAFB", border: "1.5px solid #E5E7EB", fontSize: "0.875rem", color: "#1F2937", boxSizing: "border-box" }}
                onFocus={e => (e.target.style.borderColor = "#DC2626")}
                onBlur={e => (e.target.style.borderColor = "#E5E7EB")} />
            </div>
            <AutocompleteInput
              label="Hospital de referencia"
              placeholder="Ej: Hospital del Norte"
              value={form.hospitalReferencia}
              onChange={v => setForm({ ...form, hospitalReferencia: v })}
              sugerencias={hospitalesSug}
              onSelect={v => setForm({ ...form, hospitalReferencia: v })}
              required
            />
            <AutocompleteInput
              label="Especialidad"
              placeholder="Ej: Cardiología"
              value={form.especialidad}
              onChange={v => setForm({ ...form, especialidad: v })}
              sugerencias={especialidadesSug}
              onSelect={v => setForm({ ...form, especialidad: v })}
              required
            />
            <div>
              <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#374151", marginBottom: "5px" }}>
                Tipo de solicitud
              </label>
              <select value={form.tipoSolicitud} onChange={e => setForm({ ...form, tipoSolicitud: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl outline-none"
                style={{ background: "#F9FAFB", border: "1.5px solid #E5E7EB", fontSize: "0.875rem", color: "#1F2937", boxSizing: "border-box", cursor: "pointer" }}>
                {TIPO_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#374151", marginBottom: "5px" }}>
                Nivel de urgencia
              </label>
              <select value={form.nivelUrgencia} onChange={e => setForm({ ...form, nivelUrgencia: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl outline-none"
                style={{ background: "#F9FAFB", border: "1.5px solid #E5E7EB", fontSize: "0.875rem", color: "#1F2937", boxSizing: "border-box", cursor: "pointer" }}>
                {URGENCIA_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>
          <button type="submit"
            className="flex items-center gap-2 px-6 py-3 rounded-xl"
            style={{ background: "#DC2626", color: "#FFFFFF", fontWeight: 700, fontSize: "0.875rem", border: "none", cursor: "pointer", boxShadow: "0 4px 12px rgba(220,38,38,0.3)" }}>
            <Users size={16} /> Derivar paciente
          </button>
        </form>
      </div>

      {/* Lista de pacientes derivados recientes */}
      <div className="rounded-xl overflow-hidden"
        style={{ background: "#FFFFFF", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", border: "1px solid rgba(0,0,0,0.06)" }}>
        <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: "1px solid #F3F4F6" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "#1F2937", margin: 0 }}>
            Lista de espera — {pacientes.length} pacientes
          </h2>
          <button onClick={async () => { setLoadingData(true); const p = await gestionClinicaService.listarPacientesEspera(); setPacientes(p); setLoadingData(false); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg"
            style={{ background: "#F3F4F6", color: "#374151", fontSize: "0.8rem", fontWeight: 600, border: "none", cursor: "pointer" }}>
            <RefreshCw size={13} /> Actualizar
          </button>
        </div>
        <table className="w-full border-collapse">
          <thead>
            <tr style={{ borderBottom: "2px solid #F3F4F6", background: "#FAFAFA" }}>
              {["RUT", "Nombre", "Hospital", "Especialidad", "Urgencia", "Estado"].map(h => (
                <th key={h} className="px-4 py-3 text-left"
                  style={{ fontSize: "0.72rem", fontWeight: 700, color: "#9CA3AF", letterSpacing: "0.06em" }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loadingData ? (
              <tr><td colSpan={6} className="text-center py-8" style={{ color: "#9CA3AF" }}>Cargando...</td></tr>
            ) : pacientes.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-8" style={{ color: "#9CA3AF" }}>Sin pacientes en lista de espera</td></tr>
            ) : (
              [...pacientes].sort((a, b) => b.puntajePrioridad - a.puntajePrioridad).map((p, i, arr) => (
                <tr key={p.id} style={{ borderBottom: i < arr.length - 1 ? "1px solid #F9FAFB" : "none" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "#FAFAFA")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                  <td className="px-4 py-3" style={{ fontSize: "0.8rem", color: "#6B7280" }}>{p.rut}</td>
                  <td className="px-4 py-3" style={{ fontSize: "0.8rem", fontWeight: 600, color: "#1F2937" }}>{p.nombre}</td>
                  <td className="px-4 py-3" style={{ fontSize: "0.8rem", color: "#6B7280" }}>{p.hospitalReferencia}</td>
                  <td className="px-4 py-3" style={{ fontSize: "0.8rem", color: "#374151" }}>{p.especialidad}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded-full"
                      style={{
                        background: p.nivelUrgencia >= 4 ? "#FEE2E2" : p.nivelUrgencia === 3 ? "#FEF3C7" : "#F3F4F6",
                        color: p.nivelUrgencia >= 4 ? "#991B1B" : p.nivelUrgencia === 3 ? "#92400E" : "#374151",
                        fontSize: "0.72rem", fontWeight: 600,
                      }}>
                      Nivel {p.nivelUrgencia}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded-full"
                      style={{
                        background: p.estado === "ASIGNADO" ? "#D1FAE5" : "#FEF3C7",
                        color: p.estado === "ASIGNADO" ? "#065F46" : "#92400E",
                        fontSize: "0.72rem", fontWeight: 600,
                      }}>
                      {p.estado?.replace("_", " ")}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        open={modal}
        title="Confirmar derivación"
        desc={`¿Confirmas la derivación de ${form.nombre || "este paciente"} a lista de espera de ${form.especialidad || "la especialidad indicada"}?`}
        confirmLabel="Derivar"
        onConfirm={handleDerivar}
        onCancel={() => setModal(false)}
      />
    </div>
  );
}