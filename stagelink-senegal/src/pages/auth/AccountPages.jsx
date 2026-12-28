import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import Button from "../../components/Button";
import { Field, Input } from "../../components/Input";
import { useAuth } from "../../context/AuthContext";
import * as authService from "../../services/authService";
import { formatApiError } from "../../utils/formatApiError";

function useSubmit(action) {
  const [state, setState] = useState({ loading: false, done: "", error: "" });
  const submit = async (e) => {
    e?.preventDefault();
    setState({ loading: true, done: "", error: "" });
    try {
      const result = await action();
      setState({ loading: false, done: result.message, error: "" });
    } catch (err) {
      setState({ loading: false, done: "", error: formatApiError(err, "Une erreur est survenue.") });
    }
  };
  return [state, submit];
}

function Page({ title, state, children }) {
  return (
    <div className="container-page flex min-h-[50vh] items-center justify-center py-16">
      <div className="w-full max-w-sm">
        <h1 className="font-display text-2xl font-semibold text-ink-900">{title}</h1>
        {state.error && <p className="mt-4 text-sm text-danger-500">{state.error}</p>}
        {state.done ? <p className="mt-4 text-sm text-ink-700">{state.done}</p> : <div className="mt-6">{children}</div>}
        <Link to="/connexion" className="mt-6 inline-block text-sm font-medium text-primary-700 hover:underline">
          Aller à la connexion
        </Link>
      </div>
    </div>
  );
}

export function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [state, submit] = useSubmit(() => authService.forgotPassword(email));
  return (
    <Page title="Mot de passe oublié" state={state}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <Field label="Email" htmlFor="email">
          <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Button type="submit" loading={state.loading}>Recevoir le lien</Button>
      </form>
    </Page>
  );
}

export function ResetPassword() {
  const { token } = useParams();
  const { logout } = useAuth();
  const [password, setPassword] = useState("");
  const [state, submit] = useSubmit(async () => {
    const result = await authService.resetPassword(token, password);
    logout();
    return result;
  });
  return (
    <Page title="Nouveau mot de passe" state={state}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <Field label="Nouveau mot de passe" htmlFor="password" hint="8 caractères minimum">
          <Input id="password" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <Button type="submit" loading={state.loading}>Enregistrer</Button>
      </form>
    </Page>
  );
}

// Un clic est demandé : certains antivirus ouvrent les liens des e-mails tout seuls.
export function VerifyEmail() {
  const { token } = useParams();
  const { isAuthenticated, refreshProfile } = useAuth();
  const [state, submit] = useSubmit(async () => {
    const result = await authService.verifyEmail(token);
    if (isAuthenticated) await refreshProfile();
    return result;
  });
  return (
    <Page title="Confirmer votre adresse" state={state}>
      <Button onClick={submit} loading={state.loading}>Confirmer mon adresse e-mail</Button>
    </Page>
  );
}
