import api from "./api";

export function create(payload) {
  return api.post("/applications", payload).then((res) => res.data.data);
}

export function createSpontaneous(companyId, payload) {
  return api.post(`/companies/${companyId}/stage-requests`, payload).then((res) => res.data.data);
}

export function list(params = {}) {
  const cleaned = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== "" && v !== undefined && v !== null)
  );
  return api.get("/applications", { params: cleaned }).then((res) => res.data);
}

export function getById(id) {
  return api.get(`/applications/${id}`).then((res) => res.data.data);
}

export function updateStatus(id, status, rejectionReason) {
  return api.put(`/applications/${id}`, { status, rejectionReason }).then((res) => res.data.data);
}

export function accept(id) {
  return api.patch(`/applications/${id}/accept`).then((res) => res.data.data);
}

export function reject(id, reason) {
  return api.patch(`/applications/${id}/reject`, { reason }).then((res) => res.data.data);
}

export function markReviewing(id) {
  return api.patch(`/applications/${id}/review`).then((res) => res.data.data);
}

export function addInternalNote(id, content) {
  return api.post(`/applications/${id}/notes`, { content }).then((res) => res.data.data);
}

export function markViewed(id) {
  return api.patch(`/applications/${id}/view`).then((res) => res.data.data);
}

export function proposeInterview(id, payload) {
  return api.patch(`/applications/${id}/interview`, payload).then((res) => res.data.data);
}

export function respondToInterview(id, accepted) {
  return api.patch(`/applications/${id}/interview/respond`, { accepted }).then((res) => res.data.data);
}

export function withdraw(id) {
  return api.patch(`/applications/${id}/withdraw`).then((res) => res.data.data);
}
