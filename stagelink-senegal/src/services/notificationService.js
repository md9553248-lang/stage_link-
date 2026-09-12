import api from "./api";

export function list() {
  return api.get("/notifications").then((res) => res.data.data);
}

export function markAsRead(id) {
  return api.patch(`/notifications/${id}/read`).then((res) => res.data.data);
}
