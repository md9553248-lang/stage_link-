import { PageSkeleton } from "../../components/Loading";
import Toast from "../../components/Toast";
import Button from "../../components/Button";
import { Link } from "react-router-dom";
import { FileUser } from "lucide-react";
import { useToast } from "../../hooks/useToast";
import { useAuth } from "../../context/AuthContext";
import ProfileHeader from "../../components/profile/ProfileHeader";
import ProfileCompletion from "../../components/profile/ProfileCompletion";
import EducationSection from "../../components/profile/EducationSection";
import ExperienceSection from "../../components/profile/ExperienceSection";
import SkillsSection from "../../components/profile/SkillsSection";
import ProjectsSection from "../../components/profile/ProjectsSection";
import CertificationSection from "../../components/profile/CertificationSection";
import LanguagesSection from "../../components/profile/LanguagesSection";
import InternshipPreferences from "../../components/profile/InternshipPreferences";
import CVSection from "../../components/profile/CVSection";
import ProfessionalLinks from "../../components/profile/ProfessionalLinks";

export default function StudentProfile() {
  const { profile, refreshProfile } = useAuth();
  const { toast, showToast, clearToast } = useToast();

  if (!profile) {
    return (
      <PageSkeleton />
    );
  }

  const onChanged = () => refreshProfile();
  const onError = (message) => showToast(message, "error");

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink-900">Mon profil</h2>
          <p className="mt-1 text-sm text-ink-500">
            Un profil complet augmente vos chances d'être repéré par les entreprises.
          </p>
        </div>
        <Button as={Link} to="/dashboard/etudiant/cv" variant="secondary" size="sm" icon={FileUser}>
          {profile.cvUrl ? "Mettre à jour mon CV" : "Créer mon CV"}
        </Button>
      </div>

      <ProfileHeader studentId={profile.id} profile={profile} canEdit showShare onChanged={onChanged} onError={onError} />

      <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft sm:p-8">
        <ProfileCompletion profile={profile} />
      </div>

      <EducationSection studentId={profile.id} educations={profile.educations || []} canEdit onChanged={onChanged} onError={onError} />
      <SkillsSection studentId={profile.id} skills={profile.skills || []} canEdit onChanged={onChanged} onError={onError} />
      <ExperienceSection studentId={profile.id} experiences={profile.experiences || []} canEdit onChanged={onChanged} onError={onError} />
      <ProjectsSection studentId={profile.id} projects={profile.projects || []} canEdit onChanged={onChanged} onError={onError} />
      <CertificationSection studentId={profile.id} certifications={profile.certifications || []} canEdit onChanged={onChanged} onError={onError} />
      <LanguagesSection studentId={profile.id} languages={profile.languages || []} canEdit onChanged={onChanged} onError={onError} />
      <InternshipPreferences studentId={profile.id} preferences={profile.preferences} canEdit onChanged={onChanged} onError={onError} />
      <CVSection
        studentId={profile.id}
        cvUrl={profile.cvUrl}
        cvFileName={profile.cvFileName}
        cvUploadedAt={profile.cvUploadedAt}
        canEdit
        onChanged={onChanged}
        onError={onError}
      />
      <ProfessionalLinks studentId={profile.id} profile={profile} canEdit onChanged={onChanged} onError={onError} />

      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}
