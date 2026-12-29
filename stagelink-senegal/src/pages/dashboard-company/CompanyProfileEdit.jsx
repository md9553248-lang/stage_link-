import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Building2, Camera, Trash2, MapPin, Plus, ExternalLink, Save, Check
} from "lucide-react";
import { Field, Input, Select } from "../../components/Input";
import Button from "../../components/Button";
import Toast from "../../components/Toast";
import Modal from "../../components/Modal";
import VerificationBadge from "../../components/VerificationBadge";
import { PageSkeleton } from "../../components/Loading";
import ErrorState from "../../components/ErrorState";
import { useToast } from "../../hooks/useToast";
import { COMPANY_SIZES, SECTORS, REGIONS } from "../../data/constants";
import * as companyService from "../../services/companyService";
import * as domainService from "../../services/domainService";
import { formatApiError } from "../../utils/formatApiError";

export default function CompanyProfileEdit() {
  const fileRef = useRef(null);
  const { toast, showToast, clearToast } = useToast();

  const [company, setCompany] = useState(null);
  const [allDomains, setAllDomains] = useState([]);
  const [selectedDomainIds, setSelectedDomainIds] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  // Location modal state
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [locForm, setLocForm] = useState({ city: "", region: "", country: "Sénégal", address: "", isHeadquarters: false });
  const [editingLocId, setEditingLocId] = useState(null);
  const [savingLoc, setSavingLoc] = useState(false);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setLoadError("");
      const [profileData, domainsData, locsData] = await Promise.all([
        companyService.getMyProfile(),
        domainService.getDomains(),
        companyService.getLocations(),
      ]);

      setCompany(profileData);
      setAllDomains(domainsData || []);
      setSelectedDomainIds((profileData.domains || []).map((d) => d.id));
      setLocations(locsData || []);
    } catch (err) {
      setLoadError(formatApiError(err, "Impossible de charger le profil entreprise"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (key) => (e) => {
    setCompany((prev) => ({ ...prev, [key]: e.target.value }));
  };

  const handleSaveGeneral = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await companyService.updateMyProfile({
        name: company.name,
        slogan: company.slogan,
        sector: company.sector,
        location: company.location,
        address: company.address,
        size: company.size,
        foundedYear: company.foundedYear ? parseInt(company.foundedYear, 10) : null,
        phone: company.phone,
        email: company.email,
        website: company.website,
        description: company.description,
        linkedinUrl: company.linkedinUrl,
        twitterUrl: company.twitterUrl,
        facebookUrl: company.facebookUrl,
      });

      // Save domains
      await companyService.setDomains(selectedDomainIds);

      showToast("Profil entreprise enregistré avec succès !");
      await fetchProfile();
    } catch (err) {
      showToast(formatApiError(err, "Erreur lors de l'enregistrement"), "error");
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp", "image/svg+xml"].includes(file.type)) {
      showToast("Le logo doit être une image (JPG, PNG, WEBP ou SVG).", "error");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      showToast("Le logo ne doit pas dépasser 2 Mo.", "error");
      return;
    }

    setUploadingLogo(true);
    try {
      const res = await companyService.uploadLogo(file);
      setCompany((prev) => ({ ...prev, logoUrl: res.logoUrl }));
      showToast("Logo mis à jour.");
    } catch (err) {
      showToast(formatApiError(err, "Impossible de charger le logo"), "error");
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleDeleteLogo = async () => {
    try {
      await companyService.deleteLogo();
      setCompany((prev) => ({ ...prev, logoUrl: null }));
      showToast("Logo supprimé.");
    } catch (err) {
      showToast(formatApiError(err, "Impossible de supprimer le logo"), "error");
    }
  };

  const toggleDomain = (domainId) => {
    setSelectedDomainIds((prev) =>
      prev.includes(domainId) ? prev.filter((id) => id !== domainId) : [...prev, domainId]
    );
  };

  // Location handlers
  const openAddLocation = () => {
    setEditingLocId(null);
    setLocForm({ city: "", region: "", country: "Sénégal", address: "", isHeadquarters: false });
    setLocationModalOpen(true);
  };

  const openEditLocation = (loc) => {
    setEditingLocId(loc.id);
    setLocForm({
      city: loc.city,
      region: loc.region,
      country: loc.country || "Sénégal",
      address: loc.address || "",
      isHeadquarters: loc.isHeadquarters,
    });
    setLocationModalOpen(true);
  };

  const handleSaveLocation = async (e) => {
    e.preventDefault();
    if (!locForm.city || !locForm.region) return;
    setSavingLoc(true);
    try {
      if (editingLocId) {
        await companyService.updateLocation(editingLocId, locForm);
        showToast("Localisation modifiée.");
      } else {
        await companyService.addLocation(locForm);
        showToast("Nouvelle localisation ajoutée.");
      }
      setLocationModalOpen(false);
      const locs = await companyService.getLocations();
      setLocations(locs);
    } catch (err) {
      showToast(formatApiError(err, "Erreur lors de l'enregistrement de l'adresse"), "error");
    } finally {
      setSavingLoc(false);
    }
  };

  const handleDeleteLocation = async (locId) => {
    try {
      await companyService.deleteLocation(locId);
      setLocations((prev) => prev.filter((l) => l.id !== locId));
      showToast("Localisation supprimée.");
    } catch (err) {
      showToast(formatApiError(err, "Impossible de supprimer"), "error");
    }
  };

  if (loading) {
    return (
      <PageSkeleton />
    );
  }

  if (loadError || !company) {
    return (
      <ErrorState
        title="Impossible de charger le profil entreprise"
        description={loadError || "Aucun profil entreprise n'a été retourné."}
        onRetry={fetchProfile}
      />
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      {/* Header with Title and Public View Link */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-display text-2xl font-bold text-ink-900">Mon entreprise</h1>
            <VerificationBadge status={company.verificationStatus} size="sm" showUnverified={true} />
          </div>
          <p className="mt-1 text-sm text-ink-500">
            Personnalisez votre identité de marque, vos domaines d'activité et vos implantations.
          </p>
        </div>

        {company.slug && (
          <Button
            as={Link}
            to={`/entreprises/${company.slug}`}
            target="_blank"
            variant="secondary"
            size="sm"
            icon={ExternalLink}
          >
            Voir la page publique
          </Button>
        )}
      </div>

      <form onSubmit={handleSaveGeneral} className="flex flex-col gap-8">
        {/* Brand Card: Logo & Identity */}
        <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft sm:p-8">
          <h2 className="font-display text-base font-semibold text-ink-900">Identité & Marque</h2>
          <p className="mt-1 text-xs text-ink-500">Le logo et le slogan apparaîtront sur vos offres et vos profils.</p>

          <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center">
            {/* Logo container */}
            <div className="group relative flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border-2 border-dashed border-mist-300 bg-mist-50 overflow-hidden">
              {company.logoUrl ? (
                <img src={company.logoUrl} alt="Logo" className="h-full w-full object-cover" />
              ) : (
                <Building2 size={32} className="text-ink-300" />
              )}

              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploadingLogo}
                className="absolute inset-0 flex flex-col items-center justify-center bg-ink-900/60 text-white opacity-0 transition-opacity group-hover:opacity-100"
              >
                <Camera size={18} />
                <span className="mt-1 text-[10px] font-medium">Modifier</span>
              </button>

              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/svg+xml"
                className="hidden"
                onChange={handleLogoUpload}
              />
            </div>

            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => fileRef.current?.click()}
                  loading={uploadingLogo}
                >
                  Charger un nouveau logo
                </Button>
                {company.logoUrl && (
                  <button
                    type="button"
                    onClick={handleDeleteLogo}
                    className="inline-flex items-center gap-1 text-xs font-medium text-danger-600 hover:underline"
                  >
                    <Trash2 size={13} /> Supprimer
                  </button>
                )}
              </div>
              <p className="text-xs text-ink-400">JPG, PNG, WEBP ou SVG. Max 2 Mo.</p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Nom de l'entreprise">
              <Input required value={company.name || ""} onChange={handleChange("name")} />
            </Field>
            <Field label="Slogan (facultatif)" hint="Ex : Bâtir l'avenir numérique de l'Afrique">
              <Input value={company.slogan || ""} onChange={handleChange("slogan")} placeholder="Courte devise" />
            </Field>
            <Field label="Secteur principal">
              <Select value={company.sector || ""} onChange={handleChange("sector")}>
                <option value="">Choisir</option>
                {SECTORS.map((s) => <option key={s} value={s}>{s}</option>)}
              </Select>
            </Field>
            <Field label="Taille de l'entreprise">
              <Select value={company.size || ""} onChange={handleChange("size")}>
                <option value="">Non précisée</option>
                {COMPANY_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
              </Select>
            </Field>
            <Field label="Année de création">
              <Input type="number" min="1900" max={new Date().getFullYear()} value={company.foundedYear || ""} onChange={handleChange("foundedYear")} placeholder="Ex : 2018" />
            </Field>
            <Field label="Site web officiel">
              <Input type="url" value={company.website || ""} onChange={handleChange("website")} placeholder="https://votresite.sn" />
            </Field>
          </div>

          <div className="mt-4">
            <Field label="Description détaillée de l'entreprise" hint="Présentez vos activités, vos valeurs et ce que vous offrez aux stagiaires.">
              <textarea
                rows={4}
                value={company.description || ""}
                onChange={handleChange("description")}
                className="w-full rounded-xl border border-mist-200 bg-white px-3.5 py-2.5 text-sm text-ink-900 outline-none focus:border-primary-600"
                placeholder="Décrivez votre entreprise..."
              />
            </Field>
          </div>
        </div>

        {/* Multi-domains Selection Card */}
        <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft sm:p-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-ink-900">Domaines d'activité (Multi-domaines)</h2>
              <p className="mt-1 text-xs text-ink-500">
                Sélectionnez tous les domaines dans lesquels votre entreprise recrute ou intervient.
              </p>
            </div>
            <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-semibold text-primary-700">
              {selectedDomainIds.length} sélectionné(s)
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {allDomains.map((d) => {
              const isSelected = selectedDomainIds.includes(d.id);
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => toggleDomain(d.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                    isSelected
                      ? "border-primary-600 bg-primary-600 text-white shadow-sm"
                      : "border-mist-200 bg-white text-ink-700 hover:border-mist-300 hover:bg-mist-50"
                  }`}
                >
                  {d.icon && <span>{d.icon}</span>}
                  <span>{d.name}</span>
                  {isSelected && <Check size={12} className="stroke-[3]" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Locations & Headquarters Card */}
        <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-ink-900">Implantations & Agences</h2>
              <p className="mt-1 text-xs text-ink-500">
                Renseignez le siège social et les agences régionales où vous accueillez des stagiaires.
              </p>
            </div>
            <Button type="button" variant="secondary" size="sm" icon={Plus} onClick={openAddLocation}>
              Ajouter une agence
            </Button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {locations.length === 0 ? (
              <div className="col-span-full rounded-xl border border-dashed border-mist-200 p-6 text-center text-sm text-ink-400">
                Aucune localisation spécifique enregistrée. Cliquez sur "Ajouter une agence".
              </div>
            ) : (
              locations.map((loc) => (
                <div
                  key={loc.id}
                  className="flex items-start justify-between rounded-xl border border-mist-200 bg-mist-50/40 p-4 transition-all hover:bg-white hover:shadow-soft"
                >
                  <div className="flex items-start gap-2.5">
                    <div className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-lg bg-primary-50 text-primary-700">
                      <MapPin size={15} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-ink-900 text-sm">{loc.city}</p>
                        {loc.isHeadquarters && (
                          <span className="rounded bg-primary-100 px-1.5 py-0.2 text-[10px] font-bold text-primary-800">
                            Siège
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-ink-500">{loc.region}, {loc.country}</p>
                      {loc.address && <p className="mt-1 text-xs text-ink-400">{loc.address}</p>}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditLocation(loc)}
                      className="text-xs font-medium text-ink-500 hover:text-primary-700"
                    >
                      Modifier
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteLocation(loc.id)}
                      className="text-xs font-medium text-danger-500 hover:text-danger-700"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Contacts & Social Networks Card */}
        <div className="rounded-card border border-mist-200 bg-white p-6 shadow-soft sm:p-8">
          <h2 className="font-display text-base font-semibold text-ink-900">Coordonnées & Réseaux sociaux</h2>
          <p className="mt-1 text-xs text-ink-500">Permettez aux candidats de vous joindre facilement.</p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Email professionnel officiel">
              <Input type="email" value={company.email || ""} onChange={handleChange("email")} placeholder="contact@entreprise.sn" />
            </Field>
            <Field label="Téléphone professionnel">
              <Input type="tel" value={company.phone || ""} onChange={handleChange("phone")} placeholder="+221 33 ..." />
            </Field>
            <Field label="Profil LinkedIn">
              <Input type="url" value={company.linkedinUrl || ""} onChange={handleChange("linkedinUrl")} placeholder="https://linkedin.com/company/..." />
            </Field>
            <Field label="Compte Twitter / X">
              <Input type="url" value={company.twitterUrl || ""} onChange={handleChange("twitterUrl")} placeholder="https://twitter.com/..." />
            </Field>
            <Field label="Page Facebook">
              <Input type="url" value={company.facebookUrl || ""} onChange={handleChange("facebookUrl")} placeholder="https://facebook.com/..." />
            </Field>
          </div>
        </div>

        {/* Submit button bar */}
        <div className="sticky bottom-4 z-10 flex items-center justify-end gap-3 rounded-2xl border border-mist-200 bg-white/90 p-4 shadow-lg backdrop-blur">
          <Button type="submit" size="lg" icon={Save} loading={saving}>
            Enregistrer les modifications
          </Button>
        </div>
      </form>

      {/* Location Modal */}
      <Modal
        open={locationModalOpen}
        onClose={() => setLocationModalOpen(false)}
        title={editingLocId ? "Modifier une localisation" : "Ajouter une implantation"}
      >
        <form onSubmit={handleSaveLocation} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Ville">
              <Input required value={locForm.city} onChange={(e) => setLocForm({ ...locForm, city: e.target.value })} placeholder="Ex : Thiès, Saint-Louis, Dakar" />
            </Field>
            <Field label="Région">
              <Select required value={locForm.region} onChange={(e) => setLocForm({ ...locForm, region: e.target.value })}>
                <option value="">Choisir</option>
                {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
              </Select>
            </Field>
          </div>

          <Field label="Pays">
            <Input value={locForm.country} onChange={(e) => setLocForm({ ...locForm, country: e.target.value })} />
          </Field>

          <Field label="Adresse physique (facultatif)">
            <Input value={locForm.address} onChange={(e) => setLocForm({ ...locForm, address: e.target.value })} placeholder="Ex : Rue 10, Zone Industrielle" />
          </Field>

          <label className="flex items-center gap-2 text-sm text-ink-800">
            <input
              type="checkbox"
              checked={locForm.isHeadquarters}
              onChange={(e) => setLocForm({ ...locForm, isHeadquarters: e.target.checked })}
              className="rounded border-mist-300 text-primary-600 focus:ring-primary-500"
            />
            <span>Définir comme siège social principal</span>
          </label>

          <div className="mt-4 flex justify-end gap-2 border-t border-mist-200 pt-4">
            <Button type="button" variant="secondary" onClick={() => setLocationModalOpen(false)}>Annuler</Button>
            <Button type="submit" loading={savingLoc}>Enregistrer</Button>
          </div>
        </form>
      </Modal>

      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}
