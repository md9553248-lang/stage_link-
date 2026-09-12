// Turns a normalized API error (see services/api.js) into a message the
// person can actually act on. The backend's generic "Validation failed"
// or "Bad request" text is never shown as-is — the specific field
// messages (if any) are used instead.
const FIELD_LABELS = {
  email: "l'email",
  password: "le mot de passe",
  firstName: "le prénom",
  lastName: "le nom",
  name: "le nom de l'entreprise",
  accountType: "le type de compte",
  phone: "le téléphone",
};

export function formatApiError(err, fallback = "Une erreur est survenue. Merci de réessayer.") {
  if (!err) return fallback;

  if (err.fieldErrors?.length > 0) {
    return err.fieldErrors
      .map((fe) => {
        const label = FIELD_LABELS[fe.field] || fe.field;
        return `${label.charAt(0).toUpperCase()}${label.slice(1)} : ${translateFieldMessage(fe.message)}`;
      })
      .join(" · ");
  }

  if (err.message && err.message !== "Validation failed") return err.message;
  return fallback;
}

function translateFieldMessage(message) {
  const map = {
    "A valid email is required": "adresse email invalide.",
    "Password must be at least 8 characters long": "8 caractères minimum.",
    "Password is required": "obligatoire.",
    "First name is required": "obligatoire.",
    "Last name is required": "obligatoire.",
    "Company name is required": "obligatoire.",
    "accountType must be STUDENT or COMPANY": "invalide.",
  };
  return map[message] || message;
}
