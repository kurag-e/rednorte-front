import { useEffect, useState } from "react";
import { adminRedService } from "../../api/adminRedService";

export default function Especialidades() {
  const [especialidades, setEspecialidades] = useState([]);
  const [nombre, setNombre] = useState("");

  const cargar = async () => {
    const data = await adminRedService.listarEspecialidades();
    setEspecialidades(data);
  };

  useEffect(() => {
    cargar();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await adminRedService.crearEspecialidad({ nombre });
    setNombre("");
    cargar();
  };

  return (
    <div>
      <h2>Especialidades</h2>

      <form className="card card-body shadow-sm mb-4" onSubmit={handleSubmit}>
        <div className="row">
          <div className="col-md-10">
            <input
              className="form-control"
              placeholder="Ej: Cardiología"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
            />
          </div>

          <div className="col-md-2">
            <button className="btn btn-primary w-100">Crear</button>
          </div>
        </div>
      </form>

      <ul className="list-group">
        {especialidades.map((e) => (
          <li className="list-group-item" key={e.id}>
            #{e.id} - {e.nombre}
          </li>
        ))}
      </ul>
    </div>
  );
}