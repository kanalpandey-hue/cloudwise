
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
  const [sharedInstitutions, setSharedInstitutions] = useState("No");
  const [publicFacing, setPublicFacing] = useState("No");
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

  function clearResults() {
    setRecommendation(null);
    setCosts(null);
    setSavedScenario(null);
    setSaveError("");
  }

  function updateTraffic(hour: number, value: string) {
    const updated = [...traffic];
    updated[hour] = value === "" ? 0 : Math.max(0, Number(value));
    setTraffic(updated);
    clearResults();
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
        sharedInstitutions,
        publicFacing,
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
        throw new Error(
          "Analysis completed, but the scenario could not be saved."
        );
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
          <section className="rounded-2xl border border-white/10 bg-[#111b2d] p-5 sm:p-8">
            <div className="mb-6">
              <p className="text-xs font-bold tracking-widest text-cyan-400">
                01 / APPLICATION
              </p>
              <h2 className="mt-2 text-xl font-semibold">
                What are you building?
              </h2>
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

              <label className="block rounded-xl border border-white/10 bg-[#080e1b] p-5">
                <span className="block font-medium">
                  Shared by multiple institutions?
                </span>
                <span className="mt-2 block text-xs leading-5 text-slate-500">
                  Is this infrastructure intended for institutions with
                  common requirements, policies or security needs?
                </span>
                <select
                  value={sharedInstitutions}
                  onChange={(event) => {
                    setSharedInstitutions(event.target.value);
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
                  Does the application need public access?
                </span>
                <span className="mt-2 block text-xs leading-5 text-slate-500">
                  Does it serve users outside the campus network?
                </span>
                <select
                  value={publicFacing}
                  onChange={(event) => {
                    setPublicFacing(event.target.value);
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
                  Enter expected incoming requests per second for each hour.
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
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={value}
                    onChange={(event) =>
                      updateTraffic(index, event.target.value)
                    }
                    className="w-full rounded-lg border border-white/10 bg-[#080e1b] p-3 text-sm outline-none transition focus:border-cyan-400"
                  />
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

          {validationError && (
            <p
              role="alert"
              className="rounded-lg border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-300"
            >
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

          {saveError && (
            <p
              role="alert"
              className="rounded-lg border border-amber-400/20 bg-amber-400/5 p-4 text-sm text-amber-300"
            >
              {saveError}
            </p>
          )}
        </form>

        {recommendation && costs && (
          <section className="mt-10 space-y-6">
            <div className="rounded-2xl border border-cyan-400/20 bg-[#111b2d] p-6">
              <p className="text-xs font-bold tracking-widest text-cyan-400">
                ANALYSIS RESULTS
              </p>
              <div className="mt-5 grid gap-5 md:grid-cols-2">
                <article>
                  <p className="text-xs text-slate-500">SERVICE MODEL</p>
                  <span
                    className={`mt-3 inline-flex rounded-full border px-3 py-1 text-sm font-bold ${serviceColor}`}
                  >
                    {recommendation.serviceModel}
                  </span>
                  <p className="mt-3 text-sm leading-6 text-slate-300">
                    {recommendation.serviceReason}
                  </p>
                </article>
                <article>
                  <p className="text-xs text-slate-500">DEPLOYMENT MODEL</p>
                  <span className="mt-3 inline-flex rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-sm font-bold text-emerald-300">
                    {recommendation.deploymentModel}
                  </span>
                  <p className="mt-3 text-sm leading-6 text-slate-300">
                    {recommendation.deploymentReason}
                  </p>
                </article>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#111b2d] p-6">
              <h2 className="text-xl font-bold">Monthly cost comparison</h2>
              <p className="mt-2 text-sm text-slate-400">
                Five alternatives using the configured ABES Cloud rate card.
              </p>

              <div className="mt-5 space-y-3">
                {costs.map((item) => (
                  <article
                    key={item.name}
                    className="flex flex-col justify-between gap-2 rounded-xl border border-white/10 bg-[#080e1b] p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <h3 className="font-semibold">{item.name}</h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Compute: {formatCurrency(item.computeCost)} · Storage:{" "}
                        {formatCurrency(item.storageCost)} · Transfer:{" "}
                        {formatCurrency(item.transferCost)}
                      </p>
                    </div>
                    <p className="text-lg font-bold text-cyan-300">
                      {formatCurrency(item.totalCost)}
                    </p>
                  </article>
                ))}
              </div>

              {cheapestOption && (
                <div className="mt-5 rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-5">
                  <p className="text-xs font-bold tracking-widest text-emerald-300">
                    LOWEST ESTIMATED MONTHLY COST
                  </p>
                  <h3 className="mt-2 text-xl font-bold">
                    {cheapestOption.name}
                  </h3>
                  <p className="mt-1 text-2xl font-bold text-emerald-300">
                    {formatCurrency(cheapestOption.totalCost)}
                  </p>
                </div>
              )}
            </div>

            {savedScenario && (
              <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-5">
                <p className="font-semibold text-emerald-300">
                  Scenario saved successfully.
                </p>
                <a
                  href={`/scenario/${savedScenario}`}
                  className="mt-2 inline-block text-sm text-cyan-300 underline"
                >
                  Open saved scenario →
                </a>
                <a
                  href="/scenarios"
                  className="ml-5 inline-block text-sm text-cyan-300 underline"
                >
                  Compare scenarios →
                </a>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
