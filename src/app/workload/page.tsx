
"use client";

import { useState, type FormEvent } from "react";
import { getRecommendation } from "@/lib/recommendation";
import { calculateCosts } from "@/lib/costCalculator";

const DEFAULT_TRAFFIC = Array(24).fill(50);

const APPLICATIONS = [
  "College ERP",
  "Food Delivery",
  "E-commerce",
  "Social Media",
  "Online Learning",
  "Healthcare",
];

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);

export default function WorkloadPage() {
  const [application, setApplication] = useState("College ERP");
  const [storage, setStorage] = useState(100);
  const [dataTransfer, setDataTransfer] = useState(50);
  const [users, setUsers] = useState("100");
  const [osControl, setOsControl] = useState("No");
  const [campusData, setCampusData] = useState("No");
  const [traffic, setTraffic] = useState<number[]>([...DEFAULT_TRAFFIC]);

  const [recommendation, setRecommendation] = useState<{
    serviceModel: string;
    serviceReason: string;
    deploymentModel: string;
    deploymentReason: string;
  } | null>(null);

  const [costs, setCosts] = useState<
    ReturnType<typeof calculateCosts> | null
  >(null);

  const [savedScenario, setSavedScenario] = useState<string | null>(null);
  const [saveError, setSaveError] = useState("");
  const [validationError, setValidationError] = useState("");
  const [saving, setSaving] = useState(false);

  function updateTraffic(hour: number, value: string) {
    const updated = [...traffic];
    updated[hour] = value === "" ? 0 : Math.max(0, Number(value));
    setTraffic(updated);
    clearResults();
  }

  function clearResults() {
    setRecommendation(null);
    setCosts(null);
    setSavedScenario(null);
    setSaveError("");
  }

  function resetTraffic() {
    setTraffic([...DEFAULT_TRAFFIC]);
    clearResults();
  }

  function setTrafficPreset(preset: "steady" | "business" | "peak") {
    const presets = {
      steady: Array(24).fill(50),
      business: Array.from({ length: 24 }, (_, hour) =>
        hour >= 9 && hour <= 17 ? 180 : 30
      ),
      peak: Array.from({ length: 24 }, (_, hour) =>
        hour >= 18 && hour <= 22 ? 300 : 40
      ),
    };

    setTraffic([...presets[preset]]);
    clearResults();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsedUsers = Number(users);

    if (
      !Number.isInteger(parsedUsers) ||
      parsedUsers < 1 ||
      parsedUsers > 100000
    ) {
      setValidationError("Enter a whole number of users between 1 and 100,000.");
      return;
    }

    if (
      traffic.length !== 24 ||
      traffic.some((value) => !Number.isFinite(value) || value < 0)
    ) {
      setValidationError("Enter 24 valid, non-negative hourly traffic values.");
      return;
    }

    setValidationError("");
    setSaving(true);
    setSavedScenario(null);
    setSaveError("");

    try {
      const workload = {
        application,
        storage,
        dataTransfer,
        users: parsedUsers,
        osControl,
        campusData,
        traffic,
      };

      const recommendationResult = getRecommendation(workload);

      const costResult = calculateCosts({
        storage,
        dataTransfer,
        traffic,
        users: parsedUsers,
      });

      setRecommendation(recommendationResult);
      setCosts(costResult);

      const response = await fetch("/api/scenarios", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: `${application} Scenario`,
          workload,
          results: {
            recommendation: recommendationResult,
            costs: costResult,
          },
        }),
      });

      if (!response.ok) {
        throw new Error("Analysis completed, but the scenario could not be saved.");
      }

      const saved = await response.json();

      if (!saved.id) {
        throw new Error("The server did not return a saved scenario ID.");
      }

      setSavedScenario(saved.id);
    } catch (error) {
      console.error(error);
      setSaveError(
        error instanceof Error
          ? error.message
          : "Something went wrong while saving the scenario."
      );
    } finally {
      setSaving(false);
    }
  }

  const cheapestOption = costs
    ? costs.reduce((lowest, current) =>
        current.totalCost < lowest.totalCost ? current : lowest
      )
    : null;

  const serviceColor =
    recommendation?.serviceModel === "IaaS"
      ? "border-blue-400/30 bg-blue-400/10 text-blue-300"
      : recommendation?.serviceModel === "PaaS"
        ? "border-cyan-400/30 bg-cyan-400/10 text-cyan-300"
        : "border-violet-400/30 bg-violet-400/10 text-violet-300";

  return (
    <main className="min-h-screen bg-[#080e1b] px-4 py-10 text-white sm:px-6 sm:py-14">
      <div className="mx-auto max-w-6xl">
        {/* HEADER */}
        <header className="mb-10">
          <p className="text-xs font-bold tracking-[0.2em] text-cyan-400">
            CLOUDWISE / WORKLOAD ESTIMATOR
          </p>

          <div className="mt-4 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Define your workload
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
                Describe your application requirements to explore cloud
                service models, deployment options and estimated monthly costs.
              </p>
            </div>

            <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/5 px-5 py-3">
              <p className="text-xs text-cyan-300">ANALYSIS INPUT</p>
              <p className="mt-1 font-semibold">24-hour workload</p>
            </div>
          </div>
        </header>

        <form onSubmit={handleSubmit} className="space-y-7">
          {/* APPLICATION */}
          <section className="rounded-2xl border border-white/10 bg-[#111b2d] p-5 sm:p-8">
            <div className="mb-6">
              <p className="text-xs font-bold tracking-widest text-cyan-400">
                01 / APPLICATION
              </p>
              <h2 className="mt-2 text-xl font-semibold">
                What are you building?
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                Select the application category and estimate its resource needs.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-300">
                  Application type
                </span>
                <select
                  value={application}
                  onChange={(event) => {
                    setApplication(event.target.value);
                    clearResults();
                  }}
                  className="w-full rounded-lg border border-white/10 bg-[#080e1b] p-3.5 text-sm outline-none transition focus:border-cyan-400"
                >
                  {APPLICATIONS.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-300">
                  Estimated SaaS users
                </span>
                <input
                  type="number"
                  min="1"
                  max="100000"
                  step="1"
                  required
                  value={users}
                  onChange={(event) => {
                    setUsers(event.target.value);
                    clearResults();
                  }}
                  className="w-full rounded-lg border border-white/10 bg-[#080e1b] p-3.5 text-sm outline-none transition focus:border-cyan-400"
                />
                <span className="mt-2 block text-xs text-slate-500">
                  SaaS subscription assumption: ₹150 per user per month.
                </span>
              </label>
            </div>
          </section>

          {/* RESOURCE REQUIREMENTS */}
          <section className="rounded-2xl border border-white/10 bg-[#111b2d] p-5 sm:p-8">
            <div className="mb-7">
              <p className="text-xs font-bold tracking-widest text-cyan-400">
                02 / RESOURCE REQUIREMENTS
              </p>
              <h2 className="mt-2 text-xl font-semibold">
                Estimate infrastructure usage
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                Adjust storage and monthly outbound data transfer.
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-2">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor="storage" className="text-sm font-medium">
                    Storage required
                  </label>
                  <span className="rounded-lg bg-cyan-400/10 px-3 py-1.5 text-sm font-semibold text-cyan-300">
                    {storage} GB
                  </span>
                </div>

                <input
                  id="storage"
                  type="range"
                  min="10"
                  max="1000"
                  step="10"
                  value={storage}
                  onChange={(event) => {
                    setStorage(Number(event.target.value));
                    clearResults();
                  }}
                  className="mt-5 w-full accent-cyan-400"
                />

                <div className="mt-2 flex justify-between text-xs text-slate-500">
                  <span>10 GB</span>
                  <span>1000 GB</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor="transfer" className="text-sm font-medium">
                    Monthly data transfer out
                  </label>
                  <span className="rounded-lg bg-cyan-400/10 px-3 py-1.5 text-sm font-semibold text-cyan-300">
                    {dataTransfer} GB
                  </span>
                </div>

                <input
                  id="transfer"
                  type="range"
                  min="0"
                  max="1000"
                  step="10"
                  value={dataTransfer}
                  onChange={(event) => {
                    setDataTransfer(Number(event.target.value));
                    clearResults();
                  }}
                  className="mt-5 w-full accent-cyan-400"
                />

                <div className="mt-2 flex justify-between text-xs text-slate-500">
                  <span>0 GB</span>
                  <span>1000 GB</span>
                </div>
              </div>
            </div>
          </section>

          {/* INFRASTRUCTURE CONSTRAINTS */}
          <section className="rounded-2xl border border-white/10 bg-[#111b2d] p-5 sm:p-8">
            <div className="mb-6">
              <p className="text-xs font-bold tracking-widest text-cyan-400">
                03 / INFRASTRUCTURE CONSTRAINTS
              </p>
              <h2 className="mt-2 text-xl font-semibold">
                What level of control do you need?
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                These requirements influence your recommended cloud models.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <label className="block rounded-xl border border-white/10 bg-[#080e1b] p-5">
                <span className="block font-medium">
                  OS-level control required?
                </span>
                <span className="mt-2 block text-xs leading-5 text-slate-500">
                  Do you need direct control over the operating system and
                  virtual machines?
                </span>
                <select
                  value={osControl}
                  onChange={(event) => {
                    setOsControl(event.target.value);
                    clearResults();
                  }}
                  className="mt-4 w-full rounded-lg border border-white/10 bg-[#111b2d] p-3 text-sm outline-none focus:border-cyan-400"
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
              </label>

              <label className="block rounded-xl border border-white/10 bg-[#080e1b] p-5">
                <span className="block font-medium">
                  Must data remain on campus?
                </span>
                <span className="mt-2 block text-xs leading-5 text-slate-500">
                  Is campus-only data storage a requirement?
                </span>
                <select
                  value={campusData}
                  onChange={(event) => {
                    setCampusData(event.target.value);
                    clearResults();
                  }}
                  className="mt-4 w-full rounded-lg border border-white/10 bg-[#111b2d] p-3 text-sm outline-none focus:border-cyan-400"
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
              </label>
            </div>
          </section>

          {/* TRAFFIC */}
          <section className="rounded-2xl border border-white/10 bg-[#111b2d] p-5 sm:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div>
                <p className="text-xs font-bold tracking-widest text-cyan-400">
                  04 / TRAFFIC CONFIGURATION
                </p>
                <h2 className="mt-2 text-xl font-semibold">
                  24-hour traffic pattern
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Enter the expected incoming requests per second for each hour.
                  This pattern is used for compute cost estimation.
                </p>
              </div>

              <button
                type="button"
                onClick={resetTraffic}
                className="rounded-lg border border-white/15 px-4 py-2 text-xs font-semibold text-slate-300 transition hover:border-cyan-400 hover:text-cyan-300"
              >
                Reset traffic
              </button>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setTrafficPreset("steady")}
                className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 transition hover:border-cyan-400 hover:text-cyan-300"
              >
                Steady traffic
              </button>
              <button
                type="button"
                onClick={() => setTrafficPreset("business")}
                className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 transition hover:border-cyan-400 hover:text-cyan-300"
              >
                Business hours
              </button>
              <button
                type="button"
                onClick={() => setTrafficPreset("peak")}
                className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 transition hover:border-cyan-400 hover:text-cyan-300"
              >
                Evening peak
              </button>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {traffic.map((value, index) => (
                <label key={index} className="block">
                  <span className="mb-2 block text-xs text-slate-400">
                    {String(index).padStart(2, "0")}:00 -{" "}
                    {String((index + 1) % 24).padStart(2, "0")}:00
                  </span>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={value}
                      onChange={(event) =>
                        updateTraffic(index, event.target.value)
                      }
                      className="w-full rounded-lg border border-white/10 bg-[#080e1b] p-3 pr-12 text-sm outline-none transition focus:border-cyan-400"
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-500">
                      RPS
                    </span>
                  </div>
                </label>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-lg bg-[#080e1b] p-4">
                <p className="text-xs text-slate-500">Peak traffic</p>
                <p className="mt-1 text-xl font-semibold text-cyan-300">
                  {Math.max(...traffic)} RPS
                </p>
              </div>
              <div className="rounded-lg bg-[#080e1b] p-4">
                <p className="text-xs text-slate-500">Average traffic</p>
                <p className="mt-1 text-xl font-semibold text-cyan-300">
                  {(
                    traffic.reduce((sum, value) => sum + value, 0) / 24
                  ).toFixed(1)} RPS
                </p>
              </div>
              <div className="col-span-2 rounded-lg bg-[#080e1b] p-4 sm:col-span-1">
                <p className="text-xs text-slate-500">Hourly entries</p>
                <p className="mt-1 text-xl font-semibold text-cyan-300">
                  {traffic.length} / 24
                </p>
              </div>
            </div>
          </section>

          {/* SUBMIT */}
          {validationError && (
            <p role="alert" className="rounded-lg border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-300">
              {validationError}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-xl bg-cyan-400 py-4 font-bold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Analysing and saving..." : "Analyse workload →"}
          </button>

          <p className="text-center text-xs text-slate-500">
            Your results are calculated locally and the scenario is saved
            to the CloudWise database.
          </p>
        </form>

        {/* RECOMMENDATIONS */}
        {recommendation && (
          <section className="mt-10 rounded-2xl border border-cyan-400/20 bg-[#111b2d] p-5 sm:p-8">
            <p className="text-xs font-bold tracking-widest text-cyan-400">
              05 / CLOUDWISE ANALYSIS
            </p>
            <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
              Your cloud recommendations
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Recommended models based on your workload constraints.
            </p>

            <div className="mt-7 grid gap-5 md:grid-cols-2">
              <article className="rounded-xl border border-white/10 bg-[#080e1b] p-6">
                <p className="text-xs font-semibold tracking-wider text-slate-500">
                  SERVICE MODEL
                </p>
                <span className={`mt-4 inline-flex rounded-full border px-4 py-2 text-lg font-bold ${serviceColor}`}>
                  {recommendation.serviceModel}
                </span>
                <p className="mt-4 text-sm leading-7 text-slate-300">
                  {recommendation.serviceReason}
                </p>
              </article>

              <article className="rounded-xl border border-white/10 bg-[#080e1b] p-6">
                <p className="text-xs font-semibold tracking-wider text-slate-500">
                  DEPLOYMENT MODEL
                </p>
                <span className="mt-4 inline-flex rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-lg font-bold text-emerald-300">
                  {recommendation.deploymentModel}
                </span>
                <p className="mt-4 text-sm leading-7 text-slate-300">
                  {recommendation.deploymentReason}
                </p>
              </article>
            </div>
          </section>
        )}

        {/* COST COMPARISON */}
        {costs && (
          <section className="mt-8 rounded-2xl border border-white/10 bg-[#111b2d] p-5 sm:p-8">
            <p className="text-xs font-bold tracking-widest text-cyan-400">
              06 / COST ANALYSIS
            </p>
            <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
              Monthly cost comparison
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Estimated monthly costs using the CloudWise pricing configuration.
            </p>

            {cheapestOption && (
              <div className="mt-6 rounded-xl border border-emerald-400/30 bg-emerald-400/5 p-5 sm:p-6">
                <p className="text-xs font-semibold tracking-wider text-emerald-300">
                  LOWEST ESTIMATED MONTHLY COST
                </p>
                <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
                  <h3 className="text-xl font-bold">
                    {cheapestOption.name}
                  </h3>
                  <p className="text-2xl font-bold text-emerald-300">
                    {formatCurrency(cheapestOption.totalCost)}
                  </p>
                </div>
              </div>
            )}

            <div className="mt-7 space-y-4">
              {costs.map((option) => {
                const isCheapest =
                  cheapestOption?.name === option.name;

                return (
                  <article
                    key={option.name}
                    className={`rounded-xl border bg-[#080e1b] p-5 sm:p-6 ${
                      isCheapest
                        ? "border-emerald-400/30"
                        : "border-white/10"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="font-semibold">{option.name}</h3>
                        {isCheapest && (
                          <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-[10px] font-bold tracking-wider text-emerald-300">
                            LOWEST COST
                          </span>
                        )}
                      </div>
                      <p className="text-xl font-bold text-cyan-300">
                        {formatCurrency(option.totalCost)}
                      </p>
                    </div>

                    <div className="mt-5 grid grid-cols-3 gap-3 border-t border-white/10 pt-5">
                      <div>
                        <p className="text-xs text-slate-500">Compute</p>
                        <p className="mt-1 text-sm font-semibold sm:text-base">
                          {formatCurrency(option.computeCost)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Storage</p>
                        <p className="mt-1 text-sm font-semibold sm:text-base">
                          {formatCurrency(option.storageCost)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Transfer</p>
                        <p className="mt-1 text-sm font-semibold sm:text-base">
                          {formatCurrency(option.transferCost)}
                        </p>
                      </div>
                    </div>

                    {option.capacityWarning && (
                      <p className="mt-4 rounded-lg bg-amber-400/5 p-3 text-xs leading-5 text-amber-300">
                        Capacity warning: {option.capacityWarning}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>

            <div className="mt-6 rounded-xl border border-white/10 bg-[#080e1b] p-5">
              <p className="text-sm font-semibold">Pricing assumptions</p>
              <p className="mt-2 text-xs leading-6 text-slate-500">
                30-day month, repeated daily traffic pattern, 70% target
                utilization, ₹2/GB storage and ₹5/GB data transfer.
                Reserved IaaS applies a 40% compute discount. On-premise
                infrastructure is amortized over 36 months with monthly
                maintenance. These are educational estimates, not live
                cloud provider quotations.
              </p>
            </div>
          </section>
        )}

        {/* SAVE STATUS */}
        {saving && (
          <p className="mt-6 text-center text-sm text-cyan-300">
            Saving your scenario to Neon...
          </p>
        )}

        {savedScenario && (
          <div className="mt-8 rounded-xl border border-emerald-400/30 bg-emerald-400/5 p-6">
            <p className="font-semibold text-emerald-300">
              Scenario saved successfully
            </p>
            <p className="mt-2 text-sm text-slate-400">
              Your analysis is stored and can be opened using its shareable link.
            </p>
            <a
              href={`/scenario/${savedScenario}`}
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-cyan-300 hover:text-cyan-200"
            >
              View saved scenario →
            </a>
          </div>
        )}

        {saveError && (
          <div role="alert" className="mt-6 rounded-xl border border-amber-400/20 bg-amber-400/5 p-5">
            <p className="font-semibold text-amber-300">
              Scenario saving issue
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              {saveError}
            </p>
            {costs && (
              <p className="mt-2 text-xs text-slate-500">
                Your calculated recommendations and cost estimates are still
                available above, but this scenario was not confirmed as saved.
              </p>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
