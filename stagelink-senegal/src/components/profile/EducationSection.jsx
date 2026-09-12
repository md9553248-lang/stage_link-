import { useState } from "react";
import { GraduationCap } from "lucide-react";
import SectionCard from "./SectionCard";
import ProfileListItem from "./ProfileListItem";
import EducationForm from "./EducationForm";
import Modal from "../Modal";
import Button from "../Button";
import { formatMonthYear } from "../../utils/format";
import * as studentProfileService from "../../services/studentProfileService";
import { formatApiError } from "../../utils/formatApiError";

export default function EducationSection({ studentId, educations, canEdit, onChanged, onError }) {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  const openAdd = () => { setEditing(null); setFormOpen(true); };
  const openEdit = (edu) => { setEditing(edu); setFormOpen(true); };

  const handleSubmit = async (payload) => {
    setSaving(true);
    try {
      if (editing) await studentProfileService.educations.update(studentId, editing.id, payload);
      else await studentProfileService.educations.create(studentId, payload);
      setFormOpen(false);
      onChanged();
    } catch (err) {
      onError(formatApiError(err, "Impossible d'enregistrer cette formation."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await studentProfileService.educations.remove(studentId, toDelete.id);
      onChanged();
    } catch (err) {
      onError(formatApiError(err, "Impossible de supprimer cette formation."));
    } finally {
      setToDelete(null);
    }
  };

  return (
    <SectionCard
      icon={GraduationCap}
      title="Formation"
      canEdit={canEdit}
      onAdd={openAdd}
      addLabel="Ajouter une formation"
      isEmpty={educations.length === 0}
      emptyLabel="Vous n'avez pas encore ajouté de formation."
    >
      {educations.map((edu) => (
        <ProfileListItem
          key={edu.id}
          title={`${edu.degree ? edu.degree + " — " : ""}${edu.institution}`}
          subtitle={edu.fieldOfStudy}
          period={`${formatMonthYear(edu.startDate)} → ${edu.current ? "aujourd'hui" : formatMonthYear(edu.endDate) || "—"}`}
          description={edu.description}
          canEdit={canEdit}
          onEdit={() => openEdit(edu)}
          onDelete={() => setToDelete(edu)}
        />
      ))}

      <EducationForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmit}
        initial={editing}
        loading={saving}
      />

      <Modal
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="Supprimer cette formation ?"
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
