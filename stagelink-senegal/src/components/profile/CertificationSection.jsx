import { useState } from "react";
import { Award, ShieldCheck } from "lucide-react";
import SectionCard from "./SectionCard";
import ProfileListItem from "./ProfileListItem";
import CertificationForm from "./CertificationForm";
import Modal from "../Modal";
import Button from "../Button";
import { formatMonthYear } from "../../utils/format";
import * as studentProfileService from "../../services/studentProfileService";
import { formatApiError } from "../../utils/formatApiError";

export default function CertificationSection({ studentId, certifications, canEdit, onChanged, onError }) {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  const openAdd = () => { setEditing(null); setFormOpen(true); };
  const openEdit = (c) => { setEditing(c); setFormOpen(true); };

  const handleSubmit = async (payload) => {
    setSaving(true);
    try {
      if (editing) await studentProfileService.certifications.update(studentId, editing.id, payload);
      else await studentProfileService.certifications.create(studentId, payload);
      setFormOpen(false);
      onChanged();
    } catch (err) {
      onError(formatApiError(err, "Impossible d'enregistrer cette certification."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await studentProfileService.certifications.remove(studentId, toDelete.id);
      onChanged();
    } catch (err) {
      onError(formatApiError(err, "Impossible de supprimer cette certification."));
    } finally {
      setToDelete(null);
    }
  };

  return (
    <SectionCard
      icon={Award}
      title="Certifications"
      canEdit={canEdit}
      onAdd={openAdd}
      addLabel="Ajouter une certification"
      isEmpty={certifications.length === 0}
      emptyLabel="Vous n'avez pas encore ajouté de certification."
    >
      {certifications.map((c) => (
        <ProfileListItem
          key={c.id}
          title={c.name}
          subtitle={c.organization}
          period={formatMonthYear(c.issueDate)}
          canEdit={canEdit}
          onEdit={() => openEdit(c)}
          onDelete={() => setToDelete(c)}
          extra={
            c.verificationUrl && (
              <a href={c.verificationUrl} target="_blank" rel="noreferrer" className="mt-1.5 flex items-center gap-1 text-xs font-medium text-primary-700 hover:text-primary-900">
                <ShieldCheck size={13} /> Vérifier
              </a>
            )
          }
        />
      ))}

      <CertificationForm open={formOpen} onClose={() => setFormOpen(false)} onSubmit={handleSubmit} initial={editing} loading={saving} />

      <Modal
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="Supprimer cette certification ?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setToDelete(null)}>Annuler</Button>
            <Button variant="danger" onClick={handleDelete}>Supprimer</Button>
          </>
        }
      >
        Cette action est irréversible.
      </Modal>
    </SectionCard>
  );
}
