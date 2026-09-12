import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Spinner } from "../components/Loading";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import ProfileHeader from "../components/profile/ProfileHeader";
import EducationSection from "../components/profile/EducationSection";
import ExperienceSection from "../components/profile/ExperienceSection";
import SkillsSection from "../components/profile/SkillsSection";
import ProjectsSection from "../components/profile/ProjectsSection";
import CertificationSection from "../components/profile/CertificationSection";
import LanguagesSection from "../components/profile/LanguagesSection";
import CVSection from "../components/profile/CVSection";
import ProfessionalLinks from "../components/profile/ProfessionalLinks";
import * as studentService from "../services/studentService";

const noop = () => {};

export default function PublicStudentProfile() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | success | error | notfound

  const fetchProfile = () => {
    setStatus("loading");
    studentService
      .getById(id)
      .then((data) => {
        setProfile(data);
        setStatus("success");
      })
      .catch((err) => setStatus(err.status === 404 ? "notfound" : "error"));
  };

  useEffect(fetchProfile, [id]);

  if (status === "loading") {
    return (
      <div className="container-page flex min-h-[50vh] items-center justify-center py-16">
        <Spinner size={28} />
      </div>
    );
  }

  if (status === "notfound") {
    return (
      <div className="container-page py-16">
        <EmptyState title="Profil introuvable" description="Ce profil étudiant n'existe pas ou a été retiré." />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="container-page py-16">
        <ErrorState title="Impossible de charger ce profil" onRetry={fetchProfile} />
      </div>
    );
  }

  return (
    <div className="container-page mx-auto max-w-2xl py-10 sm:py-12">
      <div className="flex flex-col gap-6">
        <ProfileHeader studentId={id} profile={profile} canEdit={false} showShare={false} onChanged={noop} onError={noop} />

        {profile.educations?.length > 0 && (
          <EducationSection studentId={id} educations={profile.educations} canEdit={false} onChanged={noop} onError={noop} />
        )}
        {profile.skills?.length > 0 && (
          <SkillsSection studentId={id} skills={profile.skills} canEdit={false} onChanged={noop} onError={noop} />
        )}
        {profile.experiences?.length > 0 && (
          <ExperienceSection studentId={id} experiences={profile.experiences} canEdit={false} onChanged={noop} onError={noop} />
        )}
        {profile.projects?.length > 0 && (
          <ProjectsSection studentId={id} projects={profile.projects} canEdit={false} onChanged={noop} onError={noop} />
        )}
        {profile.certifications?.length > 0 && (
          <CertificationSection studentId={id} certifications={profile.certifications} canEdit={false} onChanged={noop} onError={noop} />
        )}
        {profile.languages?.length > 0 && (
          <LanguagesSection studentId={id} languages={profile.languages} canEdit={false} onChanged={noop} onError={noop} />
        )}
        {profile.cvUrl && (
          <CVSection
            studentId={id}
            cvUrl={profile.cvUrl}
            cvFileName={profile.cvFileName}
            cvUploadedAt={profile.cvUploadedAt}
            canEdit={false}
            onChanged={noop}
            onError={noop}
          />
        )}
        {(profile.linkedinUrl || profile.githubUrl || profile.portfolioUrl) && (
          <ProfessionalLinks studentId={id} profile={profile} canEdit={false} onChanged={noop} onError={noop} />
        )}
      </div>
    </div>
  );
}
