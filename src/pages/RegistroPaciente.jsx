import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../api/authService";
import { ChevronLeft, Eye, EyeOff } from "lucide-react";

const inputStyle = {
  width: "100%", padding: "0.65rem 0.85rem",
  borderRadius: "10px", border: "1.5px solid #E5E7EB",
  fontSize: "0.9rem", color: "#1F2937",
  background: "#F9FAFB", outline: "none",
  boxSizing: "border-box", fontFamily: "inherit",
};
const labelStyle = {
  display: "block", fontSize: "0.8rem",
  fontWeight: 600, color: "#374151", marginBottom: "5px",
};

const PREVISION_OPTIONS = [
  { value: "FONASA_A", label: "FONASA Tramo A" },
  { value: "FONASA_B", label: "FONASA Tramo B" },
  { value: "FONASA_C", label: "FONASA Tramo C" },
  { value: "FONASA_D", label: "FONASA Tramo D" },
  { value: "ISAPRE", label: "ISAPRE" },
  { value: "NINGUNA", label: "Sin previsión" },
];

export default function RegistroPaciente() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    rut: "", nombres: "", apellidos: "", genero: "M",
    mail: "", telefono: "", fecha_nacimiento: "",
    nombre_tutor: "", telefono_tutor: "",
    prevision: "FONASA_B", centro_salud: "",
    password: "",
  });

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      await authService.registerPatient(form);
      navigate("/login");
    } catch (err) {
      setError(err?.response?.data?.detail || "No se pudo registrar el paciente. Revisa los datos ingresados.");
    } finally { setLoading(false); }
  };

  const focusStyle = (e) => { e.target.style.borderColor = "#DC2626"; e.target.style.boxShadow = "0 0 0 3px rgba(220,38,38,0.08)"; };
  const blurStyle = (e) => { e.target.style.borderColor = "#E5E7EB"; e.target.style.boxShadow = "none"; };

  return (
    <div style={{ minHeight: "100vh", background: "#F9FAFB", display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem 1rem" }}>
      <div style={{ width: "100%", maxWidth: "600px" }}>

        <div style={{ marginBottom: "2rem" }}>
          <button onClick={() => navigate("/login")}
            style={{ display: "flex", alignItems: "center", gap: "6px", color: "#6B7280", background: "none", border: "none", cursor: "pointer", fontSize: "0.875rem", marginBottom: "1.5rem" }}>
            <ChevronLeft size={16} /> Volver al login
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "1rem" }}>
            <div style={{ width: "40px", height: "40px", borderRadius: "10px", background: "#DC2626", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, color: "#fff", fontSize: "0.9rem" }}>RN</div>
            <span style={{ fontWeight: 700, fontSize: "1.1rem", color: "#1F2937" }}>RedNorte</span>
          </div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#1F2937", margin: "0 0 4px" }}>Registro de paciente</h1>
          <p style={{ color: "#6B7280", fontSize: "0.875rem", margin: 0 }}>Crea tu cuenta para acceder al portal de salud.</p>
        </div>

        <div style={{ background: "#FFFFFF", borderRadius: "16px", padding: "2rem", boxShadow: "0 4px 24px rgba(0,0,0,0.08)", border: "1px solid rgba(0,0,0,0.06)" }}>

          {error && (
            <div style={{ padding: "0.85rem 1rem", borderRadius: "10px", background: "#FEE2E2", color: "#991B1B", border: "1px solid #FCA5A5", fontSize: "0.875rem", marginBottom: "1.5rem" }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>

            {/* Datos personales */}
            <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#9CA3AF", letterSpacing: "0.08em" }}>DATOS PERSONALES</div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div>
                <label style={labelStyle}>RUT</label>
                <input style={inputStyle} placeholder="12345678K" value={form.rut}
                  onChange={set("rut")} onFocus={focusStyle} onBlur={blurStyle} required />
              </div>
              <div>
                <label style={labelStyle}>Correo electrónico</label>
                <input style={inputStyle} type="email" placeholder="correo@email.com"
                  value={form.mail} onChange={set("mail")} onFocus={focusStyle} onBlur={blurStyle} required />
              </div>
              <div>
                <label style={labelStyle}>Nombres</label>
                <input style={inputStyle} placeholder="Juan" value={form.nombres}
                  onChange={set("nombres")} onFocus={focusStyle} onBlur={blurStyle} required />
              </div>
              <div>
                <label style={labelStyle}>Apellidos</label>
                <input style={inputStyle} placeholder="Pérez" value={form.apellidos}
                  onChange={set("apellidos")} onFocus={focusStyle} onBlur={blurStyle} required />
              </div>
              <div>
                <label style={labelStyle}>Género</label>
                <select style={{ ...inputStyle, cursor: "pointer" }} value={form.genero} onChange={set("genero")}>
                  <option value="M">Masculino</option>
                  <option value="F">Femenino</option>
                  <option value="O">Otro</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Teléfono</label>
                <input style={inputStyle} placeholder="912345678" value={form.telefono}
                  onChange={set("telefono")} onFocus={focusStyle} onBlur={blurStyle} required />
              </div>
              <div>
                <label style={labelStyle}>Fecha de nacimiento</label>
                <input style={inputStyle} type="date" value={form.fecha_nacimiento}
                  onChange={set("fecha_nacimiento")} onFocus={focusStyle} onBlur={blurStyle} required />
              </div>
            </div>

            {/* Información médica */}
            <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#9CA3AF", letterSpacing: "0.08em", marginTop: "0.5rem" }}>INFORMACIÓN MÉDICA</div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div>
                <label style={labelStyle}>Previsión de salud</label>
                <select style={{ ...inputStyle, cursor: "pointer" }} value={form.prevision} onChange={set("prevision")}>
                  {PREVISION_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <div>
                  <label style={labelStyle}>Centro de salud <span style={{ fontWeight: 400, color: "#9CA3AF" }}>(opcional)</span></label>                <input style={inputStyle} placeholder="Ej: CESFAM Norte" value={form.centro_salud}
                  onChange={set("centro_salud")} onFocus={focusStyle} onBlur={blurStyle} />
              </div>
            </div>

            {/* Tutor (opcional) */}
            <div style={{ padding: "1rem", borderRadius: "10px", background: "#F9FAFB", border: "1px solid #E5E7EB" }}>
              <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#9CA3AF", marginBottom: "10px", letterSpacing: "0.05em" }}>
                TUTOR / APODERADO (OPCIONAL)
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div>
                  <label style={labelStyle}>Nombre tutor</label>
                  <input style={inputStyle} placeholder="Nombre completo" value={form.nombre_tutor}
                    onChange={set("nombre_tutor")} onFocus={focusStyle} onBlur={blurStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Teléfono tutor</label>
                  <input style={inputStyle} placeholder="912345678" value={form.telefono_tutor}
                    onChange={set("telefono_tutor")} onFocus={focusStyle} onBlur={blurStyle} />
                </div>
              </div>
            </div>

            {/* Contraseña */}
            <div>
              <label style={labelStyle}>Contraseña</label>
              <div style={{ position: "relative" }}>
                <input style={{ ...inputStyle, paddingRight: "3rem" }}
                  type={showPassword ? "text" : "password"}
                  placeholder="Mínimo 8 caracteres, una mayúscula y dos números"
                  value={form.password} onChange={set("password")}
                  onFocus={focusStyle} onBlur={blurStyle} required />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#9CA3AF", display: "flex", alignItems: "center" }}>
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <p style={{ fontSize: "0.75rem", color: "#9CA3AF", marginTop: "4px" }}>
                Mínimo 8 caracteres, una mayúscula y dos números.
              </p>
            </div>

            <button type="submit" disabled={loading}
              style={{ width: "100%", padding: "0.875rem", borderRadius: "12px", border: "none", background: loading ? "#F87171" : "#DC2626", color: "#fff", fontWeight: 700, fontSize: "0.95rem", cursor: loading ? "not-allowed" : "pointer", boxShadow: "0 4px 12px rgba(220,38,38,0.3)", marginTop: "0.5rem" }}>
              {loading ? "Creando cuenta..." : "Crear cuenta paciente"}
            </button>

            <p style={{ textAlign: "center", fontSize: "0.8rem", color: "#9CA3AF", margin: 0 }}>
              ¿Ya tienes cuenta?{" "}
              <button type="button" onClick={() => navigate("/login")}
                style={{ color: "#DC2626", fontWeight: 600, background: "none", border: "none", cursor: "pointer" }}>
                Inicia sesión
              </button>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
