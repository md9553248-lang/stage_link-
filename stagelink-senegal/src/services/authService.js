import api from "./api";

export function register(payload) {
  return api.post("/auth/register", payload).then((res) => res.data.data);
}

export function login(payload) {
  return api.post("/auth/login", payload).then((res) => res.data.data);
}

export function getMe() {
  return api.get("/auth/me").then((res) => res.data.data);
}
