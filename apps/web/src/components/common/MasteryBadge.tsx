import type { ConfidenceLevel, MasteryBand } from '../../types/api';

const BAND_CONFIG: Record<
  MasteryBand,
  { label: string; classes: string }
> = {
  UNASSESSED: {
    label: 'Unassessed',
    classes: 'bg-slate-100 text-slate-600 border-slate-200',
  },
  FOUNDATIONAL_REVISION: {
    label: 'Foundational Revision',
    classes: 'bg-red-50 text-red-700 border-red-200',
  },
  DEVELOPING: {
    label: 'Developing',
    classes: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  PROFICIENT: {
    label: 'Proficient',
    classes: 'bg-blue-50 text-oryn-blue border-blue-200',
  },
  STRONG: {
    label: 'Strong',
    classes: 'bg-green-50 text-oryn-green border-green-200',
  },
};

export function MasteryBadge({
  band,
  score,
}: {
  band: MasteryBand;
  score?: number | null;
}) {
  const cfg = BAND_CONFIG[band] ?? BAND_CONFIG.UNASSESSED;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${cfg.classes}`}
    >
      <span>{cfg.label}</span>
      {score !== null && score !== undefined && (
        <span className="font-semibold">{score}%</span>
      )}
    </span>
  );
}

export function ConfidenceBadge({
  confidence,
  evidenceCount,
}: {
  confidence: ConfidenceLevel;
  evidenceCount: number;
}) {
  const label =
    confidence === 'NONE'
      ? 'No evidence yet'
      : `${confidence.charAt(0) + confidence.slice(1).toLowerCase()} confidence (${evidenceCount} item${evidenceCount === 1 ? '' : 's'})`;

  return (
    <span className="inline-flex items-center text-xs text-oryn-slate">
      {label}
    </span>
  );
}
