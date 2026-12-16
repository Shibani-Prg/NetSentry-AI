import { useEffect, useState } from "react";
import AuthContext from "./AuthContext";
import api from "../services/api";
import {
  loginAdmin,
  getCurrentUser,
} from "../services/authApi";

const GUEST_USER = {
  id: "guest-sandbox",
  name: "Guest Evaluator",
  email: "guest@sandbox.local",
  role: "GUEST",
  isGuest: true,
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifySession = async () => {
      const token = sessionStorage.getItem("netsentry_token");

      if (!token) {
        setLoading(false);
        return;
      }

      if (token === "guest-sandbox-token") {
        setUser(GUEST_USER);
        setLoading(false);
        return;
      }

      try {
        const response = await getCurrentUser();
        setUser(response.user);
      } catch {
        sessionStorage.removeItem("netsentry_token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    verifySession();
  }, []);

  const login = async (email, password) => {
    const response = await loginAdmin({ email, password });

    sessionStorage.setItem(
      "netsentry_token",
      response.token
    );

    setUser(response.user);
    return response;
  };

  const loginAsGuest = async () => {
    try {
      const response = await api.post("/api/auth/guest");
      if (response.data?.token) {
        sessionStorage.setItem("netsentry_token", response.data.token);
        const guestProfile = {
          ...GUEST_USER,
          ...(response.data.user || {}),
          role: "GUEST",
          isGuest: true,
        };
        setUser(guestProfile);
        return response.data;
      }
    } catch {
      // Fallback to isolated client-side sandbox session if backend guest route is unavailable
    }

    sessionStorage.setItem("netsentry_token", "guest-sandbox-token");
    setUser(GUEST_USER);
    return { token: "guest-sandbox-token", user: GUEST_USER };
  };

  const logout = () => {
    sessionStorage.removeItem("netsentry_token");
    setUser(null);
  };

  const isGuest = Boolean(
    user?.isGuest || user?.role === "GUEST"
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isGuest,
        login,
        loginAsGuest,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}