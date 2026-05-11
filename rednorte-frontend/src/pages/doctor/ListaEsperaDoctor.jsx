import { useEffect, useState } from "react";
import { gestionClinicaService } from "../../api/gestionClinicaService";

export default function ListaEsperaDoctor() {
  const [pacientes, setPacientes] = useState([]);

  const cargar = async () => {
    const data = await gestionClinicaService.listarPacientesEspera();
    setPacientes(data);
  };

  useEffect(() => {
    cargar();
  }, []);

  return (
    <div>
      <h2>Lista de espera</h2>

      <table className="table table-bordered bg-white">
        <thead>
          <tr>
            <th>ID</th>
            <th>RUT</th>
            <th>Nombre</th>
            <th>Hospital</th>
            <th>Especialidad</th>
            <th>Urgencia</th>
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
              <td>{p.estado}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}