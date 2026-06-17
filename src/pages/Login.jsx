import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { Eye, EyeOff, ChevronRight, Building2, Users, Heart, Shield } from "lucide-react";
import { adminRedService } from "../api/adminRedService";

const FEATURES = [
  { icon: Users, text: "Gestión unificada de pacientes, médicos y centros" },
  { icon: Heart, text: "Priorización clínica y listas de espera optimizadas" },
  { icon: Building2, text: "Red integrada de hospitales y clínicas" },
  { icon: Shield, text: "Seguridad y privacidad de datos médicos garantizada" },
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [rut, setRut] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const userData = await login(rut, password);
      const roles = userData?.roles || [];
      if (roles.includes("admin") || userData?.is_superuser) {
        navigate("/admin");
      } else if (roles.includes("doctor")) {
        navigate("/doctor");
      } else {
        navigate("/paciente");
      }
    } catch {
      setError("RUT o contraseña incorrectos.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", background: "#F9FAFB" }}>

      {/* Panel izquierdo */}
      <div className="hidden lg:flex flex-col justify-between"
        style={{
          width: "52%",
          background: "linear-gradient(145deg, #1F2937 0%, #111827 100%)",
          position: "relative",
          overflow: "hidden",
        }}>

        {/* Patrón de fondo */}
        <div style={{
          position: "absolute", inset: 0, opacity: 0.05,
          backgroundImage: "radial-gradient(circle at 2px 2px, #fff 1px, transparent 0)",
          backgroundSize: "32px 32px",
        }} />

        {/* Barra roja superior */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "4px", background: "#DC2626" }} />

        {/* Logo */}
        <div style={{ position: "relative", zIndex: 10, padding: "3rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{
              width: "44px", height: "44px", borderRadius: "10px",
              background: "#DC2626", display: "flex", alignItems: "center",
              justifyContent: "center", fontWeight: 800, color: "#fff", fontSize: "1rem",
            }}>RN</div>
            <span style={{ color: "#fff", fontWeight: 700, fontSize: "1.25rem" }}>RedNorte</span>
          </div>
        </div>

        {/* Contenido central */}
        <div style={{ position: "relative", zIndex: 10, padding: "0 3rem 4rem", flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ marginBottom: "2.5rem" }}>
            <h1 style={{
              color: "#fff", fontSize: "2.75rem", fontWeight: 700,
              lineHeight: 1.15, letterSpacing: "-0.02em", margin: "0 0 1rem",
            }}>
              Salud conectada para<br />
              <span style={{ color: "#EF4444" }}>todos los chilenos.</span>
            </h1>
            <p style={{ color: "#9CA3AF", fontSize: "1.05rem", lineHeight: 1.7, margin: 0 }}>
              Plataforma de gestión hospitalaria integrada. Conectando pacientes,
              médicos y administradores en un único sistema.
            </p>
          </div>

          {/* Features */}
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "3rem" }}>
            {FEATURES.map(({ icon: Icon, text }) => (
              <div key={text} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{
                  width: "28px", height: "28px", borderRadius: "50%",
                  background: "rgba(220,38,38,0.15)",
                  display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                }}>
                  <Icon size={14} color="#EF4444" />
                </div>
                <span style={{ color: "#D1D5DB", fontSize: "0.875rem" }}>{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div style={{
          position: "relative", zIndex: 10, padding: "1.5rem 3rem",
          borderTop: "1px solid rgba(255,255,255,0.06)",
        }}>
          <p style={{ color: "#4B5563", fontSize: "0.75rem", margin: 0 }}>
            © 2026 RedNorte · Servicio de Salud Regional del Norte
          </p>
        </div>
      </div>

      {/* Panel derecho — formulario */}
      <div style={{
        flex: 1, display: "flex", alignItems: "center",
        justifyContent: "center", padding: "1.5rem 3rem",
      }}>
        <div style={{ width: "100%", maxWidth: "420px" }}>

          {/* Logo móvil */}
          <div className="lg:hidden" style={{ textAlign: "center", marginBottom: "2rem" }}>
            <div style={{
              width: "52px", height: "52px", borderRadius: "12px",
              background: "#DC2626", display: "flex", alignItems: "center",
              justifyContent: "center", fontWeight: 800, color: "#fff",
              fontSize: "1.2rem", margin: "0 auto 8px",
            }}>RN</div>
            <span style={{ fontWeight: 700, fontSize: "1.25rem", color: "#1F2937" }}>RedNorte</span>
          </div>

          <div style={{ marginBottom: "2rem" }}>
            <h2 style={{ fontSize: "1.75rem", fontWeight: 700, color: "#1F2937", letterSpacing: "-0.02em", margin: "0 0 6px" }}>
              Ingresa al sistema
            </h2>
            <p style={{ color: "#6B7280", fontSize: "0.9rem", margin: 0 }}>
              Usa tu RUT y contraseña para continuar.
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>

            {/* RUT */}
            <div>
              <label style={{ display: "block", fontSize: "0.875rem", fontWeight: 600, color: "#374151", marginBottom: "6px" }}>
                RUT
              </label>
              <input
                type="text"
                value={rut}
                onChange={e => setRut(e.target.value)}
                placeholder="12345678K"
                required
                autoFocus
                style={{
                  width: "100%", padding: "0.75rem 1rem",
                  borderRadius: "12px", border: "1.5px solid #E5E7EB",
                  fontSize: "0.95rem", color: "#1F2937",
                  background: "#F9FAFB", outline: "none",
                  boxSizing: "border-box", transition: "border-color 0.2s",
                }}
                onFocus={e => { e.target.style.borderColor = "#DC2626"; e.target.style.boxShadow = "0 0 0 3px rgba(220,38,38,0.08)"; }}
                onBlur={e => { e.target.style.borderColor = "#E5E7EB"; e.target.style.boxShadow = "none"; }}
              />
            </div>

            {/* Contraseña */}
            <div>
              <label style={{ display: "block", fontSize: "0.875rem", fontWeight: 600, color: "#374151", marginBottom: "6px" }}>
                Contraseña
              </label>
              <div style={{ position: "relative" }}>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  style={{
                    width: "100%", padding: "0.75rem 3rem 0.75rem 1rem",
                    borderRadius: "12px", border: "1.5px solid #E5E7EB",
                    fontSize: "0.95rem", color: "#1F2937",
                    background: "#F9FAFB", outline: "none",
                    boxSizing: "border-box", transition: "border-color 0.2s",
                  }}
                  onFocus={e => { e.target.style.borderColor = "#DC2626"; e.target.style.boxShadow = "0 0 0 3px rgba(220,38,38,0.08)"; }}
                  onBlur={e => { e.target.style.borderColor = "#E5E7EB"; e.target.style.boxShadow = "none"; }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute", right: "12px", top: "50%",
                    transform: "translateY(-50%)", background: "none",
                    border: "none", cursor: "pointer", color: "#9CA3AF",
                    display: "flex", alignItems: "center",
                  }}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div style={{
                padding: "0.75rem 1rem", borderRadius: "8px",
                background: "#FEE2E2", color: "#991B1B",
                border: "1px solid #FCA5A5", fontSize: "0.875rem",
              }}>
                {error}
              </div>
            )}

            {/* Botón ingresar */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%", padding: "0.875rem",
                borderRadius: "12px", border: "none",
                background: loading ? "#F87171" : "#DC2626",
                color: "#fff", fontWeight: 600, fontSize: "0.95rem",
                cursor: loading ? "not-allowed" : "pointer",
                boxShadow: "0 4px 12px rgba(220,38,38,0.3)",
                display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                transition: "background 0.2s",
              }}>
              {loading ? (
                <>
                  <span style={{
                    width: "16px", height: "16px", border: "2px solid rgba(255,255,255,0.3)",
                    borderTopColor: "#fff", borderRadius: "50%",
                    display: "inline-block", animation: "spin 0.8s linear infinite",
                  }} />
                  Validando acceso...
                </>
              ) : (
                <>Ingresar al sistema <ChevronRight size={16} /></>
              )}
            </button>

            {/* Registro */}
            <p style={{ textAlign: "center", fontSize: "0.8rem", color: "#9CA3AF", margin: 0 }}>
              ¿No tienes cuenta?{" "}
              <button
                type="button"
                onClick={() => navigate("/registro")}
                style={{ color: "#DC2626", fontWeight: 600, background: "none", border: "none", cursor: "pointer" }}>
                Regístrate aquí
              </button>
            </p>
          </form>
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .hidden { display: none; }
        @media (min-width: 1024px) { .hidden.lg\\:flex { display: flex !important; } .lg\\:hidden { display: none !important; } }
      `}</style>
    </div>
  );
}