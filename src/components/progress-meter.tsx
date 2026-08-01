import { useT } from "@/lib/i18n";
import { formatNumber, progressoPercentual } from "@/lib/sadhana";

export function ProgressBar({ feitos, meta }: { feitos: number; meta: number }) {
  const pct = progressoPercentual(feitos, meta);
  const { t, locale } = useT();
  return (
    <div className="space-y-2">
      <div className="h-px w-full bg-border">
        <div
          className="h-px bg-foreground transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="flex items-baseline justify-between text-xs text-muted-foreground">
        <span>
          {t("progress.mantrasOf", {
            done: formatNumber(feitos, locale),
            goal: formatNumber(meta, locale),
          })}
        </span>
        <span className="tabular-nums text-foreground">{pct.toFixed(1)}%</span>
      </div>
    </div>
  );
}

export function ProgressRing({
  feitos,
  meta,
  size = 132,
}: {
  feitos: number;
  meta: number;
  size?: number;
}) {
  const pct = progressoPercentual(feitos, meta);
  const { t } = useT();
  const radius = size / 2 - 6;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={1}
          className="stroke-border"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={1.5}
          strokeLinecap="round"
          className="stroke-foreground transition-all duration-700"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - (pct / 100) * circumference}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-serif text-3xl tabular-nums">{pct.toFixed(0)}%</span>
        <span className="text-[10px] uppercase tracking-widest-sm text-muted-foreground">
          {t("progress.completed")}
        </span>
      </div>
    </div>
  );
}