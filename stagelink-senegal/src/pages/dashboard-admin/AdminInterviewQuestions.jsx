import { useCallback, useEffect, useState } from "react";
import { MessageSquarePlus, Search } from "lucide-react";
import Badge from "../../components/Badge";
import Button from "../../components/Button";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import { PageSkeleton } from "../../components/Loading";
import Modal from "../../components/Modal";
import Pagination from "../../components/Pagination";
import Toast from "../../components/Toast";
import { Field, Input, Select } from "../../components/Input";
import { useToast } from "../../hooks/useToast";
import * as adminService from "../../services/adminService";
import * as domainService from "../../services/domainService";
import { formatApiError } from "../../utils/formatApiError";

const EMPTY_FORM = {
  type: "FREQUENT",
  domainId: "",
  question: "",
  advice: "",
  displayOrder: 0,
  isActive: true,
};

export default function AdminInterviewQuestions() {
  const [domains, setDomains] = useState([]);
  const [domainsState, setDomainsState] = useState("loading");
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [type, setType] = useState("");
  const [domainId, setDomainId] = useState("");
  const [isActive, setIsActive] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [state, setState] = useState("loading");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const { toast, showToast, clearToast } = useToast();

  const fetchDomains = useCallback(() => {
    setDomainsState("loading");
    domainService
      .getDomains()
      .then((result) => {
        setDomains(result);
        setDomainsState("success");
      })
      .catch(() => setDomainsState("error"));
  }, []);

  const fetchData = useCallback(() => {
    setState("loading");
    adminService
      .getInterviewQuestions({
        page,
        limit: 20,
        search: submittedSearch,
        type,
        domainId,
        isActive,
      })
      .then((result) => {
        setData(result);
        setState("success");
      })
      .catch(() => setState("error"));
  }, [domainId, isActive, page, submittedSearch, type]);

  useEffect(fetchDomains, [fetchDomains]);
  useEffect(fetchData, [fetchData]);

  const openCreateDialog = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setDialogOpen(true);
  };

  const openEditDialog = (question) => {
    setEditingId(question.id);
    setForm({
      type: question.type,
      domainId: question.domainId || "",
      question: question.question,
      advice: question.advice,
      displayOrder: question.displayOrder,
      isActive: question.isActive,
    });
    setDialogOpen(true);
  };

  const handleSearch = () => {
    setPage(1);
    setSubmittedSearch(search.trim());
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        domainId: form.type === "DOMAIN" ? form.domainId : null,
        displayOrder: Number(form.displayOrder),
      };
      if (editingId) await adminService.updateInterviewQuestion(editingId, payload);
      else await adminService.createInterviewQuestion(payload);
      showToast(editingId ? "Question mise à jour." : "Question créée.");
      setDialogOpen(false);
      fetchData();
    } catch (error) {
      showToast(formatApiError(error, "Impossible d'enregistrer cette question."), "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (question) => {
    try {
      await adminService.setInterviewQuestionActive(question.id, !question.isActive);
      showToast(question.isActive ? "Question désactivée." : "Question activée.");
      fetchData();
    } catch (error) {
      showToast(formatApiError(error, "Impossible de modifier cette question."), "error");
    }
  };

  if (state === "loading" && !data) return <PageSkeleton />;
  if (state === "error" && !data) {
    return <ErrorState title="Impossible de charger les questions d'entretien" onRetry={fetchData} />;
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink-900">Questions d'entretien</h1>
          <p className="mt-1 text-sm text-ink-500">Les conseils sont des contenus éditoriaux, pas des corrections automatiques.</p>
        </div>
        <Button icon={MessageSquarePlus} onClick={openCreateDialog}>Ajouter une question</Button>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Input
          icon={Search}
          placeholder="Rechercher une question ou un conseil"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onKeyDown={(event) => event.key === "Enter" && handleSearch()}
        />
        <Select value={type} onChange={(event) => { setType(event.target.value); setPage(1); }}>
          <option value="">Tous les types</option>
          <option value="FREQUENT">Questions fréquentes</option>
          <option value="DOMAIN">Par domaine</option>
        </Select>
        <Select value={domainId} onChange={(event) => { setDomainId(event.target.value); setPage(1); }}>
          <option value="">Tous les domaines</option>
          {domains.map((domain) => <option key={domain.id} value={domain.id}>{domain.name}</option>)}
        </Select>
        <Select value={isActive} onChange={(event) => { setIsActive(event.target.value); setPage(1); }}>
          <option value="">Actives et désactivées</option>
          <option value="true">Actives</option>
          <option value="false">Désactivées</option>
        </Select>
      </div>
      <Button icon={Search} className="self-start" onClick={handleSearch}>Rechercher</Button>

      {domainsState === "error" && (
        <ErrorState title="Impossible de charger les domaines" onRetry={fetchDomains} />
      )}
      {state === "error" && data && (
        <ErrorState title="Impossible d'actualiser les questions" onRetry={fetchData} />
      )}
      {state === "loading" && data && <p className="text-sm text-ink-500">Actualisation…</p>}
      {state !== "loading" && data && (data.data.length === 0 ? (
        <EmptyState title="Aucune question ne correspond à ces filtres" />
      ) : (
        <div className="flex flex-col gap-3">
          {data.data.map((question) => (
            <article key={question.id} className="rounded-card border border-mist-200 bg-white p-5 shadow-soft">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={question.type === "FREQUENT" ? "primary" : "accent"}>
                    {question.type === "FREQUENT" ? "Fréquente" : question.domain?.name || "Domaine inactif"}
                  </Badge>
                  <Badge tone={question.isActive ? "success" : "neutral"}>
                    {question.isActive ? "Active" : "Désactivée"}
                  </Badge>
                </div>
                <span className="text-xs text-ink-400">Ordre : {question.displayOrder}</span>
              </div>
              <h2 className="mt-3 text-sm font-semibold text-ink-900">{question.question}</h2>
              <p className="mt-2 text-sm text-ink-500"><span className="font-medium text-ink-700">Conseil :</span> {question.advice}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" onClick={() => openEditDialog(question)}>Modifier</Button>
                <Button size="sm" variant={question.isActive ? "danger" : "secondary"} onClick={() => toggleActive(question)}>
                  {question.isActive ? "Désactiver" : "Réactiver"}
                </Button>
              </div>
            </article>
          ))}
        </div>
      ))}

      <Pagination page={page} totalPages={data?.pagination?.pages || 0} onChange={setPage} />

      <Modal
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={editingId ? "Modifier une question" : "Ajouter une question"}
        footer={(
          <>
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>Annuler</Button>
            <Button loading={saving} type="submit" form="interview-question-form">
              Enregistrer
            </Button>
          </>
        )}
      >
        <form id="interview-question-form" onSubmit={handleSave} className="flex flex-col gap-4">
          <Field label="Type de question">
            <Select
              value={form.type}
              onChange={(event) => {
                const nextType = event.target.value;
                setForm((current) => ({
                  ...current,
                  type: nextType,
                  domainId: nextType === "DOMAIN" ? (current.domainId || domains[0]?.id || "") : "",
                }));
              }}
            >
              <option value="FREQUENT">Question fréquente</option>
              <option value="DOMAIN">Question par domaine</option>
            </Select>
          </Field>
          {form.type === "DOMAIN" && (
            <Field label="Domaine">
              <Select
                required
                value={form.domainId}
                onChange={(event) => setForm({ ...form, domainId: event.target.value })}
                disabled={domainsState !== "success"}
              >
                <option value="">Choisir un domaine</option>
                {domains.map((domain) => <option key={domain.id} value={domain.id}>{domain.name}</option>)}
              </Select>
            </Field>
          )}
          <Field label="Question">
            <textarea
              required
              minLength={5}
              maxLength={1000}
              rows={3}
              value={form.question}
              onChange={(event) => setForm({ ...form, question: event.target.value })}
              className="w-full rounded-xl border border-mist-200 bg-white px-3.5 py-2.5 text-sm text-ink-900 outline-none focus:border-primary-600"
            />
          </Field>
          <Field label="Conseil pour répondre">
            <textarea
              required
              minLength={5}
              maxLength={3000}
              rows={4}
              value={form.advice}
              onChange={(event) => setForm({ ...form, advice: event.target.value })}
              className="w-full rounded-xl border border-mist-200 bg-white px-3.5 py-2.5 text-sm text-ink-900 outline-none focus:border-primary-600"
            />
          </Field>
          <Field label="Ordre d'affichage">
            <Input
              type="number"
              min="0"
              required
              value={form.displayOrder}
              onChange={(event) => setForm({ ...form, displayOrder: event.target.value })}
            />
          </Field>
          <label className="flex items-center gap-2 text-sm text-ink-700">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(event) => setForm({ ...form, isActive: event.target.checked })}
              className="h-4 w-4 accent-primary-700"
            />
            Question active et visible aux étudiants
          </label>
        </form>
      </Modal>
      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}
