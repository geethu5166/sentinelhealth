import React from "react";
import { Link } from "react-router-dom";
import { Loader2, Radio, ShieldAlert } from "lucide-react";
import { useDetectors, useOverview, useTrainRealtimeBaselines } from "../../lib/api/hooks";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Skeleton } from "../../components/ui/skeleton";
import { PageHeader } from "../../components/ui/page-header";
import { EmptyState } from "../../components/ui/empty-state";
import { ErrorState } from "../../components/ui/error-state";
import { StatusDot } from "../../components/ui/status-dot";
import { formatTimestamp, humanizeKey, severityAccentClass, severityBadgeClass } from "../../lib/utils";

function dataModeLabel(mode?: string) {
  switch (mode) {
    case "realtime_screening":
      return "Realtime screening feeds";
    case "synthetic_demonstration":
      return "Seeded fixture data";
    case "mixed_synthetic_and_observed":
      return "Mixed fixture and observed";
    case "modelled_screening":
      return "Modelled screening feeds";
    case "awaiting_feeds":
      return "Awaiting feed registration";
    default:
      return mode || "Unknown provenance";
  }
}

export const OverviewPage: React.FC = () => {
  const { data, isLoading, error, refetch } = useOverview();
  const { data: detectors } = useDetectors();
  const train = useTrainRealtimeBaselines();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6">
        <Skeleton className="h-16 w-full max-w-xl" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-6xl">
        <ErrorState
          title="Overview data unavailable"
          description="Could not reach the SentinelHealth analytics API."
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const warningCount = data.severity_breakdown.find((s) => s.severity === "warning")?.count || 0;
  const watchCount = data.severity_breakdown.find((s) => s.severity === "watch")?.count || 0;
  const report = train.data;

  return (
    <div className="mx-auto max-w-6xl space-y-10">
      <PageHeader
        title="Surveillance overview"
        description="Open-Meteo training, ensemble baselines, and dual-detector residual monitoring for accountable prevention."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] text-muted-foreground">{dataModeLabel(data.data_mode)}</span>
            <Button
              size="sm"
              onClick={() => train.mutate({ latitude: 21.1458, longitude: 79.0882, lookback_days: 60 })}
              disabled={train.isPending}
            >
              {train.isPending ? (
                <Loader2 className="me-1.5 h-4 w-4 animate-spin" strokeWidth={1.5} />
              ) : (
                <Radio className="me-1.5 h-4 w-4" strokeWidth={1.5} />
              )}
              {train.isPending ? "Training…" : "Train on live weather"}
            </Button>
          </div>
        }
      />

      {/* Compact stats — numbers only, no icon decoration */}
      <section className="grid grid-cols-2 gap-8 border-y border-border py-6 sm:grid-cols-4">
        <div>
          <p className="text-[12px] text-muted-foreground">Active episodes</p>
          <p className="mt-1 font-display text-[1.75rem] font-medium tabular-nums tracking-tight">
            {data.active_alert_count}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {warningCount} warnings · {watchCount} watches
          </p>
        </div>
        <div>
          <p className="text-[12px] text-muted-foreground">Action tasks</p>
          <p className="mt-1 font-display text-[1.75rem] font-medium tabular-nums tracking-tight">
            {data.pending_task_count}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">Pending mitigations</p>
        </div>
        <div>
          <p className="text-[12px] text-muted-foreground">Signal sources</p>
          <p className="mt-1 font-display text-[1.75rem] font-medium tabular-nums tracking-tight">
            {data.sources_online_count}
            <span className="ms-1 text-sm font-normal text-muted-foreground">/ {data.total_sources_count}</span>
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">Within cadence</p>
        </div>
        <div>
          <p className="text-[12px] text-muted-foreground">Detection stack</p>
          <p className="mt-2 text-sm font-medium">Ensemble · EWMA · CUSUM</p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {data.last_update_at ? formatTimestamp(data.last_update_at) : "Awaiting first cycle"}
          </p>
        </div>
      </section>

      {(report || train.isError || detectors) && (
        <Card>
          <CardHeader>
            <CardTitle>Realtime baseline training</CardTitle>
            <CardDescription>
              {detectors?.realtime_source || "Open-Meteo"} · holdout MAE ensemble · screening evidence only
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {train.isError ? (
              <p className="text-xs text-destructive">
                Live weather training unavailable. Retry when the Open-Meteo connector is reachable.
              </p>
            ) : null}
            {report ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div>
                  <p className="text-[11px] text-muted-foreground">Selected model</p>
                  <p className="mt-0.5 font-mono text-sm font-medium">{humanizeKey(report.selected_model)}</p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground">Expected HI max</p>
                  <p className="mt-0.5 font-mono text-sm font-medium tabular-nums">
                    {report.expected_value.toFixed(1)}°C ± {report.standard_error.toFixed(1)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground">Latest observed</p>
                  <p className="mt-0.5 font-mono text-sm font-medium tabular-nums">
                    {report.latest_observed.toFixed(1)}°C
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground">Detectors</p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    <Badge variant={report.ewma_anomaly ? "destructive" : "outline"}>
                      EWMA {report.ewma_anomaly ? "alert" : "ok"}
                    </Badge>
                    <Badge variant={report.cusum_anomaly ? "destructive" : "outline"}>
                      CUSUM {report.cusum_anomaly ? "alert" : "ok"}
                    </Badge>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                Pull the last 60 days of live heat-index history and refit GLM and seasonal baselines against holdout MAE.
              </p>
            )}
            {report ? (
              <p className="font-mono text-[11px] text-muted-foreground">
                n={report.sample_size} · {report.selection_metric}={report.selection_score.toFixed(3)} · trained{" "}
                {formatTimestamp(report.trained_at)}
              </p>
            ) : null}
          </CardContent>
        </Card>
      )}

      {/* Moment: severity-striped episode list */}
      <Card>
        <CardHeader>
          <CardTitle>Active surveillance episodes</CardTitle>
          <CardDescription>
            Time-aligned warnings requiring accountable review under approved site playbooks.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data.active_episodes.length === 0 ? (
            <EmptyState
              icon={ShieldAlert}
              title="No active anomalies"
              description="All monitored areas are within baseline limits."
            />
          ) : (
            <div className="divide-y divide-border">
              {data.active_episodes.map((ep) => (
                <div
                  key={ep.id}
                  className={`flex flex-col justify-between gap-4 border-l-2 py-4 ps-4 sm:flex-row sm:items-center ${severityAccentClass(ep.severity)}`}
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-md border px-2 py-0.5 text-[11px] font-medium capitalize ${severityBadgeClass(ep.severity)}`}>
                        {ep.severity}
                      </span>
                      <span className="text-sm font-medium capitalize tracking-tight">
                        {humanizeKey(ep.hazard)} — {ep.geography_name}
                      </span>
                      <Badge variant="outline" className="capitalize">
                        {humanizeKey(ep.evidence_class)}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      First detected {formatTimestamp(ep.first_detected_at)} · Corroborated signals{" "}
                      {ep.contributing_signal_count}
                    </p>
                  </div>
                  <Link
                    to={`/alerts/${ep.id}`}
                    className="inline-flex h-8 items-center justify-center rounded-[8px] bg-foreground px-3 text-xs font-medium text-background transition-colors hover:bg-foreground/90"
                  >
                    Investigate evidence
                  </Link>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Feed health and freshness</CardTitle>
          <CardDescription>
            Upstream delays, missing indicators, and reporting cadence. Stale feeds degrade confidence.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data.sources.length === 0 ? (
            <EmptyState title="No sources registered" description="Connect feeds to monitor freshness." />
          ) : (
            <ul className="divide-y divide-border">
              {data.sources.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0 pe-2">
                    <p className="truncate text-sm font-medium">{s.name}</p>
                    <p className="text-[11px] capitalize text-muted-foreground">{humanizeKey(s.signal_family)}</p>
                  </div>
                  <div className="text-end">
                    <StatusDot status={s.status || "fresh"} label={`${s.status || "fresh"} (${s.freshness_minutes}m)`} />
                    <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">Cadence {s.threshold_minutes}m</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
