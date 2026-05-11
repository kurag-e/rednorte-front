import { useAuth } from "../../auth/AuthContext";

export default function PacienteHome() {
  const { user } = useAuth();

  return (
    <div>
      <h1 className="fw-bold">Portal Paciente RedNorte</h1>
      <p className="text-muted">
        Bienvenido/a {user?.profile?.nombres || user?.email}.
      </p>

      <div className="card shadow-sm">
        <div className="card-body">
          <h5>Estado referencial de atención</h5>
          <p><strong>Estado:</strong> En espera</p>
          <p><strong>Especialidad:</strong> Cardiología</p>
          <p><strong>Notificación:</strong> Será informado ante una nueva hora disponible.</p>
        </div>
      </div>
    </div>
  );
}