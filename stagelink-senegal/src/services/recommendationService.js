import api from "./api";

export function getRecommendedInternships(params = {}) {
  const cleaned = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== "" && v !== undefined && v !== null)
  );
  return api.get("/recommendations/internships", { params: cleaned }).then((res) => res.data.data);
}
