import { useEffect, useState } from "react";
import { useAuth } from "../../auth/AuthContext";
import { gestionClinicaService } from "../../api/gestionClinicaService";

export default function EstadoAtencion() {
  const { user } = useAuth();

  const [pacienteEspera, setPacienteEspera] = useState(null);
  const [horaReservada, setHoraReservada] = useState(null);
  const [error, setError] = useState("");

  const normalizarRut = (rut) => {
    return (rut || "")
      .toString()
      .replace(/\./g, "")
      .replace(/-/g, "")
      .trim()
      .toLowerCase();
  };

  useEffect(() => {
    const cargarEstadoAtencion = async () => {
      try {
        const rutUsuario = normalizarRut(user?.profile?.rut || user?.rut_login);

        const pacientes = await gestionClinicaService.listarPacientesEspera();
        const cupos = await gestionClinicaService.listarCupos();

        const pacienteEncontrado = pacientes.find(
          (paciente) => normalizarRut(paciente.rut) === rutUsuario
        );

        setPacienteEspera(pacienteEncontrado || null);

        if (pacienteEncontrado) {
          const cupoEncontrado = cupos.find((cupo) => {
            return (
              Number(cupo.id) === Number(pacienteEncontrado.cupoAgendaId) ||
              Number(cupo.pacienteId) === Number(pacienteEncontrado.id)
            );
          });

          setHoraReservada(cupoEncontrado || null);
        }
      } catch (err) {
        console.error("Error cargando estado de atención:", err);
        setError("No se pudo cargar el estado de atención.");
      }
    };

    if (user) {
      cargarEstadoAtencion();
    }
  }, [user]);

  return (
    <div>
      <h2>Estado de atención</h2>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h5 className="text-primary">Información del paciente</h5>

          <p>
            <strong>Paciente:</strong> {user?.profile?.nombres}{" "}
            {user?.profile?.apellidos}
          </p>

          <p>
            <strong>RUT:</strong> {user?.profile?.rut || user?.rut_login}
          </p>

          <p>
            <strong>Correo:</strong> {user?.email}
          </p>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <h5 className="text-success">Estado referencial de lista de espera</h5>

          {pacienteEspera ? (
            <>
              <p>
                <strong>Hospital referencia:</strong>{" "}
                {pacienteEspera.hospitalReferencia}
              </p>

              <p>
                <strong>Especialidad:</strong> {pacienteEspera.especialidad}
              </p>

              <p>
                <strong>Estado:</strong> {pacienteEspera.estado}
              </p>

              <p>
                <strong>Prioridad:</strong>{" "}
                {pacienteEspera.puntajePrioridad}
              </p>

              <p>
                <strong>Nivel urgencia:</strong>{" "}
                {pacienteEspera.nivelUrgencia}
              </p>

              {horaReservada ? (
                <div className="alert alert-success mt-3">
                  <h5 className="mb-3">Hora médica reservada</h5>

                  <p>
                    <strong>Centro médico:</strong> {horaReservada.hospital}
                  </p>

                  <p>
                    <strong>Especialidad:</strong>{" "}
                    {horaReservada.especialidad}
                  </p>

                  <p>
                    <strong>Fecha y hora:</strong>{" "}
                    {horaReservada.fechaHora}
                  </p>

                  <p>
                    <strong>Estado hora:</strong> {horaReservada.estado}
                  </p>

                  <p className="mb-0">
                    <strong>Estado notificación:</strong>{" "}
                    {horaReservada.estadoNotificacion}
                  </p>
                </div>
              ) : (
                <div className="alert alert-warning mt-3">
                  El paciente está en lista de espera, pero todavía no tiene una
                  hora médica reservada.
                </div>
              )}
            </>
          ) : (
            <div className="alert alert-info mb-0">
              No se encontró una solicitud en lista de espera para este
              paciente.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}