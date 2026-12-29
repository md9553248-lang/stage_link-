import { Suspense } from "react";
import { PageSkeleton } from "../components/Loading";
import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import DashboardTopbar from "../components/DashboardTopbar";
import VerifyEmailBanner from "../components/VerifyEmailBanner";
import { useUnreadMessages } from "../hooks/useUnreadMessages";

export default function DashboardLayout({ items, roleLabel }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopPinnedOpen, setDesktopPinnedOpen] = useState(false);
  const location = useLocation();
  const unread = useUnreadMessages(items.some((i) => i.unread));
  const active = items.find((i) => (i.end ? location.pathname === i.to : location.pathname.startsWith(i.to)));

  return (
    <div className="flex min-h-screen bg-mist/40">
      <Sidebar
        items={items.map((item) => (item.unread ? { ...item, badge: unread } : item))}
        roleLabel={roleLabel}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
        desktopPinnedOpen={desktopPinnedOpen}
      />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <DashboardTopbar
          title={active?.label || "Tableau de bord"}
          mobileMenuOpen={mobileOpen}
          desktopSidebarPinnedOpen={desktopPinnedOpen}
          onMobileMenuToggle={() => setMobileOpen((open) => !open)}
          onDesktopSidebarToggle={() => setDesktopPinnedOpen((open) => !open)}
        />
        <VerifyEmailBanner />
        <main key={location.pathname} className="page-fade flex-1 px-5 py-6 lg:px-8 lg:py-8">
          <Suspense
            fallback={
              <PageSkeleton />
            }
          >
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
