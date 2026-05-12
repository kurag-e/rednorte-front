import { useEffect, useState } from "react";
import { authService } from "../../api/authService";

export default function GestionUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [usuarioEditando, setUsuarioEditando] = useState(null);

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

    if (usuario.roles?.includes("doctor")) {
      return "doctor";
    }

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
  const confirmar = window.confirm(
    "¿Seguro que deseas eliminar este usuario?"
  );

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

  return (
    <div>
      <h2 className="fw-bold mb-3">Gestión de usuarios</h2>

      {mensaje && <div className="alert alert-success">{mensaje}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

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
                    <span className="badge bg-primary">
                      {obtenerRol(u)}
                    </span>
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
                <button className="btn btn-primary">
                  Guardar cambios
                </button>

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