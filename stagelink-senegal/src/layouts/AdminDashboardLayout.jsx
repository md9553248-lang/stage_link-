import {
  BarChart3,
  ClipboardList,
  Briefcase,
  Building2,
  CheckCircle2,
  GraduationCap,
  LayoutDashboard,
  Users,
} from "lucide-react";
import DashboardLayout from "./DashboardLayout";

const ITEMS = [
  { to: "/dashboard/admin", label: "Tableau de bord", icon: LayoutDashboard, end: true },
  { to: "/dashboard/admin/utilisateurs", label: "Utilisateurs", icon: Users },
  { to: "/dashboard/admin/etudiants", label: "Étudiants", icon: GraduationCap },
  { to: "/dashboard/admin/entreprises", label: "Entreprises", icon: Building2 },
  { to: "/dashboard/admin/offres", label: "Offres", icon: Briefcase },
  { to: "/dashboard/admin/questions-entretien", label: "Questions d'entretien", icon: ClipboardList },
  { to: "/dashboard/admin/verifications", label: "Vérifications", icon: CheckCircle2 },
  { to: "/dashboard/admin/statistiques", label: "Statistiques", icon: BarChart3 },
];

export default function AdminDashboardLayout() {
  return <DashboardLayout items={ITEMS} roleLabel="Espace administration" />;
}
