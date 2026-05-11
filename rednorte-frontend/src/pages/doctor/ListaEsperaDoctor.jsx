import { useEffect, useState } from "react";
import { gestionClinicaService } from "../../api/gestionClinicaService";

export default function ListaEsperaDoctor() {
  const [pacientes, setPacientes] = useState([]);
  const [form, setForm] = useState({
    rut: "",
    nombre: "",
    hospitalReferencia: "",
    especialidad: "",
    nivelUrgencia: 1,
    puntajePrioridad: 50,
  });

  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  const cargar = async () => {
    const data = await gestionClinicaService.listarPacientesEspera();
    setPacientes(data);
  };

  useEffect(() => {
    cargar();
  }, []);

  const registrar = async (e) => {
    e.preventDefault();
    setMensaje("");
    setError("");

    try {
      await gestionClinicaService.registrarPacienteEspera({
        ...form,
        nivelUrgencia: Number(form.nivelUrgencia),
        puntajePrioridad: Number(form.puntajePrioridad),
      });

      setMensaje("Paciente registrado en lista de espera.");
      setForm({
        rut: "",
        nombre: "",
        hospitalReferencia: "",
        especialidad: "",
        nivelUrgencia: 1,
        puntajePrioridad: 50,
      });

      cargar();
    } catch {
      setError("No se pudo registrar el paciente en lista de espera.");
    }
  };

  return (
    <div>
      <h2>Lista de espera</h2>

      {mensaje && <div className="alert alert-success">{mensaje}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <form className="card card-body shadow-sm mb-4" onSubmit={registrar}>
        <h5>Registrar paciente en lista de espera</h5>

        <div className="row">
          <div className="col-md-3 mb-2">
            <input className="form-control" placeholder="RUT" value={form.rut} onChange={(e) => setForm({ ...form, rut: e.target.value })} required />
          </div>

          <div className="col-md-5 mb-2">
            <input className="form-control" placeholder="Nombre paciente" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required />
          </div>

          <div className="col-md-4 mb-2">
            <input className="form-control" placeholder="Hospital referencia" value={form.hospitalReferencia} onChange={(e) => setForm({ ...form, hospitalReferencia: e.target.value })} required />
          </div>

          <div className="col-md-4 mb-2">
            <input className="form-control" placeholder="Especialidad" value={form.especialidad} onChange={(e) => setForm({ ...form, especialidad: e.target.value })} required />
          </div>

          <div className="col-md-3 mb-2">
            <input type="number" className="form-control" placeholder="Urgencia" value={form.nivelUrgencia} onChange={(e) => setForm({ ...form, nivelUrgencia: e.target.value })} required />
          </div>

          <div className="col-md-3 mb-2">
            <input type="number" className="form-control" placeholder="Prioridad" value={form.puntajePrioridad} onChange={(e) => setForm({ ...form, puntajePrioridad: e.target.value })} required />
          </div>

          <div className="col-md-2 mb-2">
            <button className="btn btn-success w-100">Agregar</button>
          </div>
        </div>
      </form>

      <table className="table table-bordered bg-white">
        <thead>
          <tr>
            <th>ID</th>
            <th>RUT</th>
            <th>Nombre</th>
            <th>Hospital</th>
            <th>Especialidad</th>
            <th>Urgencia</th>
            <th>Prioridad</th>
            <th>Estado</th>
          </tr>
        </thead>

        <tbody>
          {pacientes.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>{p.rut}</td>
              <td>{p.nombre}</td>
              <td>{p.hospitalReferencia}</td>
              <td>{p.especialidad}</td>
              <td>{p.nivelUrgencia}</td>
              <td>{p.puntajePrioridad}</td>
              <td>{p.estado}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}