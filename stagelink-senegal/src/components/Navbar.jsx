import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X, LayoutDashboard, LogOut } from "lucide-react";
import Logo from "./Logo";
import Button from "./Button";
import { useAuth } from "../context/AuthContext";

const LINKS = [
  { to: "/", label: "Accueil" },
  { to: "/stages", label: "Trouver un stage" },
  { to: "/entreprises", label: "Entreprises" },
  { to: "/comment-ca-marche", label: "Comment ça marche" },
  { to: "/a-propos", label: "À propos" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const dashboardPath = user?.role === "COMPANY" ? "/dashboard/entreprise" : user?.role === "ADMIN" ? "/dashboard/admin" : "/dashboard/etudiant";

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate("/");
  };

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-all duration-200 ${
        scrolled
          ? "border-mist-200 bg-paper/90 backdrop-blur-md shadow-soft"
          : "border-transparent bg-paper"
      }`}
    >
      <nav className="container-page flex h-16 items-center justify-between md:h-20">
        <Logo />

        <div className="hidden items-center gap-1 lg:flex">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "text-primary-700"
                    : "text-ink-700 hover:text-primary-700"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-2 lg:flex">
          {isAuthenticated ? (
            <>
              <Button as={Link} to={dashboardPath} variant="secondary" size="sm" icon={LayoutDashboard}>
                Mon tableau de bord
              </Button>
              <Button variant="ghost" size="sm" icon={LogOut} onClick={handleLogout}>
                Déconnexion
              </Button>
            </>
          ) : (
            <>
              <Button as={Link} to="/connexion" variant="ghost" size="sm">
                Connexion
              </Button>
              <Button as={Link} to="/inscription" variant="secondary" size="sm">
                Créer un compte
              </Button>
            </>
          )}
        </div>

        <button
          className="flex h-10 w-10 items-center justify-center rounded-full text-ink-900 lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Ouvrir le menu"
          aria-expanded={open}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-mist-200 bg-paper lg:hidden">
          <div className="container-page flex flex-col gap-1 py-4">
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-3 text-base font-medium ${
                    isActive ? "bg-primary-50 text-primary-700" : "text-ink-900"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-mist-200 pt-4">
              {isAuthenticated ? (
                <>
                  <Button as={Link} to={dashboardPath} variant="secondary" onClick={() => setOpen(false)}>
                    Mon tableau de bord
                  </Button>
                  <Button variant="ghost" onClick={handleLogout}>
                    Déconnexion
                  </Button>
                </>
              ) : (
                <>
                  <Button as={Link} to="/connexion" variant="secondary" onClick={() => setOpen(false)}>
                    Connexion
                  </Button>
                  <Button as={Link} to="/inscription" variant="primary" onClick={() => setOpen(false)}>
                    Créer un compte
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
