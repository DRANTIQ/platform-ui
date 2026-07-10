import type { FixPriorityItem } from "../types/platform";

const SEVERITY_WEIGHT: Record<string, number> = {
  critical: 100,
  high: 75,
  medium: 50,
  low: 25,
  info: 10,
};

const DEFAULT_TOP_N = 3;

function itemWeight(item: FixPriorityItem): number {
  if (item.risk_score != null && item.risk_score > 0) return item.risk_score;
  return SEVERITY_WEIGHT[item.severity] ?? 40;
}

export function fixTheseLabel(count: number): string {
  if (count <= 0) return "";
  if (count === 1) return "Fix this 1 thing";
  return `Fix these ${count} things`;
}

/** Share of weighted risk addressed by fixing the top N priorities. */
export function estimateRiskReductionPercent(
  priorities: FixPriorityItem[],
  topN = DEFAULT_TOP_N,
): number | null {
  if (priorities.length === 0) return null;
  const top = priorities.slice(0, topN);
  const topWeight = top.reduce((sum, item) => sum + itemWeight(item), 0);
  const totalWeight = priorities.reduce((sum, item) => sum + itemWeight(item), 0);
  if (totalWeight <= 0) return null;
  const pct = Math.round((topWeight / totalWeight) * 100);
  if (pct < 40) return null;
  return Math.min(pct, 95);
}

export function totalFixMinutes(priorities: FixPriorityItem[], topN = DEFAULT_TOP_N): number {
  return priorities
    .slice(0, topN)
    .reduce((sum, item) => sum + (item.estimated_fix_minutes ?? 5), 0);
}

export function todayGuidanceHeadline(
  priorities: FixPriorityItem[],
  totalFindings: number,
): { title: string; subtitle: string } {
  if (totalFindings === 0 || priorities.length === 0) {
    return {
      title: "You're in good shape today",
      subtitle: "No urgent fixes from your latest assessment. Re-run after you change your cloud setup.",
    };
  }
  const n = Math.min(priorities.length, DEFAULT_TOP_N);
  const reduction = estimateRiskReductionPercent(priorities, n);
  const minutes = totalFixMinutes(priorities, n);
  const subtitle =
    reduction != null
      ? `About ${minutes} minutes of work can reduce up to ${reduction}% of your current exposure.`
      : `About ${minutes} minutes of focused fixes will materially improve your posture.`;
  return {
    title: fixTheseLabel(n),
    subtitle,
  };
}
