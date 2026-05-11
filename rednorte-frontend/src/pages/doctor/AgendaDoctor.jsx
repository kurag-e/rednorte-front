import { useEffect, useState } from "react";
import { gestionClinicaService } from "../../api/gestionClinicaService";

export default function AgendaDoctor() {
  const [cupos, setCupos] = useState([]);
  const [form, setForm] = useState({
    hospital: "",
    especialidad: "",
    fechaHora: "",
  });

  const cargar = async () => {
    const data = await gestionClinicaService.listarCupos();
    setCupos(data);
  };

  useEffect(() => {
    cargar();
  }, []);

  const crear = async (e) => {
    e.preventDefault();
    await gestionClinicaService.crearCupo(form);
    setForm({ hospital: "", especialidad: "", fechaHora: "" });
    cargar();
  };

  return (
    <div>
      <h2>Agenda médica</h2>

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
              <td>
                <button
                  className="btn btn-sm btn-primary me-2"
                  onClick={() => gestionClinicaService.reasignarCupo(c.id)}
                >
                  Reasignar
                </button>

                <button
                  className="btn btn-sm btn-warning"
                  onClick={() => gestionClinicaService.registrarCancelacion(c.id)}
                >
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