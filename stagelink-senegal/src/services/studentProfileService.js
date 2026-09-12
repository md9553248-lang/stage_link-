import api from "./api";

const base = (id) => `/students/${id}`;

// ── Core profile ─────────────────────────────────────────────────
export function getProfile(id) {
  return api.get(base(id)).then((res) => res.data.data);
}
export function updateProfile(id, payload) {
  return api.put(base(id), payload).then((res) => res.data.data);
}

// ── Generic sub-resource helper (education/experience/project/certification) ──
function subResource(resource) {
  return {
    create: (studentId, payload) =>
      api.post(`${base(studentId)}/${resource}`, payload).then((res) => res.data.data),
    update: (studentId, subId, payload) =>
      api.put(`${base(studentId)}/${resource}/${subId}`, payload).then((res) => res.data.data),
    remove: (studentId, subId) =>
      api.delete(`${base(studentId)}/${resource}/${subId}`).then((res) => res.data),
  };
}

export const educations = subResource("educations");
export const experiences = subResource("experiences");
export const projects = subResource("projects");
export const certifications = subResource("certifications");

// ── Skills & languages (add/remove only) ───────────────────────────
export function addSkill(studentId, payload) {
  return api.post(`${base(studentId)}/skills`, payload).then((res) => res.data.data);
}
export function removeSkill(studentId, skillId) {
  return api.delete(`${base(studentId)}/skills/${skillId}`).then((res) => res.data);
}
export function addLanguage(studentId, payload) {
  return api.post(`${base(studentId)}/languages`, payload).then((res) => res.data.data);
}
export function removeLanguage(studentId, langId) {
  return api.delete(`${base(studentId)}/languages/${langId}`).then((res) => res.data);
}

// ── Internship preferences ──────────────────────────────────────
export function updatePreferences(studentId, payload) {
  return api.put(`${base(studentId)}/preferences`, payload).then((res) => res.data.data);
}

// ── CV & photo uploads ────────────────────────────────────────────
export function uploadCv(studentId, file) {
  const formData = new FormData();
  formData.append("cv", file);
  return api
    .post(`${base(studentId)}/cv`, formData, { headers: { "Content-Type": "multipart/form-data" } })
    .then((res) => res.data.data);
}
export function deleteCv(studentId) {
  return api.delete(`${base(studentId)}/cv`).then((res) => res.data.data);
}
export function uploadPhoto(studentId, file) {
  const formData = new FormData();
  formData.append("photo", file);
  return api
    .post(`${base(studentId)}/photo`, formData, { headers: { "Content-Type": "multipart/form-data" } })
    .then((res) => res.data.data);
}
export function deletePhoto(studentId) {
  return api.delete(`${base(studentId)}/photo`).then((res) => res.data.data);
}
