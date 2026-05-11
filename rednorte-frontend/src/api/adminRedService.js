import axiosClient from "./axiosClient";

export const adminRedService = {
  listarCentros: async (params = {}) => {
    const response = await axiosClient.get("/api/centros", { params });
    return response.data;
  },

  buscarCentro: async (id) => {
    const response = await axiosClient.get(`/api/centros/${id}`);
    return response.data;
  },

  crearCentro: async (payload) => {
    const response = await axiosClient.post("/api/centros", payload);
    return response.data;
  },

  actualizarCentro: async (id, payload) => {
    const response = await axiosClient.put(`/api/centros/${id}`, payload);
    return response.data;
  },

  cambiarEstadoCentro: async (id, activo) => {
    const response = await axiosClient.patch(`/api/centros/${id}/estado`, { activo });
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

  listarEspecialidadesCentro: async (centroId) => {
    const response = await axiosClient.get(`/api/centros/${centroId}/especialidades`);
    return response.data;
  },
};