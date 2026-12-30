import api from "./api";

export function listForApplication(applicationId) {
  return api.get(`/certificates/applications/${applicationId}`).then((res) => res.data.data);
}

export function issueForApplication(applicationId, payload) {
  return api.post(`/certificates/applications/${applicationId}`, payload).then((res) => res.data.data);
}

export function revoke(id, reason) {
  return api.patch(`/certificates/${id}/revoke`, { reason }).then((res) => res.data.data);
}

export function getPdfPath(id) {
  return `/certificates/${id}/pdf`;
}

export function verify(publicId) {
  return api.get(`/certificates/verify/${publicId}`).then((res) => res.data.data);
}
