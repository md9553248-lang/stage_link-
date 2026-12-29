<<<<<<< HEAD
import { LayoutDashboard, Building2, Briefcase, Inbox, Users, CheckCircle2, Settings, MessageSquare } from "lucide-react";
=======
import { LayoutDashboard, Building2, Briefcase, Inbox, Users, CheckCircle2, Settings } from "lucide-react";
>>>>>>> origin/main
import DashboardLayout from "./DashboardLayout";

const ITEMS = [
  { to: "/dashboard/entreprise", label: "Tableau de bord", icon: LayoutDashboard, end: true },
  { to: "/dashboard/entreprise/entreprise", label: "Mon entreprise", icon: Building2 },
  { to: "/dashboard/entreprise/offres", label: "Mes offres", icon: Briefcase },
  { to: "/dashboard/entreprise/candidatures", label: "Candidatures", icon: Inbox },
<<<<<<< HEAD
  { to: "/dashboard/entreprise/messages", label: "Messages", icon: MessageSquare, unread: true },
=======
>>>>>>> origin/main
  { to: "/dashboard/entreprise/equipe", label: "Équipe", icon: Users },
  { to: "/dashboard/entreprise/verification", label: "Vérification", icon: CheckCircle2 },
  { to: "/dashboard/entreprise/parametres", label: "Paramètres", icon: Settings },
];

export default function CompanyDashboardLayout() {
  return <DashboardLayout items={ITEMS} roleLabel="Espace entreprise" />;
}
