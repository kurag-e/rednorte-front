import { createContext, useContext, useState } from "react";
import { authService } from "../api/authService";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("user_data");
    return stored ? JSON.parse(stored) : null;
  });

  const isAuthenticated = Boolean(localStorage.getItem("access_token"));

  const login = async (username, password) => {
    const tokens = await authService.login(username, password);

    localStorage.setItem("access_token", tokens.access);
    localStorage.setItem("refresh_token", tokens.refresh);

    const userData = await authService.getMe();

    localStorage.setItem("user_data", JSON.stringify(userData));
    setUser(userData);

    return userData;
  };

  const logout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user_data");
    setUser(null);
  };

  const getPrimaryRole = () => {
    if (!user) return null;

    if (user.is_superuser || user.roles?.includes("admin")) {
      return "admin";
    }

    if (user.roles?.includes("doctor")) {
      return "doctor";
    }

    return "patient";
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated, getPrimaryRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}