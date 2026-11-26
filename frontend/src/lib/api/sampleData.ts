/**
 * Sample (offline) payloads for when no FastAPI backend is reachable —
 * e.g. the Cursor-hosted frontend at apps.grok.bot.
 * Labeled as sample screening data only; not live surveillance.
 */

import type {
  AlertDetail,
  AlertSummary,
  GeographyInfo,
  OverviewData,
  SignalRecord,
  TaskSummary,
  UserInfo,
} from "./types";

const TENANT = "tenant-sample-dhanpur";
const GEO_ID = "geo-sample-dhanpur";
const ALERT_ID = "alert-sample-heat-001";
const ALERT_ID_B = "alert-sample-heat-002";
const NOW = new Date().toISOString();
const DAY = 24 * 60 * 60 * 1000;

export const SAMPLE_DATA_MODE = "sample";

export const SAMPLE_PROFILES: Record<string, UserInfo> = {
  "safety@demo.local": {
    id: "sample-user-safety",
    email: "safety@demo.local",
    display_name: "Vikram Patel",
    external_id: "sample-sub-safety",
    is_active: true,
    current_tenant_id: TENANT,
    current_role: "workplace_safety_manager",
    memberships: [
      {
        id: "mem-sample-safety",
        tenant_id: TENANT,
        tenant_name: "Dhanpur District Health Authority",
        tenant_slug: "district_health_authority",
        role: "workplace_safety_manager",
        is_active: true,
      },
    ],
  },
  "analyst@demo.local": {
    id: "sample-user-analyst",
    email: "analyst@demo.local",
    display_name: "Dr. Ananya Sharma",
    external_id: "sample-sub-analyst",
    is_active: true,
    current_tenant_id: TENANT,
    current_role: "public_health_analyst",
    memberships: [
      {
        id: "mem-sample-analyst",
        tenant_id: TENANT,
        tenant_name: "Dhanpur District Health Authority",
        tenant_slug: "district_health_authority",
        role: "public_health_analyst",
        is_active: true,
      },
    ],
  },
  "ohanalyst@demo.local": {
    id: "sample-user-oh",
    email: "ohanalyst@demo.local",
    display_name: "Rajesh Kumar",
    external_id: "sample-sub-oh",
    is_active: true,
    current_tenant_id: TENANT,
    current_role: "occupational_health_analyst",
    memberships: [
      {
        id: "mem-sample-oh",
        tenant_id: TENANT,
        tenant_name: "Dhanpur District Health Authority",
        tenant_slug: "district_health_authority",
        role: "occupational_health_analyst",
        is_active: true,
      },
    ],
  },
  "privacy@demo.local": {
    id: "sample-user-privacy",
    email: "privacy@demo.local",
    display_name: "Meera Iyer",
    external_id: "sample-sub-privacy",
    is_active: true,
    current_tenant_id: TENANT,
    current_role: "privacy_officer",
    memberships: [
      {
        id: "mem-sample-privacy",
        tenant_id: TENANT,
        tenant_name: "Dhanpur District Health Authority",
        tenant_slug: "district_health_authority",
        role: "privacy_officer",
        is_active: true,
      },
    ],
  },
};

export const sampleOverview: OverviewData = {
  active_alert_count: 2,
  severity_breakdown: [
    { severity: "advisory", count: 0 },
    { severity: "watch", count: 1 },
    { severity: "warning", count: 1 },
    { severity: "critical", count: 0 },
    { severity: "emergency", count: 0 },
  ],
  pending_task_count: 1,
  sources_online_count: 2,
  total_sources_count: 2,
  last_update_at: NOW,
  data_mode: SAMPLE_DATA_MODE,
  active_episodes: [
    {
      id: ALERT_ID,
      hazard: "heat_illness",
      severity: "warning",
      evidence_class: "corroborated_health_warning",
      status: "new",
      geography_name: "Dhanpur District",
      target_period_start: new Date(Date.now() - 2 * DAY).toISOString(),
      target_period_end: new Date(Date.now() + DAY).toISOString(),
      first_detected_at: new Date(Date.now() - DAY).toISOString(),
      contributing_signal_count: 4,
    },
    {
      id: ALERT_ID_B,
      hazard: "heat_illness",
      severity: "watch",
      evidence_class: "safety_escalation",
      status: "acknowledged",
      geography_name: "Dhanpur District",
      target_period_start: new Date(Date.now() - 3 * DAY).toISOString(),
      target_period_end: new Date(Date.now() + DAY).toISOString(),
      first_detected_at: new Date(Date.now() - 2 * DAY).toISOString(),
      contributing_signal_count: 2,
    },
  ],
  sources: [
    {
      id: "src-sample-env",
      name: "Open-Meteo heat index (sample)",
      signal_family: "environmental",
      status: "online",
      freshness_minutes: 18,
      threshold_minutes: 120,
      last_received_at: NOW,
    },
    {
      id: "src-sample-clinic",
      name: "District OPD heat presentations (sample)",
      signal_family: "clinical_service",
      status: "online",
      freshness_minutes: 45,
      threshold_minutes: 360,
      last_received_at: NOW,
    },
  ],
};

const episodeA = sampleOverview.active_episodes[0]!;
const episodeB = sampleOverview.active_episodes[1]!;

const sampleAlertA: AlertSummary = {
  id: ALERT_ID,
  tenant_id: TENANT,
  hazard: "heat_illness",
  evidence_class: "corroborated_health_warning",
  severity: "warning",
  status: "new",
  geography_id: GEO_ID,
  geography_name: "Dhanpur District",
  target_period_start: episodeA.target_period_start,
  target_period_end: episodeA.target_period_end,
  first_detected_at: episodeA.first_detected_at,
  episode_key: "heat:dhanpur:2026-w47",
  responsible_role: "public_health_analyst",
  evidence_score: 0.78,
  suppression_status: "released",
  created_at: episodeA.first_detected_at,
};

const sampleAlertB: AlertSummary = {
  id: ALERT_ID_B,
  tenant_id: TENANT,
  hazard: "heat_illness",
  evidence_class: "safety_escalation",
  severity: "watch",
  status: "acknowledged",
  geography_id: GEO_ID,
  geography_name: "Dhanpur District",
  workplace_id: "wp-sample-lakshmi",
  workplace_name: "Lakshmi Steel Works",
  target_period_start: episodeB.target_period_start,
  target_period_end: episodeB.target_period_end,
  first_detected_at: episodeB.first_detected_at,
  episode_key: "heat:lakshmi:2026-w47",
  responsible_role: "workplace_safety_manager",
  evidence_score: 0.62,
  suppression_status: "released",
  created_at: episodeB.first_detected_at,
};

export const sampleAlerts: AlertSummary[] = [sampleAlertA, sampleAlertB];

export const sampleAlertDetails: Record<string, AlertDetail> = {
  [ALERT_ID]: {
    ...sampleAlertA,
    recommended_action:
      "Activate district heat advisory: hydrate messaging, shaded rest guidance, and OPD surge watch for next 48 hours.",
    evidences: [
      {
        id: "ev-1",
        signal_family: "environmental",
        metric_code: "heat_index_c",
        observed_value: 41.2,
        expected_value: 36.4,
        excess: 4.8,
        standardised_residual: 2.4,
        prediction_interval_lower: 33.1,
        prediction_interval_upper: 38.8,
        ewma_value: 39.6,
        ewma_threshold: 38.2,
        data_label: "sample",
        model_type: "ensemble",
        model_version: "sample-1",
        is_suppressed: false,
      },
      {
        id: "ev-2",
        signal_family: "clinical_service",
        metric_code: "opd_heat_presentations",
        observed_value: 28,
        expected_value: 14,
        excess: 14,
        standardised_residual: 2.1,
        data_label: "sample",
        model_type: "ewma",
        is_suppressed: false,
      },
    ],
    state_events: [
      {
        id: "se-1",
        to_status: "new",
        reason: "Screening threshold crossed (sample)",
        created_at: sampleAlertA.first_detected_at,
      },
    ],
  },
  [ALERT_ID_B]: {
    ...sampleAlertB,
    recommended_action: "Enforce shaded rest cycles and hydration stations on furnace floors.",
    evidences: [
      {
        id: "ev-3",
        signal_family: "workplace_safety",
        metric_code: "heat_incident_count",
        observed_value: 3,
        expected_value: 0.6,
        excess: 2.4,
        standardised_residual: 2.8,
        data_label: "sample",
        is_suppressed: false,
      },
    ],
    state_events: [
      {
        id: "se-2",
        to_status: "new",
        created_at: sampleAlertB.first_detected_at,
      },
      {
        id: "se-3",
        from_status: "new",
        to_status: "acknowledged",
        reason: "Safety lead reviewing site playbook",
        created_at: NOW,
      },
    ],
  },
};

export const sampleTasks: TaskSummary[] = [
  {
    id: "task-sample-1",
    tenant_id: TENANT,
    alert_id: ALERT_ID_B,
    title: "Implement shaded rest cycles (Lakshmi Steel)",
    assigned_role: "workplace_safety_manager",
    status: "pending",
    priority: 2,
    due_at: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(),
    approval_required: true,
    created_at: NOW,
  },
];

export const sampleSignals: SignalRecord[] = Array.from({ length: 8 }).map((_, i) => ({
  id: `sig-sample-${i}`,
  tenant_id: TENANT,
  source_id: "src-sample-env",
  metric_code: "heat_index_c",
  signal_family: "environmental",
  value: 34 + i * 0.9,
  unit: "C",
  period_start: new Date(Date.now() - (8 - i) * DAY).toISOString(),
  period_end: new Date(Date.now() - (7 - i) * DAY).toISOString(),
  observed_at: new Date(Date.now() - (7 - i) * DAY).toISOString(),
  source_available_at: new Date(Date.now() - (7 - i) * DAY).toISOString(),
  geography_id: GEO_ID,
  location_basis: "model_grid",
  location_confidence: "medium",
  data_label: "sample",
  is_suppressed: false,
}));

export const sampleGeographies: GeographyInfo[] = [
  {
    id: GEO_ID,
    tenant_id: TENANT,
    code: "DHANPUR",
    name: "Dhanpur District",
    level: "district",
    population_estimate: 1_240_000,
    is_active: true,
  },
];

export const sampleSources = [
  {
    id: "src-sample-env",
    name: "Open-Meteo heat index (sample)",
    signal_family: "environmental",
    source_type: "api",
    status: "online",
    is_active: true,
  },
  {
    id: "src-sample-clinic",
    name: "District OPD heat presentations (sample)",
    signal_family: "clinical_service",
    source_type: "file_upload",
    status: "online",
    is_active: true,
  },
];

export const sampleDetectors = {
  evidence_label: "screening",
  baselines: ["seasonal_mean", "regression", "ewma"],
  detectors: [
    { name: "ewma", role: "change_detection" },
    { name: "cusum", role: "persistent_shift" },
  ],
  realtime_source: "sample",
};

export const sampleAuditEvents = [
  {
    id: "audit-1",
    action: "alert.acknowledged",
    actor_email: "safety@demo.local",
    created_at: NOW,
    detail: "Sample acknowledgement on workplace heat watch",
  },
];

export const sampleValidationRuns = [
  {
    id: "val-1",
    scenario: "heat-gradual",
    status: "completed",
    created_at: NOW,
    summary: "Sample replay — not a live validation run",
  },
];

const SESSION_MAP_KEY = "sentinelhealth.sample_sessions";

export function rememberSampleSession(sessionId: string, email: string) {
  try {
    const raw = sessionStorage.getItem(SESSION_MAP_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    map[sessionId] = email;
    sessionStorage.setItem(SESSION_MAP_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function sampleProfileForSession(sessionId: string | null): UserInfo | null {
  if (!sessionId?.startsWith("sample-session-")) return null;
  try {
    const raw = sessionStorage.getItem(SESSION_MAP_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    const email = map[sessionId];
    return email ? SAMPLE_PROFILES[email] || null : null;
  } catch {
    return null;
  }
}

/** Resolve a relative /api/v1 path (+ method) against sample fixtures. */
export function resolveSample<T>(endpoint: string, method = "GET", body?: string): T {
  const path = (endpoint.split("?")[0] ?? endpoint).replace(/^\/api\/v1/, "").replace(/^\//, "");
  const m = method.toUpperCase();

  if (path === "me" || path.startsWith("me?")) {
    // Caller should pass profile via token mapping; default analyst
    return SAMPLE_PROFILES["analyst@demo.local"] as T;
  }
  if (path === "overview") return sampleOverview as T;
  if (path === "alerts" || path.startsWith("alerts?")) return sampleAlerts as T;
  if (path.match(/^alerts\/[^/]+$/)) {
    const id = path.split("/")[1] ?? ALERT_ID;
    const detail = sampleAlertDetails[id] ?? sampleAlertDetails[ALERT_ID]!;
    return detail as T;
  }
  if (path.match(/^alerts\/[^/]+\/evidence/)) {
    const id = path.split("/")[1] ?? ALERT_ID;
    return (sampleAlertDetails[id]?.evidences || []) as T;
  }
  if (path.match(/^alerts\/[^/]+\/transitions/) && m === "POST") {
    const id = path.split("/")[1] ?? ALERT_ID;
    const parsed = body ? JSON.parse(body) : {};
    const base = sampleAlerts.find((a) => a.id === id) ?? sampleAlertA;
    return { ...base, status: parsed.to_status || base.status } as T;
  }
  if (path === "tasks" || path.startsWith("tasks?")) return sampleTasks as T;
  if (path.match(/^tasks\//) && m === "PATCH") {
    const id = path.split("/")[1] ?? "task-sample-1";
    const parsed = body ? JSON.parse(body) : {};
    const task = sampleTasks.find((t) => t.id === id) ?? sampleTasks[0]!;
    return { ...task, ...parsed } as T;
  }
  if (path === "signals" || path.startsWith("signals?")) return sampleSignals as T;
  if (path === "geographies") return sampleGeographies as T;
  if (path === "sources") return sampleSources as T;
  if (path === "analytics/detectors") return sampleDetectors as T;
  if (path.startsWith("analytics/train/realtime") && m === "POST") {
    return {
      status: "ok",
      latitude: 21.24,
      longitude: 79.2,
      metric_code: "heat_index_c",
      sample_size: 30,
      trained_at: NOW,
      selected_model: "seasonal_mean",
      expected_value: 36.4,
      standard_error: 1.2,
      selection_metric: "mae",
      selection_score: 1.1,
      ewma_anomaly: true,
      cusum_anomaly: false,
      latest_observed: 41.2,
      provenance: "sample",
      evidence_label: "screening",
    } as T;
  }
  if (path.startsWith("audit-events")) return sampleAuditEvents as T;
  if (path.startsWith("validation/runs")) {
    if (m === "POST") {
      return {
        id: `val-${Date.now()}`,
        scenario: "heat-gradual",
        status: "completed",
        created_at: NOW,
        summary: "Sample validation result",
      } as T;
    }
    return sampleValidationRuns as T;
  }

  throw new Error(`No sample data for ${method} /${path}`);
}
