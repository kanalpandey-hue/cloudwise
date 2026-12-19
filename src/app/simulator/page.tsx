
"use client";

import { useState } from "react";

const serviceRules = [
  {
    model: "IaaS",
    condition: "OS-level control = Yes",
    description:
      "The workload needs control over virtual machines, operating systems and infrastructure.",
    example: "Applications requiring custom OS configuration.",
    color: "blue",
  },
  {
    model: "SaaS",
    condition: "OS-level control = No and application = College ERP",
    description:
      "A standard college ERP can use ready-made software without managing the underlying infrastructure.",
    example: "College administration and academic management systems.",
    color: "violet",
  },
  {
    model: "PaaS",
    condition: "OS-level control = No and application ≠ College ERP",
    description:
      "The application can run on a managed development and deployment platform.",
    example: "Custom web applications and application backends.",
    color: "cyan",
  },
];

const costModels = [
  {
    name: "On-demand IaaS",
    description: "Virtual machines billed using hourly compute rates.",
  },
  {
    name: "Reserved IaaS",
    description: "IaaS compute with a 40% discount on calculated compute cost.",
  },
  {
    name: "PaaS",
    description: "Managed platform capacity billed using hourly instance rates.",
  },
  {
    name: "SaaS",
    description: "Software subscription cost based on the number of users.",
  },
  {
    name: "On-premise",
    description: "Infrastructure amortization over 36 months plus monthly maintenance.",
  },
];

const pricing = [
  ["Small VM", "100 RPS", "₹4/hour"],
  ["Medium VM", "200 RPS", "₹8/hour"],
  ["Large VM", "400 RPS", "₹16/hour"],
  ["PaaS instance", "150 RPS", "₹6/hour"],
];

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-bold tracking-[0.2em] text-cyan-400">
      {children}
    </p>
  );
}

function RuleCard({
  model,
  condition,
  description,
  example,
  color,
}: {
  model: string;
  condition: string;
  description: string;
  example: string;
  color: string;
}) {
  const styles: Record<string, string> = {
    blue: "border-blue-500/30 bg-blue-500/10 text-blue-300",
    violet: "border-violet-500/30 bg-violet-500/10 text-violet-300",
    cyan: "border-cyan-500/30 bg-cyan-500/10 text-cyan-300",
  };

  return (
    <article className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">
      <span
        className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${styles[color]}`}
      >
        {model}
      </span>
      <h3 className="mt-4 text-sm font-semibold text-white">
        {condition}
      </h3>
      <p className="mt-3 text-sm leading-6 text-slate-400">
        {description}
      </p>
      <p className="mt-4 border-t border-slate-800 pt-3 text-xs text-slate-500">
        Example: {example}
      </p>
    </article>
  );
}

export default function SimulatorPage() {
  const [osControl, setOsControl] = useState("No");
  const [application, setApplication] = useState("College ERP");
  const [campusData, setCampusData] = useState("No");

  const serviceModel =
    osControl === "Yes"
      ? "IaaS"
      : application === "College ERP"
        ? "SaaS"
        : "PaaS";

  const serviceReason =
    osControl === "Yes"
      ? "OS-level control is required, so IaaS provides the necessary virtual machine and operating system access."
      : application === "College ERP"
        ? "A standard College ERP can use ready-made software, so SaaS is recommended."
        : "The application does not require OS-level control, so PaaS provides a managed application platform.";

  const deploymentModel =
    campusData === "Yes" ? "Private Cloud" : "Public Cloud";

  const deploymentReason =
    campusData === "Yes"
      ? "Campus-only data residency requires dedicated infrastructure and greater control over data location."
      : "Campus-only data residency is not required, so public cloud provides flexible and scalable shared infrastructure.";

  const serviceBadge =
    serviceModel === "IaaS"
      ? "border-blue-500/30 bg-blue-500/10 text-blue-300"
      : serviceModel === "PaaS"
        ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
        : "border-violet-500/30 bg-violet-500/10 text-violet-300";

  return (
    <main className="min-h-screen bg-[#080e1b] px-4 py-10 text-white sm:px-6 sm:py-14">
      <div className="mx-auto max-w-7xl">
        <header className="mb-12">
          <SectionLabel>CLOUDWISE / DECISION ENGINE</SectionLabel>
          <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
                How CloudWise makes
                <span className="text-cyan-400"> decisions.</span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-slate-400">
                A transparent, rule-based cloud infrastructure decision
                system. Explore the conditions behind service model
                recommendations, deployment choices and cost estimates.
              </p>
            </div>
            <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/5 px-5 py-4">
              <p className="text-xs tracking-wider text-cyan-300">
                DECISION APPROACH
              </p>
              <p className="mt-2 text-xl font-semibold">Rule-based engine</p>
              <p className="mt-1 text-xs text-slate-400">
                Deterministic and explainable
              </p>
            </div>
          </div>
        </header>

        <section className="mb-12">
          <SectionLabel>01 / SYSTEM WORKFLOW</SectionLabel>
          <h2 className="mt-3 text-2xl font-bold">
            From workload to recommendation
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
            CloudWise processes workload requirements through separate
            decision and estimation stages.
          </p>

          <div className="mt-7 grid gap-3 md:grid-cols-4">
            {[
              {
                number: "01",
                title: "Workload input",
                text: "Application type, storage, traffic, users and infrastructure constraints.",
              },
              {
                number: "02",
                title: "Rule evaluation",
                text: "OS control and campus data residency determine the recommendations.",
              },
              {
                number: "03",
                title: "Cost estimation",
                text: "Five infrastructure models are calculated using workload parameters.",
              },
              {
                number: "04",
                title: "Final analysis",
                text: "Recommendations, cost breakdowns and scaling insights are presented.",
              },
            ].map((step, index) => (
              <div key={step.number} className="relative">
                <article className="h-full rounded-xl border border-slate-800 bg-slate-900 p-5">
                  <p className="font-mono text-xs text-cyan-400">
                    STEP {step.number}
                  </p>
                  <h3 className="mt-4 font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    {step.text}
                  </p>
                </article>
                {index < 3 && (
                  <div className="hidden md:block absolute -right-3 top-1/2 z-10 -translate-y-1/2 text-cyan-400">
                    →
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="mb-12">
          <SectionLabel>02 / SERVICE MODEL ADVISOR</SectionLabel>
          <h2 className="mt-3 text-2xl font-bold">
            How the service model is selected
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">
            The recommendation engine checks OS-level control first,
            then checks whether the application is College ERP. The
            first matching condition determines the service model.
          </p>

          <div className="mt-7 grid gap-4 lg:grid-cols-3">
            {serviceRules.map((rule) => (
              <RuleCard key={rule.model} {...rule} />
            ))}
          </div>

          <div className="mt-5 rounded-xl border border-amber-500/20 bg-amber-500/5 p-5">
            <p className="text-sm font-semibold text-amber-300">
              Rule priority matters
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              If OS-level control is required, IaaS takes priority even
              when the selected application is College ERP. The engine
              evaluates this condition before checking the application type.
            </p>
          </div>
        </section>

        <section className="mb-12">
          <SectionLabel>03 / DEPLOYMENT MODEL ADVISOR</SectionLabel>
          <h2 className="mt-3 text-2xl font-bold">
            Where should the workload run?
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            The deployment recommendation is based on the campus data
            residency requirement.
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <article className="rounded-xl border border-violet-500/20 bg-slate-900 p-6">
              <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-300">
                Private Cloud
              </span>
              <h3 className="mt-4 text-lg font-semibold">
                Campus data residency required
              </h3>
              <p className="mt-3 text-sm leading-6 text-slate-400">
                When data must remain on campus, CloudWise recommends
                private cloud infrastructure for dedicated resources
                and greater control over data location.
              </p>
            </article>

            <article className="rounded-xl border border-blue-500/20 bg-slate-900 p-6">
              <span className="rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">
                Public Cloud
              </span>
              <h3 className="mt-4 text-lg font-semibold">
                Campus data residency not required
              </h3>
              <p className="mt-3 text-sm leading-6 text-slate-400">
                When campus-only storage is not required, public cloud
                offers shared infrastructure, scalability and flexible
                resource usage.
              </p>
            </article>
          </div>
        </section>

        <section className="mb-12 rounded-2xl border border-cyan-500/20 bg-[#101c2d] p-6 sm:p-8">
          <SectionLabel>04 / INTERACTIVE DECISION EXPLORER</SectionLabel>
          <h2 className="mt-3 text-2xl font-bold">
            Test the recommendation rules
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Change the inputs and see how the same rules used by the
            recommendation engine produce a result.
          </p>

          <div className="mt-7 grid gap-5 md:grid-cols-3">
            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">
                Application type
              </span>
              <select
                value={application}
                onChange={(event) => setApplication(event.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#080e1b] p-3 text-sm text-white outline-none focus:border-cyan-400"
              >
                <option>College ERP</option>
                <option>E-commerce</option>
                <option>Food Delivery</option>
                <option>Custom Web Application</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">
                OS-level control required?
              </span>
              <select
                value={osControl}
                onChange={(event) => setOsControl(event.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#080e1b] p-3 text-sm text-white outline-none focus:border-cyan-400"
              >
                <option value="No">No</option>
                <option value="Yes">Yes</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">
                Data must remain on campus?
              </span>
              <select
                value={campusData}
                onChange={(event) => setCampusData(event.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#080e1b] p-3 text-sm text-white outline-none focus:border-cyan-400"
              >
                <option value="No">No</option>
                <option value="Yes">Yes</option>
              </select>
            </label>
          </div>

          <div className="mt-7 grid gap-4 md:grid-cols-2">
            <article className="rounded-xl border border-slate-700 bg-[#080e1b] p-5">
              <p className="text-xs font-semibold tracking-wider text-slate-500">
                SERVICE MODEL RESULT
              </p>
              <span
                className={`mt-4 inline-flex rounded-full border px-3 py-1 text-sm font-bold ${serviceBadge}`}
              >
                {serviceModel}
              </span>
              <p className="mt-4 text-sm leading-6 text-slate-300">
                {serviceReason}
              </p>
            </article>

            <article className="rounded-xl border border-slate-700 bg-[#080e1b] p-5">
              <p className="text-xs font-semibold tracking-wider text-slate-500">
                DEPLOYMENT MODEL RESULT
              </p>
              <span className="mt-4 inline-flex rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-sm font-bold text-emerald-300">
                {deploymentModel}
              </span>
              <p className="mt-4 text-sm leading-6 text-slate-300">
                {deploymentReason}
              </p>
            </article>
          </div>

          <p className="mt-5 text-xs text-slate-500">
            This explorer demonstrates the recommendation rules locally.
            It does not create a saved scenario or call the estimation API.
          </p>
        </section>

        <section className="mb-12">
          <SectionLabel>05 / COST ESTIMATION ENGINE</SectionLabel>
          <h2 className="mt-3 text-2xl font-bold">
            How infrastructure costs are calculated
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">
            CloudWise calculates five alternatives using compute,
            storage and data-transfer costs. All monthly estimates
            use a 30-day month.
          </p>

          <div className="mt-6 overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-slate-900 text-xs uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-5 py-4">Infrastructure option</th>
                  <th className="px-5 py-4">Calculation method</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 bg-slate-900/50">
                {costModels.map((model) => (
                  <tr key={model.name}>
                    <td className="px-5 py-4 font-semibold text-slate-200">
                      {model.name}
                    </td>
                    <td className="px-5 py-4 text-slate-400">
                      {model.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {pricing.map(([name, capacity, rate]) => (
              <article
                key={name}
                className="rounded-xl border border-slate-800 bg-slate-900 p-5"
              >
                <p className="text-sm font-semibold">{name}</p>
                <p className="mt-3 text-xl font-bold text-cyan-300">
                  {rate}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Capacity: {capacity}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <article className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <p className="text-xs text-slate-500">Storage rate</p>
              <p className="mt-2 text-xl font-bold">₹2 / GB</p>
            </article>
            <article className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <p className="text-xs text-slate-500">Data transfer rate</p>
              <p className="mt-2 text-xl font-bold">₹5 / GB</p>
            </article>
            <article className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <p className="text-xs text-slate-500">SaaS subscription</p>
              <p className="mt-2 text-xl font-bold">₹150 / user</p>
            </article>
          </div>

          <div className="mt-5 rounded-xl border border-slate-800 bg-slate-900 p-5">
            <h3 className="font-semibold">On-premise pricing</h3>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Infrastructure cost of ₹2,40,000 is amortized over 36
              months, then ₹3,000 monthly maintenance is added.
              The model has a capacity of 400 RPS and displays a
              warning when peak traffic exceeds its 70% target
              utilization.
            </p>
          </div>

          <div className="mt-5 rounded-xl border border-amber-500/20 bg-amber-500/5 p-5">
            <p className="text-sm font-semibold text-amber-300">
              Pricing model limitation
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              These are illustrative project pricing assumptions,
              not live quotations from AWS, Azure or Google Cloud.
              Actual provider prices vary by region, instance type,
              discounts and usage.
            </p>
          </div>
        </section>

        <section className="mb-12">
          <SectionLabel>06 / ELASTICITY AND CAPACITY</SectionLabel>
          <h2 className="mt-3 text-2xl font-bold">
            How scaling is simulated
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <article className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <p className="text-2xl font-bold text-cyan-300">70%</p>
              <h3 className="mt-2 font-semibold">Target utilization</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Each VM is planned to handle traffic up to 70% of its
                nominal capacity.
              </p>
            </article>
            <article className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <p className="text-2xl font-bold text-cyan-300">1 hour</p>
              <h3 className="mt-2 font-semibold">Scale-up delay</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Newly requested capacity becomes available in the
                following simulation hour.
              </p>
            </article>
            <article className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <p className="text-2xl font-bold text-cyan-300">24</p>
              <h3 className="mt-2 font-semibold">Hourly intervals</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                The simulator processes 24 hourly traffic values
                to estimate required and provisioned instances.
              </p>
            </article>
            <article className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <p className="text-2xl font-bold text-cyan-300">30 days</p>
              <h3 className="mt-2 font-semibold">Monthly projection</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Daily cost differences are multiplied by 30 to
                estimate monthly savings.
              </p>
            </article>
          </div>

          <p className="mt-5 text-sm leading-6 text-slate-400">
            The simulator compares static provisioning against
            autoscaling. It tracks instance-hours, excess capacity,
            available capacity and SLA breach hours. It is a
            conceptual simulation, not a live cloud autoscaling controller.
          </p>
        </section>

        <section className="rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-cyan-500/10 to-slate-900 p-6 sm:p-8">
          <SectionLabel>07 / TRANSPARENCY</SectionLabel>
          <h2 className="mt-3 text-2xl font-bold">
            Explainable decisions. Clear assumptions.
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300">
            CloudWise is a decision-support system designed to help
            users understand cloud service models, deployment choices,
            cost trade-offs and resource scaling. Every recommendation
            follows explicit rules, and every estimate is based on
            visible pricing assumptions.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="/workload"
              className="rounded-lg bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
            >
              Analyse a workload →
            </a>
            <a
              href="/elasticity"
              className="rounded-lg border border-slate-600 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              Open elasticity simulator
            </a>
          </div>
        </section>
      </div>
    </main>
  );
}
