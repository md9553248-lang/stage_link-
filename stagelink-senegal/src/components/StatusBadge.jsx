import Badge from "./Badge";
import { APPLICATION_STATUSES } from "../data/constants";

export default function StatusBadge({ status }) {
  const conf = APPLICATION_STATUSES[status] || APPLICATION_STATUSES.pending;
  const tone = { neutral: "neutral", accent: "accent", success: "success", danger: "danger" }[conf.tone];
  return (
    <Badge tone={tone}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: conf.dot }} />
      {conf.label}
    </Badge>
  );
}
