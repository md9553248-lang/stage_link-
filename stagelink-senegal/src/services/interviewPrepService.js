import api from "./api";

export function listQuestions(params = {}) {
  return api.get("/interview-prep/questions", { params }).then((res) => res.data.data);
}

export function startSession(domainId) {
  return api.post("/interview-prep/sessions", { domainId: domainId || null }).then((res) => res.data.data);
}

export function listSessions(params = {}) {
  return api.get("/interview-prep/sessions", { params }).then((res) => res.data);
}

export function getSession(id) {
  return api.get(`/interview-prep/sessions/${id}`).then((res) => res.data.data);
}

export function saveAnswer(sessionId, answerId, answer) {
  return api.put(`/interview-prep/sessions/${sessionId}/answers/${answerId}`, { answer }).then((res) => res.data.data);
}

export function saveSelfAssessment(sessionId, assessments) {
  return api.put(`/interview-prep/sessions/${sessionId}/self-assessment`, { assessments }).then((res) => res.data.data);
}

export function completeSession(sessionId) {
  return api.patch(`/interview-prep/sessions/${sessionId}/complete`).then((res) => res.data.data);
}
