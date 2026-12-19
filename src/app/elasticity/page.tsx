
"use client";
import { CLOUD_CONFIG } from "@/lib/config";
import { useMemo, useState } from "react";

const HOURS = CLOUD_CONFIG.hoursPerDay;
const VM_CAPACITY = CLOUD_CONFIG.pricing.smallVM.capacity;
const UTILIZATION = CLOUD_CONFIG.targetUtilization;
const VM_HOURLY_COST = CLOUD_CONFIG.pricing.smallVM.hourly;

type HourResult = {
  hour: number;
  demand: number;
  requiredInstances: number;
  activeInstances: number;
  availableCapacity: number;
  wastedCapacity: number;
  slaBreach: boolean;
};

export default function ElasticityPage() {
  const [traffic, setTraffic] = useState<number[]>(
    Array.from({ length: HOURS }, (_, hour) =>
      hour >= 9 && hour <= 18 ? 100 : 30
    )
  );

  const [simulated, setSimulated] = useState(false);

  const updateTraffic = (index: number, value: string) => {
    const next = [...traffic];
    next[index] = Math.max(0, Math.min(10000, Number(value) || 0));
    setTraffic(next);
    setSimulated(false);
  };

  const results = useMemo(() => {
    const required = traffic.map((demand) =>
      Math.max(1, Math.ceil(demand / (VM_CAPACITY * UTILIZATION)))
    );

    const peakInstances = Math.max(...required);

    const hourly: HourResult[] = traffic.map((demand, hour) => {
      const previousRequired =
        hour === 0 ? 1 : required[hour - 1];

      const currentRequired = required[hour];

      // Scale-up takes one hour.
      // Scale-down happens immediately.
      const activeInstances =
        hour === 0
          ? 1
          : currentRequired <= previousRequired
            ? currentRequired
            : previousRequired;

      const availableCapacity =
        activeInstances * VM_CAPACITY * UTILIZATION;

      return {
        hour,
        demand,
        requiredInstances: currentRequired,
        activeInstances,
        availableCapacity,
        wastedCapacity: Math.max(0, availableCapacity - demand),
        slaBreach: demand > availableCapacity,
      };
    });

    const staticCost =
      peakInstances * VM_HOURLY_COST * HOURS;

    const elasticCost = hourly.reduce(
      (total, item) =>
        total + item.activeInstances * VM_HOURLY_COST,
      0
    );

    const savings = staticCost - elasticCost;

    const breachHours = hourly.filter(
      (item) => item.slaBreach
    ).length;

    const totalWaste = hourly.reduce(
      (total, item) => total + item.wastedCapacity,
      0
    );

    return {
      hourly,
      peakInstances,
      staticCost,
      elasticCost,
      savings,
      breachHours,
      totalWaste,
      savingsPercentage:
        staticCost > 0 ? (savings / staticCost) * 100 : 0,
    };
  }, [traffic]);

  function runSimulation() {
    setSimulated(true);
  }

  function resetTraffic() {
    setTraffic(
      Array.from({ length: HOURS }, (_, hour) =>
        hour >= 9 && hour <= 18 ? 100 : 30
      )
    );
    setSimulated(false);
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-6xl">
        <header className="mb-10">
          <p className="mb-2 text-sm font-semibold tracking-widest text-blue-400">
            CLOUDWISE / COMPUTE MANAGEMENT
          </p>

          <h1 className="text-3xl font-bold">
            24-Hour Elasticity Simulator
          </h1>

          <p className="mt-3 max-w-2xl text-slate-400">
            Simulate hourly workload changes and observe how automatic
            scaling affects infrastructure cost, unused capacity and
            service availability.
          </p>
        </header>

        <section className="mb-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">
                Hourly traffic input
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Enter incoming requests per second for each hour.
              </p>
            </div>

            <button
              onClick={resetTraffic}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800"
            >
              Reset traffic
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-6">
            {traffic.map((value, index) => (
              <label key={index} className="block">
                <span className="mb-1 block text-xs text-slate-400">
                  {String(index).padStart(2, "0")}:00
                </span>

                <input
                  type="number"
                  min="0"
                  max="10000"
                  value={value}
                  onChange={(event) =>
                    updateTraffic(index, event.target.value)
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-sm outline-none focus:border-blue-500"
                />
              </label>
            ))}
          </div>

          <button
            onClick={runSimulation}
            className="mt-6 rounded-lg bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-500"
          >
            Run Elasticity Simulation
          </button>
        </section>

        {simulated && (
          <>
            <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  label: "Static infrastructure cost",
                  value: `₹${results.staticCost.toFixed(2)}`,
                },
                {
                  label: "Elastic infrastructure cost",
                  value: `₹${results.elasticCost.toFixed(2)}`,
                },
                {
                  label: "Cost savings",
                  value: `₹${results.savings.toFixed(2)}`,
                },
                {
                  label: "SLA breach hours",
                  value: `${results.breachHours} / 24`,
                },
              ].map((item) => (
                <article
                  key={item.label}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-5"
                >
                  <p className="text-sm text-slate-400">
                    {item.label}
                  </p>

                  <p className="mt-3 text-2xl font-bold">
                    {item.value}
                  </p>
                </article>
              ))}
            </section>

            <section className="mb-8 grid gap-4 md:grid-cols-3">
              <article className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                <p className="text-sm text-slate-400">
                  Peak instances required
                </p>

                <p className="mt-2 text-2xl font-bold">
                  {results.peakInstances}
                </p>
              </article>

              <article className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                <p className="text-sm text-slate-400">
                  Capacity wasted
                </p>

                <p className="mt-2 text-2xl font-bold">
                  {results.totalWaste.toFixed(0)} req/s-hours
                </p>
              </article>

              <article className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                <p className="text-sm text-slate-400">
                  Savings percentage
                </p>

                <p className="mt-2 text-2xl font-bold text-green-400">
                  {results.savingsPercentage.toFixed(1)}%
                </p>
              </article>
            </section>

            <section className="mb-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
              <h2 className="mb-5 text-xl font-semibold">
                Hourly scaling results
              </h2>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[750px] text-left text-sm">
                  <thead className="border-b border-slate-700 text-slate-400">
                    <tr>
                      <th className="p-3">Hour</th>
                      <th className="p-3">Traffic</th>
                      <th className="p-3">Required VMs</th>
                      <th className="p-3">Active VMs</th>
                      <th className="p-3">Available capacity</th>
                      <th className="p-3">Unused capacity</th>
                      <th className="p-3">SLA status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {results.hourly.map((item) => (
                      <tr
                        key={item.hour}
                        className="border-b border-slate-800"
                      >
                        <td className="p-3">
                          {String(item.hour).padStart(2, "0")}:00
                        </td>

                        <td className="p-3">{item.demand}</td>
                        <td className="p-3">{item.requiredInstances}</td>
                        <td className="p-3">{item.activeInstances}</td>
                        <td className="p-3">
                          {item.availableCapacity.toFixed(0)}
                        </td>
                        <td className="p-3">
                          {item.wastedCapacity.toFixed(0)}
                        </td>

                        <td className="p-3">
                          {item.slaBreach ? (
                            <span className="text-red-400">Breach</span>
                          ) : (
                            <span className="text-green-400">Healthy</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
              <h2 className="mb-3 text-xl font-semibold">
                Simulation assumptions
              </h2>

              <ul className="list-disc space-y-2 pl-5 text-sm text-slate-400">
                <li>Each small VM supports 100 requests per second.</li>
                <li>Target utilization is 70% per VM.</li>
                <li>At least one VM remains active.</li>
                <li>Scale-up takes one hour to become effective.</li>
                <li>Scale-down happens immediately when demand decreases.</li>
                <li>Each VM costs ₹4 per hour.</li>
                <li>
                  Static infrastructure keeps enough VMs for peak demand
                  throughout all 24 hours.
                </li>
              </ul>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
