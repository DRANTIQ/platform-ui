import { Link } from "react-router-dom";
import {
  estimateRiskReductionPercent,
  todayGuidanceHeadline,
  totalFixMinutes,
} from "../../lib/customerGuidance";
import { copy } from "../../lib/productCopy";
import type { FixPriorityItem } from "../../types/platform";
import { PriorityFixList } from "./PriorityFixList";
import { ScoreRing } from "./SeverityBadge";

type TodayGuidanceCardProps = {
  priorities: FixPriorityItem[];
  scanId: string;
  totalFindings: number;
  score?: number | null;
  reportHref?: string;
  topN?: number;
};

export function TodayGuidanceCard({
  priorities,
  scanId,
  totalFindings,
  score = null,
  reportHref,
  topN = 3,
}: TodayGuidanceCardProps) {
  const hasWork = totalFindings > 0 && priorities.length > 0;
  const { title, subtitle } = todayGuidanceHeadline(priorities, totalFindings);
  const fixCount = Math.min(priorities.length, topN);
  const reduction = estimateRiskReductionPercent(priorities, fixCount);
  const minutes = totalFixMinutes(priorities, fixCount);

  if (!hasWork) {
    return (
      <section className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">{copy.today}</p>
        <h2 className="mt-2 text-2xl font-bold text-slate-900">{title}</h2>
        <p className="mt-2 max-w-2xl text-slate-600">{subtitle}</p>
        {score != null && (
          <div className="mt-6 flex items-center gap-4">
            <ScoreRing score={score} size="md" />
            <p className="text-sm text-slate-500">{copy.overallSecurityScore}</p>
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-gradient-to-br from-indigo-50/80 to-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-indigo-700">{copy.today}</p>
          <h2 className="mt-2 text-2xl font-bold text-slate-900">{title}</h2>
          {reduction != null && (
            <p className="mt-3 text-lg font-medium text-slate-800">
              <span className="text-indigo-600">↓</span> {copy.reduceRiskUpTo(reduction)}
            </p>
          )}
          <p className="mt-2 text-sm text-slate-600">{subtitle}</p>
          <p className="mt-2 text-xs text-slate-500">
            {copy.guidanceFootnote(fixCount, minutes, totalFindings)}
          </p>
        </div>
        {score != null && (
          <div className="flex flex-col items-center gap-1">
            <ScoreRing score={score} size="md" />
            <p className="text-xs font-medium text-slate-500">{copy.overallSecurityScore}</p>
          </div>
        )}
      </div>

      <div className="mt-6">
        <PriorityFixList
          items={priorities}
          scanId={scanId}
          limit={topN}
          showRank={false}
          compact
        />
      </div>

      {reportHref && (
        <p className="mt-4 text-sm">
          <Link to={reportHref} className="font-medium text-indigo-600 hover:underline">
            {copy.viewFullReport} →
          </Link>
        </p>
      )}
    </section>
  );
}
