import { Menu, X } from "lucide-react";
import NotificationsDropdown from "./NotificationsDropdown";

export default function DashboardTopbar({
  onMobileMenuToggle,
  onDesktopSidebarToggle,
  mobileMenuOpen,
  desktopSidebarPinnedOpen,
  title,
}) {
  return (
    <div
      className={`sticky top-0 flex items-center justify-between border-b border-mist-200 bg-paper/90 px-5 py-4 backdrop-blur-md lg:px-8 ${
        mobileMenuOpen ? "z-[60]" : "z-30"
      }`}
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMobileMenuToggle}
          className="flex h-10 w-10 items-center justify-center rounded-xl text-ink-900 transition-colors hover:bg-mist focus-visible:outline-primary-600 lg:hidden"
          aria-label={mobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={mobileMenuOpen}
          aria-controls="dashboard-sidebar"
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <button
          type="button"
          onClick={onDesktopSidebarToggle}
          className="hidden h-10 w-10 items-center justify-center rounded-xl text-ink-900 transition-colors hover:bg-mist focus-visible:outline-primary-600 lg:flex"
          aria-label={
            desktopSidebarPinnedOpen
              ? "Réduire la navigation"
              : "Garder la navigation ouverte"
          }
          aria-pressed={desktopSidebarPinnedOpen}
          aria-controls="dashboard-sidebar"
          title={
            desktopSidebarPinnedOpen
              ? "Réduire la navigation"
              : "Garder la navigation ouverte"
          }
        >
          <Menu size={20} />
        </button>
        <h1 className="font-display text-lg font-semibold text-ink-900">{title}</h1>
      </div>
      <NotificationsDropdown />
    </div>
  );
}
