import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Mail, Lock } from "lucide-react";
import Logo from "../../components/Logo";
import { Field, Input } from "../../components/Input";
import Button from "../../components/Button";
import HeroIllustration from "../../components/landing/HeroIllustration";
import { useAuth } from "../../context/AuthContext";
import { formatApiError } from "../../utils/formatApiError";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [roleHint, setRoleHint] = useState("etudiant");
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    location.state?.expired ? "Votre session a expiré. Merci de vous reconnecter." : ""
  );
  const [form, setForm] = useState({ email: "", password: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(form);
      const redirectTo =
        location.state?.from?.pathname ||
        (user.role === "COMPANY" ? "/dashboard/entreprise" : user.role === "ADMIN" ? "/dashboard/admin" : "/dashboard/etudiant");
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(formatApiError(err, "Email ou mot de passe incorrect."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-[calc(100vh-4rem)] grid-cols-1 lg:grid-cols-2">
      <div className="flex flex-col justify-center px-6 py-12 sm:px-10 lg:px-16">
        <div className="mx-auto w-full max-w-sm">
          <Logo withTagline={false} />
          <h1 className="mt-8 font-display text-2xl font-semibold text-ink-900">Content de vous revoir</h1>
          <p className="mt-1.5 text-sm text-ink-500">Connectez-vous pour continuer votre recherche.</p>

          <div className="mt-6 flex rounded-full bg-mist p-1">
            {[
              { key: "etudiant", label: "Étudiant" },
              { key: "entreprise", label: "Entreprise" },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setRoleHint(tab.key)}
                className={`flex-1 rounded-full py-2 text-sm font-medium transition-colors ${
                  roleHint === tab.key ? "bg-white text-primary-700 shadow-soft" : "text-ink-500"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            {error && (
              <div className="rounded-xl bg-danger-100 px-3.5 py-2.5 text-sm text-danger-500">
                {error}
              </div>
            )}

            <Field label={roleHint === "etudiant" ? "Email" : "Email professionnel"} htmlFor="email">
              <Input
                id="email"
                type="email"
                icon={Mail}
                required
                placeholder="vous@exemple.sn"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </Field>
            <Field label="Mot de passe" htmlFor="password">
              <Input
                id="password"
                type="password"
                icon={Lock}
                required
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </Field>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-ink-700">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-4 w-4 rounded border-mist-200 text-primary-700 focus:ring-primary-600"
                />
                Se souvenir de moi
              </label>
              <a href="#" className="font-medium text-primary-700 hover:text-primary-900">
                Mot de passe oublié ?
              </a>
            </div>

            <Button type="submit" size="lg" loading={loading} className="mt-2">
              Connexion
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-500">
            Pas encore de compte ?{" "}
            <Link to="/inscription" className="font-medium text-primary-700 hover:text-primary-900">
              Créer un compte
            </Link>
          </p>
        </div>
      </div>

      <div className="relative hidden items-center justify-center bg-primary-50 lg:flex">
        <div className="w-full max-w-md px-10">
          <HeroIllustration />
          <p className="mt-6 text-center font-display text-xl font-semibold text-ink-900">
            Trouve ton stage. Construis ton avenir.
          </p>
        </div>
      </div>
    </div>
  );
}
