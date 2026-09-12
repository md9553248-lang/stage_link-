export function formatRelativeDays(days) {
  if (days === 0) return "Aujourd'hui";
  if (days === 1) return "Il y a 1 jour";
  if (days < 7) return `Il y a ${days} jours`;
  const weeks = Math.floor(days / 7);
  if (weeks === 1) return "Il y a 1 semaine";
  if (weeks < 5) return `Il y a ${weeks} semaines`;
  const months = Math.floor(days / 30);
  return months <= 1 ? "Il y a 1 mois" : `Il y a ${months} mois`;
}

export function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatMonthYear(isoDate) {
  if (!isoDate) return "";
  return new Date(isoDate).toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
}
