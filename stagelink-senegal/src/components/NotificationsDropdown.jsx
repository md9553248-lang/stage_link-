import { useEffect, useRef, useState } from "react";
import { Bell, Eye, Calendar, Sparkles, CheckCircle2, Inbox, Users, XCircle } from "lucide-react";
import * as notificationService from "../services/notificationService";
import { formatRelativeDays } from "../utils/format";

const ICONS = {
  APPLICATION_VIEWED: Eye,
  INTERVIEW_INVITATION: Calendar,
  MATCHING_INTERNSHIP: Sparkles,
  APPLICATION_ACCEPTED: CheckCircle2,
  APPLICATION_REJECTED: XCircle,
  NEW_APPLICATION: Inbox,
  NEW_MESSAGE: Inbox,
};

function relativeTime(dateStr) {
  const days = Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000);
  return formatRelativeDays(Math.max(0, days));
}

export default function NotificationsDropdown() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const ref = useRef(null);
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  useEffect(() => {
    notificationService
      .list()
      .then(setNotifications)
      .catch(() => setNotifications([]))
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleOpenNotification = async (n) => {
    if (!n.isRead) {
      setNotifications((prev) => prev.map((x) => (x.id === n.id ? { ...x, isRead: true } : x)));
      try {
        await notificationService.markAsRead(n.id);
      } catch {
        // Non-blocking: if this fails, the badge simply stays until refresh.
      }
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative flex h-10 w-10 items-center justify-center rounded-full text-ink-700 transition-colors hover:bg-mist"
        aria-label="Notifications"
        aria-expanded={open}
      >
        <Bell size={19} />
        {unreadCount > 0 && (
          <span className="absolute right-1.5 top-1.5 flex h-2 w-2 rounded-full bg-accent-500" />
        )}
      </button>

      {open && (
        <div
          className="absolute right-0 z-50 mt-2 w-80 max-w-[90vw] origin-top-right rounded-card border border-mist-200 bg-white p-2 shadow-lift animate-[fadeIn_0.12s_ease]"
          role="menu"
        >
          <div className="flex items-center justify-between px-3 py-2">
            <span className="font-display text-sm font-semibold text-ink-900">Notifications</span>
            {unreadCount > 0 && (
              <span className="rounded-full bg-primary-100 px-2 py-0.5 text-xs font-medium text-primary-700">
                {unreadCount} non lue{unreadCount > 1 ? "s" : ""}
              </span>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {loaded && notifications.length === 0 && (
              <p className="px-3 py-6 text-center text-sm text-ink-500">Aucune notification.</p>
            )}
            {notifications.map((n) => {
              const Icon = ICONS[n.type] || Bell;
              return (
                <button
                  key={n.id}
                  onClick={() => handleOpenNotification(n)}
                  className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-mist ${
                    !n.isRead ? "bg-primary-50/60" : ""
                  }`}
                >
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-100 text-primary-700">
                    <Icon size={15} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm leading-snug text-ink-900">{n.message}</p>
                    <p className="mt-0.5 text-xs text-ink-300">{relativeTime(n.createdAt)}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
