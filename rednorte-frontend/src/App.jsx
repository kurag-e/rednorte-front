import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login.jsx";
import PrivateRoute from "./auth/PrivateRoute.jsx";

import AdminLayout from "./layouts/AdminLayout.jsx";
import DoctorLayout from "./layouts/DoctorLayout.jsx";
import PacienteLayout from "./layouts/PacienteLayout.jsx";

import AdminHome from "./pages/admin/AdminHome.jsx";
import Centros from "./pages/admin/Centros.jsx";
import Especialidades from "./pages/admin/Especialidades.jsx";
import AdminClinica from "./pages/admin/AdminClinica.jsx";
import GestionUsuarios from "./pages/admin/GestionUsuarios.jsx";

import DoctorHome from "./pages/doctor/DoctorHome.jsx";
import ListaEsperaDoctor from "./pages/doctor/ListaEsperaDoctor.jsx";
import AgendaDoctor from "./pages/doctor/AgendaDoctor.jsx";

import PacienteHome from "./pages/paciente/PacienteHome.jsx";
import PerfilPaciente from "./pages/paciente/PerfilPaciente.jsx";
import CambiarPassword from "./pages/paciente/CambiarPassword.jsx";

import RegistroPaciente from "./pages/RegistroPaciente.jsx";
import SolicitarHoraPaciente from "./pages/paciente/SolicitarHoraPaciente.jsx";

import CentroDetalle from "./pages/admin/CentroDetalle.jsx";
import CentroEspecialidades from "./pages/admin/CentroEspecialidades.jsx";
import EstadoAtencion from "./pages/paciente/EstadoAtencion.jsx";
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />

        <Route
          path="/admin"
          element={
            <PrivateRoute allowedRoles={["admin"]}>
              <AdminLayout />
            </PrivateRoute>
          }
        >
          <Route index element={<AdminHome />} />
          <Route path="centros" element={<Centros />} />
          <Route path="especialidades" element={<Especialidades />} />
          <Route path="clinica" element={<AdminClinica />} />
          <Route path="gestion-usuarios" element={<GestionUsuarios />} />
<Route path="centros/:id" element={<CentroDetalle />} />
<Route path="centros/:id/especialidades" element={<CentroEspecialidades />} />
        </Route>

        <Route
          path="/doctor"
          element={
            <PrivateRoute allowedRoles={["doctor"]}>
              <DoctorLayout />
            </PrivateRoute>
          }
        >
          <Route index element={<DoctorHome />} />
          <Route path="lista-espera" element={<ListaEsperaDoctor />} />
          <Route path="agenda" element={<AgendaDoctor />} />
        </Route>

        <Route
          path="/paciente"
          element={
            <PrivateRoute allowedRoles={["patient", "paciente"]}>
              <PacienteLayout />
            </PrivateRoute>
          }
        >
          <Route index element={<PacienteHome />} />
          <Route path="perfil" element={<PerfilPaciente />} />
          <Route path="cambiar-password" element={<CambiarPassword />} />
          <Route path="estado-atencion" element={<EstadoAtencion />} />
        <Route path="solicitar-hora" element={<SolicitarHoraPaciente />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" />} />

        <Route path="/registro" element={<RegistroPaciente />} />
      </Routes>
    </BrowserRouter>
  );
}