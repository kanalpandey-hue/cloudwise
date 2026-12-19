
"use client";

import { useEffect, useState } from "react";

type Scenario = {
  id: string;
  name: string;
  workload: Record<string, unknown>;
  results: Record<string, unknown>;
  createdAt: string;
};

function getObject(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function getText(value: unknown, fallback = "Not specified") {
  return typeof value === "string" && value.trim() ? value : fallback;
}

function getNumber(value: unknown, fallback = 0) {
  return typeof value === "number" && Number.isFinite(value)
    ? value
    : fallback;
}

function currency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
}

function getCosts(scenario: Scenario) {
  const results = getObject(scenario.results);
  return Array.isArray(results.costs)
    ? results.costs.map((item) => getObject(item))
    : [];
}

function getRecommendation(scenario: Scenario) {
  return getObject(getObject(scenario.results).recommendation);
}

function getWorkloadValue(scenario: Scenario, key: string) {
  return scenario.workload[key];
}

function WorkloadSummary({ scenario }: { scenario: Scenario }) {
  const fields = [
    ["Application", getText(getWorkloadValue(scenario, "application"))],
    ["Users", getNumber(getWorkloadValue(scenario, "users")).toLocaleString("en-IN")],
    ["Storage", `${getNumber(getWorkloadValue(scenario, "storage"))} GB`],
    ["Data transfer", `${getNumber(getWorkloadValue(scenario, "dataTransfer"))} GB`],
    ["OS-level control", getText(getWorkloadValue(scenario, "osControl"))],
    ["Campus data", getText(getWorkloadValue(scenario, "campusData"))],
  ];

  const traffic = Array.isArray(scenario.workload.traffic)
    ? scenario.workload.traffic
    : [];

  const peakTraffic = traffic.reduce<number>(
    (peak, value) =>
      typeof value === "number" && Number.isFinite(value)
        ? Math.max(peak, value)
        : peak,
    0
  );

  return (
    <div className="mt-5 grid grid-cols-2 gap-3">
      {fields.map(([label, value]) => (
        <div key={label} className="rounded-lg bg-slate-900 p-3">
          <p className="text-xs text-slate-500">{label}</p>
          <p className="mt-1 break-words text-sm font-semibold text-slate-200">
            {value}
          </p>
        </div>
      ))}
      <div className="col-span-2 rounded-lg bg-slate-900 p-3">
        <p className="text-xs text-slate-500">Peak hourly traffic</p>
        <p className="mt-1 text-sm font-semibold text-cyan-300">
          {peakTraffic} requests/second
        </p>
      </div>
    </div>
  );
}

export default function ScenariosPage() {
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [firstId, setFirstId] = useState("");
  const [secondId, setSecondId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadScenarios() {
      try {
        const response = await fetch("/api/scenarios", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Could not load saved scenarios.");
        }

        const data: Scenario[] = await response.json();
        setScenarios(data);

        const params = new URLSearchParams(window.location.search);
        const requestedFirst = params.get("first");
        const requestedSecond = params.get("second");

        const validFirst = data.some(
          (scenario) => scenario.id === requestedFirst
        )
          ? requestedFirst!
          : data[0]?.id ?? "";

        const validSecond = data.some(
          (scenario) =>
            scenario.id === requestedSecond && scenario.id !== validFirst
        )
          ? requestedSecond!
          : data.find((scenario) => scenario.id !== validFirst)?.id ?? "";

        setFirstId(validFirst);
        setSecondId(validSecond);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    void loadScenarios();
  }, []);

  const first = scenarios.find((item) => item.id === firstId);
  const second = scenarios.find((item) => item.id === secondId);

  const firstCosts = first ? getCosts(first) : [];
  const secondCosts = second ? getCosts(second) : [];

  const firstCheapest =
    firstCosts.length > 0
      ? firstCosts.reduce((lowest, item) =>
          getNumber(item.totalCost) < getNumber(lowest.totalCost)
            ? item
            : lowest
        )
      : null;

  const secondCheapest =
    secondCosts.length > 0
      ? secondCosts.reduce((lowest, item) =>
          getNumber(item.totalCost) < getNumber(lowest.totalCost)
            ? item
            : lowest
        )
      : null;

  const firstRecommendation = first ? getRecommendation(first) : {};
  const secondRecommendation = second ? getRecommendation(second) : {};

  const costNames = Array.from(
    new Set([
      ...firstCosts.map((item) => getText(item.name)),
      ...secondCosts.map((item) => getText(item.name)),
    ])
  );

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-white sm:px-6 sm:py-14">
      <div className="mx-auto max-w-6xl">
        <header className="mb-10">
          <p className="text-xs font-bold tracking-[0.2em] text-cyan-400">
            CLOUDWISE / WORKLOAD LIBRARY
          </p>
          <h1 className="mt-4 text-3xl font-bold sm:text-4xl">
            Saved scenarios
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
            Review saved workload configurations and compare infrastructure
            recommendations and monthly cost estimates.
          </p>

          <div className="mt-5 flex flex-wrap gap-3 text-sm">
            <a href="/workload" className="text-cyan-300 hover:text-cyan-200">
              + Analyse a workload
            </a>
            <a href="/monitoring" className="text-slate-400 hover:text-white">
              Monitoring dashboard →
            </a>
          </div>
        </header>

        {loading && (
          <div className="rounded-xl border border-white/10 bg-slate-900 p-6 text-sm text-slate-400">
            Loading saved scenarios...
          </div>
        )}

        {error && (
          <div role="alert" className="rounded-xl border border-red-500/30 bg-red-950/30 p-5 text-sm text-red-300">
            {error}
          </div>
        )}

        {!loading && !error && scenarios.length === 0 && (
          <div className="rounded-2xl border border-white/10 bg-slate-900 p-8">
            <h2 className="text-xl font-semibold">No saved scenarios yet</h2>
            <p className="mt-2 text-sm text-slate-400">
              Analyse your first workload to create a saved scenario.
            </p>
            <a
              href="/workload"
              className="mt-5 inline-block rounded-lg bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-cyan-300"
            >
              Open workload estimator
            </a>
          </div>
        )}

        {!loading && !error && scenarios.length > 0 && (
          <>
            <section>
              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold tracking-widest text-cyan-400">
                    YOUR LIBRARY
                  </p>
                  <h2 className="mt-1 text-xl font-semibold">
                    {scenarios.length} saved{" "}
                    {scenarios.length === 1 ? "scenario" : "scenarios"}
                  </h2>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {scenarios.map((scenario) => {
                  const recommendation = getRecommendation(scenario);
                  const costs = getCosts(scenario);
                  const cheapest =
                    costs.length > 0
                      ? costs.reduce((lowest, item) =>
                          getNumber(item.totalCost) <
                          getNumber(lowest.totalCost)
                            ? item
                            : lowest
                        )
                      : null;

                  return (
                    <article
                      key={scenario.id}
                      className="rounded-xl border border-white/10 bg-slate-900 p-5 transition hover:border-cyan-400/40"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="font-semibold">
                            {scenario.name || "Untitled scenario"}
                          </h3>
                          <p className="mt-1 text-xs text-slate-500">
                            {new Date(scenario.createdAt).toLocaleString("en-IN")}
                          </p>
                        </div>
                        <span className="rounded-full border border-cyan-400/20 bg-cyan-400/5 px-3 py-1 text-xs text-cyan-300">
                          {getText(recommendation.serviceModel, "Not analysed")}
                        </span>
                      </div>

                      <div className="mt-5 grid grid-cols-2 gap-3">
                        <div className="rounded-lg bg-slate-950 p-3">
                          <p className="text-xs text-slate-500">Application</p>
                          <p className="mt-1 text-sm font-medium">
                            {getText(scenario.workload.application)}
                          </p>
                        </div>
                        <div className="rounded-lg bg-slate-950 p-3">
                          <p className="text-xs text-slate-500">Deployment</p>
                          <p className="mt-1 text-sm font-medium">
                            {getText(recommendation.deploymentModel)}
                          </p>
                        </div>
                      </div>

                      {cheapest && (
                        <div className="mt-3 rounded-lg bg-emerald-400/5 p-3">
                          <p className="text-xs text-emerald-300">
                            Lowest estimated monthly cost
                          </p>
                          <p className="mt-1 font-semibold text-emerald-200">
                            {getText(cheapest.name)} ·{" "}
                            {currency(getNumber(cheapest.totalCost))}
                          </p>
                        </div>
                      )}

                      <a
                        href={`/scenario/${scenario.id}`}
                        className="mt-5 inline-block text-sm font-semibold text-cyan-300 hover:text-cyan-200"
                      >
                        View full scenario →
                      </a>
                    </article>
                  );
                })}
              </div>
            </section>

            <section className="mt-10 rounded-2xl border border-white/10 bg-slate-900 p-5 sm:p-8">
              <p className="text-xs font-bold tracking-widest text-cyan-400">
                SIDE-BY-SIDE ANALYSIS
              </p>
              <h2 className="mt-2 text-2xl font-bold">
                Compare scenarios
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                Select two different saved workloads to compare their
                requirements, recommendations and pricing.
              </p>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-sm text-slate-400">
                    Scenario A
                  </span>
                  <select
                    value={firstId}
                    onChange={(event) => setFirstId(event.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-slate-950 p-3 text-sm outline-none focus:border-cyan-400"
                  >
                    {scenarios.map((scenario) => (
                      <option key={scenario.id} value={scenario.id}>
                        {scenario.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm text-slate-400">
                    Scenario B
                  </span>
                  <select
                    value={secondId}
                    onChange={(event) => setSecondId(event.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-slate-950 p-3 text-sm outline-none focus:border-cyan-400"
                  >
                    <option value="">Select a scenario</option>
                    {scenarios.map((scenario) => (
                      <option key={scenario.id} value={scenario.id}>
                        {scenario.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {scenarios.length < 2 && (
                <p className="mt-5 rounded-lg bg-slate-950 p-4 text-sm text-slate-400">
                  Save at least two scenarios to compare them.
                </p>
              )}

              {first && second && first.id === second.id && (
                <p className="mt-5 rounded-lg border border-amber-400/20 bg-amber-400/5 p-4 text-sm text-amber-300">
                  Choose two different scenarios to compare them.
                </p>
              )}

              {first && second && first.id !== second.id && (
                <>
                  <div className="mt-7 grid gap-5 md:grid-cols-2">
                    {[first, second].map((scenario, index) => (
                      <article
                        key={scenario.id}
                        className="rounded-xl border border-white/10 bg-slate-950 p-5"
                      >
                        <p className="text-xs font-bold tracking-widest text-cyan-400">
                          SCENARIO {index === 0 ? "A" : "B"}
                        </p>
                        <h3 className="mt-2 text-lg font-semibold">
                          {scenario.name}
                        </h3>
                        <WorkloadSummary scenario={scenario} />
                      </article>
                    ))}
                  </div>

                  <div className="mt-7">
                    <h3 className="text-lg font-semibold">
                      Recommendation comparison
                    </h3>
                    <div className="mt-4 overflow-x-auto rounded-xl border border-white/10">
                      <table className="w-full min-w-[520px] text-left text-sm">
                        <thead className="bg-slate-950 text-slate-400">
                          <tr>
                            <th className="p-4">Recommendation</th>
                            <th className="p-4">Scenario A</th>
                            <th className="p-4">Scenario B</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                          <tr>
                            <td className="p-4 text-slate-400">Service model</td>
                            <td className="p-4 font-semibold">
                              {getText(firstRecommendation.serviceModel)}
                            </td>
                            <td className="p-4 font-semibold">
                              {getText(secondRecommendation.serviceModel)}
                            </td>
                          </tr>
                          <tr>
                            <td className="p-4 text-slate-400">Deployment</td>
                            <td className="p-4 font-semibold">
                              {getText(firstRecommendation.deploymentModel)}
                            </td>
                            <td className="p-4 font-semibold">
                              {getText(secondRecommendation.deploymentModel)}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="mt-7">
                    <h3 className="text-lg font-semibold">
                      Monthly pricing comparison
                    </h3>
                    <div className="mt-4 overflow-x-auto rounded-xl border border-white/10">
                      <table className="w-full min-w-[600px] text-left text-sm">
                        <thead className="bg-slate-950 text-slate-400">
                          <tr>
                            <th className="p-4">Pricing option</th>
                            <th className="p-4">Scenario A</th>
                            <th className="p-4">Scenario B</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                          {costNames.map((name) => {
                            const a = firstCosts.find(
                              (item) => getText(item.name) === name
                            );
                            const b = secondCosts.find(
                              (item) => getText(item.name) === name
                            );

                            const aCost = a ? getNumber(a.totalCost) : null;
                            const bCost = b ? getNumber(b.totalCost) : null;

                            return (
                              <tr key={name}>
                                <td className="p-4 font-medium">{name}</td>
                                <td className="p-4">
                                  {aCost === null ? "Unavailable" : currency(aCost)}
                                  {firstCheapest &&
                                    getText(firstCheapest.name) === name && (
                                      <span className="ml-2 text-xs text-emerald-300">
                                        Lowest
                                      </span>
                                    )}
                                </td>
                                <td className="p-4">
                                  {bCost === null ? "Unavailable" : currency(bCost)}
                                  {secondCheapest &&
                                    getText(secondCheapest.name) === name && (
                                      <span className="ml-2 text-xs text-emerald-300">
                                        Lowest
                                      </span>
                                    )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-4 md:grid-cols-2">
                    {[firstCheapest, secondCheapest].map((item, index) => (
                      <div
                        key={index}
                        className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-5"
                      >
                        <p className="text-xs text-emerald-300">
                          SCENARIO {index === 0 ? "A" : "B"} · LOWEST COST
                        </p>
                        {item ? (
                          <>
                            <p className="mt-2 font-semibold">
                              {getText(item.name)}
                            </p>
                            <p className="mt-1 text-xl font-bold text-emerald-200">
                              {currency(getNumber(item.totalCost))}
                            </p>
                          </>
                        ) : (
                          <p className="mt-2 text-sm text-slate-400">
                            Cost breakdown unavailable.
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <a
                      href={`/scenario/${first.id}`}
                      className="rounded-lg border border-white/15 px-4 py-3 text-sm text-slate-300 hover:border-cyan-400 hover:text-cyan-300"
                    >
                      Open Scenario A
                    </a>
                    <a
                      href={`/scenario/${second.id}`}
                      className="rounded-lg border border-white/15 px-4 py-3 text-sm text-slate-300 hover:border-cyan-400 hover:text-cyan-300"
                    >
                      Open Scenario B
                    </a>
                  </div>
                </>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
