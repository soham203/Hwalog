// ============================================================
// Auth Context
// ============================================================
// Provides authentication state to the entire app.
// 
// What it does:
// - Stores the current user and loading state
// - On app load, tries to refresh the token (auto-login)
// - Provides login, register, logout and profile update functions
// - Any component can access auth state via useAuth() hook
// ============================================================

import { createContext, useContext, useState, useEffect } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On app load: try to silently refresh the token
  // If there's a valid refresh token cookie, the user stays logged in
  useEffect(() => {
    const initAuth = async () => {
      // Older versions kept a copy of the user here; the server sends it now
      localStorage.removeItem("user");
      try {
        const token = localStorage.getItem("accessToken");
        if (token) {
          // Try to refresh the token to verify it's still valid
          const { data } = await api.post("/auth/refresh");
          localStorage.setItem("accessToken", data.accessToken);
          setUser(data.user);
        }
      } catch {
        // Refresh failed — user needs to log in again
        localStorage.removeItem("accessToken");
      } finally {
        setLoading(false);
      }
    };
    initAuth();
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem("accessToken", data.accessToken);
    setUser(data.user);
    return data;
  };

  const register = async (username, email, password) => {
    const { data } = await api.post("/auth/register", {
      username,
      email,
      password,
    });
    localStorage.setItem("accessToken", data.accessToken);
    setUser(data.user);
    return data;
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // Logout endpoint might fail, but we clear local state regardless
    }
    localStorage.removeItem("accessToken");
    setUser(null);
  };

  const updateUsername = async (username) => {
    const { data } = await api.patch("/profile", { username });
    setUser(data);
  };

  const changePassword = async (currentPassword, newPassword) => {
    const { data } = await api.put("/auth/password", { currentPassword, newPassword });
    localStorage.setItem("accessToken", data.accessToken);
  };

  // image: a Blob to upload, or null to remove the picture
  const updateAvatar = async (image) => {
    const { data } = image
      ? await api.put("/profile/avatar", image, { headers: { "Content-Type": image.type } })
      : await api.delete("/profile/avatar");
    setUser(data);
  };

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    updateUsername,
    updateAvatar,
    changePassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
