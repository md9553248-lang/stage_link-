import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import * as authService from "../services/authService";
import { formatApiError } from "../utils/formatApiError";

export default function VerifyEmailBanner() {
  const { user } = useAuth();
  const [info, setInfo] = useState("");
  // null = adresse non confirmée ; undefined = information pas encore chargée
  if (!user || user.emailVerifiedAt !== null) return null;

  const resend = () =>
    authService
      .resendVerification()
      .then((r) => setInfo(r.message))
      .catch((err) => setInfo(formatApiError(err, "Envoi impossible.")));

  return (
    <div className="border-b border-mist-200 bg-amber-50 px-5 py-2.5 text-sm text-amber-700">
      {info || (
        <>
          Confirmez votre adresse e-mail ({user.email}).{" "}
          <button type="button" onClick={resend} className="font-medium underline">Renvoyer le lien</button>
        </>
      )}
    </div>
  );
}
