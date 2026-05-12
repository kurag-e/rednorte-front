import axiosClient from "./axiosClient";

export const authService = {
listUsers: async () => {
  const response = await axiosClient.get("/api/v1/users/");
  return response.data;
},


  login: async (username, password) => {
    const response = await axiosClient.post("/api/v1/auth/token/", {
      username,
      password,
    });

    return response.data;
  },

  getMe: async () => {
    const response = await axiosClient.get("/api/v1/me/");
    return response.data;
  },

  registerPatient: async (payload) => {
    const response = await axiosClient.post("/api/v1/auth/register/patient/", payload);
    return response.data;
  },

  registerDoctor: async (payload) => {
    const response = await axiosClient.post("/api/v1/auth/register/doctor/", payload);
    return response.data;
  },

  changePassword: async (payload) => {
    const response = await axiosClient.post("/api/v1/auth/change-password/", payload);
    return response.data;
  },

  updateUser: async (id, payload) => {
  const response = await axiosClient.put(`/api/v1/users/${id}/`, payload);
  return response.data;
},
deleteUser: async (id) => {
  const response = await axiosClient.delete(`/api/v1/users/${id}/delete/`);
  return response.data;
},
};