import { Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function AdminLayout() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
        <div className="container">
          <Link className="navbar-brand fw-bold" to="/admin">RedNorte Admin</Link>

          <div className="navbar-nav ms-auto">
            <Link className="nav-link" to="/admin/centros">Centros</Link>
            <Link className="nav-link" to="/admin/especialidades">Especialidades</Link>
            <Link className="nav-link" to="/admin/clinica">Gestión Clínica</Link>
            <Link className="nav-link" to="/admin/gestion-usuarios">Usuarios</Link>      
            <button className="btn btn-outline-light btn-sm ms-2" onClick={handleLogout}>
              Salir
            </button>
          </div>
        </div>
      </nav>

      <main className="container py-4">
        <p className="text-muted">Sesión: {user?.email}</p>
        <Outlet />
      </main>
    </>
  );
}