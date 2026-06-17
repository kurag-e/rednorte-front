import { useEffect, useState } from "react";
import { authService } from "../../api/authService";
import { Users, UserCheck, Plus, Edit2, Trash2, CheckCircle, AlertCircle, X, Search } from "lucide-react";

const inputStyle = {
  width: "100%", padding: "0.65rem 0.85rem",
  borderRadius: "10px", border: "1.5px solid #E5E7EB",
  fontSize: "0.875rem", color: "#1F2937",
  background: "#F9FAFB", outline: "none",
  boxSizing: "border-box", fontFamily: "inherit",
};
const labelStyle = {
  display: "block", fontSize: "0.8rem",
  fontWeight: 600, color: "#374151", marginBottom: "5px",
};
const focusIn = e => { e.target.style.borderColor = "#DC2626"; e.target.style.boxShadow = "0 0 0 3px rgba(220,38,38,0.08)"; };
const focusOut = e => { e.target.style.borderColor = "#E5E7EB"; e.target.style.boxShadow = "none"; };

function ConfirmModal({ open, title, desc, confirmLabel, danger, onConfirm, onCancel }) {
  if (!open) return null;
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem", background: "rgba(0,0,0,0.45)" }}>
      <div style={{ width: "100%", maxWidth: "380px", borderRadius: "16px", padding: "1.5rem", background: "#FFFFFF", boxShadow: "0 24px 64px rgba(0,0,0,0.18)" }}>
        <h3 style={{ fontWeight: 700, fontSize: "1rem", color: "#1F2937", marginBottom: "8px" }}>{title}</h3>
        <p style={{ fontSize: "0.875rem", color: "#6B7280", lineHeight: 1.6, marginBottom: "20px" }}>{desc}</p>
        <div style={{ display: "flex", gap: "12px" }}>
          <button onClick={onCancel} style={{ flex: 1, padding: "0.65rem", borderRadius: "10px", background: "#F3F4F6", color: "#374151", fontWeight: 600, border: "none", cursor: "pointer" }}>
            Cancelar
          </button>
          <button onClick={onConfirm} style={{ flex: 1, padding: "0.65rem", borderRadius: "10px", background: danger ? "#DC2626" : "#10B981", color: "#FFFFFF", fontWeight: 600, border: "none", cursor: "pointer" }}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

const rolBadge = (roles) => {
  const rol = roles?.[0] || "unknown";
  const map = {
    patient: { bg: "#D1FAE5", text: "#065F46", label: "Paciente" },
    doctor:  { bg: "#DBEAFE", text: "#1E40AF", label: "Médico" },
    admin:   { bg: "#FEE2E2", text: "#991B1B", label: "Admin" },
  };
  const cfg = map[rol] || { bg: "#F3F4F6", text: "#374151", label: rol };
  return <span style={{ background: cfg.bg, color: cfg.text, fontSize: "0.72rem", fontWeight: 600, padding: "2px 8px", borderRadius: "999px" }}>{cfg.label}</span>;
};

export default function GestionUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState("");
  const [filtroRol, setFiltroRol] = useState("all");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [formDoctor, setFormDoctor] = useState({
    rut: "", nombres: "", apellidos: "", genero: "M",
    mail: "", telefono: "", fecha_nacimiento: "", password: "",
  });

  const cargar = async () => {
    try {
      const data = await authService.listUsers();
      setUsuarios(data);
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => { cargar(); }, []);

  const crearDoctor = async (e) => {
    e.preventDefault();
    setMensaje(""); setError("");
    try {
      await authService.registerDoctor(formDoctor);
      setMensaje("Doctor registrado correctamente.");
      setFormDoctor({ rut: "", nombres: "", apellidos: "", genero: "M", mail: "", telefono: "", fecha_nacimiento: "", password: "" });
      setShowForm(false);
      cargar();
    } catch (err) {
      setError(err?.response?.data?.detail || "No se pudo registrar el doctor.");
    }
  };

  const eliminar = async () => {
    try {
      await authService.deleteUser(deleteTarget.id);
      setMensaje(`Usuario ${deleteTarget.username} eliminado.`);
      cargar();
    } catch { setError("No se pudo eliminar el usuario."); }
    setDeleteTarget(null);
  };

  const filtrados = usuarios.filter(u => {
    const matchBusqueda = busqueda === "" ||
      u.username?.toLowerCase().includes(busqueda.toLowerCase()) ||
      u.email?.toLowerCase().includes(busqueda.toLowerCase()) ||
      u.profile?.nombres?.toLowerCase().includes(busqueda.toLowerCase());
    const matchRol = filtroRol === "all" || u.roles?.includes(filtroRol) || (filtroRol === "admin" && u.is_superuser);
    return matchBusqueda && matchRol;
  });

  const doctores = usuarios.filter(u => u.roles?.includes("doctor")).length;
  const pacientes = usuarios.filter(u => u.roles?.includes("patient")).length;
  const admins = usuarios.filter(u => u.is_superuser || u.roles?.includes("admin")).length;

  const iniciales = (u) => {
    const n = u.profile?.nombres || u.username || "?";
    const a = u.profile?.apellidos || "";
    return (n[0] || "?") + (a[0] || "");
  };

  const colorRol = (u) => {
    if (u.is_superuser || u.roles?.includes("admin")) return "#DC2626";
    if (u.roles?.includes("doctor")) return "#3B82F6";
    return "#10B981";
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#1F2937", margin: 0 }}>Gestión de Usuarios</h1>
          <p style={{ color: "#6B7280", fontSize: "0.875rem", marginTop: "4px" }}>
            Administración de pacientes, médicos y administradores
          </p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          style={{ display: "flex", alignItems: "center", gap: "8px", padding: "0.65rem 1.25rem", borderRadius: "10px", background: "#DC2626", color: "#FFFFFF", fontWeight: 700, fontSize: "0.875rem", border: "none", cursor: "pointer", boxShadow: "0 4px 12px rgba(220,38,38,0.3)" }}>
          <Plus size={16} /> {showForm ? "Cancelar" : "Nuevo médico"}
        </button>
      </div>

      {mensaje && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-4"
          style={{ background: "#D1FAE5", border: "1px solid #6EE7B7" }}>
          <CheckCircle size={16} color="#10B981" />
          <span style={{ fontSize: "0.875rem", color: "#065F46", fontWeight: 600 }}>{mensaje}</span>
          <button onClick={() => setMensaje("")} style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer" }}><X size={14} color="#10B981" /></button>
        </div>
      )}
      {error && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-4"
          style={{ background: "#FEE2E2", border: "1px solid #FCA5A5" }}>
          <AlertCircle size={16} color="#DC2626" />
          <span style={{ fontSize: "0.875rem", color: "#991B1B" }}>{error}</span>
          <button onClick={() => setError("")} style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer" }}><X size={14} color="#DC2626" /></button>
        </div>
      )}

      {/* KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem", marginBottom: "1.5rem" }}>
        {[
          { label: "Pacientes", value: pacientes, icon: Users, color: "#10B981" },
          { label: "Médicos", value: doctores, icon: UserCheck, color: "#3B82F6" },
          { label: "Administradores", value: admins, icon: Users, color: "#DC2626" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} style={{ background: "#FFFFFF", borderRadius: "12px", padding: "1.25rem", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", border: "1px solid rgba(0,0,0,0.06)", display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: `${color}12`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Icon size={20} color={color} />
            </div>
            <div>
              <div style={{ fontSize: "1.75rem", fontWeight: 700, color: "#1F2937", lineHeight: 1 }}>{loading ? "..." : value}</div>
              <div style={{ fontSize: "0.8rem", color: "#6B7280" }}>{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Formulario nuevo doctor */}
      {showForm && (
        <div style={{ background: "#FFFFFF", borderRadius: "12px", padding: "1.5rem", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", border: "1px solid rgba(0,0,0,0.06)", marginBottom: "1.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
            <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#3B82F6" }} />
            <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "#1F2937", margin: 0 }}>Registrar nuevo médico</h2>
          </div>
          <p style={{ fontSize: "0.8rem", color: "#9CA3AF", marginBottom: "20px" }}>
            Los administradores se crean desde consola con <code style={{ background: "#F3F4F6", padding: "1px 6px", borderRadius: "4px", fontSize: "0.8rem" }}>createsuperuser</code>. Los pacientes se registran desde el portal.
          </p>
          <form onSubmit={crearDoctor}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
              <div>
                <label style={labelStyle}>RUT</label>
                <input style={inputStyle} placeholder="12345678K" value={formDoctor.rut}
                  onChange={e => setFormDoctor({ ...formDoctor, rut: e.target.value })}
                  onFocus={focusIn} onBlur={focusOut} required />
              </div>
              <div>
                <label style={labelStyle}>Correo (@rednorte.com)</label>
                <input style={inputStyle} type="email" placeholder="doctor@rednorte.com" value={formDoctor.mail}
                  onChange={e => setFormDoctor({ ...formDoctor, mail: e.target.value })}
                  onFocus={focusIn} onBlur={focusOut} required />
              </div>
              <div>
                <label style={labelStyle}>Nombres</label>
                <input style={inputStyle} placeholder="Nombre" value={formDoctor.nombres}
                  onChange={e => setFormDoctor({ ...formDoctor, nombres: e.target.value })}
                  onFocus={focusIn} onBlur={focusOut} required />
              </div>
              <div>
                <label style={labelStyle}>Apellidos</label>
                <input style={inputStyle} placeholder="Apellidos" value={formDoctor.apellidos}
                  onChange={e => setFormDoctor({ ...formDoctor, apellidos: e.target.value })}
                  onFocus={focusIn} onBlur={focusOut} required />
              </div>
              <div>
                <label style={labelStyle}>Teléfono</label>
                <input style={inputStyle} placeholder="912345678" value={formDoctor.telefono}
                  onChange={e => setFormDoctor({ ...formDoctor, telefono: e.target.value })}
                  onFocus={focusIn} onBlur={focusOut} required />
              </div>
              <div>
                <label style={labelStyle}>Fecha de nacimiento</label>
                <input style={inputStyle} type="date" value={formDoctor.fecha_nacimiento}
                  onChange={e => setFormDoctor({ ...formDoctor, fecha_nacimiento: e.target.value })}
                  onFocus={focusIn} onBlur={focusOut} required />
              </div>
              <div>
                <label style={labelStyle}>Género</label>
                <select style={{ ...inputStyle, cursor: "pointer" }} value={formDoctor.genero}
                  onChange={e => setFormDoctor({ ...formDoctor, genero: e.target.value })}>
                  <option value="M">Masculino</option>
                  <option value="F">Femenino</option>
                  <option value="O">Otro</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Contraseña</label>
                <input style={inputStyle} type="password" placeholder="Mín. 8 car., 1 may., 2 núm." value={formDoctor.password}
                  onChange={e => setFormDoctor({ ...formDoctor, password: e.target.value })}
                  onFocus={focusIn} onBlur={focusOut} required />
              </div>
            </div>
            <div style={{ display: "flex", gap: "12px" }}>
              <button type="submit"
                style={{ padding: "0.65rem 1.5rem", borderRadius: "10px", background: "#3B82F6", color: "#FFFFFF", fontWeight: 700, fontSize: "0.875rem", border: "none", cursor: "pointer", boxShadow: "0 4px 12px rgba(59,130,246,0.3)" }}>
                Registrar médico
              </button>
              <button type="button" onClick={() => setShowForm(false)}
                style={{ padding: "0.65rem 1.25rem", borderRadius: "10px", background: "#F3F4F6", color: "#374151", fontWeight: 600, fontSize: "0.875rem", border: "none", cursor: "pointer" }}>
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Buscador y filtros */}
      <div style={{ background: "#FFFFFF", borderRadius: "12px", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", border: "1px solid rgba(0,0,0,0.06)", overflow: "hidden" }}>
        <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid #F3F4F6", display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flex: 1, minWidth: "200px", background: "#F9FAFB", border: "1.5px solid #E5E7EB", borderRadius: "10px", padding: "0.5rem 0.85rem" }}>
            <Search size={15} color="#9CA3AF" />
            <input style={{ background: "transparent", border: "none", outline: "none", fontSize: "0.875rem", color: "#374151", flex: 1 }}
              placeholder="Buscar por nombre, RUT o email..."
              value={busqueda} onChange={e => setBusqueda(e.target.value)} />
          </div>
          <div style={{ display: "flex", gap: "4px", padding: "4px", background: "#F3F4F6", borderRadius: "10px" }}>
            {[{ id: "all", label: "Todos" }, { id: "patient", label: "Pacientes" }, { id: "doctor", label: "Médicos" }, { id: "admin", label: "Admins" }].map(f => (
              <button key={f.id} onClick={() => setFiltroRol(f.id)}
                style={{ padding: "4px 12px", borderRadius: "8px", fontSize: "0.78rem", fontWeight: filtroRol === f.id ? 600 : 400, color: filtroRol === f.id ? "#1F2937" : "#6B7280", background: filtroRol === f.id ? "#FFFFFF" : "transparent", border: "none", cursor: "pointer", boxShadow: filtroRol === f.id ? "0 1px 3px rgba(0,0,0,0.08)" : "none" }}>
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #F3F4F6", background: "#FAFAFA" }}>
              {["Usuario", "RUT", "Email", "Rol", "Estado", "Acciones"].map(h => (
                <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontSize: "0.72rem", fontWeight: 700, color: "#9CA3AF", letterSpacing: "0.06em", whiteSpace: "nowrap" }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={{ padding: "2rem", textAlign: "center", color: "#9CA3AF" }}>Cargando usuarios...</td></tr>
            ) : filtrados.length === 0 ? (
              <tr><td colSpan={6} style={{ padding: "2rem", textAlign: "center", color: "#9CA3AF" }}>Sin usuarios encontrados</td></tr>
            ) : filtrados.map((u, i) => (
              <tr key={u.id}
                style={{ borderBottom: i < filtrados.length - 1 ? "1px solid #F9FAFB" : "none" }}
                onMouseEnter={e => (e.currentTarget.style.background = "#FAFAFA")}
                onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                <td style={{ padding: "10px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{ width: "34px", height: "34px", borderRadius: "50%", background: colorRol(u), display: "flex", alignItems: "center", justifyContent: "center", color: "#FFFFFF", fontSize: "0.65rem", fontWeight: 700, flexShrink: 0 }}>
                      {iniciales(u).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: "0.85rem", color: "#1F2937" }}>
                        {u.profile?.nombres ? `${u.profile.nombres} ${u.profile.apellidos || ""}` : u.username}
                      </div>
                      <div style={{ fontSize: "0.72rem", color: "#9CA3AF" }}>ID #{u.id}</div>
                    </div>
                  </div>
                </td>
                <td style={{ padding: "10px 16px", fontSize: "0.82rem", color: "#6B7280" }}>{u.username}</td>
                <td style={{ padding: "10px 16px", fontSize: "0.82rem", color: "#6B7280" }}>{u.email}</td>
                <td style={{ padding: "10px 16px" }}>{rolBadge(u.roles)}</td>
                <td style={{ padding: "10px 16px" }}>
                  <span style={{ background: u.is_active ? "#D1FAE5" : "#F3F4F6", color: u.is_active ? "#065F46" : "#6B7280", fontSize: "0.72rem", fontWeight: 600, padding: "2px 8px", borderRadius: "999px" }}>
                    {u.is_active ? "Activo" : "Inactivo"}
                  </span>
                </td>
                <td style={{ padding: "10px 16px" }}>
                  <div style={{ display: "flex", gap: "6px" }}>
                    {!u.is_superuser && (
                      <button onClick={() => setDeleteTarget(u)}
                        style={{ display: "flex", alignItems: "center", gap: "4px", padding: "4px 10px", borderRadius: "8px", background: "#FEE2E2", color: "#991B1B", fontSize: "0.75rem", fontWeight: 600, border: "none", cursor: "pointer" }}>
                        <Trash2 size={12} /> Eliminar
                      </button>
                    )}
                    {u.is_superuser && (
                      <span style={{ fontSize: "0.75rem", color: "#9CA3AF" }}>Superusuario</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ padding: "0.75rem 1.25rem", borderTop: "1px solid #F3F4F6", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: "0.8rem", color: "#9CA3AF" }}>Mostrando {filtrados.length} de {usuarios.length} usuarios</span>
        </div>
      </div>

      <ConfirmModal
        open={deleteTarget !== null}
        title="Eliminar usuario"
        desc={`¿Confirmas la eliminación del usuario "${deleteTarget?.username}"? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        danger
        onConfirm={eliminar}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
