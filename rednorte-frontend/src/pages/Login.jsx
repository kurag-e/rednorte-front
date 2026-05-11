import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const user = await login(username, password);

      if (user.is_superuser || user.roles?.includes("admin")) {
        navigate("/admin");
      } else if (user.roles?.includes("doctor")) {
        navigate("/doctor");
      } else {
        navigate("/paciente");
      }
    } catch {
      setError("Credenciales inválidas. Verifica tu RUT limpio y contraseña.");
    }
  };

  return (
    <div className="login-page">
      <div className="card shadow login-card">
        <div className="card-body">
          <h2 className="text-center text-primary fw-bold">RedNorte</h2>
          <p className="text-center text-muted">Ingreso al sistema</p>

          {error && <div className="alert alert-danger">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">RUT limpio / Usuario</label>
              <input
                className="form-control"
                placeholder="Ej: 201234565"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Contraseña</label>
              <input
                className="form-control"
                type="password"
                placeholder="ClaveAA12"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button className="btn btn-primary w-100">Ingresar</button>

            <div className="text-center mt-3">
  <span className="text-muted">¿No tienes cuenta?</span>
  <br />
  <button
    type="button"
    className="btn btn-link"
    onClick={() => navigate("/registro")}
  >
    Registrarme como paciente
  </button>
</div>
          </form>
        </div>
      </div>
    </div>
  );
}