import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { adminRedService } from "../../api/adminRedService";

export default function CentroDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nombre: "",
    tipo: "HOSPITAL",
    region: "",
    comuna: "",
    direccion: "",
    nivelComplejidad: "ALTA",
  });

  const [activo, setActivo] = useState(true);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  const cargar = async () => {
    try {
      const data = await adminRedService.buscarCentro(id);
      setForm({
        nombre: data.nombre || "",
        tipo: data.tipo || "HOSPITAL",
        region: data.region || "",
        comuna: data.comuna || "",
        direccion: data.direccion || "",
        nivelComplejidad: data.nivelComplejidad || "ALTA",
      });
      setActivo(data.activo);
    } catch {
      setError("No se pudo cargar el centro.");
    }
  };

  useEffect(() => {
    cargar();
  }, [id]);

  const actualizar = async (e) => {
    e.preventDefault();
    setMensaje("");
    setError("");

    try {
      await adminRedService.actualizarCentro(id, form);
      setMensaje("Centro actualizado correctamente.");
      cargar();
    } catch {
      setError("No se pudo actualizar el centro.");
    }
  };

  const cambiarEstado = async () => {
    setMensaje("");
    setError("");

    try {
      const nuevoEstado = !activo;
      await adminRedService.cambiarEstadoCentro(id, nuevoEstado);
      setActivo(nuevoEstado);
      setMensaje("Estado actualizado correctamente.");
    } catch {
      setError("No se pudo cambiar el estado.");
    }
  };

  return (
    <div>
      <h2>Detalle centro #{id}</h2>

      {mensaje && <div className="alert alert-success">{mensaje}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <form className="card card-body shadow-sm" onSubmit={actualizar}>
        <div className="row">
          <div className="col-md-6 mb-3">
            <label>Nombre</label>
            <input className="form-control" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required />
          </div>

          <div className="col-md-3 mb-3">
            <label>Tipo</label>
            <select className="form-select" value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })}>
              <option>HOSPITAL</option>
              <option>CAPS</option>
              <option>CLINICA</option>
            </select>
          </div>

          <div className="col-md-3 mb-3">
            <label>Nivel</label>
            <select className="form-select" value={form.nivelComplejidad} onChange={(e) => setForm({ ...form, nivelComplejidad: e.target.value })}>
              <option>ALTA</option>
              <option>MEDIA</option>
              <option>BAJA</option>
            </select>
          </div>

          <div className="col-md-6 mb-3">
            <label>Región</label>
            <input className="form-control" value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} required />
          </div>

          <div className="col-md-6 mb-3">
            <label>Comuna</label>
            <input className="form-control" value={form.comuna} onChange={(e) => setForm({ ...form, comuna: e.target.value })} required />
          </div>

          <div className="col-md-12 mb-3">
            <label>Dirección</label>
            <input className="form-control" value={form.direccion} onChange={(e) => setForm({ ...form, direccion: e.target.value })} required />
          </div>
        </div>

        <div className="d-flex gap-2">
          <button className="btn btn-primary">Guardar cambios</button>

          <button type="button" className={activo ? "btn btn-warning" : "btn btn-success"} onClick={cambiarEstado}>
            {activo ? "Desactivar centro" : "Activar centro"}
          </button>

          <button type="button" className="btn btn-outline-secondary" onClick={() => navigate(`/admin/centros/${id}/especialidades`)}>
            Especialidades del centro
          </button>
        </div>
      </form>
    </div>
  );
}