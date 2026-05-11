import { useEffect, useState } from "react";
import { gestionClinicaService } from "../../api/gestionClinicaService";

export default function AgendaDoctor() {
  const [cupos, setCupos] = useState([]);
  const [form, setForm] = useState({
    hospital: "",
    especialidad: "",
    fechaHora: "",
  });

  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  const cargar = async () => {
    const data = await gestionClinicaService.listarCupos();
    setCupos(data);
  };

  useEffect(() => {
    cargar();
  }, []);

  const crear = async (e) => {
    e.preventDefault();
    setMensaje("");
    setError("");

    try {
      await gestionClinicaService.crearCupo(form);
      setMensaje("Cupo creado correctamente.");
      setForm({ hospital: "", especialidad: "", fechaHora: "" });
      cargar();
    } catch {
      setError("No se pudo crear el cupo.");
    }
  };

  const reasignar = async (id) => {
    setMensaje("");
    setError("");

    try {
      const data = await gestionClinicaService.reasignarCupo(id);
      setMensaje(data.mensaje || "Cupo reasignado correctamente.");
      cargar();
    } catch {
      setError("No se pudo reasignar el cupo.");
    }
  };

  const cancelar = async (id) => {
    setMensaje("");
    setError("");

    try {
      const data = await gestionClinicaService.registrarCancelacion(id);
      setMensaje(data.mensaje || "Cancelación registrada correctamente.");
      cargar();
    } catch {
      setError("No se pudo registrar la cancelación.");
    }
  };

  return (
    <div>
      <h2>Agenda médica</h2>

      {mensaje && <div className="alert alert-success">{mensaje}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <form className="card card-body shadow-sm mb-4" onSubmit={crear}>
        <div className="row">
          <div className="col-md-4">
            <input className="form-control" placeholder="Hospital" value={form.hospital}
              onChange={(e) => setForm({ ...form, hospital: e.target.value })} required />
          </div>

          <div className="col-md-4">
            <input className="form-control" placeholder="Especialidad" value={form.especialidad}
              onChange={(e) => setForm({ ...form, especialidad: e.target.value })} required />
          </div>

          <div className="col-md-3">
            <input className="form-control" type="datetime-local" value={form.fechaHora}
              onChange={(e) => setForm({ ...form, fechaHora: e.target.value })} required />
          </div>

          <div className="col-md-1">
            <button className="btn btn-success w-100">+</button>
          </div>
        </div>
      </form>

      <table className="table table-bordered bg-white">
        <thead>
          <tr>
            <th>ID</th>
            <th>Hospital</th>
            <th>Especialidad</th>
            <th>Fecha</th>
            <th>Estado</th>
            <th>Paciente ID</th>
            <th>Notificación</th>
            <th>Acciones</th>
          </tr>
        </thead>

        <tbody>
          {cupos.map((c) => (
            <tr key={c.id}>
              <td>{c.id}</td>
              <td>{c.hospital}</td>
              <td>{c.especialidad}</td>
              <td>{c.fechaHora}</td>
              <td>{c.estado}</td>
              <td>{c.pacienteId || "Sin asignar"}</td>
              <td>{c.estadoNotificacion}</td>
              <td>
                <button className="btn btn-sm btn-primary me-2" onClick={() => reasignar(c.id)}>
                  Reasignar
                </button>

                <button className="btn btn-sm btn-warning" onClick={() => cancelar(c.id)}>
                  Cancelación
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}