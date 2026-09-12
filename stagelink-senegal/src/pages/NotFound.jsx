import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import Button from "../components/Button";

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-100 text-primary-700">
        <Compass size={26} />
      </span>
      <h1 className="mt-5 font-display text-2xl font-semibold text-ink-900">Page introuvable</h1>
      <p className="mt-2 max-w-sm text-sm text-ink-500">
        La page que vous cherchez n'existe pas ou a été déplacée.
      </p>
      <Button as={Link} to="/" className="mt-6">Retour à l'accueil</Button>
    </div>
  );
}
