
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type Scenario = {
  id: string;
  name: string;
  workload: Record<string, unknown>;
  results: Record<string, unknown>;
  createdAt: string;
};

type Health = {
  status: string;
  application: string;
  database: string;
  timestamp?: string;
  [key: string]: unknown;
};

const SERVICE_MODELS = ["IaaS", "PaaS", "SaaS"] as const;

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function getCost(results: Record<string, unknown>): number | null {
  const costs = results.costs;
  if (!Array.isArray(costs)) return null;

  const options = costs as Array<Record<string, unknown>>;
  const selected =
    options.find(
      (option) =>
        typeof option.name === "string" &&
        option.name.toLowerCase().includes("recommended")
    ) ?? options[0];

  const total = selected?.totalCost;

  return typeof total === "number" && Number.isFinite(total)
    ? total
    : null;
}

function getServiceModel(results: Record<string, unknown>): string {
  const recommendation = results.recommendation;

  if (
    recommendation &&
    typeof recommendation === "object" &&
    "serviceModel" in recommendation
  ) {
    return String(
      (recommendation as Record<string, unknown>).serviceModel
    );
  }

  if (typeof results.recommendedModel === "string") {
    return results.recommendedModel;
  }

  return "Not available";
}

function getDeploymentModel(
  scenario: Scenario
): "Public" | "Private" | "Hybrid" | "Not available" {
  const recommendation = scenario.results.recommendation;

  if (
    recommendation &&
    typeof recommendation === "object" &&
    "deploymentModel" in recommendation
  ) {
    const value = String(
      (recommendation as Record<string, unknown>).deploymentModel
    ).toLowerCase();

    if (value.includes("hybrid")) return "Hybrid";
    if (value.includes("private")) return "Private";
    if (value.includes("public")) return "Public";
  }

  if (typeof scenario.workload.campusData === "string") {
    return scenario.workload.campusData === "Yes" ? "Private" : "Public";
  }

  return "Not available";
}

function badgeClass(value: string): string {
  switch (value.toLowerCase()) {
    case "iaas":
    case "public":
      return "border-blue-500/30 bg-blue-500/10 text-blue-300";
    case "paas":
    case "private":
      return "border-violet-500/30 bg-violet-500/10 text-violet-300";
    case "saas":
    case "hybrid":
      return "border-cyan-500/30 bg-cyan-500/10 text-cyan-300";
    default:
      return "border-slate-600 bg-slate-800 text-slate-300";
  }
}

function relativeTime(date: Date | null): string {
  if (!date) return "Not checked yet";

  const seconds = Math.max(
    0,
    Math.floor((Date.now() - date.getTime()) / 1000)
  );

  if (seconds < 10) return "just now";
  if (seconds < 60) return `${seconds} seconds ago`;

  const minutes = Math.floor(seconds / 60);
  return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
}

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Unknown"
    : date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
}

export default function MonitoringPage() {
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [health, setHealth] = useState<Health | null>(null);
  const [rawHealth, setRawHealth] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [scenarioError, setScenarioError] = useState("");
  const [healthError, setHealthError] = useState("");
  const [latency, setLatency] = useState<number | null>(null);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  const [, setClock] = useState(0);

  const refreshDashboard = useCallback(async () => {
    if (refreshing) return;

    setRefreshing(true);
    setScenarioError("");
    setHealthError("");

    const started = performance.now();

    const [scenarioResult, healthResult] = await Promise.allSettled([
      (async () => {
        const response = await fetch("/api/scenarios", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(
            `Scenario API returned HTTP ${response.status}.`
          );
        }

        const data: unknown = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Scenario API returned an invalid response.");
        }

        return data as Scenario[];
      })(),
      (async () => {
        const response = await fetch("/health", {
          cache: "no-store",
        });

        const payload: unknown = await response.json();
        setRawHealth(payload);

        if (!response.ok) {
          throw new Error(`Health endpoint returned HTTP ${response.status}.`);
        }

        return payload as Health;
      })(),
    ]);

    if (scenarioResult.status === "fulfilled") {
      setScenarios(scenarioResult.value);
    } else {
      setScenarioError(
        scenarioResult.reason instanceof Error
          ? scenarioResult.reason.message
          : "Unable to retrieve saved scenarios."
      );
    }

    if (healthResult.status === "fulfilled") {
      setHealth(healthResult.value);
    } else {
      setHealth(null);
      setHealthError(
        healthResult.reason instanceof Error
          ? healthResult.reason.message
          : "Unable to retrieve application health."
      );
    }

    setLatency(Math.round(performance.now() - started));
    setLastChecked(new Date());
    setLoading(false);
    setRefreshing(false);
  }, [refreshing]);

  useEffect(() => {
    const initialRefresh = window.setTimeout(() => {
      void refreshDashboard();
    }, 0);

    const interval = window.setInterval(() => {
      void refreshDashboard();
    }, 30000);

    const clockInterval = window.setInterval(() => {
      setClock((value) => value + 1);
    }, 10000);

    return () => {
      window.clearTimeout(initialRefresh);
      window.clearInterval(interval);
      window.clearInterval(clockInterval);
    };
  }, [refreshDashboard]);

  const totalScenarios = scenarios.length;

  const estimatedCosts = scenarios
    .map((scenario) => getCost(scenario.results))
    .filter((value): value is number => value !== null);

  const averageCost =
    estimatedCosts.length > 0
      ? estimatedCosts.reduce((sum, value) => sum + value, 0) /
        estimatedCosts.length
      : null;

  const serviceCounts = SERVICE_MODELS.reduce<Record<string, number>>(
    (counts, model) => {
      counts[model] = 0;
      return counts;
    },
    {}
  );

  scenarios.forEach((scenario) => {
    const model = getServiceModel(scenario.results);
    if (model in serviceCounts) {
      serviceCounts[model] += 1;
    }
  });

  const recentScenarios = scenarios.slice(0, 5);
  const applicationHealthy = health?.status === "healthy";
  const databaseConnected = health?.database === "connected";

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-8 text-white sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <p className="mb-2 text-xs font-bold tracking-[0.2em] text-cyan-400">
              CLOUDWISE / OBSERVABILITY
            </p>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Monitoring Dashboard
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-400">
              Live application health, database connectivity and saved
              workload intelligence.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-400">
              <span
                className={`h-2 w-2 rounded-full ${
                  applicationHealthy ? "bg-emerald-400" : "bg-red-400"
                }`}
              />
              {applicationHealthy ? "Live system" : "Health check issue"}
            </div>

            {latency !== null && (
              <span className="rounded-full border border-cyan-500/20 bg-cyan-500/10 px-3 py-2 text-xs font-medium text-cyan-300">
                {latency} ms
              </span>
            )}

            <div className="text-xs text-slate-500">
              Last checked: {relativeTime(lastChecked)}
            </div>

            <button
              onClick={() => void refreshDashboard()}
              disabled={refreshing}
              className="inline-flex items-center gap-2 rounded-lg border border-blue-500/30 bg-blue-500/10 px-4 py-2.5 text-sm font-semibold text-blue-300 transition hover:bg-blue-500/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <svg
                className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M20 7v5h-5M4 17v-5h5M5.6 9A7 7 0 0 1 18 6l2 2M4 16l2 2a7 7 0 0 0 12.4-3"
                />
              </svg>
              {refreshing ? "Refreshing..." : "Refresh data"}
            </button>
          </div>
        </header>

        {healthError && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-500/30 bg-red-950/40 p-4 text-sm text-red-200"
          >
            <p className="font-semibold">Health check failed</p>
            <p className="mt-1 text-red-300/90">{healthError}</p>
            <p className="mt-2 text-xs text-red-300/70">
              The application health endpoint could not confirm system status.
            </p>
          </div>
        )}

        {scenarioError && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-amber-500/30 bg-amber-950/30 p-4 text-sm text-amber-200"
          >
            <p className="font-semibold">Scenario data unavailable</p>
            <p className="mt-1 text-amber-300/90">{scenarioError}</p>
            <p className="mt-2 text-xs text-amber-300/70">
              Previously loaded data, if any, is retained until the next
              successful refresh.
            </p>
          </div>
        )}

        {loading ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-10 text-center text-sm text-slate-400">
            <span className="mx-auto mb-3 block h-6 w-6 animate-spin rounded-full border-2 border-slate-600 border-t-cyan-400" />
            Loading live monitoring data...
          </div>
        ) : (
          <>
            <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <article className="rounded-xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-900/60 p-5 shadow-lg shadow-black/10">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-400">Application status</p>
                  <span className="rounded-lg bg-emerald-500/10 p-2 text-emerald-400">
                    ●
                  </span>
                </div>
                <p
                  className={`mt-4 text-2xl font-bold ${
                    applicationHealthy ? "text-emerald-400" : "text-red-400"
                  }`}
                >
                  {applicationHealthy ? "Healthy" : "Unavailable"}
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  Live health endpoint
                </p>
              </article>

              <article className="rounded-xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-900/60 p-5 shadow-lg shadow-black/10">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-400">Database status</p>
                  <span className="rounded-lg bg-blue-500/10 p-2 text-blue-400">
                    ◈
                  </span>
                </div>
                <p
                  className={`mt-4 text-2xl font-bold ${
                    databaseConnected ? "text-emerald-400" : "text-red-400"
                  }`}
                >
                  {databaseConnected ? "Connected" : "Disconnected"}
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  Neon PostgreSQL connectivity
                </p>
              </article>

              <article className="rounded-xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-900/60 p-5 shadow-lg shadow-black/10">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-400">Saved scenarios</p>
                  <span className="rounded-lg bg-violet-500/10 p-2 text-violet-300">
                    ▤
                  </span>
                </div>
                <p className="mt-4 text-2xl font-bold">{totalScenarios}</p>
                <p className="mt-2 text-xs text-slate-500">
                  Retrieved from Neon database
                </p>
              </article>

              <article className="rounded-xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-900/60 p-5 shadow-lg shadow-black/10">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-400">
                    Average estimated cost
                  </p>
                  <span className="rounded-lg bg-cyan-500/10 p-2 text-cyan-300">
                    ₹
                  </span>
                </div>
                <p className="mt-4 text-2xl font-bold">
                  {averageCost === null ? "N/A" : inr.format(averageCost)}
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  Average of available saved estimates
                </p>
              </article>
            </section>

            <section className="mb-8 grid gap-6 lg:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-6">
                <div className="mb-6 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold tracking-wider text-cyan-400">
                      DISTRIBUTION
                    </p>
                    <h2 className="mt-1 text-lg font-semibold">
                      Service model distribution
                    </h2>
                  </div>
                  <span className="rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-400">
                    {totalScenarios} total
                  </span>
                </div>

                <div className="space-y-5">
                  {SERVICE_MODELS.map((model) => {
                    const count = serviceCounts[model];
                    const percentage =
                      totalScenarios > 0
                        ? (count / totalScenarios) * 100
                        : 0;

                    return (
                      <div key={model}>
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                          <span className="font-medium text-slate-200">
                            {model}
                          </span>
                          <span className="text-slate-400">
                            {count} {count === 1 ? "scenario" : "scenarios"}{" "}
                            ({percentage.toFixed(1)}%)
                          </span>
                        </div>
                        <div
                          className="h-2.5 overflow-hidden rounded-full bg-slate-800"
                          role="progressbar"
                          aria-label={`${model} scenario distribution`}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={percentage}
                        >
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-400 transition-all duration-500"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}

                  {totalScenarios === 0 && (
                    <p className="pt-2 text-xs text-slate-500">
                      Save a workload estimate to populate this distribution.
                    </p>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-6">
                <p className="text-xs font-semibold tracking-wider text-cyan-400">
                  SYSTEM STATUS
                </p>
                <h2 className="mb-6 mt-1 text-lg font-semibold">
                  Infrastructure health
                </h2>

                <div className="space-y-4">
                  {[
                    {
                      name: "Next.js application",
                      value: applicationHealthy ? "Operational" : "Unavailable",
                      healthy: applicationHealthy,
                    },
                    {
                      name: "Neon PostgreSQL",
                      value: databaseConnected ? "Connected" : "Disconnected",
                      healthy: databaseConnected,
                    },
                    {
                      name: "Scenario API",
                      value: scenarioError ? "Check failed" : "Responding",
                      healthy: !scenarioError,
                    },
                  ].map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between gap-3 border-b border-slate-800 pb-4 last:border-0 last:pb-0"
                    >
                      <span className="text-sm text-slate-300">
                        {item.name}
                      </span>
                      <span
                        className={`inline-flex items-center gap-2 text-sm font-medium ${
                          item.healthy ? "text-emerald-400" : "text-red-400"
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            item.healthy ? "bg-emerald-400" : "bg-red-400"
                          }`}
                        />
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>

                <p className="mt-5 rounded-lg border border-slate-800 bg-slate-950/70 p-3 text-xs leading-5 text-slate-500">
                  Status is based on the latest API response, not continuous
                  infrastructure telemetry.
                </p>
              </div>
            </section>

            <section className="mb-8 overflow-hidden rounded-xl border border-slate-800 bg-slate-900/80">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-6 py-5">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-cyan-400">
                    DATABASE RECORDS
                  </p>
                  <h2 className="mt-1 text-lg font-semibold">
                    Recent saved scenarios
                  </h2>
                </div>
                <Link
                  href="/scenarios"
                  className="text-sm font-medium text-blue-400 transition hover:text-blue-300"
                >
                  View all scenarios →
                </Link>
              </div>

              {scenarioError ? (
                <p className="p-6 text-sm text-amber-300">
                  Scenario records could not be refreshed. Retry using
                  &quot;Refresh data&quot;.
                </p>
              ) : recentScenarios.length === 0 ? (
                <p className="p-6 text-sm text-slate-400">
                  No saved scenarios found. Analyse a workload to create your
                  first scenario.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[900px] text-left text-sm">
                    <thead className="border-b border-slate-800 bg-slate-950/60 text-xs uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-5 py-4">Scenario</th>
                        <th className="px-5 py-4">Service model</th>
                        <th className="px-5 py-4">Deployment</th>
                        <th className="px-5 py-4">Estimated cost</th>
                        <th className="px-5 py-4">Saved date</th>
                        <th className="px-5 py-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {recentScenarios.map((scenario) => {
                        const serviceModel = getServiceModel(scenario.results);
                        const deploymentModel = getDeploymentModel(scenario);
                        const cost = getCost(scenario.results);

                        return (
                          <tr
                            key={scenario.id}
                            className="transition hover:bg-slate-800/30"
                          >
                            <td className="px-5 py-4">
                              <p className="font-medium text-slate-100">
                                {scenario.name || "Untitled scenario"}
                              </p>
                              <p className="mt-1 font-mono text-[10px] text-slate-500">
                                {scenario.id}
                              </p>
                            </td>
                            <td className="px-5 py-4">
                              <span
                                className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${badgeClass(
                                  serviceModel
                                )}`}
                              >
                                {serviceModel}
                              </span>
                            </td>
                            <td className="px-5 py-4">
                              <span
                                className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${badgeClass(
                                  deploymentModel
                                )}`}
                              >
                                {deploymentModel}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-200">
                              {cost === null ? "N/A" : inr.format(cost)}
                            </td>
                            <td className="whitespace-nowrap px-5 py-4 text-slate-400">
                              {formatDate(scenario.createdAt)}
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-3">
                                <Link
                                  href={`/scenario/${scenario.id}`}
                                  className="font-medium text-blue-400 hover:text-blue-300"
                                >
                                  View →
                                </Link>
                                <Link
                                  href={`/scenarios?first=${encodeURIComponent(
                                    scenario.id
                                  )}&second=${encodeURIComponent(
                                    scenarios.find(
                                      (item) => item.id !== scenario.id
                                    )?.id ?? ""
                                  )}`}
                                  className="rounded-md border border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-cyan-500/50 hover:bg-cyan-500/10 hover:text-cyan-300"
                                >
                                  Compare
                                </Link>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <details className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/80">
              <summary className="cursor-pointer list-none px-6 py-5 text-sm font-semibold text-slate-200 transition hover:bg-slate-800/40">
                <span className="mr-2 text-cyan-400">⌄</span>
                View raw /health response
                <span className="ml-2 text-xs font-normal text-slate-500">
                  Live JSON payload
                </span>
              </summary>
              <div className="border-t border-slate-800 p-5">
                {rawHealth === null ? (
                  <p className="text-sm text-slate-500">
                    No health response has been received yet.
                  </p>
                ) : (
                  <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-[#070d18] p-4 font-mono text-xs leading-6 text-emerald-300">
                    {JSON.stringify(rawHealth, null, 2)}
                  </pre>
                )}
                <p className="mt-3 text-xs text-slate-500">
                  Source: GET /health. The panel displays the actual endpoint
                  response without modifying its fields.
                </p>
              </div>
            </details>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
              <p>Automatic refresh interval: 30 seconds.</p>
              <p>
                Last successful health response:{" "}
                {health?.timestamp
                  ? new Date(health.timestamp).toLocaleString("en-IN")
                  : "Not available"}
              </p>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
