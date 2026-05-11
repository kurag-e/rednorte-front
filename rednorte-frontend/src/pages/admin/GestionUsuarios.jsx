import { useState } from "react";
import { authService } from "../../api/authService";

export default function GestionUsuarios() {
  const [form, setForm] = useState({
    rut: "",
    nombres: "",
    apellidos: "",
    genero: "F",
    mail: "",
    telefono: "",
    fecha_nacimiento: "",
    password: "",
  });

  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const registrarDoctor = async (e) => {
    e.preventDefault();
    setMensaje("");
    setError("");

    try {
      await authService.registerDoctor(form);

      setMensaje("Doctor registrado correctamente.");

      setForm({
        rut: "",
        nombres: "",
        apellidos: "",
        genero: "F",
        mail: "",
        telefono: "",
        fecha_nacimiento: "",
        password: "",
      });
    } catch (err) {
      setError("No se pudo registrar el doctor. Revisa el RUT, correo @rednorte.com o si ya existe.");
    }
  };

  return (
    <div>
      <h2 className="fw-bold">Gestión de usuarios</h2>

      <div className="alert alert-info">
        Los usuarios administradores se crean únicamente desde la consola Django con <strong>createsuperuser</strong>.
        Desde este panel solo se registran doctores.
      </div>

      {mensaje && <div className="alert alert-success">{mensaje}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <form className="card card-body shadow-sm" onSubmit={registrarDoctor}>
        <h5 className="mb-3">Registrar doctor</h5>

        <div className="row">
          <div className="col-md-6 mb-3">
            <label className="form-label">RUT</label>
            <input name="rut" className="form-control" value={form.rut} onChange={handleChange} placeholder="30.000.000-1" required />
          </div>

          <div className="col-md-6 mb-3">
            <label className="form-label">Correo RedNorte</label>
            <input name="mail" type="email" className="form-control" value={form.mail} onChange={handleChange} placeholder="doctor@rednorte.com" required />
          </div>

          <div className="col-md-6 mb-3">
            <label className="form-label">Nombres</label>
            <input name="nombres" className="form-control" value={form.nombres} onChange={handleChange} required />
          </div>

          <div className="col-md-6 mb-3">
            <label className="form-label">Apellidos</label>
            <input name="apellidos" className="form-control" value={form.apellidos} onChange={handleChange} required />
          </div>

          <div className="col-md-4 mb-3">
            <label className="form-label">Género</label>
            <select name="genero" className="form-select" value={form.genero} onChange={handleChange}>
              <option value="F">Femenino</option>
              <option value="M">Masculino</option>
              <option value="O">Otro</option>
            </select>
          </div>

          <div className="col-md-4 mb-3">
            <label className="form-label">Teléfono</label>
            <input name="telefono" className="form-control" value={form.telefono} onChange={handleChange} required />
          </div>

          <div className="col-md-4 mb-3">
            <label className="form-label">Fecha nacimiento</label>
            <input name="fecha_nacimiento" type="date" className="form-control" value={form.fecha_nacimiento} onChange={handleChange} required />
          </div>

          <div className="col-md-12 mb-3">
            <label className="form-label">Contraseña</label>
            <input name="password" type="password" className="form-control" value={form.password} onChange={handleChange} required />
            <div className="form-text">Mínimo 8 caracteres, una mayúscula y dos números.</div>
          </div>
        </div>

        <button className="btn btn-primary">Registrar doctor</button>
      </form>
    </div>
  );
}