import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Download, Eye, Save, FileCheck2 } from "lucide-react";
import Button from "../../components/Button";
import ConfirmDialog from "../../components/ConfirmDialog";
import ErrorState from "../../components/ErrorState";
import Toast from "../../components/Toast";
import { Field, Input } from "../../components/Input";
import { PageSkeleton } from "../../components/Loading";
import { useToast } from "../../hooks/useToast";
import * as cvService from "../../services/cvService";
import { formatApiError } from "../../utils/formatApiError";

const TEMPLATES = [
  { key: "classique", name: "Classique", text: "Sobre, centré" },
  { key: "moderne", name: "Moderne", text: "Bandeau vert et photo" },
  { key: "compact", name: "Compact", text: "Beaucoup sur une page" },
];

const SECTIONS = {
  experiences: "Expériences",
  educations: "Formations",
  projects: "Projets",
  certifications: "Certifications",
  skills: "Compétences",
  languages: "Langues",
};

const card = "rounded-card border border-mist-200 bg-white p-5 shadow-soft";

export default function CvBuilder() {
  const [data, setData] = useState(null);
  const [options, setOptions] = useState(null);
  const [failed, setFailed] = useState(false);
  const [preview, setPreview] = useState({ url: "", stale: false });
  const [busy, setBusy] = useState("");
  const [dialog, setDialog] = useState(null);
  const { toast, showToast, clearToast } = useToast();
  const url = useRef("");

  // Génère le PDF puis garde son adresse temporaire pour l'aperçu et le téléchargement.
  const build = async (current) => {
    const blob = await cvService.generate(current);
    URL.revokeObjectURL(url.current);
    url.current = URL.createObjectURL(blob);
    setPreview({ url: url.current, stale: false });
    return url.current;
  };

  const run = async (name, action) => {
    setBusy(name);
    try {
      await action();
    } catch (err) {
      showToast(formatApiError(err, "L'opération a échoué."), "error");
    } finally {
      setBusy("");
    }
  };

  const load = () => {
    setFailed(false);
    cvService
      .getCv()
      .then((result) => {
        setData(result);
        setOptions(result.options);
        return build(result.options);
      })
      .catch(() => setFailed(true));
  };
  useEffect(() => {
    load();
    return () => URL.revokeObjectURL(url.current);
  }, []);

  if (failed) return <ErrorState title="Impossible de préparer votre CV" onRetry={load} />;
  if (!data || !options) return <PageSkeleton />;

  const change = (patch) => {
    setOptions((old) => ({ ...old, ...patch }));
    setPreview((old) => ({ ...old, stale: true }));
  };
  const toggle = (key) =>
    change({ hidden: options.hidden.includes(key) ? options.hidden.filter((k) => k !== key) : [...options.hidden, key] });

  const download = () =>
    run("download", async () => {
      const link = document.createElement("a");
      link.href = await build(options);
      link.download = "CV.pdf";
      link.click();
    });

  const applyToProfile = () =>
    run("use", async () => {
      const result = await cvService.useForApplications(options);
      setData((old) => ({ ...old, currentCv: result.data.fileName }));
      showToast(result.message);
    });

  const confirmUse = () =>
    data.currentCv
      ? setDialog({
          title: "Remplacer votre CV actuel ?",
          message: `« ${data.currentCv} » sera remplacé, y compris dans les candidatures déjà envoyées.`,
          onConfirm: applyToProfile,
        })
      : applyToProfile();

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[360px_1fr]">
      <div className="flex min-w-0 flex-col gap-5">
        {data.warnings.length > 0 && (
          <div className="rounded-card border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
            <ul className="list-disc pl-4">
              {data.warnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
            <Link to="/dashboard/etudiant/profil" className="mt-2 inline-block font-medium underline">
              Compléter mon profil
            </Link>
          </div>
        )}

        <section className={card}>
          <h2 className="font-display text-base font-semibold text-ink-900">Modèle</h2>
          <div className="mt-3 flex flex-col gap-2">
            {TEMPLATES.map((t) => (
              <label key={t.key} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 ${options.template === t.key ? "border-primary-600 bg-primary-50" : "border-mist-200"}`}>
                <input type="radio" name="template" checked={options.template === t.key} onChange={() => change({ template: t.key })} />
                <span>
                  <span className="block text-sm font-medium text-ink-900">{t.name}</span>
                  <span className="block text-xs text-ink-500">{t.text}</span>
                </span>
              </label>
            ))}
          </div>
        </section>

        <section className={`${card} flex flex-col gap-4`}>
          <Field label="Titre du CV" htmlFor="cv-title" hint="Vide : le titre de votre profil">
            <Input id="cv-title" maxLength={120} value={options.title} placeholder={data.defaults.title} onChange={(e) => change({ title: e.target.value })} />
          </Field>
          <Field label="Résumé" htmlFor="cv-summary" hint="Vide : la présentation de votre profil">
            <textarea id="cv-summary" rows={4} maxLength={900} value={options.summary} placeholder={data.defaults.summary} onChange={(e) => change({ summary: e.target.value })} className="w-full rounded-xl border border-mist-200 px-3 py-2 text-sm text-ink-900 outline-none focus:border-primary-600" />
          </Field>
          <label className="flex items-center gap-2 text-sm text-ink-700">
            <input type="checkbox" checked={options.showPhoto} onChange={(e) => change({ showPhoto: e.target.checked })} />
            Afficher la photo (modèle Moderne)
          </label>
          <label className="flex items-center gap-2 text-sm text-ink-700">
            <input type="checkbox" checked={options.showBirthDate} onChange={(e) => change({ showBirthDate: e.target.checked })} />
            Afficher la date de naissance
          </label>
        </section>

        <section className={card}>
          <h2 className="font-display text-base font-semibold text-ink-900">Contenu à afficher</h2>
          {Object.entries(SECTIONS).map(([key, label]) =>
            data.sections[key].length === 0 ? null : (
              <div key={key} className="mt-3">
                <label className="flex items-center gap-2 text-sm font-medium text-ink-900">
                  <input type="checkbox" checked={!options.hidden.includes(key)} onChange={() => toggle(key)} />
                  {label}
                </label>
                {!options.hidden.includes(key) &&
                  data.sections[key].map((item) => (
                    <label key={item.id} className="mt-1 flex items-center gap-2 pl-6 text-sm text-ink-500">
                      <input type="checkbox" checked={!options.hidden.includes(item.id)} onChange={() => toggle(item.id)} />
                      <span className="min-w-0 truncate">{item.label}</span>
                    </label>
                  ))}
              </div>
            )
          )}
          <Link to="/dashboard/etudiant/profil" className="mt-4 inline-block text-sm font-medium text-primary-700 hover:underline">
            Ajouter ou corriger des informations
          </Link>
        </section>
      </div>

      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" icon={Eye} loading={busy === "preview"} onClick={() => run("preview", () => build(options))}>
            Actualiser l'aperçu
          </Button>
          <Button variant="secondary" icon={Save} loading={busy === "save"} onClick={() => run("save", async () => showToast((await cvService.save(options)).message))}>
            Enregistrer
          </Button>
          <Button variant="secondary" icon={FileCheck2} loading={busy === "use"} onClick={confirmUse}>
            Utiliser pour mes candidatures
          </Button>
          <Button icon={Download} loading={busy === "download"} onClick={download}>
            Télécharger le PDF
          </Button>
        </div>
        {preview.stale && <p className="text-sm text-amber-700">Cliquez sur « Actualiser l'aperçu » pour voir vos changements.</p>}
        {preview.url && (
          <>
            {/* Les navigateurs de téléphone n'affichent pas un PDF dans la page. */}
            <a href={preview.url} target="_blank" rel="noreferrer" className="text-sm font-medium text-primary-700 underline md:hidden">
              Ouvrir l'aperçu
            </a>
            <iframe title="Aperçu du CV" src={preview.url} className="hidden h-[80vh] w-full rounded-card border border-mist-200 bg-white md:block" />
          </>
        )}
      </div>

      <ConfirmDialog request={dialog} onClose={() => setDialog(null)} />
      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}
