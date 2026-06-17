import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import { authService } from "../../api/authService";
import { Eye, EyeOff, KeyRound } from "lucide-react";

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

export default function CambiarPassword() {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const focus = (e) => { e.target.style.borderColor = "#DC2626"; e.target.style.boxShadow = "0 0 0 3px rgba(220,38,38,0.08)"; };
  const blur = (e) => { e.target.style.borderColor = "#E5E7EB"; e.target.style.boxShadow = "none"; };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje(""); setError(""); setLoading(true);
    try {
      await authService.changePassword({ old_password: oldPassword, new_password: newPassword });
      setMensaje("Contraseña actualizada correctamente. Redirigiendo...");
      logout();
      setTimeout(() => navigate("/login"), 1500);
    } catch {
      setError("No se pudo cambiar la contraseña. Verifica que la contraseña actual sea correcta.");
    } finally { setLoading(false); }
  };

  return (
    <div style={{ padding: "2rem", maxWidth: "480px" }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "1.5rem" }}>
        <div style={{ width: "40px", height: "40px", borderRadius: "10px", background: "#FEE2E2", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <KeyRound size={20} color="#DC2626" />
        </div>
        <div>
          <h2 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 700, color: "#1F2937" }}>Cambiar contraseña</h2>
          <p style={{ margin: 0, fontSize: "0.8rem", color: "#6B7280" }}>Actualiza tu contraseña de acceso</p>
        </div>
      </div>

      {/* Mensaje éxito */}
      {mensaje && (
        <div style={{ padding: "0.85rem 1rem", borderRadius: "10px", background: "#D1FAE5", color: "#065F46", border: "1px solid #6EE7B7", fontSize: "0.875rem", marginBottom: "1.25rem" }}>
          {mensaje}
        </div>
      )}

      {/* Mensaje error */}
      {error && (
        <div style={{ padding: "0.85rem 1rem", borderRadius: "10px", background: "#FEE2E2", color: "#991B1B", border: "1px solid #FCA5A5", fontSize: "0.875rem", marginBottom: "1.25rem" }}>
          {error}
        </div>
      )}

      {/* Formulario */}
      <div style={{ background: "#FFFFFF", borderRadius: "16px", padding: "1.5rem", boxShadow: "0 4px 24px rgba(0,0,0,0.07)", border: "1px solid rgba(0,0,0,0.06)" }}>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>

          {/* Contraseña actual */}
          <div>
            <label style={labelStyle}>Contraseña actual</label>
            <div style={{ position: "relative" }}>
              <input
                style={{ ...inputStyle, paddingRight: "3rem" }}
                type={showOld ? "text" : "password"}
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                onFocus={focus} onBlur={blur}
                placeholder="••••••••"
                required
              />
              <button type="button" onClick={() => setShowOld(!showOld)}
                style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#9CA3AF", display: "flex", alignItems: "center" }}>
                {showOld ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Nueva contraseña */}
          <div>
            <label style={labelStyle}>Nueva contraseña</label>
            <div style={{ position: "relative" }}>
              <input
                style={{ ...inputStyle, paddingRight: "3rem" }}
                type={showNew ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                onFocus={focus} onBlur={blur}
                placeholder="••••••••"
                required
              />
              <button type="button" onClick={() => setShowNew(!showNew)}
                style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#9CA3AF", display: "flex", alignItems: "center" }}>
                {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <p style={{ fontSize: "0.75rem", color: "#9CA3AF", marginTop: "4px", marginBottom: 0 }}>
              Mínimo 8 caracteres, una mayúscula y dos números.
            </p>
          </div>

          {/* Botón */}
          <button type="submit" disabled={loading}
            style={{ width: "100%", padding: "0.875rem", borderRadius: "12px", border: "none", background: loading ? "#F87171" : "#DC2626", color: "#fff", fontWeight: 700, fontSize: "0.95rem", cursor: loading ? "not-allowed" : "pointer", boxShadow: "0 4px 12px rgba(220,38,38,0.3)" }}>
            {loading ? "Actualizando..." : "Actualizar contraseña"}
          </button>

        </form>
      </div>
    </div>
  );
}