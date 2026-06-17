import { useState } from "react";
import { useAuth } from "../../auth/AuthContext";
import { Mail, Phone, MapPin, User, Building2, CreditCard } from "lucide-react";

function Badge({ label, color }) {
  const configs = {
    green: { bg: "#D1FAE5", text: "#065F46" },
    gray:  { bg: "#F3F4F6", text: "#374151" },
  };
  const cfg = configs[color] ?? configs.gray;
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full"
      style={{ background: cfg.bg, color: cfg.text, fontSize: "0.72rem", fontWeight: 600 }}>
      {label}
    </span>
  );
}

const PREVISION_LABELS = {
  FONASA_A: "FONASA Tramo A",
  FONASA_B: "FONASA Tramo B",
  FONASA_C: "FONASA Tramo C",
  FONASA_D: "FONASA Tramo D",
  ISAPRE: "ISAPRE",
  NINGUNA: "Sin previsión",
};

export default function PerfilPaciente() {
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  const nombre = user?.profile?.nombres || "";
  const apellido = user?.profile?.apellidos || "";
  const rut = user?.profile?.rut || user?.rut_login || "—";
  const iniciales = (nombre[0] || "P") + (apellido[0] || "");
  const prevision = PREVISION_LABELS[user?.profile?.prevision] || user?.profile?.prevision || "—";
  const centroSalud = user?.profile?.centro_salud || "—";

  const handleSave = () => {
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#1F2937", margin: 0 }}>Mi Perfil</h1>
          <p style={{ color: "#6B7280", fontSize: "0.875rem", marginTop: "4px" }}>Información personal y de contacto</p>
        </div>
        <button onClick={editing ? handleSave : () => setEditing(true)}
          className="px-4 py-2 rounded-xl"
          style={{ background: editing ? "#DC2626" : "#F3F4F6", color: editing ? "#FFFFFF" : "#374151", fontWeight: 600, fontSize: "0.875rem", border: "none", cursor: "pointer" }}>
          {editing ? "Guardar cambios" : "Editar perfil"}
        </button>
      </div>

      {saved && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl mb-4"
          style={{ background: "#D1FAE5", border: "1px solid #6EE7B7" }}>
          <span style={{ fontSize: "0.875rem", color: "#065F46", fontWeight: 600 }}>✓ Perfil actualizado correctamente</span>
        </div>
      )}

      <div className="rounded-xl p-6"
        style={{ background: "#FFFFFF", boxShadow: "0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)", border: "1px solid rgba(0,0,0,0.06)" }}>

        {/* Avatar */}
        <div className="flex items-center gap-5 mb-6 pb-6" style={{ borderBottom: "1px solid #F3F4F6" }}>
          <div className="w-20 h-20 rounded-full flex items-center justify-center text-white"
            style={{ background: "#10B981", fontSize: "1.5rem", fontWeight: 700 }}>
            {iniciales.toUpperCase()}
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: "1.25rem", color: "#1F2937" }}>{nombre} {apellido}</div>
            <div style={{ fontSize: "0.875rem", color: "#6B7280" }}>RUT: {rut}</div>
            <Badge label="Paciente activo" color="green" />
          </div>
        </div>

        {/* Datos de contacto */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {[
            { label: "Correo electrónico", value: user?.email || "—", icon: Mail },
            { label: "Teléfono", value: user?.profile?.telefono || "—", icon: Phone },
            { label: "Centro de salud", value: centroSalud, icon: Building2 },
            { label: "Médico de cabecera", value: "Asignado según atenciones", icon: User },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label}>
              <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 600, color: "#9CA3AF", marginBottom: "6px" }}>
                {label}
              </label>
              {editing && label !== "Médico de cabecera" ? (
                <input defaultValue={value}
                  className="w-full px-3 py-2.5 rounded-xl outline-none"
                  style={{ background: "#F9FAFB", border: "1.5px solid #E5E7EB", fontSize: "0.875rem", color: "#1F2937" }}
                  onFocus={e => (e.target.style.borderColor = "#DC2626")}
                  onBlur={e => (e.target.style.borderColor = "#E5E7EB")} />
              ) : (
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl"
                  style={{ background: "#F9FAFB", fontSize: "0.875rem", color: "#1F2937" }}>
                  <Icon size={14} color="#9CA3AF" />
                  {value}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Información médica */}
        <div className="pt-4" style={{ borderTop: "1px solid #F3F4F6" }}>
          <div style={{ fontWeight: 700, fontSize: "0.875rem", color: "#1F2937", marginBottom: "12px" }}>
            Información médica
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Fecha nacimiento", value: user?.profile?.fecha_nacimiento || "—" },
              { label: "Género", value: user?.profile?.genero === "M" ? "Masculino" : user?.profile?.genero === "F" ? "Femenino" : "—" },
              { label: "Previsión", value: prevision },
              { label: "RUT", value: rut },
            ].map(({ label, value }) => (
              <div key={label} className="p-3 rounded-xl" style={{ background: "#F9FAFB" }}>
                <div style={{ fontSize: "0.7rem", color: "#9CA3AF" }}>{label}</div>
                <div style={{ fontWeight: 600, fontSize: "0.875rem", color: "#1F2937", marginTop: "2px" }}>{value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
