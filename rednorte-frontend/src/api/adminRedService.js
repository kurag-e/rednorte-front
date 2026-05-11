import axiosClient from "./axiosClient";

export const adminRedService = {
  listarCentros: async () => {
    const response = await axiosClient.get("/api/centros");
    return response.data;
  },

  crearCentro: async (payload) => {
    const response = await axiosClient.post("/api/centros", payload);
    return response.data;
  },

  listarEspecialidades: async () => {
    const response = await axiosClient.get("/api/especialidades");
    return response.data;
  },

  crearEspecialidad: async (payload) => {
    const response = await axiosClient.post("/api/especialidades", payload);
    return response.data;
  },

  agregarEspecialidadCentro: async (centroId, payload) => {
    const response = await axiosClient.post(`/api/centros/${centroId}/especialidades`, payload);
    return response.data;
  },
};