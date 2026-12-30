import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, ClipboardCheck } from "lucide-react";
import Badge from "../../components/Badge";
import Button from "../../components/Button";
import ErrorState from "../../components/ErrorState";
import { PageSkeleton } from "../../components/Loading";
import { Select } from "../../components/Input";
import Toast from "../../components/Toast";
import { useToast } from "../../hooks/useToast";
import { formatApiError } from "../../utils/formatApiError";
import * as interviewPrepService from "../../services/interviewPrepService";

const CRITERIA = [
  { key: "clarityScore", label: "Clarté de l'expression", ratingKey: "clarity" },
  { key: "relevanceScore", label: "Pertinence de la réponse", ratingKey: "relevance" },
  { key: "exampleScore", label: "Exemple concret", ratingKey: "example" },
  { key: "structureScore", label: "Structure de la réponse", ratingKey: "structure" },
];

export default function InterviewPracticeSession() {
  const { sessionId } = useParams();
  const { toast, showToast, clearToast } = useToast();
  const [session, setSession] = useState(null);
  const [status, setStatus] = useState("loading");
  const [assessmentDrafts, setAssessmentDrafts] = useState({});
  const [savingAnswerId, setSavingAnswerId] = useState(null);
  const [savingAssessment, setSavingAssessment] = useState(false);
  const [completing, setCompleting] = useState(false);

  const fetchSession = useCallback(() => {
    setStatus("loading");
    interviewPrepService
      .getSession(sessionId)
      .then((result) => {
        setSession(result);
        setStatus("success");
      })
      .catch((error) => setStatus(error.status === 404 ? "notfound" : "error"));
  }, [sessionId]);

  useEffect(() => {
    fetchSession();
  }, [fetchSession]);

  useEffect(() => {
    if (!session) return;
    setAssessmentDrafts(Object.fromEntries(session.answers.map((answer) => [
      answer.id,
      Object.fromEntries(CRITERIA.map(({ key, ratingKey }) => [
        key,
        answer.selfAssessment[ratingKey] ?? "",
      ])),
    ])));
  }, [session]);

  const allAnswered = useMemo(
    () => !!session && session.answers.every((answer) => answer.answer?.trim()),
    [session]
  );
  const allAssessed = useMemo(
    () => !!session && session.answers.every((answer) =>
      CRITERIA.every(({ ratingKey }) => Number.isInteger(answer.selfAssessment[ratingKey]))
    ),
    [session]
  );
  const assessmentDraftReady = useMemo(
    () => !!session && session.answers.every((answer) =>
      CRITERIA.every(({ key }) => {
        const value = Number(assessmentDrafts[answer.id]?.[key]);
        return Number.isInteger(value) && value >= 1 && value <= 5;
      })
    ),
    [assessmentDrafts, session]
  );
  const assessmentDirty = useMemo(
    () => !session || session.answers.some((answer) =>
      CRITERIA.some(({ key, ratingKey }) =>
        Number(assessmentDrafts[answer.id]?.[key]) !== answer.selfAssessment[ratingKey]
      )
    ),
    [assessmentDrafts, session]
  );

  const handleSaveAnswer = async (answerId, answer) => {
    setSavingAnswerId(answerId);
    try {
      const updated = await interviewPrepService.saveAnswer(sessionId, answerId, answer);
      setSession(updated);
      showToast("Réponse enregistrée.");
      return true;
    } catch (error) {
      showToast(formatApiError(error, "Impossible d'enregistrer cette réponse."), "error");
      return false;
    } finally {
      setSavingAnswerId(null);
    }
  };

  const handleSaveAssessment = async (event) => {
    event.preventDefault();
    setSavingAssessment(true);
    try {
      const assessments = session.answers.map((answer) => ({
        answerId: answer.id,
        ...Object.fromEntries(CRITERIA.map(({ key }) => [key, Number(assessmentDrafts[answer.id][key])])),
      }));
      const updated = await interviewPrepService.saveSelfAssessment(sessionId, assessments);
      setSession(updated);
      showToast("Auto-évaluation enregistrée.");
    } catch (error) {
      showToast(formatApiError(error, "Impossible d'enregistrer votre auto-évaluation."), "error");
    } finally {
      setSavingAssessment(false);
    }
  };

  const handleComplete = async () => {
    setCompleting(true);
    try {
      const updated = await interviewPrepService.completeSession(sessionId);
      setSession(updated);
      showToast("Entraînement terminé.");
    } catch (error) {
      showToast(formatApiError(error, "Impossible de terminer cet entraînement."), "error");
    } finally {
      setCompleting(false);
    }
  };

  if (status === "loading") return <PageSkeleton />;
  if (status === "notfound") {
    return (
      <div className="py-12 text-center">
        <h1 className="font-display text-xl font-semibold text-ink-900">Entraînement introuvable</h1>
        <Link className="mt-3 inline-block text-sm font-medium text-primary-700 hover:underline" to="/dashboard/etudiant/preparation-entretiens">
          Retour à la préparation
        </Link>
      </div>
    );
  }
  if (status === "error") {
    return <ErrorState title="Impossible de charger cet entraînement" onRetry={fetchSession} />;
  }

  return (
    <div className="flex flex-col gap-6">
      <Link to="/dashboard/etudiant/preparation-entretiens" className="inline-flex items-center gap-2 text-sm font-medium text-primary-700 hover:underline">
        <ArrowLeft size={16} /> Retour à la préparation
      </Link>

      <header>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-display text-2xl font-semibold text-ink-900">Simulation d'entretien</h1>
          <Badge tone={session.status === "COMPLETED" ? "success" : "neutral"}>
            {session.status === "COMPLETED" ? "Terminée" : "En cours"}
          </Badge>
        </div>
        <p className="mt-1 text-sm text-ink-500">
          {session.domain || "Simulation générale"} · {session.answers.length} questions
        </p>
      </header>

      <section className="flex flex-col gap-4">
        {session.answers.map((answer) => (
          <AnswerCard
            key={answer.id}
            answer={answer}
            readOnly={session.status === "COMPLETED"}
            saving={savingAnswerId === answer.id}
            onSave={handleSaveAnswer}
          />
        ))}
      </section>

      {session.status === "IN_PROGRESS" && !allAnswered && (
        <p className="rounded-xl bg-accent-50 p-4 text-sm text-ink-600">
          Enregistrez une réponse pour chaque question. L'auto-évaluation sera proposée ensuite.
        </p>
      )}

      {allAnswered && (
        <section className="rounded-card border border-mist-200 bg-white p-6 shadow-soft sm:p-8">
          <div className="flex items-center gap-2">
            <ClipboardCheck size={18} className="text-primary-700" />
            <h2 className="font-display text-base font-semibold text-ink-900">Mon auto-évaluation</h2>
          </div>
          <p className="mt-2 text-sm text-ink-500">
            Après vos réponses, notez chaque critère de 1 (à retravailler) à 5 (satisfaisant). Cette évaluation vient uniquement de vous.
          </p>

          {session.status === "IN_PROGRESS" ? (
            <form onSubmit={handleSaveAssessment} className="mt-5 flex flex-col gap-5">
              {session.answers.map((answer) => (
                <fieldset key={answer.id} className="rounded-xl border border-mist-200 p-4">
                  <legend className="px-1 text-sm font-medium text-ink-900">
                    Question {answer.position}
                  </legend>
                  <p className="text-sm text-ink-700">{answer.question}</p>
                  <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                    {CRITERIA.map(({ key, label }) => (
                      <div key={key}>
                        <dt className="mb-1 text-xs font-medium text-ink-600">
                          <label htmlFor={`${answer.id}-${key}`}>{label}</label>
                        </dt>
                        <dd>
                          <Select
                            id={`${answer.id}-${key}`}
                            value={assessmentDrafts[answer.id]?.[key] ?? ""}
                            onChange={(event) => setAssessmentDrafts((current) => ({
                              ...current,
                              [answer.id]: { ...current[answer.id], [key]: event.target.value },
                            }))}
                          >
                            <option value="">Choisir une note</option>
                            {[1, 2, 3, 4, 5].map((score) => <option key={score} value={score}>{score}/5</option>)}
                          </Select>
                        </dd>
                      </div>
                    ))}
                  </dl>
                </fieldset>
              ))}
              <Button type="submit" loading={savingAssessment} disabled={!assessmentDraftReady}>
                Enregistrer mon auto-évaluation
              </Button>
            </form>
          ) : (
            <div className="mt-5 flex flex-col gap-3">
              {session.answers.map((answer) => (
                <div key={answer.id} className="rounded-xl bg-mist-50 p-4">
                  <p className="text-sm font-medium text-ink-900">Question {answer.position}</p>
                  <dl className="mt-2 grid gap-2 text-sm sm:grid-cols-2">
                    {CRITERIA.map(({ key, label, ratingKey }) => (
                      <div key={key} className="flex justify-between gap-2">
                        <dt className="text-ink-500">{label}</dt>
                        <dd className="font-medium text-ink-900">{answer.selfAssessment[ratingKey]}/5</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          )}

          {allAssessed && !assessmentDirty && (
            <div className="mt-5 rounded-xl border border-primary-100 bg-primary-50 p-4">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-primary-800">
                <CheckCircle2 size={17} /> Pistes issues de votre auto-évaluation
              </h3>
              {session.improvementAreas.length > 0 ? (
                <ul className="mt-2 list-inside list-disc text-sm text-primary-800">
                  {session.improvementAreas.map((area) => <li key={area}>{area}</li>)}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-primary-800">Aucun critère noté sous 3/5.</p>
              )}
            </div>
          )}

          {session.status === "IN_PROGRESS" && allAssessed && !assessmentDirty && (
            <Button className="mt-5" loading={completing} onClick={handleComplete}>
              Terminer et conserver dans mon historique
            </Button>
          )}
        </section>
      )}

      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}

function AnswerCard({ answer, readOnly, saving, onSave }) {
  const [value, setValue] = useState(answer.answer || "");
  const [editing, setEditing] = useState(!answer.answer && !readOnly);

  useEffect(() => {
    setValue(answer.answer || "");
    if (answer.answer) setEditing(false);
  }, [answer.id, answer.answer]);

  const save = async () => {
    const saved = await onSave(answer.id, value);
    if (saved) setEditing(false);
  };

  return (
    <article className="rounded-card border border-mist-200 bg-white p-5 shadow-soft sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <Badge tone="primary">Question {answer.position}</Badge>
        {answer.answer && <span className="text-xs text-primary-700">Réponse enregistrée</span>}
      </div>
      <h2 className="mt-3 font-display text-base font-semibold text-ink-900">{answer.question}</h2>

      {editing ? (
        <div className="mt-4 flex flex-col gap-3">
          <label htmlFor={`answer-${answer.id}`} className="text-sm font-medium text-ink-700">Votre réponse</label>
          <textarea
            id={`answer-${answer.id}`}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            maxLength={5000}
            rows={5}
            className="w-full rounded-xl border border-mist-200 bg-white px-3.5 py-2.5 text-sm text-ink-900 outline-none focus:border-primary-600"
          />
          <Button size="sm" className="self-start" loading={saving} disabled={!value.trim()} onClick={save}>
            Enregistrer ma réponse
          </Button>
        </div>
      ) : (
        <>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-ink-700">{answer.answer}</p>
          {!readOnly && (
            <Button className="mt-3" variant="secondary" size="sm" onClick={() => setEditing(true)}>
              Modifier ma réponse
            </Button>
          )}
        </>
      )}

      {answer.answer && (
        <p className="mt-4 rounded-xl bg-mist-50 p-3 text-sm text-ink-600">
          <span className="font-medium text-ink-800">Piste de préparation :</span> {answer.advice}
        </p>
      )}
    </article>
  );
}
