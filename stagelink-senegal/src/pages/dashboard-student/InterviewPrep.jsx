import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen, ClipboardCheck, Play, RotateCcw } from "lucide-react";
import Badge from "../../components/Badge";
import Button from "../../components/Button";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import { PageSkeleton } from "../../components/Loading";
import Pagination from "../../components/Pagination";
import { Select } from "../../components/Input";
import Toast from "../../components/Toast";
import { useToast } from "../../hooks/useToast";
import * as domainService from "../../services/domainService";
import * as interviewPrepService from "../../services/interviewPrepService";
import { formatApiError } from "../../utils/formatApiError";

export default function InterviewPrep() {
  const navigate = useNavigate();
  const { toast, showToast, clearToast } = useToast();
  const [domains, setDomains] = useState([]);
  const [domainId, setDomainId] = useState("");
  const [questions, setQuestions] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyPagination, setHistoryPagination] = useState(null);
  const [domainsState, setDomainsState] = useState("loading");
  const [questionsState, setQuestionsState] = useState("loading");
  const [historyState, setHistoryState] = useState("loading");
  const [starting, setStarting] = useState(false);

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

  const fetchQuestions = useCallback(() => {
    setQuestionsState("loading");
    interviewPrepService
      .listQuestions(domainId ? { domainId } : {})
      .then((result) => {
        setQuestions(result);
        setQuestionsState("success");
      })
      .catch(() => setQuestionsState("error"));
  }, [domainId]);

  const fetchHistory = useCallback(() => {
    setHistoryState("loading");
    interviewPrepService
      .listSessions({ page: historyPage, limit: 10 })
      .then((result) => {
        setSessions(result.data);
        setHistoryPagination(result.pagination);
        setHistoryState("success");
      })
      .catch(() => setHistoryState("error"));
  }, [historyPage]);

  useEffect(fetchDomains, [fetchDomains]);
  useEffect(fetchQuestions, [fetchQuestions]);
  useEffect(fetchHistory, [fetchHistory]);

  const handleStart = async () => {
    setStarting(true);
    try {
      const session = await interviewPrepService.startSession(domainId || null);
      navigate(`/dashboard/etudiant/preparation-entretiens/session/${session.id}`);
    } catch (error) {
      showToast(formatApiError(error, "Impossible de démarrer la simulation."), "error");
    } finally {
      setStarting(false);
    }
  };

  if (domainsState === "loading" && questionsState === "loading" && historyState === "loading") {
    return <PageSkeleton />;
  }

  return (
    <div className="flex flex-col gap-8">
      <header>
        <h1 className="font-display text-2xl font-semibold text-ink-900">Préparer mes entretiens</h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-500">
          Entraînez-vous à répondre, puis évaluez vous-même la clarté et la structure de vos réponses.
          Les conseils sont des pistes de préparation, pas une correction automatique.
        </p>
      </header>

      <section className="rounded-card border border-mist-200 bg-white p-6 shadow-soft sm:p-8">
        <div className="flex items-center gap-2">
          <Play size={18} className="text-primary-700" />
          <h2 className="font-display text-base font-semibold text-ink-900">Démarrer une simulation</h2>
        </div>
        <p className="mt-2 text-sm text-ink-500">
          Une session comprend cinq questions. Choisissez un domaine pour inclure une question spécifique, ou gardez la simulation générale.
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <Select
            aria-label="Domaine de la simulation"
            value={domainId}
            onChange={(event) => setDomainId(event.target.value)}
            disabled={domainsState !== "success"}
          >
            <option value="">Simulation générale</option>
            {domains.map((domain) => <option key={domain.id} value={domain.id}>{domain.name}</option>)}
          </Select>
          <Button icon={Play} loading={starting} onClick={handleStart}>
            Commencer
          </Button>
        </div>
        {domainsState === "error" && (
          <div className="mt-4">
            <ErrorState title="Impossible de charger les domaines" onRetry={fetchDomains} />
          </div>
        )}
      </section>

      <section className="rounded-card border border-mist-200 bg-white p-6 shadow-soft sm:p-8">
        <div className="flex items-center gap-2">
          <BookOpen size={18} className="text-primary-700" />
          <h2 className="font-display text-base font-semibold text-ink-900">Questions et conseils</h2>
        </div>
        <p className="mt-1 text-sm text-ink-500">
          Explorez les questions fréquentes et celles du domaine sélectionné.
        </p>
        {questionsState === "loading" && <p className="mt-4 text-sm text-ink-500">Chargement des questions…</p>}
        {questionsState === "error" && (
          <div className="mt-4">
            <ErrorState title="Impossible de charger les questions" onRetry={fetchQuestions} />
          </div>
        )}
        {questionsState === "success" && (questions.length === 0 ? (
          <EmptyState title="Aucune question active pour le moment" />
        ) : (
          <div className="mt-4 flex flex-col gap-3">
            {questions.map((question) => (
              <article key={question.id} className="rounded-xl border border-mist-200 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={question.type === "FREQUENT" ? "primary" : "accent"}>
                    {question.type === "FREQUENT" ? "Question fréquente" : question.domain?.name || "Question par domaine"}
                  </Badge>
                </div>
                <h3 className="mt-2 text-sm font-medium text-ink-900">{question.question}</h3>
                <p className="mt-2 text-sm text-ink-500"><span className="font-medium text-ink-700">Piste :</span> {question.advice}</p>
              </article>
            ))}
          </div>
        ))}
      </section>

      <section className="rounded-card border border-mist-200 bg-white p-6 shadow-soft sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ClipboardCheck size={18} className="text-primary-700" />
            <h2 className="font-display text-base font-semibold text-ink-900">Historique des entraînements</h2>
          </div>
          <Button variant="secondary" size="sm" icon={RotateCcw} onClick={fetchHistory}>Actualiser</Button>
        </div>
        {historyState === "loading" && <p className="mt-4 text-sm text-ink-500">Chargement de l'historique…</p>}
        {historyState === "error" && (
          <div className="mt-4">
            <ErrorState title="Impossible de charger l'historique" onRetry={fetchHistory} />
          </div>
        )}
        {historyState === "success" && (sessions.length === 0 ? (
          <p className="mt-4 text-sm text-ink-500">Vos entraînements terminés ou en cours apparaîtront ici.</p>
        ) : (
          <ul className="mt-4 divide-y divide-mist-100">
            {sessions.map((session) => (
              <li key={session.id} className="flex flex-col gap-3 py-4 first:pt-0 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium text-ink-900">{session.domain || "Simulation générale"}</p>
                    <Badge tone={session.status === "COMPLETED" ? "success" : "neutral"}>
                      {session.status === "COMPLETED" ? "Terminée" : "En cours"}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-ink-400">
                    {new Date(session.createdAt).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" })}
                    {" · "}{session.answeredCount}/{session.questionCount} réponses
                  </p>
                  {session.improvementAreas.length > 0 && (
                    <p className="mt-1 text-xs text-ink-500">À retravailler : {session.improvementAreas.join(", ")}</p>
                  )}
                </div>
                <Button as={Link} to={`/dashboard/etudiant/preparation-entretiens/session/${session.id}`} variant="secondary" size="sm">
                  {session.status === "COMPLETED" ? "Consulter" : "Reprendre"}
                </Button>
              </li>
            ))}
          </ul>
        ))}
        {historyState === "success" && (
          <Pagination
            page={historyPage}
            totalPages={historyPagination?.pages || 0}
            onChange={setHistoryPage}
          />
        )}
      </section>
      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}
