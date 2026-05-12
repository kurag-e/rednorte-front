import { useState } from "react";
import { gestionClinicaService } from "../../api/gestionClinicaService";

export default function DerivacionesDoctor() {
  const [form, setForm] = useState({
    rut: "",
    nombre: "",
    hospitalReferencia: "",
    especialidad: "",
    tipoSolicitud: "ESPECIALIDAD",
    nivelUrgencia: 1,
    puntajePrioridad: 50,
  });

  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const derivarPaciente = async (e) => {
    e.preventDefault();
    setMensaje("");
    setError("");

    try {
      await gestionClinicaService.registrarPacienteEspera({
        rut: form.rut,
        nombre: form.nombre,
        hospitalReferencia: form.hospitalReferencia,
        especialidad: form.especialidad,
        nivelUrgencia: Number(form.nivelUrgencia),
        puntajePrioridad: Number(form.puntajePrioridad),
      });

      setMensaje(`Paciente derivado correctamente a lista de espera de ${form.tipoSolicitud}.`);

      setForm({
        rut: "",
        nombre: "",
        hospitalReferencia: "",
        especialidad: "",
        tipoSolicitud: "ESPECIALIDAD",
        nivelUrgencia: 1,
        puntajePrioridad: 50,
      });
    } catch {
      setError("No se pudo derivar al paciente.");
    }
  };

  return (
    <div>
      <h2 className="fw-bold">Derivación de pacientes</h2>
      <p className="text-muted">
        Permite derivar pacientes a lista de espera según especialidad, cirugía o procedimiento.
      </p>

      {mensaje && <div className="alert alert-success">{mensaje}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <form className="card card-body shadow-sm" onSubmit={derivarPaciente}>
        <div className="row">
          <div className="col-md-4 mb-3">
            <label className="form-label">RUT paciente</label>
            <input name="rut" className="form-control" value={form.rut} onChange={handleChange} required />
          </div>

          <div className="col-md-8 mb-3">
            <label className="form-label">Nombre paciente</label>
            <input name="nombre" className="form-control" value={form.nombre} onChange={handleChange} required />
          </div>

          <div className="col-md-6 mb-3">
            <label className="form-label">Hospital / centro referencia</label>
            <input name="hospitalReferencia" className="form-control" value={form.hospitalReferencia} onChange={handleChange} required />
          </div>

          <div className="col-md-6 mb-3">
            <label className="form-label">Especialidad</label>
            <input name="especialidad" className="form-control" value={form.especialidad} onChange={handleChange} required />
          </div>

          <div className="col-md-4 mb-3">
            <label className="form-label">Tipo solicitud</label>
            <select name="tipoSolicitud" className="form-select" value={form.tipoSolicitud} onChange={handleChange}>
              <option value="ESPECIALIDAD">Consulta de especialidad</option>
              <option value="CIRUGIA">Cirugía</option>
              <option value="PROCEDIMIENTO">Procedimiento</option>
            </select>
            <div className="form-text">
              Se muestra en frontend; el backend actual aún no guarda este campo.
            </div>
          </div>

          <div className="col-md-4 mb-3">
            <label className="form-label">Nivel urgencia</label>
            <input name="nivelUrgencia" type="number" min="1" max="5" className="form-control" value={form.nivelUrgencia} onChange={handleChange} required />
          </div>

          <div className="col-md-4 mb-3">
            <label className="form-label">Puntaje prioridad</label>
            <input name="puntajePrioridad" type="number" min="1" max="100" className="form-control" value={form.puntajePrioridad} onChange={handleChange} required />
          </div>
        </div>

        <button className="btn btn-success">Derivar paciente</button>
      </form>
    </div>
  );
}