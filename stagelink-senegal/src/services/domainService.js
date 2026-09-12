import api from "./api";

export function getDomains() {
  return api.get("/domains").then((res) => res.data.data);
}

export function getDomainById(id) {
  return api.get(`/domains/${id}`).then((res) => res.data.data);
}

export function getDomainSpecializations(domainId) {
  return api.get(`/domains/${domainId}/specializations`).then((res) => res.data.data);
}

export function getSpecializationById(id) {
  return api.get(`/specializations/${id}`).then((res) => res.data.data);
}

export function searchSkills(query = "", category = "") {
  const params = {};
  if (query) params.q = query;
  if (category) params.category = category;
  return api.get("/skills", { params }).then((res) => res.data.data);
}

export function createCustomSkill(name, category = "AUTRE") {
  return api.post("/skills", { name, category }).then((res) => res.data.data);
}

