import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { adminRedService } from "../../api/adminRedService";

export default function CentroEspecialidades() {
  const { id } = useParams();

  const [especialidades, setEspecialidades] = useState([]);
  const [asociadas, setAsociadas] = useState([]);
  const [form, setForm] = useState({
    especialidadId: "",
    capacidadDiaria: 10,
  });

  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  const cargar = async () => {
    const todas = await adminRedService.listarEspecialidades();
    const delCentro = await adminRedService.listarEspecialidadesCentro(id);

    setEspecialidades(todas);
    setAsociadas(delCentro);
  };

  useEffect(() => {
    cargar();
  }, [id]);

  const agregar = async (e) => {
    e.preventDefault();
    setMensaje("");
    setError("");

    try {
      await adminRedService.agregarEspecialidadCentro(id, {
        especialidadId: Number(form.especialidadId),
        capacidadDiaria: Number(form.capacidadDiaria),
      });

      setMensaje("Especialidad asociada correctamente.");
      setForm({ especialidadId: "", capacidadDiaria: 10 });
      cargar();
    } catch {
      setError("No se pudo asociar. Puede que la especialidad ya esté agregada.");
    }
  };

  return (
    <div>
      <h2>Especialidades del centro #{id}</h2>

      {mensaje && <div className="alert alert-success">{mensaje}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <form className="card card-body shadow-sm mb-4" onSubmit={agregar}>
        <div className="row">
          <div className="col-md-7">
            <label>Especialidad</label>
            <select
              className="form-select"
              value={form.especialidadId}
              onChange={(e) => setForm({ ...form, especialidadId: e.target.value })}
              required
            >
              <option value="">Seleccione especialidad</option>
              {especialidades.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-3">
            <label>Capacidad diaria</label>
            <input
              type="number"
              className="form-control"
              value={form.capacidadDiaria}
              onChange={(e) => setForm({ ...form, capacidadDiaria: e.target.value })}
              required
            />
          </div>

          <div className="col-md-2 d-flex align-items-end">
            <button className="btn btn-primary w-100">Agregar</button>
          </div>
        </div>
      </form>

      <table className="table table-bordered bg-white">
        <thead>
          <tr>
            <th>ID</th>
            <th>Centro</th>
            <th>Especialidad</th>
            <th>Capacidad diaria</th>
          </tr>
        </thead>
        <tbody>
          {asociadas.map((item) => (
            <tr key={item.id}>
              <td>{item.id}</td>
              <td>{item.centroNombre}</td>
              <td>{item.especialidadNombre}</td>
              <td>{item.capacidadDiaria}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}