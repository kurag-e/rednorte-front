import axiosClient from "./axiosClient";

export const gestionClinicaService = {
  listarPacientesEspera: async () => {
    const response = await axiosClient.get("/api/clinica/lista-espera");
    return response.data;
  },

  registrarPacienteEspera: async (payload) => {
    const response = await axiosClient.post("/api/clinica/lista-espera", payload);
    return response.data;
  },

  listarCupos: async () => {
    const response = await axiosClient.get("/api/clinica/agenda/cupos");
    return response.data;
  },

  crearCupo: async (payload) => {
    const response = await axiosClient.post("/api/clinica/agenda/cupos", payload);
    return response.data;
  },

  reasignarCupo: async (cupoId) => {
    const response = await axiosClient.post(`/api/clinica/agenda/cupos/${cupoId}/reasignar`);
    return response.data;
  },

  registrarCancelacion: async (cupoId) => {
    const response = await axiosClient.post(`/api/clinica/agenda/cupos/${cupoId}/cancelacion`);
    return response.data;
  },
};