import { Suspense } from "react";
<<<<<<< HEAD
import { PageSkeleton } from "../components/Loading";
=======
<<<<<<< HEAD
import { PageSkeleton } from "../components/Loading";
=======
import { Spinner } from "../components/Loading";
>>>>>>> f2f78fdb910351ecccfba3c7d1e8190f1b940470
>>>>>>> origin/main
import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import DashboardTopbar from "../components/DashboardTopbar";
import VerifyEmailBanner from "../components/VerifyEmailBanner";
<<<<<<< HEAD
import { useUnreadMessages } from "../hooks/useUnreadMessages";
=======
>>>>>>> origin/main

export default function DashboardLayout({ items, roleLabel }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const unread = useUnreadMessages(items.some((i) => i.unread));
  const active = items.find((i) => (i.end ? location.pathname === i.to : location.pathname.startsWith(i.to)));

  return (
    <div className="flex min-h-screen bg-mist/40">
      <Sidebar items={items.map((i) => (i.unread ? { ...i, badge: unread } : i))} roleLabel={roleLabel} open={open} onClose={() => setOpen(false)} />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <DashboardTopbar onMenuClick={() => setOpen(true)} title={active?.label || "Tableau de bord"} />
        <VerifyEmailBanner />
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> origin/main
        <main key={location.pathname} className="page-fade flex-1 px-5 py-6 lg:px-8 lg:py-8">
          <Suspense
            fallback={
              <PageSkeleton />
<<<<<<< HEAD
=======
=======
        <main className="flex-1 animate-[fadeIn_0.2s_ease] px-5 py-6 lg:px-8 lg:py-8">
          <Suspense
            fallback={
              <div className="flex min-h-[40vh] items-center justify-center">
                <Spinner size={28} />
              </div>
>>>>>>> f2f78fdb910351ecccfba3c7d1e8190f1b940470
>>>>>>> origin/main
            }
          >
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
