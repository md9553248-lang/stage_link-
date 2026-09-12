import api from "./api";

export function list() {
  return api.get("/favorites").then((res) => res.data.data);
}

export function add(internshipId) {
  return api.post(`/favorites/${internshipId}`).then((res) => res.data.data);
}

export function remove(internshipId) {
  return api.delete(`/favorites/${internshipId}`).then((res) => res.data);
}
