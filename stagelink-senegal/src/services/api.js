import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";
const TOKEN_KEY = "stagelink_token";

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach the JWT to every authenticated request automatically.
api.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Listeners the AuthContext can subscribe to, so a 401 anywhere in the app
// triggers a clean logout + redirect without every service having to know
// about auth state.
let onUnauthorized = null;
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

const FRIENDLY_MESSAGES = {
  400: "Certaines informations semblent invalides.",
  401: "Votre session a expiré. Merci de vous reconnecter.",
  403: "Vous n'avez pas accès à cette ressource.",
  404: "Cette ressource est introuvable.",
  409: "Cette action entre en conflit avec une donnée existante.",
  422: "Les données envoyées ne sont pas valides.",
  429: "Trop de requêtes. Merci de réessayer dans un instant.",
  500: "Une erreur est survenue côté serveur.",
};

// Normalizes every API error into a small, predictable shape so components
// never have to inspect AxiosError/Sequelize internals directly.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const apiMessage = error.response?.data?.message;
    const apiErrors = error.response?.data?.errors;

    const normalized = {
      status: status || 0,
      message: apiMessage || FRIENDLY_MESSAGES[status] || "Une erreur est survenue. Merci de réessayer.",
      fieldErrors: apiErrors || [],
      isNetworkError: !error.response,
    };

    if (status === 401 && onUnauthorized) {
      onUnauthorized();
    }

    return Promise.reject(normalized);
  }
);

export default api;
