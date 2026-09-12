import api from "./api";

export function getById(id) {
  return api.get(`/students/${id}`).then((res) => res.data.data);
}

export function update(id, payload) {
  return api.put(`/students/${id}`, payload).then((res) => res.data.data);
}

export function remove(id) {
  return api.delete(`/students/${id}`).then((res) => res.data);
}
