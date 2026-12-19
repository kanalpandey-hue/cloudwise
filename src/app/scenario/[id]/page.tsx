
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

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

function Detail({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg bg-slate-950 p-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-2 break-words text-sm font-semibold text-slate-200">
        {value}
      </p>
    </div>
  );
}

export default async function ScenarioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const scenario = await prisma.scenario.findUnique({
    where: { id },
  });

  if (!scenario) {
    notFound();
  }

  const workload = getObject(scenario.workload);
  const results = getObject(scenario.results);
  const recommendation = getObject(results.recommendation);

  const costs = Array.isArray(results.costs)
    ? results.costs.map((item) => getObject(item))
    : [];

  const cheapest =
    costs.length > 0
      ? costs.reduce((lowest, current) =>
          getNumber(current.totalCost) < getNumber(lowest.totalCost)
            ? current
            : lowest
        )
      : null;

  const traffic = Array.isArray(workload.traffic)
    ? workload.traffic
    : [];

  const peakTraffic = traffic.reduce<number>(
    (peak, value) =>
      typeof value === "number" && Number.isFinite(value)
        ? Math.max(peak, value)
        : peak,
    0
  );

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-white sm:px-6 sm:py-14">
      <div className="mx-auto max-w-5xl">
        <header className="mb-10">
          <p className="text-xs font-bold tracking-[0.2em] text-cyan-400">
            CLOUDWISE / SHARED SCENARIO REPORT
          </p>

          <div className="mt-5 flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                {scenario.name || "Untitled scenario"}
              </h1>
              <p className="mt-3 text-sm text-slate-400">
                Saved on{" "}
                {new Date(scenario.createdAt).toLocaleString("en-IN", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </p>
            </div>

            <span className="w-fit rounded-full border border-emerald-400/20 bg-emerald-400/5 px-4 py-2 text-xs font-semibold text-emerald-300">
              SAVED SCENARIO
            </span>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/scenarios"
              className="rounded-lg bg-cyan-400 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300"
            >
              Compare scenarios
            </Link>
            <Link
              href="/workload"
              className="rounded-lg border border-white/15 px-4 py-3 text-sm text-slate-300 transition hover:border-cyan-400 hover:text-cyan-300"
            >
              New workload analysis
            </Link>
          </div>
        </header>

        {/* RECOMMENDATIONS */}
        <section className="rounded-2xl border border-cyan-400/20 bg-slate-900 p-5 sm:p-8">
          <p className="text-xs font-bold tracking-widest text-cyan-400">
            01 / CLOUD RECOMMENDATIONS
          </p>
          <h2 className="mt-2 text-2xl font-bold">
            Recommended architecture
          </h2>

          {Object.keys(recommendation).length > 0 ? (
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-slate-950 p-6">
                <p className="text-xs font-semibold tracking-wider text-slate-500">
                  SERVICE MODEL
                </p>
                <p className="mt-3 text-3xl font-bold text-cyan-300">
                  {getText(recommendation.serviceModel)}
                </p>
                <p className="mt-3 text-sm leading-6 text-slate-400">
                  {getText(recommendation.serviceReason, "No explanation saved.")}
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-slate-950 p-6">
                <p className="text-xs font-semibold tracking-wider text-slate-500">
                  DEPLOYMENT MODEL
                </p>
                <p className="mt-3 text-3xl font-bold text-emerald-300">
                  {getText(recommendation.deploymentModel)}
                </p>
                <p className="mt-3 text-sm leading-6 text-slate-400">
                  {getText(
                    recommendation.deploymentReason,
                    "No explanation saved."
                  )}
                </p>
              </div>
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-400">
              This older scenario does not contain a saved recommendation.
            </p>
          )}
        </section>

        {/* WORKLOAD */}
        <section className="mt-7 rounded-2xl border border-white/10 bg-slate-900 p-5 sm:p-8">
          <p className="text-xs font-bold tracking-widest text-cyan-400">
            02 / WORKLOAD CONFIGURATION
          </p>
          <h2 className="mt-2 text-2xl font-bold">
            Infrastructure requirements
          </h2>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Detail
              label="Application"
              value={getText(workload.application)}
            />
            <Detail
              label="Estimated users"
              value={getNumber(workload.users).toLocaleString("en-IN")}
            />
            <Detail
              label="Storage"
              value={`${getNumber(workload.storage)} GB`}
            />
            <Detail
              label="Monthly data transfer"
              value={`${getNumber(workload.dataTransfer)} GB`}
            />
            <Detail
              label="OS-level control"
              value={getText(workload.osControl)}
            />
            <Detail
              label="Campus data requirement"
              value={getText(workload.campusData)}
            />
            <Detail
              label="Peak hourly traffic"
              value={`${peakTraffic} requests/second`}
            />
            <Detail
              label="Traffic entries"
              value={`${traffic.length} / 24 hours`}
            />
          </div>

          {traffic.length === 24 && (
            <div className="mt-7">
              <h3 className="mb-4 font-semibold">Hourly traffic profile</h3>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8">
                {traffic.map((value, index) => {
                  const amount =
                    typeof value === "number" && Number.isFinite(value)
                      ? value
                      : 0;

                  const height = Math.max(
                    5,
                    (amount / Math.max(peakTraffic, 1)) * 100
                  );

                  return (
                    <div
                      key={index}
                      className="rounded-lg bg-slate-950 p-2 text-center"
                    >
                      <div className="flex h-20 items-end justify-center">
                        <div
                          className="w-full rounded-t bg-cyan-400/70"
                          style={{ height: `${height}%` }}
                        />
                      </div>
                      <p className="mt-2 text-[10px] text-slate-500">
                        {String(index).padStart(2, "0")}:00
                      </p>
                      <p className="mt-1 text-xs font-semibold">
                        {amount}
                      </p>
                    </div>
                  );
                })}
              </div>
              <p className="mt-3 text-xs text-slate-500">
                Traffic is shown in requests per second for each hour.
              </p>
            </div>
          )}
        </section>

        {/* COSTS */}
        <section className="mt-7 rounded-2xl border border-white/10 bg-slate-900 p-5 sm:p-8">
          <p className="text-xs font-bold tracking-widest text-cyan-400">
            03 / COST ANALYSIS
          </p>
          <h2 className="mt-2 text-2xl font-bold">
            Monthly infrastructure estimates
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Cost breakdown based on the saved workload and CloudWise pricing
            assumptions.
          </p>

          {cheapest && (
            <div className="mt-6 rounded-xl border border-emerald-400/30 bg-emerald-400/5 p-5">
              <p className="text-xs font-semibold tracking-wider text-emerald-300">
                LOWEST ESTIMATED MONTHLY COST
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <p className="font-semibold">{getText(cheapest.name)}</p>
                <p className="text-2xl font-bold text-emerald-300">
                  {currency(getNumber(cheapest.totalCost))}
                </p>
              </div>
            </div>
          )}

          {costs.length > 0 ? (
            <div className="mt-6 space-y-4">
              {costs.map((option, index) => {
                const isCheapest =
                  cheapest !== null && cheapest.name === option.name;

                return (
                  <article
                    key={`${getText(option.name)}-${index}`}
                    className={`rounded-xl border bg-slate-950 p-5 ${
                      isCheapest
                        ? "border-emerald-400/30"
                        : "border-white/10"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="font-semibold">
                          {getText(option.name)}
                        </h3>
                        {isCheapest && (
                          <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-[10px] font-bold text-emerald-300">
                            LOWEST COST
                          </span>
                        )}
                      </div>
                      <p className="text-xl font-bold text-cyan-300">
                        {currency(getNumber(option.totalCost))}
                      </p>
                    </div>

                    <div className="mt-5 grid grid-cols-3 gap-3 border-t border-white/10 pt-5">
                      <div>
                        <p className="text-xs text-slate-500">Compute</p>
                        <p className="mt-1 text-sm font-semibold">
                          {currency(getNumber(option.computeCost))}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Storage</p>
                        <p className="mt-1 text-sm font-semibold">
                          {currency(getNumber(option.storageCost))}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Transfer</p>
                        <p className="mt-1 text-sm font-semibold">
                          {currency(getNumber(option.transferCost))}
                        </p>
                      </div>
                    </div>

                    {typeof option.capacityWarning === "string" && (
                      <p className="mt-4 rounded-lg bg-amber-400/5 p-3 text-xs leading-5 text-amber-300">
                        Capacity warning: {option.capacityWarning}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="mt-5 rounded-lg bg-slate-950 p-4 text-sm text-slate-400">
              This older scenario does not contain a detailed cost breakdown.
            </p>
          )}

          <p className="mt-6 text-xs leading-6 text-slate-500">
            These figures are educational estimates based on fixed project
            pricing assumptions, not live cloud provider quotations.
          </p>
        </section>

        {/* FOOTER */}
        <footer className="mt-8 rounded-xl border border-white/10 bg-slate-900 p-5">
          <p className="text-xs text-slate-500">SCENARIO REFERENCE</p>
          <p className="mt-2 break-all font-mono text-xs text-slate-300">
            {scenario.id}
          </p>
          <p className="mt-3 text-xs text-slate-500">
            This page is generated from the saved scenario in the CloudWise
            database.
          </p>
          <div className="mt-5 flex flex-wrap gap-4 text-sm">
            <Link href="/scenarios" className="text-cyan-300 hover:text-cyan-200">
              Compare scenarios →
            </Link>
            <Link href="/" className="text-slate-400 hover:text-white">
              CloudWise home
            </Link>
          </div>
        </footer>
      </div>
    </main>
  );
}
