import api from "./api";

export function getCandidateDashboard(period = "30d") {
  return api.get("/dashboard/candidate", { params: { period } }).then((res) => res.data.data);
}

export function getCompanyDashboard(period = "30d") {
  return api.get("/dashboard/company", { params: { period } }).then((res) => res.data.data);
}

export function getAdminDashboard(period = "30d") {
  return api.get("/dashboard/admin", { params: { period } }).then((res) => res.data.data);
}