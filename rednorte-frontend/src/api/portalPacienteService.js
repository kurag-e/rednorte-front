import axiosClient from "./axiosClient";

export const portalPacienteService = {
  listarNotificaciones: async () => {
    const response = await axiosClient.get("/api/v1/notificaciones/");
    return response.data;
  },

  marcarLeida: async (id) => {
    const response = await axiosClient.patch(`/api/v1/notificaciones/${id}/leer/`);
    return response.data;
  },

  marcarTodasLeidas: async () => {
    const response = await axiosClient.patch("/api/v1/notificaciones/leer-todas/");
    return response.data;
  },
};
