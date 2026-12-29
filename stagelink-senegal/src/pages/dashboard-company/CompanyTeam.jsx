import { useState, useEffect } from "react";
import { UserPlus, Mail, Shield, Clock } from "lucide-react";
import { Field, Input, Select } from "../../components/Input";
import Button from "../../components/Button";
import ConfirmDialog from "../../components/ConfirmDialog";
import Modal from "../../components/Modal";
import Toast from "../../components/Toast";
import { PageSkeleton } from "../../components/Loading";
import ErrorState from "../../components/ErrorState";
import { useToast } from "../../hooks/useToast";
import { useAuth } from "../../context/AuthContext";
import { TEAM_ROLES } from "../../data/constants";
import * as companyService from "../../services/companyService";
import { formatApiError } from "../../utils/formatApiError";

export default function CompanyTeam() {
  const { user } = useAuth();
  const { toast, showToast, clearToast } = useToast();

  const [members, setMembers] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  // Invite modal state
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("RECRUITER");
  const [sendingInvite, setSendingInvite] = useState(false);

  const fetchTeamData = async () => {
    try {
      setLoading(true);
      setLoadError("");
      const [membersData, invitesData] = await Promise.all([
        companyService.getTeam(),
        companyService.getInvitations(),
      ]);
      setMembers(membersData);
      setInvitations(invitesData);
    } catch (err) {
      setLoadError(formatApiError(err, "Impossible de charger l'équipe"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeamData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const copyInviteLink = (token) => {
    navigator.clipboard
      .writeText(`${window.location.origin}/invitation/${token}`)
      .then(() => showToast("Lien copié : envoyez-le à la personne invitée."))
      .catch(() => showToast("Impossible de copier le lien", "error"));
  };

  const handleSendInvite = async (e) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setSendingInvite(true);
    try {
      const invitation = await companyService.inviteMember(inviteEmail.trim(), inviteRole);
      showToast(invitation.emailSent ? `Invitation envoyée à ${inviteEmail}` : "Invitation créée. E-mail non envoyé : utilisez « Copier le lien ».");
      setInviteEmail("");
      setInviteRole("RECRUITER");
      setInviteModalOpen(false);
      const updatedInvites = await companyService.getInvitations();
      setInvitations(updatedInvites);
    } catch (err) {
      showToast(formatApiError(err, "Erreur lors de l'envoi de l'invitation"), "error");
    } finally {
      setSendingInvite(false);
    }
  };

  const [dialog, setDialog] = useState(null);

  const handleCancelInvite = async (inviteId) => {
    try {
      await companyService.cancelInvitation(inviteId);
      setInvitations((prev) => prev.filter((i) => i.id !== inviteId));
      showToast("Invitation annulée.");
    } catch (err) {
      showToast(formatApiError(err, "Impossible d'annuler l'invitation"), "error");
    }
  };

  const handleRoleChange = async (memberId, newRole) => {
    try {
      await companyService.updateMemberRole(memberId, newRole);
      setMembers((prev) =>
        prev.map((m) => (m.id === memberId ? { ...m, role: newRole } : m))
      );
      showToast("Rôle mis à jour.");
    } catch (err) {
      showToast(formatApiError(err, "Impossible de modifier ce rôle"), "error");
    }
  };

  const handleRemoveMember = (memberId) =>
    setDialog({ title: "Retirer ce collaborateur ?", message: "Il n'aura plus accès à l'espace de l'entreprise.", danger: true, onConfirm: () => removeMember(memberId) });

  const removeMember = async (memberId) => {
    try {
      await companyService.removeMember(memberId);
      setMembers((prev) => prev.filter((m) => m.id !== memberId));
      showToast("Membre retiré de l'équipe.");
    } catch (err) {
      showToast(formatApiError(err, "Impossible de retirer ce membre"), "error");
    }
  };

  if (loading) {
    return (
      <PageSkeleton />
    );
  }

  if (loadError) {
    return <ErrorState title="Impossible de charger l'équipe" description={loadError} onRetry={fetchTeamData} />;
  }

  const currentUserMember = members.find((m) => m.userId === user?.id);
  const isOwner = currentUserMember?.role === "OWNER";

  return (
    <div className="mx-auto max-w-4xl flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-900">Gestion de l'équipe</h1>
          <p className="mt-1 text-sm text-ink-500">
            Invitez vos collaborateurs et gérez leurs permissions pour recruter ensemble.
          </p>
        </div>

        <Button
          onClick={() => setInviteModalOpen(true)}
          icon={UserPlus}
          size="md"
        >
          Inviter un collaborateur
        </Button>
      </div>

      {/* Permissions Guide Card */}
      <div className="rounded-card border border-mist-200 bg-mist-50/60 p-5">
        <h3 className="font-display text-sm font-semibold text-ink-900 flex items-center gap-1.5">
          <Shield size={16} className="text-primary-600" /> Rôles et niveaux d'accès
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs text-ink-600">
          {Object.entries(TEAM_ROLES).map(([key, info]) => (
            <div key={key} className="rounded-xl border border-mist-200 bg-white p-3 shadow-soft">
              <span className="font-semibold text-ink-900">{info.label}</span>
              <p className="mt-1 text-ink-500 leading-normal">{info.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Members Table */}
      <div className="rounded-card border border-mist-200 bg-white p-4 shadow-soft sm:p-6">
        <h2 className="font-display text-base font-semibold text-ink-900">
          Collaborateurs actifs ({members.length})
        </h2>

        <div className="mt-4 grid gap-3 lg:hidden">
          {members.map((m) => (
            <article key={m.id} className="rounded-xl border border-mist-100 p-3">
              <p className="break-all font-medium text-ink-900">{m.user?.email}</p>
              <p className="mt-0.5 text-xs text-ink-400">Membre actif</p>
              <div className="mt-3">
                {isOwner && m.userId !== user?.id ? (
                  <Select value={m.role} onChange={(e) => handleRoleChange(m.id, e.target.value)}>
                    {Object.entries(TEAM_ROLES).map(([rKey, rVal]) => (
                      <option key={rKey} value={rKey}>{rVal.label}</option>
                    ))}
                  </Select>
                ) : (
                  <span className="inline-flex rounded-full bg-mist-100 px-2.5 py-1 text-xs font-medium text-ink-700">
                    {TEAM_ROLES[m.role]?.label || m.role}
                  </span>
                )}
              </div>
              {isOwner && m.userId !== user?.id ? (
                <button
                  type="button"
                  onClick={() => handleRemoveMember(m.id)}
                  className="mt-2 min-h-10 text-sm font-medium text-danger-600 hover:text-danger-800"
                >
                  Retirer de l'équipe
                </button>
              ) : m.userId === user?.id ? (
                <p className="mt-2 text-xs italic text-ink-400">Vous</p>
              ) : null}
            </article>
          ))}
        </div>

        <div className="mt-4 hidden overflow-x-auto lg:block">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-mist-200 text-xs uppercase tracking-wider text-ink-400">
                <th className="pb-3 font-medium">Utilisateur</th>
                <th className="pb-3 font-medium">Rôle</th>
                <th className="pb-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mist-100">
              {members.map((m) => (
                <tr key={m.id} className="hover:bg-mist-50/50">
                  <td className="py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-100 font-semibold text-primary-700 text-xs">
                        {m.user?.email?.[0].toUpperCase() || "U"}
                      </div>
                      <div>
                        <p className="font-medium text-ink-900">{m.user?.email}</p>
                        <p className="text-xs text-ink-400">Membre actif</p>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5">
                    {isOwner && m.userId !== user?.id ? (
                      <select
                        value={m.role}
                        onChange={(e) => handleRoleChange(m.id, e.target.value)}
                        className="rounded-lg border border-mist-200 bg-white px-2.5 py-1 text-xs font-medium text-ink-800 outline-none focus:border-primary-600"
                      >
                        {Object.entries(TEAM_ROLES).map(([rKey, rVal]) => (
                          <option key={rKey} value={rKey}>{rVal.label}</option>
                        ))}
                      </select>
                    ) : (
                      <span className="inline-flex rounded-full bg-mist-100 px-2.5 py-1 text-xs font-medium text-ink-700">
                        {TEAM_ROLES[m.role]?.label || m.role}
                      </span>
                    )}
                  </td>

                  <td className="py-3.5 text-right">
                    {isOwner && m.userId !== user?.id && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMember(m.id)}
                        className="text-xs font-medium text-danger-600 hover:text-danger-800"
                        title="Retirer de l'équipe"
                      >
                        Retirer
                      </button>
                    )}
                    {m.userId === user?.id && (
                      <span className="text-xs italic text-ink-400">Vous</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invitations Table */}
      <div className="rounded-card border border-mist-200 bg-white p-4 shadow-soft sm:p-6">
        <h2 className="font-display text-base font-semibold text-ink-900">
          Invitations en attente ({invitations.filter((i) => i.status === "PENDING").length})
        </h2>

        {invitations.length === 0 ? (
          <p className="mt-4 text-sm text-ink-400">Aucune invitation envoyée pour le moment.</p>
        ) : (
          <>
            <div className="mt-4 grid gap-3 lg:hidden">
              {invitations.map((inv) => (
                <article key={inv.id} className="rounded-xl border border-mist-100 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0 break-all font-medium text-ink-900">{inv.email}</p>
                    <span
                      className={`shrink-0 rounded-full px-2 py-1 text-xs font-medium ${
                        inv.status === "PENDING"
                          ? "bg-amber-50 text-amber-700"
                          : inv.status === "ACCEPTED"
                          ? "bg-green-50 text-green-700"
                          : "bg-mist-100 text-ink-500"
                      }`}
                    >
                      {inv.status === "PENDING" ? "En attente" : inv.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-ink-500">{TEAM_ROLES[inv.role]?.label || inv.role}</p>
                  {inv.status === "PENDING" && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => copyInviteLink(inv.token)}
                        className="min-h-10 flex-1 rounded-lg bg-primary-50 px-3 text-sm font-medium text-primary-700 hover:bg-primary-100"
                      >
                        Copier le lien
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCancelInvite(inv.id)}
                        className="min-h-10 flex-1 rounded-lg bg-danger-100 px-3 text-sm font-medium text-danger-600 hover:bg-danger-100"
                      >
                        Annuler
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>

            <div className="mt-4 hidden overflow-x-auto lg:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-mist-200 text-xs uppercase tracking-wider text-ink-400">
                  <th className="pb-3 font-medium">Email invité</th>
                  <th className="pb-3 font-medium">Rôle assigné</th>
                  <th className="pb-3 font-medium">Statut</th>
                  <th className="pb-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mist-100">
                {invitations.map((inv) => (
                  <tr key={inv.id}>
                    <td className="py-3 font-medium text-ink-900">{inv.email}</td>
                    <td className="py-3 text-xs text-ink-600">
                      {TEAM_ROLES[inv.role]?.label || inv.role}
                    </td>
                    <td className="py-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                          inv.status === "PENDING"
                            ? "bg-amber-50 text-amber-700"
                            : inv.status === "ACCEPTED"
                            ? "bg-green-50 text-green-700"
                            : "bg-mist-100 text-ink-500"
                        }`}
                      >
                        {inv.status === "PENDING" ? <Clock size={11} /> : null}
                        {inv.status === "PENDING" ? "En attente" : inv.status}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      {inv.status === "PENDING" && (
                        <button
                          type="button"
                          onClick={() => copyInviteLink(inv.token)}
                          className="mr-3 text-xs font-medium text-primary-700 hover:underline"
                        >
                          Copier le lien
                        </button>
                      )}
                      {inv.status === "PENDING" && (
                        <button
                          type="button"
                          onClick={() => handleCancelInvite(inv.id)}
                          className="text-xs font-medium text-danger-500 hover:underline"
                        >
                          Annuler
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </>
        )}
      </div>

      {/* Invite Member Modal */}
      <Modal
        open={inviteModalOpen}
        onClose={() => setInviteModalOpen(false)}
        title="Inviter un collaborateur"
      >
        <form onSubmit={handleSendInvite} className="flex flex-col gap-4">
          <Field label="Adresse email du collaborateur">
            <Input
              type="email"
              required
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="collaborateur@entreprise.sn"
            />
          </Field>

          <Field label="Rôle attribué" hint="Détermine les actions autorisées dans l'espace entreprise">
            <Select value={inviteRole} onChange={(e) => setInviteRole(e.target.value)}>
              {Object.entries(TEAM_ROLES)
                .filter(([k]) => k !== "OWNER") // Don't invite directly as owner
                .map(([key, info]) => (
                  <option key={key} value={key}>
                    {info.label} — {info.description}
                  </option>
                ))}
            </Select>
          </Field>

          <div className="mt-4 flex justify-end gap-2 border-t border-mist-200 pt-4">
            <Button type="button" variant="secondary" onClick={() => setInviteModalOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" loading={sendingInvite} icon={Mail}>
              Envoyer l'invitation
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog request={dialog} onClose={() => setDialog(null)} />
      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}
