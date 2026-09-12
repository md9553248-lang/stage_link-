import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import * as authService from "../services/authService";
import { tokenStorage, setUnauthorizedHandler } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const clearSession = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
    setProfile(null);
  }, []);

  // Any 401 from the API (expired/invalid token) logs the user out and
  // sends them back to the login page with a short explanation.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      const hadSession = !!tokenStorage.get();
      clearSession();
      if (hadSession) {
        navigate("/connexion", { replace: true, state: { expired: true } });
      }
    });
  }, [clearSession, navigate]);

  // On first load, if a token is stored, try to restore the session.
  useEffect(() => {
    const token = tokenStorage.get();
    if (!token) {
      setLoading(false);
      return;
    }
    authService
      .getMe()
      .then(({ user, profile }) => {
        setUser(user);
        setProfile(profile);
      })
      .catch(() => clearSession())
      .finally(() => setLoading(false));
  }, [clearSession]);

  const login = useCallback(async (credentials) => {
    const { token, user } = await authService.login(credentials);
    tokenStorage.set(token);
    setUser(user);
    const me = await authService.getMe();
    setProfile(me.profile);
    return user;
  }, []);

  const register = useCallback(async (payload) => {
    const { token, user, profile } = await authService.register(payload);
    tokenStorage.set(token);
    setUser(user);
    setProfile(profile);
    return user;
  }, []);

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const refreshProfile = useCallback(async () => {
    const me = await authService.getMe();
    setUser(me.user);
    setProfile(me.profile);
    return me.profile;
  }, []);

  const value = {
    user,
    profile,
    isAuthenticated: !!user,
    loading,
    login,
    register,
    logout,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
