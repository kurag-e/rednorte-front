import { useState } from "react";
import { authService } from "../../api/authService";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";

export default function CambiarPassword() {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje("");
    setError("");

    try {
      await authService.changePassword({
        old_password: oldPassword,
        new_password: newPassword,
      });

      setMensaje("Contraseña actualizada correctamente. Debes iniciar sesión nuevamente.");
      logout();

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch {
      setError("No se pudo cambiar la contraseña.");
    }
  };

  return (
    <div>
      <h2>Cambiar contraseña</h2>

      {mensaje && <div className="alert alert-success">{mensaje}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <form className="card card-body shadow-sm" onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Contraseña actual</label>
          <input
            type="password"
            className="form-control"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Nueva contraseña</label>
          <input
            type="password"
            className="form-control"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          <div className="form-text">
            Mínimo 8 caracteres, una mayúscula y dos números.
          </div>
        </div>

        <button className="btn btn-primary">Actualizar</button>
      </form>
    </div>
  );
}