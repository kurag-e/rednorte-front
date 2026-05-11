import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../api/authService";

export default function RegistroPaciente() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    rut: "",
    nombres: "",
    apellidos: "",
    genero: "M",
    mail: "",
    telefono: "",
    fecha_nacimiento: "",
    nombre_tutor: "",
    telefono_tutor: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMensaje("");

    try {
      await authService.registerPatient(form);
      setMensaje("Paciente registrado correctamente. Ahora puedes iniciar sesión.");

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (err) {
      setError("No se pudo registrar el paciente. Revisa los datos ingresados.");
    }
  };

  return (
    <div className="container py-5">
      <div className="card shadow mx-auto" style={{ maxWidth: "850px" }}>
        <div className="card-body">
          <h2 className="text-primary fw-bold">Registro de paciente</h2>
          <p className="text-muted">
            Este registro crea únicamente una cuenta de paciente.
          </p>

          {mensaje && <div className="alert alert-success">{mensaje}</div>}
          {error && <div className="alert alert-danger">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">RUT</label>
                <input name="rut" className="form-control" value={form.rut} onChange={handleChange} placeholder="20.123.456-5" required />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Correo</label>
                <input name="mail" type="email" className="form-control" value={form.mail} onChange={handleChange} required />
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
                  <option value="M">Masculino</option>
                  <option value="F">Femenino</option>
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

              <div className="col-md-6 mb-3">
                <label className="form-label">Nombre tutor</label>
                <input name="nombre_tutor" className="form-control" value={form.nombre_tutor} onChange={handleChange} />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Teléfono tutor</label>
                <input name="telefono_tutor" className="form-control" value={form.telefono_tutor} onChange={handleChange} />
              </div>

              <div className="col-md-12 mb-3">
                <label className="form-label">Contraseña</label>
                <input name="password" type="password" className="form-control" value={form.password} onChange={handleChange} required />
                <div className="form-text">
                  Mínimo 8 caracteres, una mayúscula y dos números.
                </div>
              </div>
            </div>

            <button className="btn btn-primary w-100">
              Crear cuenta paciente
            </button>

            <button
              type="button"
              className="btn btn-link w-100 mt-2"
              onClick={() => navigate("/login")}
            >
              Volver al login
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}