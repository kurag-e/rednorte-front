import { useAuth } from "../../auth/AuthContext";

export default function EstadoAtencion() {
  const { user } = useAuth();

  return (
    <div>
      <h2>Estado de atención</h2>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h5 className="text-primary">Información del paciente</h5>
          <p><strong>Paciente:</strong> {user?.profile?.nombres} {user?.profile?.apellidos}</p>
          <p><strong>RUT:</strong> {user?.profile?.rut || user?.rut_login}</p>
          <p><strong>Correo:</strong> {user?.email}</p>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <h5 className="text-success">Estado referencial de lista de espera</h5>
          <p><strong>Hospital referencia:</strong> Hospital Regional Antofagasta</p>
          <p><strong>Especialidad:</strong> Cardiología</p>
          <p><strong>Estado:</strong> EN_ESPERA</p>
          <p><strong>Prioridad:</strong> Alta</p>
          <p><strong>Notificación:</strong> PENDIENTE</p>

          <div className="alert alert-info mb-0">
            Esta vista representa el portal informativo del paciente. La información puede integrarse
            posteriormente con el microservicio de Gestión Clínica para mostrar datos reales por RUT.
          </div>
        </div>
      </div>
    </div>
  );
}