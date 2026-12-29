import api from "./api";

export const getCv = () => api.get("/cv").then((res) => res.data.data);
export const save = (options) => api.put("/cv", options).then((res) => res.data);
export const generate = (options) => api.post("/cv/pdf", options, { responseType: "blob" }).then((res) => res.data);
export const useForApplications = (options) => api.post("/cv/use", options).then((res) => res.data);
