import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ChevronLeft, MessageSquare, Send } from "lucide-react";
import Button from "../components/Button";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import { PageSkeleton } from "../components/Loading";
import { useAuth } from "../context/AuthContext";
import { usePolling } from "../hooks/usePolling";
import * as messageService from "../services/messageService";
import { formatApiError } from "../utils/formatApiError";

const when = (date) =>
  new Date(date).toLocaleString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

const merge = (old, incoming) =>
  [...new Map([...old, ...incoming].map((m) => [m.id, m])).values()].sort((a, b) =>
    a.createdAt.localeCompare(b.createdAt)
  );

function Thread({ id, base, onActivity }) {
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const end = useRef(null);

  const refresh = async () => {
    try {
      const data = await messageService.getConversation(id);
      if (!conversation) setHasMore(data.hasMore);
      setConversation(data);
      setMessages((old) => merge(old, data.messages));
      setLoadError("");
      if (data.messages.some((m) => !m.mine && !m.readAt)) {
        await messageService.markRead(id);
        window.dispatchEvent(new Event("messages:read"));
        onActivity();
      }
    } catch (err) {
      setLoadError(formatApiError(err, "Impossible de charger la conversation."));
    }
  };
  usePolling(refresh, 10000, id);

  // On descend seulement quand un nouveau message arrive, pas en chargeant l'historique.
  const lastId = messages[messages.length - 1]?.id;
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [lastId]);

  const loadOlder = async () => {
    try {
      const data = await messageService.getConversation(id, messages[0].createdAt);
      setMessages((old) => merge(old, data.messages));
      setHasMore(data.hasMore);
    } catch (err) {
      setError(formatApiError(err, "Impossible de charger l'historique."));
    }
  };

  const submit = async (e) => {
    e?.preventDefault();
    if (!draft.trim() || sending) return;
    setSending(true);
    setError("");
    try {
      const message = await messageService.send(id, draft.trim());
      setMessages((old) => merge(old, [message]));
      setDraft("");
      onActivity();
    } catch (err) {
      setError(formatApiError(err, "Message non envoyé."));
    } finally {
      setSending(false);
    }
  };

  if (!conversation) {
    return loadError ? <ErrorState title={loadError} onRetry={refresh} /> : <PageSkeleton />;
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex items-center gap-3 border-b border-mist-200 px-4 py-3">
        <Link to={base} className="text-ink-500 md:hidden" aria-label="Retour aux conversations">
          <ChevronLeft size={20} />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-ink-900">{conversation.name}</p>
          <p className="truncate text-xs text-ink-500">{conversation.title}</p>
        </div>
        <Link to={`/applications/${id}`} className="shrink-0 text-xs font-medium text-primary-700 hover:underline">
          Voir la candidature
        </Link>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-4">
        {hasMore && (
          <button type="button" onClick={loadOlder} className="mx-auto mb-4 block text-xs font-medium text-primary-700 hover:underline">
            Messages plus anciens
          </button>
        )}
        {messages.length === 0 && (
          <p className="py-8 text-center text-sm text-ink-500">Aucun message pour le moment.</p>
        )}
        <ul className="flex flex-col gap-3">
          {messages.map((m) => (
            <li key={m.id} className={`flex flex-col ${m.mine ? "items-end" : "items-start"}`}>
              <p
                className={`max-w-[80%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2 text-sm ${
                  m.mine ? "bg-primary-700 text-white" : "bg-mist text-ink-900"
                }`}
              >
                {m.body}
              </p>
              <span className="mt-1 text-[11px] text-ink-300">
                {when(m.createdAt)}
                {m.mine && (m.readAt ? " · Lu" : " · Envoyé")}
              </span>
            </li>
          ))}
        </ul>
        <div ref={end} />
      </div>

      {(error || loadError) && <p className="px-4 pb-2 text-sm text-danger-500">{error || loadError}</p>}
      {conversation.canWrite ? (
        <form onSubmit={submit} className="flex items-end gap-2 border-t border-mist-200 p-3">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) submit(e);
            }}
            rows={2}
            maxLength={2000}
            placeholder="Écrivez votre message…"
            aria-label="Votre message"
            className="flex-1 resize-none rounded-xl border border-mist-200 px-3 py-2 text-sm text-ink-900 outline-none focus:border-primary-600"
          />
          <Button type="submit" icon={Send} loading={sending} disabled={!draft.trim()}>
            Envoyer
          </Button>
        </form>
      ) : (
        <p className="border-t border-mist-200 p-4 text-center text-sm text-ink-500">
          {conversation.withdrawn
            ? "La candidature a été retirée : la conversation est fermée."
            : "Votre rôle permet uniquement la lecture."}
        </p>
      )}
    </div>
  );
}

export default function Messages() {
  const { applicationId } = useParams();
  const { user } = useAuth();
  const base = `/dashboard/${user.role === "STUDENT" ? "etudiant" : "entreprise"}/messages`;
  const [conversations, setConversations] = useState(null);
  const [failed, setFailed] = useState(false);

  const load = () =>
    messageService
      .listConversations()
      .then((data) => {
        setConversations(data);
        setFailed(false);
      })
      .catch(() => setFailed(true));
  usePolling(load, 30000);

  if (!conversations) {
    return failed ? <ErrorState title="Impossible de charger les messages" onRetry={load} /> : <PageSkeleton />;
  }
  if (!applicationId && conversations.length === 0) {
    return (
      <EmptyState
        icon={MessageSquare}
        title="Aucune conversation"
        description="Ouvrez une candidature puis cliquez sur « Envoyer un message » pour démarrer."
      />
    );
  }

  return (
    <div className="grid h-[75vh] grid-cols-1 overflow-hidden rounded-card border border-mist-200 bg-white shadow-soft md:grid-cols-[280px_1fr]">
      <ul className={`min-h-0 overflow-y-auto border-mist-200 md:block md:border-r ${applicationId ? "hidden" : ""}`}>
        {conversations.map((c) => (
          <li key={c.applicationId}>
            <Link
              to={`${base}/${c.applicationId}`}
              className={`block border-b border-mist-200 px-4 py-3 hover:bg-mist ${
                c.applicationId === applicationId ? "bg-primary-50" : ""
              }`}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-medium text-ink-900">{c.name}</span>
                {c.unread > 0 && (
                  <span className="rounded-full bg-primary-700 px-2 text-xs font-semibold text-white">{c.unread}</span>
                )}
              </span>
              <span className="block truncate text-xs text-ink-500">{c.title}</span>
              <span className={`block truncate text-xs ${c.unread ? "font-semibold text-ink-900" : "text-ink-300"}`}>
                {c.lastMessage}
              </span>
              <span className="block text-[11px] text-ink-300">{when(c.lastAt)}</span>
            </Link>
          </li>
        ))}
      </ul>
      <section className={`min-h-0 ${applicationId ? "" : "hidden md:block"}`}>
        {applicationId ? (
          <Thread key={applicationId} id={applicationId} base={base} onActivity={load} />
        ) : (
          <p className="flex h-full items-center justify-center text-sm text-ink-500">Choisissez une conversation.</p>
        )}
      </section>
    </div>
  );
}
