import { useState } from "react";
import { FolderGit2, ExternalLink } from "lucide-react";
import { GithubIcon } from "../icons/BrandIcons";
import SectionCard from "./SectionCard";
import ProjectForm from "./ProjectForm";
import Badge from "../Badge";
import Modal from "../Modal";
import Button from "../Button";
import { Pencil, Trash2 } from "lucide-react";
import * as studentProfileService from "../../services/studentProfileService";
import { formatApiError } from "../../utils/formatApiError";

export default function ProjectsSection({ studentId, projects, canEdit, onChanged, onError }) {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  const openAdd = () => { setEditing(null); setFormOpen(true); };
  const openEdit = (p) => { setEditing(p); setFormOpen(true); };

  const handleSubmit = async (payload) => {
    setSaving(true);
    try {
      if (editing) await studentProfileService.projects.update(studentId, editing.id, payload);
      else await studentProfileService.projects.create(studentId, payload);
      setFormOpen(false);
      onChanged();
    } catch (err) {
      onError(formatApiError(err, "Impossible d'enregistrer ce projet."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await studentProfileService.projects.remove(studentId, toDelete.id);
      onChanged();
    } catch (err) {
      onError(formatApiError(err, "Impossible de supprimer ce projet."));
    } finally {
      setToDelete(null);
    }
  };

  return (
    <SectionCard
      icon={FolderGit2}
      title="Mes projets"
      canEdit={canEdit}
      onAdd={openAdd}
      addLabel="Ajouter un projet"
      isEmpty={projects.length === 0}
      emptyLabel="Vous n'avez pas encore ajouté de projet."
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {projects.map((p) => (
          <div key={p.id} className="group relative rounded-xl border border-mist-200 p-4">
            {canEdit && (
              <div className="absolute right-3 top-3 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                <button onClick={() => openEdit(p)} className="flex h-7 w-7 items-center justify-center rounded-full text-ink-500 hover:bg-mist" aria-label="Modifier">
                  <Pencil size={13} />
                </button>
                <button onClick={() => setToDelete(p)} className="flex h-7 w-7 items-center justify-center rounded-full text-ink-500 hover:bg-danger-100 hover:text-danger-500" aria-label="Supprimer">
                  <Trash2 size={13} />
                </button>
              </div>
            )}
            <p className="pr-14 font-medium text-ink-900">{p.name}</p>
            {p.description && <p className="mt-1 text-sm text-ink-500">{p.description}</p>}
            {p.technologies?.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {p.technologies.map((t) => <Badge key={t} tone="primary">{t}</Badge>)}
              </div>
            )}
            <div className="mt-3 flex gap-3 text-xs">
              {p.githubUrl && (
                <a href={p.githubUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 font-medium text-ink-700 hover:text-primary-700">
                  <GithubIcon size={13} /> Code
                </a>
              )}
              {p.demoUrl && (
                <a href={p.demoUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 font-medium text-primary-700 hover:text-primary-900">
                  <ExternalLink size={13} /> Voir le projet
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      <ProjectForm open={formOpen} onClose={() => setFormOpen(false)} onSubmit={handleSubmit} initial={editing} loading={saving} />

      <Modal
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="Supprimer ce projet ?"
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
