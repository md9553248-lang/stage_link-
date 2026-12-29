import { useState } from "react";
import Modal from "./Modal";
import Button from "./Button";

function Content({ request, onClose }) {
  const [reason, setReason] = useState("");
  const confirm = () => {
    onClose();
    request.onConfirm(reason.trim());
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={request.title}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button
            variant={request.danger ? "danger" : "primary"}
            disabled={!!request.reasonLabel && !reason.trim()}
            onClick={confirm}
          >
            Confirmer
          </Button>
        </>
      }
    >
      {request.message}
      {request.reasonLabel && (
        <label className="mt-3 block">
          <span className="font-medium text-ink-900">{request.reasonLabel}</span>
          <textarea
            rows={3}
            autoFocus
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="mt-1 w-full rounded-xl border border-mist-200 px-3 py-2 text-ink-900 outline-none focus:border-primary-600"
          />
        </label>
      )}
    </Modal>
  );
}

// request : null, ou { title, message, reasonLabel, danger, onConfirm }
export default function ConfirmDialog({ request, onClose }) {
  return request ? <Content request={request} onClose={onClose} /> : null;
}
