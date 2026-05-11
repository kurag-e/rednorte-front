import { useEffect, useState } from "react";
import { adminRedService } from "../../api/adminRedService";
import { Link } from "react-router-dom";

export default function Centros() {
  const [centros, setCentros] = useState([]);
  const [form, setForm] = useState({
    nombre: "",
    tipo: "HOSPITAL",
    region: "",
    comuna: "",
    direccion: "",
    nivelComplejidad: "ALTA",
  });

  const cargarCentros = async () => {
    const data = await adminRedService.listarCentros();
    setCentros(data);
  };

  useEffect(() => {
    cargarCentros();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await adminRedService.crearCentro(form);
    setForm({
      nombre: "",
      tipo: "HOSPITAL",
      region: "",
      comuna: "",
      direccion: "",
      nivelComplejidad: "ALTA",
    });
    cargarCentros();
  };

  return (
    <div>
      <h2>Centros de salud</h2>

      <form className="card card-body shadow-sm mb-4" onSubmit={handleSubmit}>
        <div className="row">
          <div className="col-md-4 mb-2">
            <input className="form-control" placeholder="Nombre" value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })} required />
          </div>

          <div className="col-md-2 mb-2">
            <select className="form-select" value={form.tipo}
              onChange={(e) => setForm({ ...form, tipo: e.target.value })}>
              <option>HOSPITAL</option>
              <option>CAPS</option>
              <option>CLINICA</option>
            </select>
          </div>

          <div className="col-md-3 mb-2">
            <input className="form-control" placeholder="Región" value={form.region}
              onChange={(e) => setForm({ ...form, region: e.target.value })} required />
          </div>

          <div className="col-md-3 mb-2">
            <input className="form-control" placeholder="Comuna" value={form.comuna}
              onChange={(e) => setForm({ ...form, comuna: e.target.value })} required />
          </div>

          <div className="col-md-8 mb-2">
            <input className="form-control" placeholder="Dirección" value={form.direccion}
              onChange={(e) => setForm({ ...form, direccion: e.target.value })} required />
          </div>

          <div className="col-md-2 mb-2">
            <select className="form-select" value={form.nivelComplejidad}
              onChange={(e) => setForm({ ...form, nivelComplejidad: e.target.value })}>
              <option>ALTA</option>
              <option>MEDIA</option>
              <option>BAJA</option>
            </select>
          </div>

          <div className="col-md-2 mb-2">
            <button className="btn btn-primary w-100">Crear</button>
          </div>
        </div>
      </form>

      <table className="table table-bordered bg-white">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Tipo</th>
            <th>Región</th>
            <th>Comuna</th>
            <th>Activo</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {centros.map((c) => (
            <tr key={c.id}>
              <td>{c.id}</td>
              <td>{c.nombre}</td>
              <td>{c.tipo}</td>
              <td>{c.region}</td>
              <td>{c.comuna}</td>
              <td>{c.activo ? "Sí" : "No"}</td>
              <td>
  <Link className="btn btn-sm btn-outline-primary" to={`/admin/centros/${c.id}`}>
    Ver / editar
  </Link>
</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}