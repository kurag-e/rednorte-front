import { Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function PacienteLayout() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
        <div className="container">
          <Link className="navbar-brand fw-bold" to="/paciente">Portal Paciente</Link>

          <div className="navbar-nav ms-auto">
            <Link className="nav-link" to="/paciente/perfil">Mi perfil</Link>
            <Link className="nav-link" to="/paciente/estado-atencion">Estado atención</Link>
            <Link className="nav-link" to="/paciente/cambiar-password">Cambiar clave</Link>
            <Link className="nav-link" to="/paciente/solicitar-hora">
  Solicitar hora
</Link>
            <button className="btn btn-outline-light btn-sm ms-2" onClick={handleLogout}>
              Salir
            </button>
          </div>
        </div>
      </nav>

      <main className="container py-4">
        <p className="text-muted">Paciente: {user?.email}</p>
        <Outlet />
      </main>
    </>
  );
}