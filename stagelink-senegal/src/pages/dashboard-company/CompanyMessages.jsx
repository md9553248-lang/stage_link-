import { MessageSquare } from "lucide-react";
import EmptyState from "../../components/EmptyState";

export default function CompanyMessages() {
  return (
    <div>
      <h2 className="font-display text-xl font-semibold text-ink-900">Messages</h2>
      <p className="mt-1 text-sm text-ink-500">Échangez directement avec les candidats.</p>

      <div className="mt-6">
        <EmptyState
          icon={MessageSquare}
          title="Aucun message pour le moment"
          description="Vos échanges avec les candidats apparaîtront ici."
        />
      </div>
    </div>
  );
}
