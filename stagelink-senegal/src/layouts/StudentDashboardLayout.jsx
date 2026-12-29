<<<<<<< HEAD
import { LayoutDashboard, UserCircle, Search, Sparkles, FileText, Heart, Settings, MessageSquare, FileUser } from "lucide-react";
=======
import { LayoutDashboard, UserCircle, Search, Sparkles, FileText, Heart, Settings } from "lucide-react";
>>>>>>> origin/main
import DashboardLayout from "./DashboardLayout";

const ITEMS = [
  { to: "/dashboard/etudiant", label: "Tableau de bord", icon: LayoutDashboard, end: true },
  { to: "/dashboard/etudiant/profil", label: "Mon profil", icon: UserCircle },
  { to: "/dashboard/etudiant/cv", label: "Mon CV", icon: FileUser },
  { to: "/stages", label: "Trouver un stage", icon: Search },
  { to: "/recommendations", label: "Recommandations", icon: Sparkles },
  { to: "/dashboard/etudiant/candidatures", label: "Mes candidatures", icon: FileText },
  { to: "/dashboard/etudiant/messages", label: "Messages", icon: MessageSquare, unread: true },
  { to: "/dashboard/etudiant/favoris", label: "Mes favoris", icon: Heart },
  { to: "/dashboard/etudiant/parametres", label: "Paramètres", icon: Settings },
];

export default function StudentDashboardLayout() {
  return <DashboardLayout items={ITEMS} roleLabel="Espace étudiant" />;
}
