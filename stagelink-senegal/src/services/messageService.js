import api from "./api";

export const listConversations = () => api.get("/messages").then((res) => res.data.data);
export const getUnreadCount = () => api.get("/messages/unread-count").then((res) => res.data.data.count);
export const getConversation = (id, before) =>
  api.get(`/messages/${id}`, { params: before ? { before } : {} }).then((res) => res.data.data);
export const send = (id, body) => api.post(`/messages/${id}`, { body }).then((res) => res.data.data);
export const markRead = (id) => api.patch(`/messages/${id}/read`);
