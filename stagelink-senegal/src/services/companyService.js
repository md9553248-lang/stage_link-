import api from "./api";

// ── Public Profile ────────────────────────────────────────────────────────
export function list() {
  return api.get("/companies").then((res) => res.data.data);
}

export function getById(idOrSlug) {
  return api.get(`/companies/${idOrSlug}`).then((res) => res.data.data);
}

// ── Authenticated Company Profile ─────────────────────────────────────────
export function getMyProfile() {
  return api.get("/company/profile").then((res) => res.data.data);
}

export function updateMyProfile(payload) {
  return api.patch("/company/profile", payload).then((res) => res.data.data);
}

// Backward-compat alias for older pages
export function update(id, payload) {
  return updateMyProfile(payload);
}

// ── Logo Management ───────────────────────────────────────────────────────
export function uploadLogo(file) {
  const formData = new FormData();
  formData.append("logo", file);
  return api
    .post("/company/logo", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((res) => res.data.data);
}

export function deleteLogo() {
  return api.delete("/company/logo").then((res) => res.data.data);
}

// ── Domains Management ───────────────────────────────────────────────────
export function setDomains(domainIds) {
  return api.put("/company/domains", { domainIds }).then((res) => res.data.data);
}

// ── Locations Management ─────────────────────────────────────────────────
export function getLocations() {
  return api.get("/company/locations").then((res) => res.data.data);
}

export function addLocation(payload) {
  return api.post("/company/locations", payload).then((res) => res.data.data);
}

export function updateLocation(id, payload) {
  return api.put(`/company/locations/${id}`, payload).then((res) => res.data.data);
}

export function deleteLocation(id) {
  return api.delete(`/company/locations/${id}`).then((res) => res.data.data);
}

// ── Team & Collaborators ──────────────────────────────────────────────────
export function getTeam() {
  return api.get("/company/team").then((res) => res.data.data);
}

export function inviteMember(email, role) {
  return api.post("/company/team/invite", { email, role }).then((res) => res.data.data);
}

export function getInvitations() {
  return api.get("/company/team/invitations").then((res) => res.data.data);
}

export function cancelInvitation(id) {
  return api.delete(`/company/team/invitations/${id}`).then((res) => res.data.data);
}

export function acceptInvitation(token) {
  return api.post(`/company/team/accept-invitation/${token}`).then((res) => res.data.data);
}

export function updateMemberRole(id, role) {
  return api.patch(`/company/team/${id}/role`, { role }).then((res) => res.data.data);
}

export function removeMember(id) {
  return api.delete(`/company/team/${id}`).then((res) => res.data.data);
}

// ── Verification System ───────────────────────────────────────────────────
export function getVerification() {
  return api.get("/company/verification").then((res) => res.data.data);
}

export function uploadVerificationDoc(file, type = "REGISTRATION_DOCUMENT") {
  const formData = new FormData();
  formData.append("document", file);
  formData.append("type", type);
  return api
    .post("/company/verification/documents", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((res) => res.data.data);
}

export function deleteVerificationDoc(id) {
  return api.delete(`/company/verification/documents/${id}`).then((res) => res.data.data);
}

export function submitVerification(payload) {
  return api.post("/company/verification/submit", payload).then((res) => res.data.data);
}

export function getVerificationDocDownloadUrl(id) {
  return `/api/v1/company/verification/documents/${id}/download`;
}
