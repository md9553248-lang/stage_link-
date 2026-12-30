import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { XCircle } from "lucide-react";
import Badge from "../components/Badge";
import ErrorState from "../components/ErrorState";
import { PageSkeleton } from "../components/Loading";
import { formatDate } from "../utils/format";
import * as certificateService from "../services/certificateService";

export default function CertificateVerification() {
  const { publicId } = useParams();
  const [certificate, setCertificate] = useState(null);
  const [status, setStatus] = useState("loading");

  const fetchCertificate = useCallback(() => {
    setStatus("loading");
    certificateService
      .verify(publicId)
      .then((result) => {
        setCertificate(result);
        setStatus("success");
      })
      .catch((error) => setStatus(error.status === 404 ? "notfound" : "error"));
  }, [publicId]);

  useEffect(() => {
    fetchCertificate();
  }, [fetchCertificate]);

  if (status === "loading") return <PageSkeleton />;
  if (status === "error") {
    return (
      <div className="container-page py-16">
        <ErrorState title="Impossible de vérifier cette attestation" onRetry={fetchCertificate} />
      </div>
    );
  }

  if (status === "notfound") {
    return (
      <main className="container-page py-16">
        <section className="mx-auto max-w-2xl rounded-card border border-mist-200 bg-white p-8 text-center shadow-soft">
          <XCircle size={34} className="mx-auto text-danger-500" />
          <h1 className="mt-4 font-display text-2xl font-semibold text-ink-900">Attestation introuvable</h1>
          <p className="mt-2 text-sm text-ink-500">Cet identifiant ne correspond à aucune attestation enregistrée.</p>
        </section>
      </main>
    );
  }

  const isValid = certificate.status === "VALID";

  return (
    <main className="container-page py-10 sm:py-16">
      <section className="mx-auto max-w-2xl rounded-card border border-mist-200 bg-white p-6 shadow-soft sm:p-9">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-xl font-semibold text-ink-900 sm:text-2xl">Vérification d’attestation</h1>
          <Badge tone={isValid ? "success" : "danger"}>
            {isValid ? "Attestation valide" : "Attestation non valable"}
          </Badge>
        </div>

        <p className="mt-2 text-sm text-ink-500">
          {isValid
            ? "Cette attestation a été délivrée par l’entreprise indiquée ci-dessous."
            : "Cette attestation a été révoquée et n’est plus valable."}
        </p>

        <dl className="mt-7 grid gap-4 border-t border-mist-200 pt-6 sm:grid-cols-2">
          <Detail label="Étudiant" value={certificate.studentName} />
          <Detail label="Entreprise" value={certificate.companyName} />
          <Detail label="Poste" value={certificate.positionTitle} />
          <Detail label="Période du stage" value={`${formatDate(certificate.startDate)} au ${formatDate(certificate.endDate)}`} />
          <Detail label="Identifiant" value={certificate.publicId} />
        </dl>
      </section>
    </main>
  );
}

function Detail({ label, value }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium uppercase tracking-wide text-ink-400">{label}</dt>
      <dd className="mt-1 break-words text-sm font-medium text-ink-900">{value}</dd>
    </div>
  );
}
