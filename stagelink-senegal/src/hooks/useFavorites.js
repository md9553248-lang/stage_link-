import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import * as favoriteService from "../services/favoriteService";

// Favorites are only meaningful for authenticated students. When not
// authenticated (or authenticated as a company), favorites behave as a
// read-only empty set — toggling is disabled by callers via isAuthenticated.
export function useFavorites() {
  const { isAuthenticated, user } = useAuth();
  const isStudent = isAuthenticated && user?.role === "STUDENT";
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(() => {
    if (!isStudent) {
      setFavoriteIds([]);
      return;
    }
    setLoading(true);
    favoriteService
      .list()
      .then((favorites) => setFavoriteIds(favorites.map((f) => f.internshipId)))
      .catch(() => setFavoriteIds([]))
      .finally(() => setLoading(false));
  }, [isStudent]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const toggleFavorite = useCallback(
    async (internshipId) => {
      if (!isStudent) return { requiresAuth: true };
      const isFav = favoriteIds.includes(internshipId);
      // Optimistic update for a snappy toggle.
      setFavoriteIds((prev) =>
        isFav ? prev.filter((id) => id !== internshipId) : [...prev, internshipId]
      );
      try {
        if (isFav) {
          await favoriteService.remove(internshipId);
        } else {
          await favoriteService.add(internshipId);
        }
        return { ok: true };
      } catch (err) {
        // Roll back on failure.
        setFavoriteIds((prev) =>
          isFav ? [...prev, internshipId] : prev.filter((id) => id !== internshipId)
        );
        return { ok: false, error: err };
      }
    },
    [isStudent, favoriteIds]
  );

  const isFavorite = useCallback((internshipId) => favoriteIds.includes(internshipId), [favoriteIds]);

  return { favorites: favoriteIds, isFavorite, toggleFavorite, loading, refresh, isStudent };
}
