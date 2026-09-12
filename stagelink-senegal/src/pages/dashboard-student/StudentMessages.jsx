import { MessageSquare } from "lucide-react";
import EmptyState from "../../components/EmptyState";

export default function StudentMessages() {
  return (
    <div>
      <h2 className="font-display text-xl font-semibold text-ink-900">Messages</h2>
      <p className="mt-1 text-sm text-ink-500">Échangez avec les entreprises intéressées par votre profil.</p>

      <div className="mt-6">
        <EmptyState
          icon={MessageSquare}
          title="Aucun message pour le moment"
          description="Vos échanges avec les recruteurs apparaîtront ici dès qu'une entreprise vous contactera."
        />
      </div>
    </div>
  );
}
