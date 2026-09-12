import { Menu } from "lucide-react";
import NotificationsDropdown from "./NotificationsDropdown";

export default function DashboardTopbar({ onMenuClick, title }) {
  return (
    <div className="sticky top-0 z-30 flex items-center justify-between border-b border-mist-200 bg-paper/90 px-5 py-4 backdrop-blur-md lg:px-8">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="flex h-10 w-10 items-center justify-center rounded-full text-ink-900 lg:hidden"
          aria-label="Ouvrir le menu"
        >
          <Menu size={20} />
        </button>
        <h1 className="font-display text-lg font-semibold text-ink-900">{title}</h1>
      </div>
      <NotificationsDropdown />
    </div>
  );
}
