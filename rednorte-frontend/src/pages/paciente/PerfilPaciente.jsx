import { useAuth } from "../../auth/AuthContext";

export default function PerfilPaciente() {
  const { user } = useAuth();

  return (
    <div>
      <h2>Mi perfil</h2>

      <div className="card shadow-sm">
        <div className="card-body">
          <p><strong>RUT:</strong> {user?.rut_login}</p>
          <p><strong>Email:</strong> {user?.email}</p>
          <p><strong>Roles:</strong> {user?.roles?.join(", ")}</p>

          {user?.profile && (
            <>
              <hr />
              <p><strong>Nombres:</strong> {user.profile.nombres}</p>
              <p><strong>Apellidos:</strong> {user.profile.apellidos}</p>
              <p><strong>Teléfono:</strong> {user.profile.telefono}</p>
              <p><strong>Fecha nacimiento:</strong> {user.profile.fecha_nacimiento}</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}