import { useEffect, useState } from "react";
import { authService } from "../../api/authService";

export default function GestionUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [usuarioEditando, setUsuarioEditando] = useState(null);
  const [mostrarFormularioDoctor, setMostrarFormularioDoctor] = useState(false);

  const [doctorForm, setDoctorForm] = useState({
    rut: "",
    nombres: "",
    apellidos: "",
    mail: "",
    telefono: "",
    genero: "M",
    especialidad: "",
    fecha_nacimiento: "",
    password: "",
  });

  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  const cargarUsuarios = async () => {
    try {
      const data = await authService.listUsers();
      setUsuarios(data);
    } catch {
      setError("No se pudieron cargar los usuarios.");
    }
  };

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const obtenerRol = (usuario) => {
    if (usuario.is_superuser) return "admin";
    if (usuario.roles?.includes("doctor")) return "doctor";
    return "patient";
  };

  const iniciarEdicion = (usuario) => {
    setUsuarioEditando({
      id: usuario.id,
      nombres: usuario.profile?.nombres || "",
      apellidos: usuario.profile?.apellidos || "",
      telefono: usuario.profile?.telefono || "",
      genero: usuario.profile?.genero || "M",
      mail: usuario.email || "",
      role: obtenerRol(usuario),
      is_active: usuario.is_active,
    });
  };

  const guardarCambios = async (e) => {
    e.preventDefault();
    setMensaje("");
    setError("");

    try {
      await authService.updateUser(usuarioEditando.id, usuarioEditando);
      setMensaje("Usuario actualizado correctamente.");
      setUsuarioEditando(null);
      cargarUsuarios();
    } catch {
      setError("No se pudo actualizar el usuario.");
    }
  };

  const eliminarUsuario = async (id) => {
    const confirmar = window.confirm("¿Seguro que deseas eliminar este usuario?");
    if (!confirmar) return;

    setMensaje("");
    setError("");

    try {
      await authService.deleteUser(id);
      setMensaje("Usuario eliminado correctamente.");

      if (usuarioEditando?.id === id) {
        setUsuarioEditando(null);
      }

      cargarUsuarios();
    } catch {
      setError("No se pudo eliminar el usuario.");
    }
  };

  const registrarDoctor = async (e) => {
    e.preventDefault();
    setMensaje("");
    setError("");

    try {
      await authService.registerDoctor({
        rut: doctorForm.rut,
        nombres: doctorForm.nombres,
        apellidos: doctorForm.apellidos,
        mail: doctorForm.mail,
        telefono: doctorForm.telefono,
        genero: doctorForm.genero,
        especialidad: doctorForm.especialidad,
        fecha_nacimiento: doctorForm.fecha_nacimiento,
        password: doctorForm.password,
      });

      setMensaje("Doctor registrado correctamente.");

      setDoctorForm({
        rut: "",
        nombres: "",
        apellidos: "",
        mail: "",
        telefono: "",
        genero: "M",
        especialidad: "",
        fecha_nacimiento: "",
        password: "",
      });

      setMostrarFormularioDoctor(false);
      cargarUsuarios();
    } catch {
      setError("No se pudo registrar el doctor. Revisa RUT, correo, fecha o contraseña.");
    }
  };

  return (
    <div>
      <h2 className="fw-bold mb-3">Gestión de usuarios</h2>

      <div className="mb-3">
        <button
          className="btn btn-success"
          onClick={() => setMostrarFormularioDoctor(!mostrarFormularioDoctor)}
        >
          {mostrarFormularioDoctor ? "Cerrar formulario" : "Agregar doctor"}
        </button>
      </div>

      <div className="alert alert-info">
        Los administradores se crean únicamente desde consola Django con{" "}
        <strong>createsuperuser</strong>. Desde este panel solo se registran
        doctores y se administran usuarios existentes.
      </div>

      {mensaje && <div className="alert alert-success">{mensaje}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {mostrarFormularioDoctor && (
        <div className="card shadow-sm mb-4">
          <div className="card-header bg-success text-white">
            Registrar doctor
          </div>

          <div className="card-body">
            <form onSubmit={registrarDoctor}>
              <div className="row">
                <div className="col-md-4 mb-3">
                  <label>RUT</label>
                  <input
                    className="form-control"
                    placeholder="30.000.000-1"
                    value={doctorForm.rut}
                    onChange={(e) =>
                      setDoctorForm({ ...doctorForm, rut: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="col-md-4 mb-3">
                  <label>Nombres</label>
                  <input
                    className="form-control"
                    value={doctorForm.nombres}
                    onChange={(e) =>
                      setDoctorForm({ ...doctorForm, nombres: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="col-md-4 mb-3">
                  <label>Apellidos</label>
                  <input
                    className="form-control"
                    value={doctorForm.apellidos}
                    onChange={(e) =>
                      setDoctorForm({ ...doctorForm, apellidos: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="col-md-4 mb-3">
                  <label>Email RedNorte</label>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="doctor@rednorte.com"
                    value={doctorForm.mail}
                    onChange={(e) =>
                      setDoctorForm({ ...doctorForm, mail: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="col-md-4 mb-3">
                  <label>Teléfono</label>
                  <input
                    className="form-control"
                    placeholder="987654321"
                    value={doctorForm.telefono}
                    onChange={(e) =>
                      setDoctorForm({ ...doctorForm, telefono: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="col-md-4 mb-3">
                  <label>Género</label>
                  <select
                    className="form-select"
                    value={doctorForm.genero}
                    onChange={(e) =>
                      setDoctorForm({ ...doctorForm, genero: e.target.value })
                    }
                  >
                    <option value="M">Masculino</option>
                    <option value="F">Femenino</option>
                    <option value="O">Otro</option>
                  </select>
                </div>

                <div className="col-md-4 mb-3">
                  <label>Fecha nacimiento</label>
                  <input
                    type="date"
                    className="form-control"
                    value={doctorForm.fecha_nacimiento}
                    onChange={(e) =>
                      setDoctorForm({
                        ...doctorForm,
                        fecha_nacimiento: e.target.value,
                      })
                    }
                    required
                  />
                </div>

                <div className="col-md-4 mb-3">
                  <label>Especialidad</label>
                  <input
                    className="form-control"
                    placeholder="Cardiología"
                    value={doctorForm.especialidad}
                    onChange={(e) =>
                      setDoctorForm({
                        ...doctorForm,
                        especialidad: e.target.value,
                      })
                    }
                    required
                  />
                </div>

                <div className="col-md-4 mb-3">
                  <label>Contraseña</label>
                  <input
                    type="password"
                    className="form-control"
                    placeholder="ClaveAA12"
                    value={doctorForm.password}
                    onChange={(e) =>
                      setDoctorForm({ ...doctorForm, password: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <button className="btn btn-success">Registrar doctor</button>
            </form>
          </div>
        </div>
      )}

      <div className="card shadow-sm">
        <div className="card-header bg-dark text-white">
          Usuarios registrados
        </div>

        <div className="table-responsive">
          <table className="table table-bordered table-hover mb-0">
            <thead>
              <tr>
                <th>ID</th>
                <th>RUT</th>
                <th>Nombre</th>
                <th>Email</th>
                <th>Rol</th>
                <th>Activo</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {usuarios.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.profile?.rut || u.username}</td>
                  <td>
                    {u.profile
                      ? `${u.profile.nombres} ${u.profile.apellidos}`
                      : "Administrador"}
                  </td>
                  <td>{u.email}</td>
                  <td>
                    <span className="badge bg-primary">{obtenerRol(u)}</span>
                  </td>
                  <td>
                    {u.is_active ? (
                      <span className="badge bg-success">Activo</span>
                    ) : (
                      <span className="badge bg-danger">Inactivo</span>
                    )}
                  </td>
                  <td>
                    <div className="d-flex gap-2">
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => iniciarEdicion(u)}
                      >
                        Editar
                      </button>

                      {!u.is_superuser && (
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => eliminarUsuario(u.id)}
                        >
                          Eliminar
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {usuarios.length === 0 && (
                <tr>
                  <td colSpan="7" className="text-center">
                    No hay usuarios registrados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {usuarioEditando && (
        <div className="card shadow-sm mt-4">
          <div className="card-header bg-primary text-white">
            Editar usuario #{usuarioEditando.id}
          </div>

          <div className="card-body">
            <form onSubmit={guardarCambios}>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label>Nombres</label>
                  <input
                    className="form-control"
                    value={usuarioEditando.nombres}
                    onChange={(e) =>
                      setUsuarioEditando({
                        ...usuarioEditando,
                        nombres: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="col-md-6 mb-3">
                  <label>Apellidos</label>
                  <input
                    className="form-control"
                    value={usuarioEditando.apellidos}
                    onChange={(e) =>
                      setUsuarioEditando({
                        ...usuarioEditando,
                        apellidos: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="col-md-6 mb-3">
                  <label>Email</label>
                  <input
                    type="email"
                    className="form-control"
                    value={usuarioEditando.mail}
                    onChange={(e) =>
                      setUsuarioEditando({
                        ...usuarioEditando,
                        mail: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="col-md-6 mb-3">
                  <label>Teléfono</label>
                  <input
                    className="form-control"
                    value={usuarioEditando.telefono}
                    onChange={(e) =>
                      setUsuarioEditando({
                        ...usuarioEditando,
                        telefono: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="col-md-4 mb-3">
                  <label>Rol</label>
                  <select
                    className="form-select"
                    value={usuarioEditando.role}
                    onChange={(e) =>
                      setUsuarioEditando({
                        ...usuarioEditando,
                        role: e.target.value,
                      })
                    }
                  >
                    <option value="patient">Paciente</option>
                    <option value="doctor">Doctor</option>
                  </select>
                </div>

                <div className="col-md-4 mb-3">
                  <label>Estado</label>
                  <select
                    className="form-select"
                    value={usuarioEditando.is_active ? "activo" : "inactivo"}
                    onChange={(e) =>
                      setUsuarioEditando({
                        ...usuarioEditando,
                        is_active: e.target.value === "activo",
                      })
                    }
                  >
                    <option value="activo">Activo</option>
                    <option value="inactivo">Inactivo</option>
                  </select>
                </div>
              </div>

              <div className="d-flex gap-2">
                <button className="btn btn-primary">Guardar cambios</button>

                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setUsuarioEditando(null)}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}