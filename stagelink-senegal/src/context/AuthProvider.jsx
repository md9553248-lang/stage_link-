import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as authService from "../services/authService";
import { tokenStorage, setUnauthorizedHandler } from "../services/api";
import { AuthContext } from "./AuthContext";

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

  useEffect(() => {
    setUnauthorizedHandler(() => {
      const hadSession = !!tokenStorage.get();
      clearSession();
      if (hadSession) {
        navigate("/connexion", { replace: true, state: { expired: true } });
      }
    });
  }, [clearSession, navigate]);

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
    try {
      const me = await authService.getMe();
      setUser(user);
      setProfile(me.profile);
      return user;
    } catch (error) {
      clearSession();
      throw error;
    }
  }, [clearSession]);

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
