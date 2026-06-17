import { useState, useEffect } from "react";
import { useAuth } from "../../auth/AuthContext";
import axiosClient from "../../api/axiosClient";
import { AlertCircle, Heart, Download, Printer, ShieldAlert } from "lucide-react";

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
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full"
      style={{ background: cfg.bg, color: cfg.text, fontSize: "0.72rem", fontWeight: 600 }}>
      {label}
    </span>
  );
}

function Tabs({ items, active, onChange }) {
  return (
    <div className="flex gap-1 p-1 rounded-xl mb-5"
      style={{ background: "#F3F4F6", display: "inline-flex" }}>
      {items.map(item => (
        <button key={item.id} onClick={() => onChange(item.id)}
          className="px-4 py-1.5 rounded-lg transition-all"
          style={{ fontSize: "0.8rem", fontWeight: active === item.id ? 600 : 400, color: active === item.id ? "#1F2937" : "#6B7280", background: active === item.id ? "#FFFFFF" : "transparent", border: "none", cursor: "pointer", boxShadow: active === item.id ? "0 1px 3px rgba(0,0,0,0.08)" : "none" }}>
          {item.label}
        </button>
      ))}
    </div>
  );
}

const estadoDiagColor = (e) => {
  if (!e) return "gray";
  const s = e.toUpperCase();
  if (s === "ACTIVO") return "red";
  if (s === "CRONICO") return "yellow";
  if (s === "CONTROLADO") return "green";
  return "gray";
};

const estadoExamenColor = (e) => {
  if (!e) return "gray";
  if (e.toUpperCase() === "DISPONIBLE") return "green";
  if (e.toUpperCase() === "PENDIENTE") return "yellow";
  return "gray";
};

const severidadColor = (s) => {
  if (!s) return "gray";
  if (s === "GRAVE") return "red";
  if (s === "MODERADA") return "orange";
  return "yellow";
};

const PREVISION_LABELS = {
  FONASA_A: "FONASA Tramo A", FONASA_B: "FONASA Tramo B",
  FONASA_C: "FONASA Tramo C", FONASA_D: "FONASA Tramo D",
  ISAPRE: "ISAPRE", NINGUNA: "Sin previsión",
};

export default function HistoriaClinica() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [diagnosticos, setDiagnosticos] = useState([]);
  const [medicamentos, setMedicamentos] = useState([]);
  const [examenes, setExamenes] = useState([]);
  const [alergias, setAlergias] = useState([]);
  const [loading, setLoading] = useState(true);

  const nombre = user?.profile?.nombres || "Paciente";
  const apellido = user?.profile?.apellidos || "";
  const rut = user?.profile?.rut || user?.rut_login || "—";
  const iniciales = (nombre[0] || "P") + (apellido[0] || "");
  const prevision = PREVISION_LABELS[user?.profile?.prevision] || user?.profile?.prevision || "—";
  const centroSalud = user?.profile?.centro_salud || "—";

  useEffect(() => {
    const cargar = async () => {
      try {
        const { data } = await axiosClient.get(`/api/clinica/historia/${encodeURIComponent(rut)}/resumen`);
        setDiagnosticos(data.diagnosticos || []);
        setMedicamentos(data.medicamentos || []);
        setExamenes(data.examenes || []);
        setAlergias(data.alergias || []);
      } catch (e) {
        console.error("No se pudo cargar historia clínica:", e);
      } finally {
        setLoading(false);
      }
    };
    if (rut && rut !== "—") cargar();
    else setLoading(false);
  }, [rut]);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#1F2937", margin: 0 }}>Historia Clínica</h1>
        <p style={{ color: "#6B7280", fontSize: "0.875rem", marginTop: "4px" }}>Ficha clínica · RUT: {rut}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tarjeta paciente */}
        <div className="rounded-xl p-5"
          style={{ background: "#FFFFFF", boxShadow: "0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)", border: "1px solid rgba(0,0,0,0.06)" }}>
          <div className="flex flex-col items-center text-center mb-4">
            <div className="w-16 h-16 rounded-full flex items-center justify-center text-white mb-3"
              style={{ background: "#10B981", fontSize: "1.25rem", fontWeight: 700 }}>
              {iniciales.toUpperCase()}
            </div>
            <div style={{ fontWeight: 700, color: "#1F2937", fontSize: "1rem" }}>{nombre} {apellido}</div>
            <div style={{ fontSize: "0.75rem", color: "#6B7280" }}>RUT: {rut}</div>
          </div>
          <div className="space-y-2.5">
            {[
              { label: "Fecha de nacimiento", value: user?.profile?.fecha_nacimiento || "—" },
              { label: "Género", value: user?.profile?.genero === "M" ? "Masculino" : user?.profile?.genero === "F" ? "Femenino" : "—" },
              { label: "Teléfono", value: user?.profile?.telefono || "—" },
              { label: "Centro de salud", value: centroSalud },
              { label: "Médico de cabecera", value: "—" },
              { label: "Previsión", value: prevision },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between items-start gap-2"
                style={{ borderBottom: "1px solid #F9FAFB", paddingBottom: "8px" }}>
                <span style={{ fontSize: "0.75rem", color: "#9CA3AF" }}>{label}</span>
                <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "#1F2937", textAlign: "right" }}>{value}</span>
              </div>
            ))}
          </div>
          <div className="flex gap-2 mt-4">
            <button className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg"
              style={{ background: "#F3F4F6", color: "#374151", fontSize: "0.75rem", fontWeight: 600, border: "none", cursor: "pointer" }}>
              <Printer size={13} /> Imprimir
            </button>
            <button className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg"
              style={{ background: "#FEF2F2", color: "#DC2626", fontSize: "0.75rem", fontWeight: 600, border: "none", cursor: "pointer" }}>
              <Download size={13} /> Exportar
            </button>
          </div>
        </div>

        {/* Contenido con tabs */}
        <div className="lg:col-span-2">
          <Tabs
            items={[
              { id: "overview", label: "Resumen" },
              { id: "diagnoses", label: `Diagnósticos (${diagnosticos.length})` },
              { id: "medications", label: `Medicamentos (${medicamentos.length})` },
              { id: "exams", label: `Exámenes (${examenes.length})` },
            ]}
            active={activeTab}
            onChange={setActiveTab}
          />

          {loading && (
            <div className="animate-pulse space-y-3">
              {[1,2,3].map(i => <div key={i} className="h-16 rounded-xl" style={{ background: "#F3F4F6" }} />)}
            </div>
          )}

          {!loading && activeTab === "overview" && (
            <div className="space-y-4">
              {/* Alergias reales */}
              <div className="rounded-xl p-5"
                style={{ background: "#FFFFFF", border: "1px solid rgba(0,0,0,0.06)", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}>
                <div style={{ fontWeight: 700, color: "#1F2937", marginBottom: "12px", fontSize: "0.9rem" }}>
                  Alergias y alertas clínicas
                </div>
                {alergias.length === 0 ? (
                  <p style={{ fontSize: "0.85rem", color: "#9CA3AF" }}>Sin alergias registradas</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {alergias.map(a => (
                      <span key={a.id} className="flex items-center gap-1.5 px-3 py-1 rounded-full"
                        style={{ background: "#FEE2E2", color: "#991B1B", fontSize: "0.75rem", fontWeight: 600 }}>
                        <ShieldAlert size={12} /> {a.nombre}
                        {a.severidad && <span style={{ fontSize: "0.65rem", opacity: 0.8 }}>({a.severidad})</span>}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Diagnósticos activos */}
              <div className="rounded-xl p-5"
                style={{ background: "#FFFFFF", border: "1px solid rgba(0,0,0,0.06)", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}>
                <div style={{ fontWeight: 700, color: "#1F2937", marginBottom: "12px", fontSize: "0.9rem" }}>Diagnósticos activos</div>
                {diagnosticos.length === 0 ? (
                  <p style={{ fontSize: "0.85rem", color: "#9CA3AF" }}>Sin diagnósticos registrados</p>
                ) : (
                  <div className="space-y-2">
                    {diagnosticos.slice(0, 3).map(d => (
                      <div key={d.id} className="flex items-start justify-between gap-4 p-3 rounded-xl" style={{ background: "#F9FAFB" }}>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: "0.85rem", color: "#1F2937" }}>{d.nombre}</div>
                          <div style={{ fontSize: "0.75rem", color: "#6B7280" }}>CIE-10: {d.codigoCie10} · {d.medico}</div>
                        </div>
                        <Badge label={d.estado} color={estadoDiagColor(d.estado)} />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Medicamentos activos */}
              <div className="rounded-xl p-5"
                style={{ background: "#FFFFFF", border: "1px solid rgba(0,0,0,0.06)", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}>
                <div style={{ fontWeight: 700, color: "#1F2937", marginBottom: "12px", fontSize: "0.9rem" }}>Medicamentos activos</div>
                {medicamentos.filter(m => m.activo).length === 0 ? (
                  <p style={{ fontSize: "0.85rem", color: "#9CA3AF" }}>Sin medicamentos activos</p>
                ) : (
                  <div className="space-y-2">
                    {medicamentos.filter(m => m.activo).map(m => (
                      <div key={m.id} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: "#F9FAFB" }}>
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "#DBEAFE" }}>
                          <Heart size={14} color="#3B82F6" />
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: "0.85rem", color: "#1F2937" }}>{m.nombre}</div>
                          <div style={{ fontSize: "0.75rem", color: "#6B7280" }}>{m.dosis} · {m.frecuencia}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {!loading && activeTab === "diagnoses" && (
            <div className="rounded-xl p-5" style={{ background: "#FFFFFF", border: "1px solid rgba(0,0,0,0.06)", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}>
              {diagnosticos.length === 0 ? (
                <p className="text-center py-8" style={{ color: "#9CA3AF" }}>Sin diagnósticos registrados</p>
              ) : (
                <div className="space-y-3">
                  {diagnosticos.map(d => (
                    <div key={d.id} className="flex items-start justify-between gap-4 p-3 rounded-xl" style={{ background: "#F9FAFB" }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: "0.875rem", color: "#1F2937" }}>{d.nombre}</div>
                        <div style={{ fontSize: "0.75rem", color: "#6B7280" }}>CIE-10: {d.codigoCie10}</div>
                        <div style={{ fontSize: "0.7rem", color: "#9CA3AF" }}>{d.fechaDiagnostico} · {d.medico}</div>
                      </div>
                      <Badge label={d.estado} color={estadoDiagColor(d.estado)} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {!loading && activeTab === "medications" && (
            <div className="rounded-xl p-5" style={{ background: "#FFFFFF", border: "1px solid rgba(0,0,0,0.06)", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}>
              {medicamentos.length === 0 ? (
                <p className="text-center py-8" style={{ color: "#9CA3AF" }}>Sin medicamentos registrados</p>
              ) : (
                <div className="space-y-3">
                  {medicamentos.map(m => (
                    <div key={m.id} className="flex items-center gap-4 p-3 rounded-xl" style={{ background: "#F9FAFB" }}>
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "#DBEAFE" }}>
                        <Heart size={18} color="#3B82F6" />
                      </div>
                      <div className="flex-1">
                        <div style={{ fontWeight: 600, fontSize: "0.875rem", color: "#1F2937" }}>{m.nombre}</div>
                        <div style={{ fontSize: "0.75rem", color: "#6B7280" }}>{m.dosis} · {m.frecuencia}</div>
                      </div>
                      <Badge label={m.activo ? "Activo" : "Suspendido"} color={m.activo ? "green" : "gray"} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {!loading && activeTab === "exams" && (
            <div className="rounded-xl p-5" style={{ background: "#FFFFFF", border: "1px solid rgba(0,0,0,0.06)", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}>
              {examenes.length === 0 ? (
                <p className="text-center py-8" style={{ color: "#9CA3AF" }}>Sin exámenes registrados</p>
              ) : (
                <div className="space-y-3">
                  {examenes.map(e => (
                    <div key={e.id} className="flex items-center gap-4 p-3 rounded-xl" style={{ background: "#F9FAFB" }}>
                      <div className="flex-1">
                        <div style={{ fontWeight: 600, fontSize: "0.875rem", color: "#1F2937" }}>{e.nombre}</div>
                        <div style={{ fontSize: "0.75rem", color: "#6B7280" }}>{e.fecha} · {e.centro}</div>
                      </div>
                      <Badge label={e.estado} color={estadoExamenColor(e.estado)} />
                      {e.estado === "DISPONIBLE" && (
                        <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg"
                          style={{ background: "#DC2626", color: "#FFFFFF", fontSize: "0.75rem", fontWeight: 600, border: "none", cursor: "pointer" }}>
                          <Download size={12} /> Ver
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
