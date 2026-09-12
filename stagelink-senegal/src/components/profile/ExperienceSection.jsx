import { useState } from "react";
import { Briefcase } from "lucide-react";
import SectionCard from "./SectionCard";
import ProfileListItem from "./ProfileListItem";
import ExperienceForm from "./ExperienceForm";
import Badge from "../Badge";
import Modal from "../Modal";
import Button from "../Button";
import { formatMonthYear } from "../../utils/format";
import { EXPERIENCE_TYPE_LABELS } from "../../data/constants";
import * as studentProfileService from "../../services/studentProfileService";
import { formatApiError } from "../../utils/formatApiError";

export default function ExperienceSection({ studentId, experiences, canEdit, onChanged, onError }) {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  const openAdd = () => { setEditing(null); setFormOpen(true); };
  const openEdit = (exp) => { setEditing(exp); setFormOpen(true); };

  const handleSubmit = async (payload) => {
    setSaving(true);
    try {
      if (editing) await studentProfileService.experiences.update(studentId, editing.id, payload);
      else await studentProfileService.experiences.create(studentId, payload);
      setFormOpen(false);
      onChanged();
    } catch (err) {
      onError(formatApiError(err, "Impossible d'enregistrer cette expérience."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await studentProfileService.experiences.remove(studentId, toDelete.id);
      onChanged();
    } catch (err) {
      onError(formatApiError(err, "Impossible de supprimer cette expérience."));
    } finally {
      setToDelete(null);
    }
  };

  return (
    <SectionCard
      icon={Briefcase}
      title="Expériences"
      canEdit={canEdit}
      onAdd={openAdd}
      addLabel="Ajouter une expérience"
      isEmpty={experiences.length === 0}
      emptyLabel="Vous n'avez pas encore ajouté d'expérience."
    >
      {experiences.map((exp) => (
        <ProfileListItem
          key={exp.id}
          title={exp.title}
          subtitle={[exp.company, exp.location].filter(Boolean).join(" · ")}
          period={`${formatMonthYear(exp.startDate)} → ${exp.current ? "aujourd'hui" : formatMonthYear(exp.endDate) || "—"}`}
          description={exp.description}
          canEdit={canEdit}
          onEdit={() => openEdit(exp)}
          onDelete={() => setToDelete(exp)}
          extra={<Badge tone="neutral" className="mt-1.5">{EXPERIENCE_TYPE_LABELS[exp.type] || exp.type}</Badge>}
        />
      ))}

      <ExperienceForm open={formOpen} onClose={() => setFormOpen(false)} onSubmit={handleSubmit} initial={editing} loading={saving} />

      <Modal
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="Supprimer cette expérience ?"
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
