// ============================================================
// Auth Context
// ============================================================
// Provides authentication state to the entire app.
// 
// What it does:
// - Stores the current user and loading state
// - On app load, tries to refresh the token (auto-login)
// - Provides login, register, and logout functions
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
      try {
        const token = localStorage.getItem("accessToken");
        if (token) {
          // Try to refresh the token to verify it's still valid
          const { data } = await api.post("/auth/refresh");
          localStorage.setItem("accessToken", data.accessToken);

          // Decode the user info from the token payload
          const payload = JSON.parse(atob(data.accessToken.split(".")[1]));
          // Fetch user info isn't needed since we have it from login
          // We'll store basic info in localStorage too
          const storedUser = localStorage.getItem("user");
          if (storedUser) {
            setUser(JSON.parse(storedUser));
          }
        }
      } catch {
        // Refresh failed — user needs to log in again
        localStorage.removeItem("accessToken");
        localStorage.removeItem("user");
      } finally {
        setLoading(false);
      }
    };
    initAuth();
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem("accessToken", data.accessToken);
    localStorage.setItem("user", JSON.stringify(data.user));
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
    localStorage.setItem("user", JSON.stringify(data.user));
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
    localStorage.removeItem("user");
    setUser(null);
  };

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
