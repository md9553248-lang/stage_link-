import { useRef, useState } from "react";
import { Camera, Pencil, Share2, MapPin, Trash2, Check } from "lucide-react";
import Button from "../Button";
import PersonalInfoForm from "./PersonalInfoForm";
import { assetUrl } from "../../utils/apiMappers";
import * as studentProfileService from "../../services/studentProfileService";
import { formatApiError } from "../../utils/formatApiError";

const MAX_PHOTO_MB = 2;

export default function ProfileHeader({ studentId, profile, canEdit, showShare, onChanged, onError }) {
  const fileRef = useRef(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  const initials = `${profile.firstName?.[0] || ""}${profile.lastName?.[0] || ""}`.toUpperCase() || "?";
  const location = [profile.city, profile.region].filter(Boolean).join(", ");

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      onError("La photo doit être au format JPG, PNG ou WEBP.");
      return;
    }
    if (file.size > MAX_PHOTO_MB * 1024 * 1024) {
      onError(`La photo ne doit pas dépasser ${MAX_PHOTO_MB} Mo.`);
      return;
    }

    setUploadingPhoto(true);
    try {
      await studentProfileService.uploadPhoto(studentId, file);
      onChanged();
    } catch (err) {
      onError(formatApiError(err, "Impossible d'envoyer votre photo."));
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleRemovePhoto = async () => {
    try {
      await studentProfileService.deletePhoto(studentId);
      onChanged();
    } catch (err) {
      onError(formatApiError(err, "Impossible de supprimer votre photo."));
    }
  };

  const handleSavePersonalInfo = async (form) => {
    setSaving(true);
    try {
      await studentProfileService.updateProfile(studentId, form);
      setEditOpen(false);
      onChanged();
    } catch (err) {
      onError(formatApiError(err, "Impossible d'enregistrer vos informations."));
    } finally {
      setSaving(false);
    }
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/etudiants/${studentId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onError("Impossible de copier le lien.");
    }
  };

  return (
    <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft sm:p-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <div className="group relative shrink-0">
          {profile.photoUrl ? (
            <img
              src={assetUrl(profile.photoUrl)}
              alt={`${profile.firstName} ${profile.lastName}`}
              className="h-24 w-24 rounded-full object-cover"
            />
          ) : (
            <span className="flex h-24 w-24 items-center justify-center rounded-full bg-primary-700 font-display text-2xl font-semibold text-white">
              {initials}
            </span>
          )}
          {canEdit && (
            <>
              <button
                onClick={() => fileRef.current?.click()}
                disabled={uploadingPhoto}
                className="absolute inset-0 flex items-center justify-center rounded-full bg-ink-900/0 text-white opacity-0 transition-all group-hover:bg-ink-900/40 group-hover:opacity-100"
                aria-label="Changer la photo de profil"
              >
                <Camera size={20} />
              </button>
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handlePhotoChange} />
              {profile.photoUrl && (
                <button
                  onClick={handleRemovePhoto}
                  className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white text-danger-500 shadow-soft"
                  aria-label="Supprimer la photo"
                >
                  <Trash2 size={12} />
                </button>
              )}
            </>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="font-display text-xl font-semibold text-ink-900 sm:text-2xl">
                {profile.firstName} {profile.lastName}
              </h1>
              {profile.professionalTitle && <p className="mt-0.5 text-ink-700">{profile.professionalTitle}</p>}
              {(profile.domain?.name || profile.specialization?.name) && (
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  {profile.domain?.name && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-medium text-primary-700">
                      {profile.domain.icon ? `${profile.domain.icon} ` : ""}{profile.domain.name}
                    </span>
                  )}
                  {profile.specialization?.name && (
                    <span className="inline-flex items-center rounded-full bg-mist-100 px-2.5 py-0.5 text-xs font-medium text-ink-700">
                      {profile.specialization.name}
                    </span>
                  )}
                </div>
              )}
              {location && (
                <p className="mt-1 flex items-center gap-1 text-sm text-ink-500">
                  <MapPin size={13} /> {location}{profile.country ? `, ${profile.country}` : ""}
                </p>
              )}
            </div>

            <div className="flex shrink-0 gap-2">
              {showShare && (
                <Button variant="secondary" size="sm" icon={copied ? Check : Share2} onClick={handleShare}>
                  {copied ? "Lien copié" : "Partager mon profil"}
                </Button>
              )}
              {canEdit && (
                <Button variant="secondary" size="sm" icon={Pencil} onClick={() => setEditOpen(true)}>
                  Modifier
                </Button>
              )}
            </div>
          </div>

          {profile.bio && <p className="mt-4 text-sm leading-relaxed text-ink-500">{profile.bio}</p>}
        </div>
      </div>

      {canEdit && (
        <PersonalInfoForm
          open={editOpen}
          onClose={() => setEditOpen(false)}
          onSubmit={handleSavePersonalInfo}
          initial={profile}
          loading={saving}
        />
      )}
    </div>
  );
}
