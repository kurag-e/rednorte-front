import { useState } from "react";

export default function FichaMedicaDoctor() {
  const [ficha, setFicha] = useState({
    rut: "",
    nombre: "",
    diagnostico: "",
    antecedentes: "",
    alergias: "",
    medicamentos: "",
    observaciones: "",
  });

  const [mensaje, setMensaje] = useState("");

  const handleChange = (e) => {
    setFicha({ ...ficha, [e.target.name]: e.target.value });
  };

  const guardar = (e) => {
    e.preventDefault();
    setMensaje("Ficha médica registrada de forma visual. Falta endpoint backend para persistirla.");
  };

  return (
    <div>
      <h2 className="fw-bold">Actualizar ficha médica</h2>

      <div className="alert alert-info">
        Vista preparada para el doctor. Actualmente no existe endpoint backend para guardar ficha médica persistida.
      </div>

      {mensaje && <div className="alert alert-success">{mensaje}</div>}

      <form className="card card-body shadow-sm" onSubmit={guardar}>
        <div className="row">
          <div className="col-md-4 mb-3">
            <label className="form-label">RUT paciente</label>
            <input name="rut" className="form-control" value={ficha.rut} onChange={handleChange} required />
          </div>

          <div className="col-md-8 mb-3">
            <label className="form-label">Nombre paciente</label>
            <input name="nombre" className="form-control" value={ficha.nombre} onChange={handleChange} required />
          </div>

          <div className="col-md-12 mb-3">
            <label className="form-label">Diagnóstico</label>
            <textarea name="diagnostico" className="form-control" value={ficha.diagnostico} onChange={handleChange} rows="3" />
          </div>

          <div className="col-md-6 mb-3">
            <label className="form-label">Antecedentes</label>
            <textarea name="antecedentes" className="form-control" value={ficha.antecedentes} onChange={handleChange} rows="3" />
          </div>

          <div className="col-md-6 mb-3">
            <label className="form-label">Alergias</label>
            <textarea name="alergias" className="form-control" value={ficha.alergias} onChange={handleChange} rows="3" />
          </div>

          <div className="col-md-6 mb-3">
            <label className="form-label">Medicamentos</label>
            <textarea name="medicamentos" className="form-control" value={ficha.medicamentos} onChange={handleChange} rows="3" />
          </div>

          <div className="col-md-6 mb-3">
            <label className="form-label">Observaciones</label>
            <textarea name="observaciones" className="form-control" value={ficha.observaciones} onChange={handleChange} rows="3" />
          </div>
        </div>

        <button className="btn btn-success">Guardar ficha</button>
      </form>
    </div>
  );
}