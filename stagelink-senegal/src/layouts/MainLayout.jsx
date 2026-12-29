import { Suspense } from "react";
<<<<<<< HEAD
import { PageSkeleton } from "../components/Loading";
import { Outlet, useLocation } from "react-router-dom";
=======
<<<<<<< HEAD
import { PageSkeleton } from "../components/Loading";
import { Outlet, useLocation } from "react-router-dom";
=======
import { Spinner } from "../components/Loading";
import { Outlet } from "react-router-dom";
>>>>>>> f2f78fdb910351ecccfba3c7d1e8190f1b940470
>>>>>>> origin/main
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function MainLayout() {
  const { pathname } = useLocation();
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />
      <main className="flex-1">
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> origin/main
        <div key={pathname} className="page-fade">
          <Suspense
            fallback={
              <PageSkeleton />
            }
          >
            <Outlet />
          </Suspense>
        </div>
<<<<<<< HEAD
=======
=======
        <Suspense
          fallback={
            <div className="flex min-h-[40vh] items-center justify-center">
              <Spinner size={28} />
            </div>
          }
        >
          <Outlet />
        </Suspense>
>>>>>>> f2f78fdb910351ecccfba3c7d1e8190f1b940470
>>>>>>> origin/main
      </main>
      <Footer />
    </div>
  );
}
