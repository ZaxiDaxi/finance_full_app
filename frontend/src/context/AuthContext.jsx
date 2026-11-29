import { createContext, useEffect, useState } from "react";
import { apiRequest, refreshAccessToken, setAccessToken } from "../lib/api.js";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState("");

  useEffect(() => {
    let active = true;
    const expire = () => {
      setUser(null);
      setSessionError("Your session expired. Please sign in again.");
    };
    window.addEventListener("moneywise:session-expired", expire);
    async function restore() {
      try {
        await refreshAccessToken();
        const data = await apiRequest("/auth/me");
        if (active) setUser(data.user);
      } catch (error) {
        if (active && error.status !== 401) setSessionError(error.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    restore();
    return () => {
      active = false;
      window.removeEventListener("moneywise:session-expired", expire);
    };
  }, []);

  async function signIn(credentials) {
    const data = await apiRequest("/auth/login", { method: "POST", body: credentials }, false);
    setAccessToken(data.token);
    setSessionError("");
    setUser(data.user);
  }

  async function register(details) {
    await apiRequest("/auth/register", { method: "POST", body: details }, false);
  }

  async function signOut() {
    await apiRequest("/auth/logout", { method: "POST" });
    setAccessToken(null);
    setUser(null);
  }

  async function uploadAvatar(file) {
    const formData = new FormData();
    formData.append("avatar", file);
    const data = await apiRequest("/users/me/avatar", {
      method: "POST",
      body: formData,
    });
    setUser(data.user);
    return data;
  }

  async function removeAvatar() {
    const data = await apiRequest("/users/me/avatar", {
      method: "DELETE",
    });
    setUser(data.user);
    return data;
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        sessionError,
        signIn,
        register,
        signOut,
        uploadAvatar,
        removeAvatar,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
