import api from "./api";

export function search(params = {}) {
  // Drop empty values so the query string stays clean.
  const cleaned = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== "" && v !== undefined && v !== null)
  );
  return api.get("/internships", { params: cleaned }).then((res) => res.data);
}

export function getById(id) {
  return api.get(`/internships/${id}`).then((res) => res.data.data);
}

export function listMine() {
  return api.get("/internships/mine").then((res) => res.data.data);
}

export function create(payload) {
  return api.post("/internships", payload).then((res) => res.data.data);
}

export function update(id, payload) {
  return api.put(`/internships/${id}`, payload).then((res) => res.data.data);
}

export function remove(id) {
  return api.delete(`/internships/${id}`).then((res) => res.data);
}

export function getMatch(id) {
  return api.get(`/internships/${id}/match`).then((res) => res.data.data);
}

export function getMatchingCandidates(id, params = {}) {
  return api.get(`/internships/${id}/candidates/matching`, { params }).then((res) => res.data.data);
}
