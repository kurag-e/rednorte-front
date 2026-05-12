import { Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function DoctorLayout() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-dark bg-success">
        <div className="container">
          <Link className="navbar-brand fw-bold" to="/doctor">Terminal Médico</Link>

          <div className="navbar-nav ms-auto">
            <Link className="nav-link" to="/doctor/lista-espera">Lista de espera</Link>
            <Link className="nav-link" to="/doctor/agenda">Agenda</Link>
            
            <button className="btn btn-outline-light btn-sm ms-2" onClick={handleLogout}>
              Salir
            </button>
          </div>
        </div>
      </nav>

      <main className="container py-4">
        <p className="text-muted">Doctor: {user?.email}</p>
        <Outlet />
      </main>
    </>
  );
}