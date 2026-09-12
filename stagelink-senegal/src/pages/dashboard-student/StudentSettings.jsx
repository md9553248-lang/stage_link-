import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Save } from "lucide-react";
import { Field, Input } from "../../components/Input";
import Button from "../../components/Button";
import Modal from "../../components/Modal";
import Toast from "../../components/Toast";
import { useToast } from "../../hooks/useToast";
import { useAuth } from "../../context/AuthContext";
import * as studentService from "../../services/studentService";
import { formatApiError } from "../../utils/formatApiError";

export default function StudentSettings() {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();
  const [notifJobs, setNotifJobs] = useState(true);
  const [notifMessages, setNotifMessages] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { toast, showToast, clearToast } = useToast();

  const handleSave = (e) => {
    e.preventDefault();
    // Notification preferences are local-only for this V1 — there is no
    // backend field to persist them against yet.
    showToast("Préférences enregistrées.");
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await studentService.remove(profile.id);
      logout();
      navigate("/");
    } catch (err) {
      showToast(formatApiError(err, "Impossible de supprimer le compte."), "error");
      setDeleting(false);
      setConfirmOpen(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      <h2 className="font-display text-xl font-semibold text-ink-900">Paramètres</h2>

      <form onSubmit={handleSave} className="mt-6 flex flex-col gap-5 rounded-card border border-mist-200 bg-white p-6 shadow-soft">
        <h3 className="font-display text-base font-semibold text-ink-900">Compte</h3>
        <Field label="Email" hint="L'email de connexion ne peut pas être modifié pour l'instant">
          <Input type="email" value={user?.email || ""} disabled />
        </Field>

        <div className="border-t border-mist-200 pt-5">
          <h3 className="font-display text-base font-semibold text-ink-900">Notifications</h3>
          <label className="mt-3 flex items-center justify-between">
            <span className="text-sm text-ink-700">Nouvelles offres correspondant à mon profil</span>
            <input type="checkbox" checked={notifJobs} onChange={(e) => setNotifJobs(e.target.checked)} className="h-4 w-4 rounded border-mist-200 text-primary-700" />
          </label>
          <label className="mt-3 flex items-center justify-between">
            <span className="text-sm text-ink-700">Nouveaux messages</span>
            <input type="checkbox" checked={notifMessages} onChange={(e) => setNotifMessages(e.target.checked)} className="h-4 w-4 rounded border-mist-200 text-primary-700" />
          </label>
        </div>

        <Button type="submit" icon={Save} className="self-start">Enregistrer</Button>
      </form>

      <div className="mt-6 rounded-card border border-danger-100 bg-white p-6">
        <h3 className="font-display text-base font-semibold text-danger-500">Zone sensible</h3>
        <p className="mt-1.5 text-sm text-ink-500">La suppression de votre compte est définitive.</p>
        <Button variant="danger" size="sm" className="mt-4" onClick={() => setConfirmOpen(true)}>
          Supprimer mon compte
        </Button>
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Supprimer votre compte ?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmOpen(false)}>Annuler</Button>
            <Button variant="danger" loading={deleting} onClick={handleDeleteAccount}>Confirmer la suppression</Button>
          </>
        }
      >
        Cette action est irréversible. Toutes vos candidatures et votre profil seront définitivement supprimés.
      </Modal>

      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}
