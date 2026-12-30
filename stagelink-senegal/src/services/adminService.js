import api from "./api";

const cleanParams = (params = {}) => Object.fromEntries(
	Object.entries(params).filter(([, value]) => value !== "" && value !== undefined && value !== null)
);

const list = (path, params = {}) => api.get(path, { params: cleanParams(params) }).then((res) => res.data);

export const getUsers = (params) => list("/admin/users", params);
export const getStudents = (params) => list("/admin/students", params);
export const getCompanies = (params) => list("/admin/companies", params);
export const getInternships = (params) => list("/admin/internships", params);
export const getVerifications = (params) => list("/admin/verifications", params);
export const getVerification = (id) => api.get(`/admin/verifications/${id}`).then((res) => res.data.data);
export const updateUserStatus = (id, isActive) => api.patch(`/admin/users/${id}/status`, { isActive }).then((res) => res.data.data);
export const updateInternshipStatus = (id, status) => api.patch(`/admin/internships/${id}/status`, { status }).then((res) => res.data.data);
export const reviewVerification = (id, status, rejectionReason) => api.patch(`/admin/verifications/${id}/review`, { status, rejectionReason }).then((res) => res.data.data);
export const getInterviewQuestions = (params) => list("/admin/interview-questions", params);
export const createInterviewQuestion = (payload) => api.post("/admin/interview-questions", payload).then((res) => res.data.data);
export const updateInterviewQuestion = (id, payload) => api.put(`/admin/interview-questions/${id}`, payload).then((res) => res.data.data);
export const setInterviewQuestionActive = (id, isActive) => api.patch(`/admin/interview-questions/${id}/active`, { isActive }).then((res) => res.data.data);