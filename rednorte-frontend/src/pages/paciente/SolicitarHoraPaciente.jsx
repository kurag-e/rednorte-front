import { useEffect, useState } from "react";
import { gestionClinicaService } from "../../api/gestionClinicaService";
import { useAuth } from "../../auth/AuthContext";

export default function SolicitarHoraPaciente() {
  const { user } = useAuth();

  const [cupos, setCupos] = useState([]);

  const [busqueda, setBusqueda] = useState({
    hospital: "",
    especialidad: "",
  });

  const [filtrosAplicados, setFiltrosAplicados] = useState({
    hospital: "",
    especialidad: "",
  });

  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  const cargarCupos = async () => {
    try {
      const data = await gestionClinicaService.listarCupos();
console.log("CUPOS RECIBIDOS:", data);
setCupos(data);
    } catch {
      setError("No se pudieron cargar las horas disponibles.");
    }
  };

  useEffect(() => {
    cargarCupos();
  }, []);

  const buscarHoras = (e) => {
    e.preventDefault();

    setFiltrosAplicados({
      hospital: busqueda.hospital,
      especialidad: busqueda.especialidad,
    });
  };

const normalizar = (texto) => {
  return (texto || "")
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
};

const cuposDisponibles = cupos.filter((cupo) => {
  const hospitalCupo = normalizar(cupo.hospital);
  const especialidadCupo = normalizar(cupo.especialidad);
  const estadoCupo = normalizar(cupo.estado);

  const hospitalFiltro = normalizar(filtrosAplicados.hospital);
  const especialidadFiltro = normalizar(filtrosAplicados.especialidad);

  const coincideHospital =
    hospitalFiltro === "" || hospitalCupo.includes(hospitalFiltro);

  const coincideEspecialidad =
    especialidadFiltro === "" || especialidadCupo.includes(especialidadFiltro);

  return (
    estadoCupo === "disponible" &&
    coincideHospital &&
    coincideEspecialidad
  );
});

  const solicitarHora = async (cupo) => {
    setMensaje("");
    setError("");

    try {
      await gestionClinicaService.registrarPacienteEspera({
        rut: user?.profile?.rut || user?.rut_login,
        nombre: `${user?.profile?.nombres || ""} ${
          user?.profile?.apellidos || ""
        }`,
        hospitalReferencia: cupo.hospital,
        especialidad: cupo.especialidad,
        nivelUrgencia: 1,
        puntajePrioridad: 50,
      });

      setMensaje(
        "Solicitud registrada correctamente. El sistema podrá reasignar el cupo según prioridad."
      );
    } catch {
      setError("No se pudo registrar la solicitud de hora.");
    }
  };

  return (
    <div>
      <h2 className="fw-bold">Solicitar hora médica</h2>

      <p className="text-muted">
        Busca horas disponibles según establecimiento y especialidad.
      </p>

      {mensaje && <div className="alert alert-success">{mensaje}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <form className="card card-body shadow-sm mb-4" onSubmit={buscarHoras}>
        <div className="row">
          <div className="col-md-5 mb-3">
            <label className="form-label">Establecimiento</label>

            <input
              className="form-control"
              placeholder="Ej: Hospital Regional Antofagasta"
              value={busqueda.hospital}
              onChange={(e) =>
                setBusqueda({
                  ...busqueda,
                  hospital: e.target.value,
                })
              }
            />
          </div>

          <div className="col-md-5 mb-3">
            <label className="form-label">Especialidad</label>

            <input
              className="form-control"
              placeholder="Ej: Cardiología"
              value={busqueda.especialidad}
              onChange={(e) =>
                setBusqueda({
                  ...busqueda,
                  especialidad: e.target.value,
                })
              }
            />
          </div>

          <div className="col-md-2 mb-3 d-flex align-items-end">
            <button className="btn btn-primary w-100" type="submit">
              Buscar
            </button>
          </div>
        </div>
      </form>

      <div className="card shadow-sm">
        <div className="card-header bg-primary text-white">
          Horas disponibles
        </div>

        <div className="table-responsive">
          <table className="table table-bordered mb-0">
            <thead>
              <tr>
                <th>ID</th>
                <th>Hospital</th>
                <th>Especialidad</th>
                <th>Fecha y hora</th>
                <th>Estado</th>
                <th>Acción</th>
              </tr>
            </thead>

            <tbody>
              {cuposDisponibles.map((cupo) => (
                <tr key={cupo.id}>
                  <td>{cupo.id}</td>
                  <td>{cupo.hospital}</td>
                  <td>{cupo.especialidad}</td>
                  <td>{cupo.fechaHora}</td>
                  <td>
                    <span className="badge bg-success">
                      {cupo.estado}
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() => solicitarHora(cupo)}
                    >
                      Solicitar
                    </button>
                  </td>
                </tr>
              ))}

              {cuposDisponibles.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center text-muted">
                    No hay horas disponibles para esa búsqueda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}