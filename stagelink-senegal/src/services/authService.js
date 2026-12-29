import api from "./api";

export function register(payload) {
  return api.post("/auth/register", payload).then((res) => res.data.data);
}

export function login(payload) {
  return api.post("/auth/login", payload).then((res) => res.data.data);
}

export const forgotPassword = (email) => api.post("/auth/forgot-password", { email }).then((res) => res.data);
export const resetPassword = (token, password) => api.post("/auth/reset-password", { token, password }).then((res) => res.data);
export const verifyEmail = (token) => api.post("/auth/verify-email", { token }).then((res) => res.data);
export const resendVerification = () => api.post("/auth/resend-verification").then((res) => res.data);

export function getMe() {
  return api.get("/auth/me").then((res) => res.data.data);
}
